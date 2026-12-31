"use client";

import * as E from "@/lib/engine";
import type { BlindTest, State } from "@/lib/engine";
import { GAMES } from "@/lib/text";
import { useStore } from "./store";
import { Btn, EndButtons, Scores, Screen, Title } from "./ui";

type P = { g: BlindTest };

function usePlay() {
  const store = useStore();
  const { t } = store;
  const play = (change: (g: BlindTest, s: State) => void) => store.act((d) => change(d.game as BlindTest, d));
  const name = (g: BlindTest, i: number) => (g.cfg.byTeam ? `${t("Équipe", "Team", "الفريق")} ${i + 1}` : g.teams[i].members[0]);
  return { ...store, play, name };
}

const SCREENS = { teams: Teams, song: Song, end: End };

export function BlindTestScreens({ g }: P) {
  const Step = SCREENS[g.step];
  return <Step key={g.step} g={g} />;
}

function Teams({ g }: P) {
  const { play, name, t } = usePlay();
  return (
    <Screen label={t(...GAMES.bt.name)} footer={<>
      <Btn onClick={() => play((d) => E.startBlindTest(d))}>{t("C'est parti", "Let's go", "هيا نبدأ")}</Btn>
      <Btn kind="alt" onClick={() => play((d, s) => E.splitTeams(s, d))}>{t("Mélanger", "Shuffle", "خلط الفرق")}</Btn>
    </>}>
      <Title>{t("Les équipes", "The teams", "الفرق")}</Title>
      <ul className="rows">
        {g.teams.map((team, i) => <li key={i}><span>{name(g, i)}<br /><em>{team.members.join(t(", ", ", ", "، "))}</em></span></li>)}
      </ul>
    </Screen>
  );
}

function Song({ g }: P) {
  const { play, name, t } = usePlay();
  const last = g.song === g.songs.length - 1;
  const parts = [["title", t("Titre", "Title", "العنوان")], ["artist", t("Artiste", "Artist", "الفنان")]] as const;
  return (
    <Screen label={t(...GAMES.bt.name)} footer={!last && <Btn kind="txt" onClick={() => play((d, s) => E.finishBlindTest(s, d))}>{t("Terminer maintenant", "Finish now", "إنهاء الآن")}</Btn>}>
      <Title>{t("Chanson", "Song", "الأغنية")} {g.song + 1}/{g.songs.length}</Title>
      <table className="board">
        <thead><tr><th scope="col">{t("Qui a trouvé ?", "Who got it?", "من عرفها؟")}</th>{parts.map(([key, label]) => <th scope="col" key={key}>{label}</th>)}<th scope="col">{t("Total", "Total", "المجموع")}</th></tr></thead>
        <tbody>
          {g.teams.map((team, i) => (
            <tr key={i}>
              <td>{name(g, i)}{g.cfg.byTeam && <small>{team.members.join(t(", ", ", ", "، "))}</small>}</td>
              {parts.map(([key, label]) => (
                <td key={key}>
                  <button type="button" className="tick" aria-pressed={g.songs[g.song][i][key]} aria-label={`${name(g, i)}, ${label}`}
                    onClick={() => play((d) => { const f = d.songs[d.song][i]; f[key] = !f[key]; })}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </button>
                </td>
              ))}
              <td className="sum">{E.total(g, i)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="two">
        <Btn kind="alt" disabled={!g.song} onClick={() => play((d) => { d.song = Math.max(0, d.song - 1); })}>{t("Précédente", "Previous", "السابقة")}</Btn>
        {last
          ? <Btn onClick={() => play((d, s) => E.finishBlindTest(s, d))}>{t("Résultats", "Results", "النتائج")}</Btn>
          : <Btn onClick={() => play((d) => { d.song = Math.min(d.songs.length - 1, d.song + 1); })}>{t("Suivante", "Next song", "التالية")}</Btn>}
      </div>
      <section>
        <h2>{t("Toutes les chansons", "All songs", "كل الأغاني")}</h2>
        <Grid g={g} onPick={(song) => play((d) => { d.song = song; })} />
      </section>
    </Screen>
  );
}

/** Every song and every score. Tapping a song number goes to that song. */
function Grid({ g, onPick }: P & { onPick?: (song: number) => void }) {
  const { name, t } = usePlay();
  return (
    <div className="scroll" tabIndex={0} role="region" aria-label={t("Toutes les chansons", "All songs", "كل الأغاني")}>
      <table className="grid">
        <thead><tr>
          <th scope="col">{t("Chanson", "Song", "الأغنية")}</th>
          {g.songs.map((_, i) => <th scope="col" key={i}>{onPick
            ? <button type="button" aria-current={i === g.song} aria-label={`${t("Chanson", "Song", "الأغنية")} ${i + 1}`} onClick={() => onPick(i)}>{i + 1}</button>
            : i + 1}</th>)}
        </tr></thead>
        <tbody>
          {g.teams.map((_, team) => (
            <tr key={team}>
              <th scope="row">{name(g, team)}</th>
              {g.songs.map((_, i) => { const n = E.pointsOn(g, i, team); return <td key={i} className={n ? undefined : "zero"}>{n || "·"}</td>; })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function End({ g }: P) {
  const { play, name, t } = usePlay();
  const table = E.ranking(g);
  const first = table.filter((x) => x.rank === 1), tie = first.length > 1;
  return (
    <Screen label={t(...GAMES.bt.name)} footer={<>
      {tie && <Btn kind="alt" onClick={() => play((d, s) => E.reopenBlindTest(s, d, true))}>{t("Départager avec une chanson", "Play a tie-breaker", "أغنية إضافية لكسر التعادل")}</Btn>}
      <EndButtons />
      <Btn kind="txt" onClick={() => play((d, s) => E.reopenBlindTest(s, d, false))}>{t("Corriger les points", "Fix a score", "تصحيح النقاط")}</Btn>
    </>}>
      <Title>{tie ? t("Égalité !", "It's a tie!", "تعادل!") : t(`${name(g, first[0].team)} gagne`, `${name(g, first[0].team)} wins`, `الفوز من نصيب ${name(g, first[0].team)}`)}</Title>
      <ul className="rows">
        {table.map((x) => (
          <li key={x.team}>
            <b className={x.rank === 1 ? "rank first" : "rank"}>{x.rank}</b>
            <span>{name(g, x.team)}{g.cfg.byTeam && <><br /><em>{g.teams[x.team].members.join(t(", ", ", ", "، "))}</em></>}</span>
            <b>{x.points}</b>
          </li>
        ))}
      </ul>
      <section><h2>{t("Toutes les chansons", "All songs", "كل الأغاني")}</h2><Grid g={g} /></section>
      <Scores />
    </Screen>
  );
}
