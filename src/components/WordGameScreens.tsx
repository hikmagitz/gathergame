"use client";

import { useCallback } from "react";
import * as E from "@/lib/engine";
import type { State, WordGame } from "@/lib/engine";
import { GAMES, HOW } from "@/lib/text";
import { word } from "@/lib/words";
import { useStore } from "./store";
import { Btn, Clock, EndButtons, FastBtn, Scores, Screen, Switch, Title, unlockSound } from "./ui";

type P = { g: WordGame };

function usePlay() {
  const store = useStore();
  const play = (change: (g: WordGame, s: State) => void) => store.act((d) => change(d.game as WordGame, d));
  return { ...store, play };
}

const SCREENS = { teams: Teams, turn: Turn, play: Play, recap: Recap, round: Round, end: End };

export function WordGameScreens({ g }: P) {
  const Step = SCREENS[g.step];
  return <Step key={[g.step, g.round, g.team].join()} g={g} />;
}

function TeamList({ g, scores = true }: P & { scores?: boolean }) {
  const { t } = useStore();
  return (
    <ul className="rows">
      {g.teams.map((team, i) => (
        <li key={i}><span>{t("Équipe", "Team")} {i + 1}<br /><em>{team.members.join(", ")}</em></span>{scores && <b>{team.score}</b>}</li>
      ))}
    </ul>
  );
}

function Teams({ g }: P) {
  const { play, t } = usePlay();
  return (
    <Screen label={t(...GAMES.wg.name)} footer={<>
      <Btn onClick={() => play((d) => E.startRound(d))}>{t("C'est parti", "Let's go")}</Btn>
      <Btn kind="alt" onClick={() => play((d, s) => E.splitTeams(s, d))}>{t("Mélanger", "Shuffle")}</Btn>
    </>}>
      <Title>{t("Les équipes", "The teams")}</Title>
      <TeamList g={g} scores={false} />
    </Screen>
  );
}

function Turn({ g }: P) {
  const { play, t } = usePlay();
  const team = g.teams[g.team];
  return (
    <Screen label={`${t("Manche", "Round")} ${g.round}/${E.rounds(g)}`}
      footer={<Btn onClick={() => { unlockSound(); play((d) => E.startTurn(d, Date.now())); }}>{t("Lancer le temps", "Start the clock")}</Btn>}>
      <div className="mid">
        <p>{t(`Équipe ${g.team + 1}. Le téléphone va à`, `Team ${g.team + 1}. Phone goes to`)}</p>
        <Title className="big">{team.members[team.next % team.members.length]}</Title>
        <h2>{t(...HOW[g.round - 1])}</h2>
        <p className="note">{t(`Mots restants : ${g.left.length}`, `Words left: ${g.left.length}`)}</p>
      </div>
      <TeamList g={g} />
    </Screen>
  );
}

function Play({ g }: P) {
  const { s, act, play, t } = usePlay();
  const timeUp = useCallback(() => act((d) => { if (d.game?.id === "wg") E.endTurn(d.game); }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const paused = g.paused !== null;
  return (
    <Screen label={t(...HOW[g.round - 1])} footer={paused
      ? <Btn onClick={() => { unlockSound(); play((d) => E.resume(d, Date.now())); }}>{t("Reprendre", "Resume")}</Btn>
      : <>
        <div className="two">
          <FastBtn kind="alt" onClick={() => play((d) => E.skip(d))}>{t("Passer", "Skip")}</FastBtn>
          <FastBtn kind="go" onClick={() => play((d) => E.gotIt(d))}>{t("Trouvé", "Got it")}</FastBtn>
        </div>
        <Btn kind="txt" onClick={() => play((d) => E.pause(d, Date.now()))}>{t("Pause", "Pause")}</Btn>
      </>}>
      <Clock endsAt={g.endsAt} paused={g.paused} onEnd={timeUp} />
      <div className="card fill"><p className="big" aria-live="polite">{paused ? t("Pause", "Paused") : word(g.left[0], s.lang)}</p></div>
      <p className="center">{t("Trouvés : ", "Guessed: ")}<b>{g.seen.length}</b></p>
    </Screen>
  );
}

function Recap({ g }: P) {
  const { s, play, t } = usePlay();
  const n = g.seen.filter((x) => x.ok).length;
  return (
    <Screen label={t("Fin du tour", "Turn over")} footer={<Btn onClick={() => play((d, st) => E.scoreTurn(st, d))}>{t("Valider", "Confirm")}</Btn>}>
      <Title>{t(`Équipe ${g.team + 1} : +${n}`, `Team ${g.team + 1}: +${n}`)}</Title>
      <p>{t("Une erreur ? Corrigez ici.", "Something wrong? Fix it here.")}</p>
      <div>
        {g.seen.map((x, i) => (
          <div className="set" key={x.word}>
            <b>{word(x.word, s.lang)}</b>
            <Switch on={x.ok} label={word(x.word, s.lang)} onChange={() => play((d) => { d.seen[i].ok = !d.seen[i].ok; })} />
          </div>
        ))}
      </div>
    </Screen>
  );
}

function Round({ g }: P) {
  const { play, t } = usePlay();
  return (
    <Screen label={t(...GAMES.wg.name)} footer={<Btn onClick={() => play((d) => E.startRound(d))}>{t("Continuer", "Continue")}</Btn>}>
      <Title>{t("Manche", "Round")} {g.round}</Title>
      <h2>{t(...HOW[g.round - 1])}</h2>
      <p>{t("Tous les mots reviennent dans le paquet.", "All the words go back in the deck.")}</p>
      <TeamList g={g} />
    </Screen>
  );
}

function End({ g }: P) {
  const { t } = useStore();
  const best = Math.max(...g.teams.map((x) => x.score));
  const winners = g.teams.flatMap((x, i) => (x.score === best ? [i + 1] : []));
  return (
    <Screen label={t(...GAMES.wg.name)} footer={<EndButtons />}>
      <Title>{winners.length > 1 ? t("Égalité !", "It's a tie!") : t(`L'équipe ${winners[0]} gagne`, `Team ${winners[0]} wins`)}</Title>
      <TeamList g={g} />
      <Scores />
    </Screen>
  );
}
