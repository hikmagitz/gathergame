"use client";

import { useState, type FormEvent } from "react";
import * as E from "@/lib/engine";
import type { RoleGame, State, Winner } from "@/lib/engine";
import { GAMES, POWERS, ROLES, type T } from "@/lib/text";
import { theme, word } from "@/lib/words";
import { Art } from "./Art";
import { useStore } from "./store";
import { Btn, Clock, EndButtons, PassTo, People, Picker, Row, Scores, Screen, Switch, Title, unlockSound, Veil } from "./ui";

type P = { g: RoleGame };

/** Like act, with the running game already narrowed to this kind. */
function usePlay() {
  const store = useStore();
  const play = (change: (g: RoleGame, s: State) => void) => store.act((d) => change(d.game as RoleGame, d));
  return { ...store, play };
}

const SCREENS = { deal: Deal, day: Day, vote: Vote, out: Out, night: Night, wake: Wake, dawn: Dawn, hunter: Hunter, end: End };

export function RoleGameScreens({ g }: P) {
  const Step = SCREENS[g.step];
  // The key gives every player and every step a fresh screen: no leftover selection.
  return <Step key={[g.step, g.day, g.turn, g.open, g.acted].join()} g={g} />;
}

/* ---------- private cards ---------- */

function DayWord({ g, me }: P & { me: number }) {
  const { s, t } = useStore();
  const mine = E.wordOf(g, me);
  return mine
    ? <p>{t("Mot du jour : ", "Today's word: ", "كلمة اليوم: ")}<b>{word(mine, s.lang)}</b></p>
    : <p>{t("Thème du mot : ", "The word's theme: ", "موضوع الكلمة: ")}<b>{theme(g.words![0], s.lang)}</b></p>;
}

function useList() {
  const { t } = useStore();
  return (names: string[]) => names.length < 2 ? names.join("") : names.slice(0, -1).join(t(", ", ", ", "، ")) + t(" et ", " and ", " و") + names.at(-1);
}

function SecretCard({ g, me }: P & { me: number }) {
  const { s, t } = useStore();
  const list = useList();
  const { role } = g.players[me];
  if (g.id === "uc") {
    const mine = E.wordOf(g, me);
    return (
      <div className="card">
        <p>{mine ? t("Votre mot", "Your word", "كلمتك") : t("Vous êtes", "You are", "دورك")}</p>
        <Title className="big">{mine ? word(mine, s.lang) : t(...ROLES.w)}</Title>
        <p>{mine
          ? t("Ne le dites pas. C'est peut-être vous, l'intrus.", "Keep it secret. You might be the odd one out.", "لا تكشفها لأحد. قد تكون أنت المختلف.")
          : t("Vous n'avez pas de mot. Écoutez et bluffez.", "You have no word. Listen and bluff.", "ليست لديك كلمة. استمع جيدا وتظاهر بأنك تعرفها.")}</p>
      </div>
    );
  }
  const pack = E.otherWolves(g, me);
  return (
    <div className="card">
      <Art of={role} />
      <p>{t("Vous êtes", "You are", "دورك")}</p>
      <Title className="big">{t(...ROLES[role])}</Title>
      <p>{t(...POWERS[role]!)}</p>
      {role === "g" && <p><b>{pack.length ? t("Avec vous : ", "With you: ", "معك: ") + list(pack) : t("Vous êtes le seul loup.", "You are the only wolf.", "أنت الذئب الوحيد.")}</b></p>}
      {g.id === "mix" && <DayWord g={g} me={me} />}
    </div>
  );
}

function Deal({ g }: P) {
  const { play, t } = usePlay();
  const me = g.queue[g.turn], label = `${t("Cartes", "Cards", "البطاقات")} ${g.turn + 1}/${g.queue.length}`;
  if (!g.open) return (
    <Screen label={label} footer={<Btn onClick={() => play((d) => { d.open = true; })}>{t("Voir ma carte", "Show my card", "إظهار بطاقتي")}</Btn>}>
      <PassTo name={g.players[me].name} />
    </Screen>
  );
  return (
    <Screen label={label} footer={<Btn onClick={() => play((d) => E.nextCard(d))}>{t("J'ai vu, cacher", "Got it, hide", "رأيتها، إخفاء")}</Btn>}>
      <div className="mid stretch"><SecretCard g={g} me={me} /></div>
    </Screen>
  );
}

/** Lets someone who forgot their word look at it again during the day. */
function CheckCard({ g, onClose }: P & { onClose: () => void }) {
  const { t } = useStore();
  const [me, setMe] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  return (
    <Veil key={`${me}${shown}`} footer={<>
      {me !== null && !shown && <Btn onClick={() => setShown(true)}>{t("Voir ma carte", "Show my card", "إظهار بطاقتي")}</Btn>}
      <Btn kind={shown ? "go" : "alt"} onClick={onClose}>{t("Fermer", "Close", "إغلاق")}</Btn>
    </>}>
      {me === null ? <><Title>{t("Qui regarde ?", "Who is looking?", "من يريد أن يرى بطاقته؟")}</Title><Picker g={g} ids={E.alive(g)} value={null} onPick={setMe} /></>
        : shown ? <div className="mid stretch"><SecretCard g={g} me={me} /></div>
        : <PassTo name={g.players[me].name} />}
    </Veil>
  );
}

/* ---------- day ---------- */

function Day({ g }: P) {
  const { play, t } = usePlay();
  const [checking, setChecking] = useState(false);
  const clues = g.id !== "ww";
  return (
    <Screen label={`${g.id === "uc" ? t("Tour", "Round", "الجولة") : t("Jour", "Day", "اليوم")} ${g.day}`} footer={<>
      <Btn onClick={() => play((d) => { d.step = "vote"; })}>{t("Passer au vote", "Go to the vote", "الانتقال إلى التصويت")}</Btn>
      <Btn kind="alt" onClick={() => setChecking(true)}>{t("Revoir ma carte", "Check my card again", "رؤية بطاقتي من جديد")}</Btn>
    </>}>
      <Title>{clues ? t("Un indice d'un seul mot chacun", "One-word clue each", "تلميح من كلمة واحدة لكل لاعب") : t("Le village débat", "The village debates", "القرية تتناقش")}</Title>
      <p>{clues
        ? t("Commencez par la première personne, puis débattez et votez.", "Start with the first person, then discuss and vote.", "ابدؤوا بأول اسم، ثم تناقشوا وصوتوا.")
        : t("Qui ment ? La première personne ouvre le débat.", "Who is lying? The first person opens the debate.", "من يكذب؟ صاحب أول اسم يفتتح النقاش.")}</p>
      <ul className="order">{g.order.map((i) => <li key={i}>{g.players[i].name}</li>)}</ul>
      {g.id !== "uc" && (g.timerEnd
        ? <Clock endsAt={g.timerEnd} />
        : <Btn kind="alt" onClick={() => { unlockSound(); play((d) => { d.timerEnd = Date.now() + d.cfg.mins * 60000; }); }}>
            {t(`Lancer le minuteur (${g.cfg.mins} min)`, `Start the timer (${g.cfg.mins} min)`, `تشغيل المؤقت (${g.cfg.mins} د)`)}
          </Btn>)}
      {checking && <CheckCard g={g} onClose={() => setChecking(false)} />}
    </Screen>
  );
}

function Vote({ g }: P) {
  const { play, t } = usePlay();
  const [who, setWho] = useState<number | null>(null);
  return (
    <Screen label={t("Vote", "Vote", "التصويت")} footer={<>
      <Btn disabled={who === null} onClick={() => play((d, s) => E.voteOut(s, d, who))}>
        {who === null ? t("Choisissez un nom", "Pick a name", "اختر اسما") : `${t("Éliminer", "Vote out", "إقصاء")} ${g.players[who].name}`}
      </Btn>
      <Btn kind="alt" onClick={() => play((d, s) => E.voteOut(s, d, null))}>{t("Égalité, personne ne sort", "Tie, nobody goes", "تعادل، لا أحد يخرج")}</Btn>
      <Btn kind="txt" onClick={() => play((d) => { d.step = "day"; })}>{t("Retour au débat", "Back to the discussion", "العودة إلى النقاش")}</Btn>
    </>}>
      <Title>{t("Qui est éliminé ?", "Who is voted out?", "من سيتم إقصاؤه؟")}</Title>
      <p>{t("Comptez jusqu'à trois et pointez quelqu'un du doigt. Touchez le nom le plus désigné.", "Count to three and point at someone. Tap whoever got the most fingers.", "عدوا إلى ثلاثة ثم ليشر كل واحد إلى شخص. اضغط على الاسم الذي أشار إليه الأغلبية.")}</p>
      <Picker g={g} ids={E.alive(g)} value={who} onPick={setWho} />
    </Screen>
  );
}

function Out({ g }: P) {
  const { s, play, t } = usePlay();
  const p = g.players[g.out!], guessing = E.canGuess(g);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = String(new FormData(e.currentTarget).get("guess")).trim();
    if (text) play((d, st) => E.guessWord(st, d, text));
  }
  return (
    <Screen label={t("Vote", "Vote", "التصويت")} footer={guessing
      ? <Btn kind="alt" onClick={() => play((d, st) => E.guessWord(st, d, ""))}>{t("Ne pas deviner", "Skip the guess", "تخطي التخمين")}</Btn>
      : <Btn onClick={() => play((d, st) => E.proceed(st, d))}>{t("Continuer", "Continue", "متابعة")}</Btn>}>
      <div className="card">
        <Art of={p.role} />
        <p>{p.name} {t("était", "was", ": الدور الحقيقي")}</p>
        <Title className="big">{t(...ROLES[p.role])}</Title>
      </div>
      {guessing && <>
        <div>
          <h2>{t("Dernière chance", "One last chance", "فرصة أخيرة")}</h2>
          <p>{p.name}{g.id === "uc"
            ? t(", quel est le mot des civils ?", ", what is the civilians' word?", "، ما هي كلمة المدنيين؟")
            : t(", quel est le mot du village ?", ", what is the village's word?", "، ما هي كلمة القرية؟")}</p>
        </div>
        <form onSubmit={submit}>
          <input type="text" id="guess" name="guess" autoComplete="off" autoCapitalize="off" enterKeyHint="done" aria-label={t("Votre réponse", "Your answer", "إجابتك")} />
          <button>{t("Valider", "Guess", "تأكيد")}</button>
        </form>
      </>}
      {g.guess && <p><b>« {g.guess} »</b> {t("n'est pas le bon mot.", "is not the word.", "ليست الكلمة الصحيحة.")}</p>}
      {g.id === "mix" && !guessing && (
        <p>
          {t("Le mot était", "The word was", "كانت الكلمة")} <b>{word(g.words![0], s.lang)}</b>.
          {g.stray !== null && <> {t("L'Égaré était", "The Stray was", "وكان التائه")} <b>{g.players[g.stray].name}</b>{t(", avec", ", with", "، وكلمته")} <b>{word(g.words![1], s.lang)}</b>.</>}
        </p>
      )}
    </Screen>
  );
}

/* ---------- night ---------- */

const QUESTIONS: Partial<Record<E.Role, T>> = {
  g: ["Qui dévorer cette nuit ?", "Who do you eat tonight?", "من ستلتهم هذه الليلة؟"],
  s: ["Quel rôle découvrir ?", "Whose role do you want to see?", "دور من تريد أن تعرف؟"],
  p: ["Qui protéger cette nuit ?", "Who do you protect tonight?", "من ستحمي هذه الليلة؟"],
  x: ["Utiliser vos potions ?", "Use your potions?", "هل تستعمل جرعاتك؟"],
};
const SUSPECT: T = ["Qui soupçonnez-vous ?", "Who do you suspect?", "في من تشك؟"];

function Night({ g }: P) {
  const { play, t } = usePlay();
  const list = useList();
  const [who, setWho] = useState<number | null>(null);
  const [save, setSave] = useState(false);
  const me = g.queue[g.turn], { name, role } = g.players[me], night = g.night!;
  const label = `${t("Nuit", "Night", "الليلة")} ${g.turn + 1}/${g.queue.length}`;

  if (!g.open) return (
    <Screen label={label} footer={<Btn onClick={() => play((d) => { d.open = true; })}>{t("C'est moi", "That's me", "هذا أنا")}</Btn>}>
      <PassTo name={name} intro={g.turn ? undefined : t("La nuit tombe. Passez le téléphone à", "Night falls. Pass the phone to", "حل الليل. مرر الهاتف إلى")} />
    </Screen>
  );

  if (g.acted) return (
    <Screen label={label} footer={<Btn onClick={() => play((d) => E.nightNext(d))}>{t("Cacher et passer", "Hide and pass on", "إخفاء وتمرير")}</Btn>}>
      <div className="mid stretch"><div className="card">
        {role === "s" && night.seen !== null
          ? <><p>{g.players[night.seen].name} {t("est", "is", ": الدور الحقيقي")}</p><Title className="big">{t(...ROLES[g.players[night.seen].role])}</Title></>
          : <Title className="big">{t("C'est noté", "Noted", "تم التسجيل")}</Title>}
        {g.id === "mix" && <DayWord g={g} me={me} />}
      </div></div>
    </Screen>
  );

  const others = E.alive(g).filter((i) => i !== me);
  const choices = role === "g" ? others.filter((i) => g.players[i].role !== "g")
    : role === "p" ? E.alive(g).filter((i) => i !== g.lastGuarded)
    : role === "x" && !g.deathPotion ? [] : others;
  const pack = E.otherWolves(g, me);
  return (
    <Screen label={label} footer={<Btn disabled={who === null && role !== "x"} onClick={() => play((d) => E.nightAct(d, who, save))}>{t("Valider", "Confirm", "تأكيد")}</Btn>}>
      <p>{t("Vous êtes", "You are", "دورك")} <b>{t(...ROLES[role])}</b></p>
      <Title>{t(...(QUESTIONS[role] ?? SUSPECT))}</Title>
      {role === "g" && pack.length > 0 && <p className="note">
        {t("Loups avec vous : ", "Wolves with you: ", "الذئاب معك: ")}{list(pack)}.
        {night.picks.length > 0 && <> {t("Déjà choisi : ", "Already picked: ", "تم اختيار: ")}{list(night.picks.map((i) => g.players[i].name))}.</>}
      </p>}
      {role === "x" && <div>
        <Row title={t("Potion de vie", "Life potion", "جرعة الحياة")} note={g.lifePotion ? t("Sauve la personne attaquée cette nuit", "Saves whoever is attacked tonight", "تنقذ من يهاجم هذه الليلة") : t("Déjà utilisée", "Already used", "استعملت من قبل")}>
          {g.lifePotion && <Switch on={save} label={t("Potion de vie", "Life potion", "جرعة الحياة")} onChange={() => setSave(!save)} />}
        </Row>
        <Row title={t("Potion de mort", "Death potion", "جرعة الموت")} note={g.deathPotion ? t("Facultatif : touchez un nom", "Optional: tap a name", "اختياري: اضغط على اسم") : t("Déjà utilisée", "Already used", "استعملت من قبل")} />
      </div>}
      <Picker g={g} ids={choices} value={who} onPick={setWho} />
    </Screen>
  );
}

function Wake() {
  const { play, t } = usePlay();
  return (
    <Screen label={t("Nuit", "Night", "الليلة")} footer={<Btn onClick={() => play((d) => E.dawn(d))}>{t("Découvrir la nuit", "See what happened", "معرفة ما حدث")}</Btn>}>
      <div className="mid">
        <Art of="v" />
        <Title>{t("Le village se réveille", "The village wakes up", "القرية تستيقظ")}</Title>
        <p>{t("Posez le téléphone au milieu de la table.", "Put the phone in the middle of the table.", "ضع الهاتف في وسط الطاولة.")}</p>
      </div>
    </Screen>
  );
}

function Dawn({ g }: P) {
  const { play, t } = usePlay();
  const titles: T[] = [["Personne n'est mort", "Nobody died", "لم يمت أحد"], ["Un mort cette nuit", "One died last night", "مات شخص هذه الليلة"], ["Deux morts cette nuit", "Two died last night", "مات شخصان هذه الليلة"]];
  return (
    <Screen label={t("Aube", "Dawn", "الفجر")} footer={<Btn onClick={() => play((d, s) => E.proceed(s, d))}>{t("Continuer", "Continue", "متابعة")}</Btn>}>
      <Title>{t(...titles[g.dead.length])}</Title>
      {g.dead.length ? <People g={g} ids={g.dead} /> : <div className="mid"><Art of="v" /></div>}
      {g.suspect !== null && <p>{t("Le plus soupçonné cette nuit : ", "Most suspected last night: ", "الأكثر إثارة للشك الليلة الماضية: ")}<b>{g.players[g.suspect].name}</b>.</p>}
    </Screen>
  );
}

function Hunter({ g }: P) {
  const { play, t } = usePlay();
  const [who, setWho] = useState<number | null>(null);
  return (
    <Screen label={t(...ROLES.h)} footer={<Btn disabled={who === null} onClick={() => play((d, s) => E.shoot(s, d, who!))}>{t("Tirer", "Shoot", "إطلاق النار")}</Btn>}>
      <div className="lone"><Art of="h" /></div>
      <Title>{g.players[g.hunter!].name}{t(", qui emportez-vous ?", ", who do you take with you?", "، من ستأخذ معك؟")}</Title>
      <Picker g={g} ids={E.alive(g)} value={who} onPick={setWho} />
    </Screen>
  );
}

const WINNERS: Record<Winner, { art: string; text: T }> = {
  civilians: { art: "c", text: ["Les civils gagnent", "The civilians win", "فاز المدنيون"] },
  impostors: { art: "u", text: ["Les intrus gagnent", "The impostors win", "فاز الدخلاء"] },
  white: { art: "w", text: ["Mr White a deviné le mot", "Mr White guessed the word", "السيد وايت خمن الكلمة"] },
  village: { art: "v", text: ["Le village gagne", "The village wins", "فازت القرية"] },
  wolves: { art: "g", text: ["Les loups gagnent", "The wolves win", "فازت الذئاب"] },
  nobody: { art: "g", text: ["Plus aucun survivant", "Nobody survived", "لم ينج أحد"] },
};

function End({ g }: P) {
  const { s, t } = useStore();
  const { art, text } = WINNERS[g.winner!];
  return (
    <Screen label={t(...GAMES[g.id].name)} footer={<EndButtons />}>
      <div className="card">
        <Art of={art} />
        <Title className="big">{t(...text)}</Title>
        {g.id === "uc" && <p>{t("Civils : ", "Civilians: ", "المدنيون: ")}<b>{word(g.words![0], s.lang)}</b><br />{t("Undercover : ", "Undercover: ", "المتخفي: ")}<b>{word(g.words![1], s.lang)}</b></p>}
        {g.id === "mix" && <p>{t("Dernier mot : ", "Last word: ", "آخر كلمة: ")}<b>{word(g.words![0], s.lang)}</b></p>}
      </div>
      <People g={g} ids={g.players.map((_, i) => i)} outs />
      <Scores />
    </Screen>
  );
}
