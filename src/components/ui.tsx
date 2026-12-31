"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cover, type RoleGame } from "@/lib/engine";
import { ROLES } from "@/lib/text";
import { Art } from "./Art";
import { useStore } from "./store";

let quietUntil = 0;

/** Ignores a second tap that lands on the next screen, which could reveal someone's card. */
export function Btn({ onClick, kind = "go", disabled, children }: { onClick: () => void; kind?: "go" | "alt" | "txt"; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" className={kind} disabled={disabled} onClick={() => {
      if (Date.now() < quietUntil) return;
      quietUntil = Date.now() + 350;
      onClick();
    }}>{children}</button>
  );
}

/** For repeated quick taps, such as words found in the timed game. */
export const FastBtn = ({ onClick, kind, children }: { onClick: () => void; kind: string; children: ReactNode }) =>
  <button type="button" className={kind} onClick={onClick}>{children}</button>;

/** Page title. Takes focus when a screen opens, so screen readers announce it. */
export function Title({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { window.scrollTo(0, 0); ref.current?.focus({ preventScroll: true }); }, []);
  return <h1 ref={ref} tabIndex={-1} className={className}>{children}</h1>;
}

export function Screen({ label, children, footer }: { label: string; children: ReactNode; footer?: ReactNode }) {
  const { s, act, t } = useStore();
  const [leaving, setLeaving] = useState(false);
  const over = s.game?.step === "end";
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <main>
      <div className="bar">
        <span>{label}</span>
        <Btn kind="txt" onClick={() => {
          if (over) act((d) => { d.game = null; d.view = "home"; });
          else { act((d) => cover(d, Date.now())); setLeaving(true); }
        }}>{t("Quitter", "Quit", "خروج")}</Btn>
      </div>
      {children}
      {footer && <div className="push">{footer}</div>}
      {leaving && (
        <Veil footer={<>
          <Btn onClick={() => setLeaving(false)}>{t("Continuer à jouer", "Keep playing", "مواصلة اللعب")}</Btn>
          <Btn kind="alt" onClick={() => act((d) => { d.view = "home"; })}>{t("Quitter", "Leave", "خروج")}</Btn>
        </>}>
          <div className="mid">
            <Title>{t("Quitter la partie ?", "Leave this game?", "هل تريد مغادرة اللعبة؟")}</Title>
            <p>{t("Vous pourrez la reprendre depuis l'accueil.", "You can pick it up again from the home screen.", "يمكنك متابعتها لاحقا من الشاشة الرئيسية.")}</p>
          </div>
        </Veil>
      )}
    </main>
  );
}

export const Veil = ({ children, footer }: { children: ReactNode; footer: ReactNode }) =>
  <div className="veil" role="dialog" aria-modal="true"><main>{children}<div className="push">{footer}</div></main></div>;

export function PassTo({ name, intro }: { name: string; intro?: string }) {
  const { t } = useStore();
  return (
    <div className="mid">
      <p>{intro ?? t("Passez le téléphone à", "Pass the phone to", "مرر الهاتف إلى")}</p>
      <Title className="big">{name}</Title>
      <p className="note">{t("Les autres ne regardent pas.", "Everyone else looks away.", "على الآخرين ألا ينظروا.")}</p>
    </div>
  );
}

export function Picker({ g, ids, value, onPick }: { g: RoleGame; ids: number[]; value: number | null; onPick: (i: number | null) => void }) {
  return (
    <ul className="pick">
      {ids.map((i) => (
        <li key={i}><button type="button" aria-pressed={value === i} onClick={() => onPick(value === i ? null : i)}>{g.players[i].name}</button></li>
      ))}
    </ul>
  );
}

export function People({ g, ids, outs }: { g: RoleGame; ids: number[]; outs?: boolean }) {
  const { t } = useStore();
  return (
    <ul className="rows">
      {ids.map((i) => {
        const p = g.players[i];
        return <li key={i}><Art of={p.role} /><span>{p.name}</span><em>{t(...ROLES[p.role])}{outs && !p.alive && t(", éliminé", ", out", "، خارج اللعبة")}</em></li>;
      })}
    </ul>
  );
}

export const Switch = ({ on, label, onChange, disabled }: { on: boolean; label: string; onChange: () => void; disabled?: boolean }) =>
  <button type="button" className="sw" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onChange} />;

export const Row = ({ title, note, children }: { title: string; note?: string; children?: ReactNode }) =>
  <div className="set"><div><b>{title}</b>{note && <small>{note}</small>}</div>{children}</div>;

export function Scores() {
  const { s, t } = useStore();
  const rows = Object.entries(s.points).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return null;
  return (
    <section>
      <h2>{t("Scores de la soirée", "Tonight's scores", "نقاط السهرة")}</h2>
      <ul className="rows">{rows.map(([name, n]) => <li key={name}><span>{name}</span><b>{n}</b></li>)}</ul>
    </section>
  );
}

export function EndButtons() {
  const { act, t } = useStore();
  return <>
    <Btn onClick={() => act((d) => { d.view = "setup"; d.setup = d.game!.id; d.game = null; })}>{t("Rejouer", "Play again", "لعب مرة أخرى")}</Btn>
    <Btn kind="alt" onClick={() => act((d) => { d.view = "home"; d.game = null; })}>{t("Changer de jeu", "Change game", "تغيير اللعبة")}</Btn>
  </>;
}

/* ---------- clock ---------- */

let audio: AudioContext | undefined;

/** Phones only allow sound after a tap, so call this from the button that starts a clock. */
export function unlockSound() {
  try { audio ??= new AudioContext(); void audio.resume(); } catch {}
}

function beep() {
  if (!audio) return;
  for (const delay of [0, 0.25, 0.5]) {
    const tone = audio.createOscillator(), volume = audio.createGain();
    tone.frequency.value = 660;
    volume.gain.value = 0.25;
    tone.connect(volume).connect(audio.destination);
    tone.start(audio.currentTime + delay);
    tone.stop(audio.currentTime + delay + 0.15);
  }
}

export function Clock({ endsAt, paused = null, onEnd }: { endsAt: number; paused?: number | null; onEnd?: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const finished = useRef(endsAt <= now);
  useEffect(() => {
    if (paused !== null) return;
    const id = setInterval(() => {
      setNow(Date.now());
      if (Date.now() < endsAt || finished.current) return;
      finished.current = true;
      beep();
      onEnd?.();
    }, 200);
    return () => clearInterval(id);
  }, [endsAt, paused, onEnd]);
  const left = Math.max(0, Math.ceil((paused ?? endsAt - now) / 1000));
  return <p className="clock" role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</p>;
}
