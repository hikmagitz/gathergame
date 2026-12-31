"use client";

import { useRef, useState, type FormEvent } from "react";
import { addPlayer, config, maxImpostors, maxWolves, MIN_PLAYERS, movePlayerUp, removePlayer, SPECIALS, startGame, type Config } from "@/lib/engine";
import { GAMES, POWERS, ROLES, RULES } from "@/lib/text";
import { useStore } from "./store";
import { Btn, Row, Switch, Title } from "./ui";

type NumberKey = "u" | "w" | "wolves" | "mins" | "teams" | "secs" | "words" | "songs";
type FlagKey = "s" | "x" | "h" | "p" | "stray" | "three" | "byTeam";

export function Setup() {
  const { s, act, t } = useStore();
  const input = useRef<HTMLInputElement>(null);
  const [taken, setTaken] = useState("");
  const id = s.setup, n = s.players.length, missing = MIN_PLAYERS[id] - n, cfg = config(s, id);

  function add(e: FormEvent) {
    e.preventDefault();
    const name = input.current!.value.trim().replace(/\s+/g, " ");
    if (!name) return;
    if (s.players.some((p) => p.toLowerCase() === name.toLowerCase())) return setTaken(name);
    setTaken("");
    act((d) => addPlayer(d, name));
    input.current!.value = "";
    input.current!.focus();
  }

  const set = (change: Partial<Config>) => act((d) => { Object.assign(d.cfg[id], change); });
  const count = (key: NumberKey, min: number, max: number, by = 1, unit = "") => (
    <div className="step">
      <button type="button" disabled={cfg[key] - by < min} aria-label={t("Moins", "Less", "أقل")} onClick={() => set({ [key]: cfg[key] - by })}>−</button>
      <output>{cfg[key]}{unit}</output>
      <button type="button" disabled={cfg[key] + by > max} aria-label={t("Plus", "More", "أكثر")} onClick={() => set({ [key]: cfg[key] + by })}>+</button>
    </div>
  );
  const flag = (key: FlagKey, label: string, disabled = false) =>
    <Switch on={cfg[key]} label={label} disabled={disabled} onChange={() => set({ [key]: !cfg[key] })} />;

  const specials = SPECIALS.filter((r) => cfg[r]).length;
  const full = cfg.wolves + specials >= n;

  return (
    <main>
      <div className="bar"><Btn kind="txt" onClick={() => act((d) => { d.view = "home"; })}>{t("Retour", "Back", "رجوع")}</Btn></div>
      <Title>{t(...GAMES[id].name)}</Title>
      <details>
        <summary>{t("Comment jouer", "How to play", "طريقة اللعب")}</summary>
        <ol>{RULES[id].map((rule) => <li key={rule[1]}>{t(...rule)}</li>)}</ol>
      </details>

      <h2>{t("Joueurs", "Players", "اللاعبون")} ({n})</h2>
      <form onSubmit={add}>
        <input ref={input} type="text" id="new-player" maxLength={16} autoComplete="off" enterKeyHint="done" aria-label={t("Prénom", "Name", "الاسم")} placeholder={t("Prénom", "Name", "الاسم")} />
        <button>{t("Ajouter", "Add", "إضافة")}</button>
      </form>
      <p className="note" role="status">
        {taken ? t(`${taken} est déjà là. Ajoutez une initiale.`, `${taken} is already in. Add an initial.`, `الاسم ${taken} موجود من قبل. أضف حرفا للتمييز.`)
          : missing > 0 ? t(`Encore ${missing} pour commencer. Ajoutez-les dans l'ordre de la table.`, `${missing} more to start. Add them in the order you're sitting.`, `اللاعبون الناقصون للبدء: ${missing}. أضفهم حسب ترتيب جلوسكم.`)
          : t("Dans l'ordre de la table, pour passer le téléphone facilement.", "In seating order, so the phone is easy to pass.", "حسب ترتيب الجلوس، ليسهل تمرير الهاتف.")}
      </p>
      <ul className="seats">
        {s.players.map((name, i) => (
          <li key={name}>
            <span>{name}</span>
            {i > 0 && <button type="button" className="ic" aria-label={`${t("Monter", "Move up", "نقل إلى الأعلى")} ${name}`} onClick={() => act((d) => movePlayerUp(d, i))}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V4M4 9l6-6 6 6" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>}
            <button type="button" className="ic" aria-label={`${t("Retirer", "Remove", "حذف")} ${name}`} onClick={() => act((d) => removePlayer(d, i))}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
            </button>
          </li>
        ))}
      </ul>

      {missing <= 0 && <div>
        {id === "uc" && <>
          <Row title={t(...ROLES.u)} note={t("Un mot proche", "A similar word", "كلمة قريبة")}>{count("u", cfg.w ? 0 : 1, maxImpostors(n) - cfg.w)}</Row>
          <Row title={t(...ROLES.w)} note={t("Aucun mot", "No word at all", "بدون كلمة")}>{count("w", cfg.u ? 0 : 1, maxImpostors(n) - cfg.u)}</Row>
        </>}
        {id === "wg" && <>
          <Row title={t("Équipes", "Teams", "الفرق")}>{count("teams", 2, Math.min(4, Math.floor(n / 2)))}</Row>
          <Row title={t("Temps par tour", "Time per turn", "وقت كل دور")}>{count("secs", 30, 90, 15, t(" s", " s", " ث"))}</Row>
          <Row title={t("Mots", "Words", "الكلمات")}>{count("words", 10, 60, 10)}</Row>
          <Row title={t("Trois manches", "Three rounds", "ثلاث جولات")} note={t("Décrire, un mot, mimer", "Describe, one word, mime", "وصف، كلمة واحدة، تمثيل")}>{flag("three", t("Trois manches", "Three rounds", "ثلاث جولات"))}</Row>
        </>}
        {id === "bt" && <>
          <Row title={t("Chansons", "Songs", "الأغاني")}>{count("songs", 5, 50, 5)}</Row>
          {n >= 4 && <Row title={t("En équipes", "In teams", "لعب بالفرق")} note={t("Sinon, chacun joue pour soi", "Otherwise everyone plays solo", "وإلا يلعب كل واحد لنفسه")}>{flag("byTeam", t("En équipes", "In teams", "لعب بالفرق"))}</Row>}
          {n >= 4 && cfg.byTeam && <Row title={t("Équipes", "Teams", "الفرق")}>{count("teams", 2, Math.min(6, Math.floor(n / 2)))}</Row>}
        </>}
        {(id === "ww" || id === "mix") && <>
          <Row title={t("Loups-garous", "Werewolves", "المستذئبون")}>{count("wolves", 1, Math.min(maxWolves(n), n - specials))}</Row>
          {SPECIALS.map((r) => <Row key={r} title={t(...ROLES[r])} note={t(...POWERS[r]!)}>{flag(r, t(...ROLES[r]), full && !cfg[r])}</Row>)}
          {id === "mix" && <Row title={t("L'Égaré", "The Stray", "التائه")} note={t("Un innocent reçoit un mot proche", "One innocent gets a similar word", "بريء يحصل على كلمة قريبة")}>{flag("stray", t("L'Égaré", "The Stray", "التائه"))}</Row>}
          <Row title={t("Débat", "Discussion", "النقاش")} note={t("Minuteur facultatif", "Optional timer", "مؤقت اختياري")}>{count("mins", 1, 10, 1, t(" min", " min", " د"))}</Row>
        </>}
      </div>}
      <div className="push"><Btn disabled={missing > 0} onClick={() => act((d) => startGame(d, id))}>{t("Commencer", "Start", "ابدأ")}</Btn></div>
    </main>
  );
}
