"use client";

import { MIN_PLAYERS, type GameId } from "@/lib/engine";
import { GAMES } from "@/lib/text";
import { Art, Poster } from "./Art";
import { useStore } from "./store";
import { Btn, Scores } from "./ui";

export function Home() {
  const { s, act, t } = useStore();
  return <div className="home">
    <header className="hero">
      <Poster />
      <h1>Gathergame</h1>
      <p>{t("Un téléphone, une table, vos amis.", "One phone, one table, your friends.")}</p>
      <button type="button" className="lang" onClick={() => act((d) => { d.lang = d.lang ? 0 : 1; })}>{s.lang ? "Français" : "English"}</button>
    </header>
    {s.game && (
      <div className="resume">
        <Btn onClick={() => act((d) => { d.view = "play"; })}>{t("Reprendre : ", "Resume: ")}{t(...GAMES[s.game.id].name)}</Btn>
      </div>
    )}
    <nav className="games">
      {(Object.keys(GAMES) as GameId[]).map((id) => (
        <button type="button" key={id} style={{ background: GAMES[id].color }} onClick={() => act((d) => { d.setup = id; d.view = "setup"; })}>
          <Art of={GAMES[id].art} />
          <span>
            <h2>{t(...GAMES[id].name)}</h2>
            {t(...GAMES[id].pitch)}<br />
            <small>{t(`Dès ${MIN_PLAYERS[id]} joueurs`, `${MIN_PLAYERS[id]} players or more`)}</small>
          </span>
        </button>
      ))}
    </nav>
    {Object.keys(s.points).length > 0 && (
      <div className="night">
        <Scores />
        <Btn kind="txt" onClick={() => act((d) => { d.points = {}; })}>{t("Remettre les scores à zéro", "Reset scores")}</Btn>
      </div>
    )}
  </div>;
}
