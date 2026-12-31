"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { cover, newState, type State } from "@/lib/engine";
import type { T } from "@/lib/text";

const KEY = "gathergame-2";

type Store = {
  s: State;
  /** Runs an engine function on a copy of the state, then shows the result. */
  act: (change: (draft: State) => void) => void;
  /** Picks the text for the current language: t("Bonjour", "Hello", "مرحبا") or t(...ROLES.g). */
  t: (...text: T) => string;
};

const Context = createContext<Store | null>(null);
export const useStore = () => useContext(Context)!;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setState] = useState(newState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = newState();
    saved.lang = /^fr/i.test(navigator.language) ? 0 : /^ar/i.test(navigator.language) ? 2 : 1;
    try {
      const { cfg, ...rest } = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      Object.assign(saved, rest);
      Object.assign(saved.cfg, cfg); // a phone that saved before a game was added has no settings for it
    } catch {} // storage can be blocked: the game then lasts as long as the page
    cover(saved, Date.now());
    setState(saved);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    document.documentElement.lang = ["fr", "en", "ar"][s.lang];
    document.documentElement.dir = s.lang === 2 ? "rtl" : "ltr";
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  }, [s, loaded]);

  const act: Store["act"] = (change) =>
    setState((now) => { const draft = structuredClone(now); change(draft); return draft; });

  return <Context value={{ s, act, t: (...text) => text[s.lang] }}>{children}</Context>;
}
