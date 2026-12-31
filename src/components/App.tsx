"use client";

import { BlindTestScreens } from "./BlindTestScreens";
import { Home } from "./Home";
import { RoleGameScreens } from "./RoleGameScreens";
import { Setup } from "./Setup";
import { StoreProvider, useStore } from "./store";
import { WordGameScreens } from "./WordGameScreens";

function View() {
  const { s } = useStore();
  if (s.view === "setup") return <Setup key={s.setup} />;
  if (s.view === "home" || !s.game) return <Home />;
  if (s.game.id === "wg") return <WordGameScreens g={s.game} />;
  if (s.game.id === "bt") return <BlindTestScreens g={s.game} />;
  return <RoleGameScreens g={s.game} />;
}

export const App = () => <StoreProvider><div className="app"><View /></div></StoreProvider>;
