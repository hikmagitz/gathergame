"use client";

import { Home } from "./Home";
import { RoleGameScreens } from "./RoleGameScreens";
import { Setup } from "./Setup";
import { StoreProvider, useStore } from "./store";
import { WordGameScreens } from "./WordGameScreens";

function View() {
  const { s } = useStore();
  if (s.view === "setup") return <Setup key={s.setup} />;
  if (s.view === "play" && s.game) return s.game.id === "wg" ? <WordGameScreens g={s.game} /> : <RoleGameScreens g={s.game} />;
  return <Home />;
}

export const App = () => <StoreProvider><div className="app"><View /></div></StoreProvider>;
