import { LANGS, PAIRS, word, type Lang, type WordRef } from "./words.ts";

/*
 * All the rules live here, without any React. Every function changes the state
 * it is given: the UI hands over a copy (see components/store.tsx).
 */

export type GameId = "uc" | "ww" | "mix" | "wg" | "bt";
/** c civilian, u undercover, w Mr White, v villager, g werewolf, s seer, x witch, h hunter, p guard */
export type Role = "c" | "u" | "w" | "v" | "g" | "s" | "x" | "h" | "p";
export type Special = "s" | "x" | "h" | "p";
export const SPECIALS: Special[] = ["s", "x", "h", "p"];

export type Config = {
  u: number; w: number;
  wolves: number; s: boolean; x: boolean; h: boolean; p: boolean; stray: boolean; mins: number;
  teams: number; secs: number; words: number; three: boolean;
  byTeam: boolean; songs: number;
};

export type Player = { name: string; role: Role; alive: boolean };

export type Night = {
  /** what the last wolf chose, null if no wolf has played yet */
  target: number | null;
  picks: number[];
  guarded: number | null;
  poisoned: number | null;
  saved: boolean;
  seen: number | null;
  suspects: Record<number, number>;
};

export type Winner = "civilians" | "impostors" | "white" | "village" | "wolves" | "nobody";

export type RoleGame = {
  id: "uc" | "ww" | "mix";
  cfg: Config;
  step: "deal" | "day" | "vote" | "out" | "night" | "wake" | "dawn" | "hunter" | "end";
  players: Player[];
  day: number;
  /** position in `queue`, the order in which the phone goes round */
  turn: number;
  queue: number[];
  /** the player holding the phone has uncovered it */
  open: boolean;
  acted: boolean;
  /** [the common word, the similar one] */
  words: [WordRef, WordRef] | null;
  stray: number | null;
  order: number[];
  timerEnd: number | null;
  out: number | null;
  guess: string | null;
  hunter: number | null;
  after: "day" | "night";
  night: Night | null;
  dead: number[];
  suspect: number | null;
  lastGuarded: number | null;
  lifePotion: boolean;
  deathPotion: boolean;
  winner: Winner | null;
};

export type Team = { members: string[]; score: number; next: number };
export type WordGame = {
  id: "wg";
  cfg: Config;
  step: "teams" | "turn" | "play" | "recap" | "round" | "end";
  teams: Team[];
  team: number;
  round: number;
  deck: WordRef[];
  left: WordRef[];
  seen: { word: WordRef; ok: boolean }[];
  endsAt: number;
  /** milliseconds left while paused, null while running */
  paused: number | null;
};

/** Points one side scored on one song. */
export type Found = { title: boolean; artist: boolean };
export type BlindTest = {
  id: "bt";
  cfg: Config;
  step: "teams" | "song" | "end";
  /** Playing solo is simply teams of one. */
  teams: Team[];
  /** songs[song][team] */
  songs: Found[][];
  song: number;
};

export type State = {
  lang: Lang;
  players: string[];
  cfg: Record<GameId, Partial<Config>>;
  used: string[];
  points: Record<string, number>;
  view: "home" | "setup" | "play";
  setup: GameId;
  game: RoleGame | WordGame | BlindTest | null;
};

export const newState = (): State => ({
  lang: 1, players: [], cfg: { uc: {}, ww: {}, mix: {}, wg: {}, bt: {} }, used: [], points: {}, view: "home", setup: "uc", game: null,
});

export const MIN_PLAYERS: Record<GameId, number> = { uc: 3, ww: 5, mix: 4, wg: 4, bt: 2 };

/* ---------- helpers ---------- */

const pick = (n: number) => Math.floor(Math.random() * n);
const coin = () => pick(2);

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Same people, same seating order, starting from someone at random. */
function rotate(list: number[]) {
  const k = pick(list.length);
  return [...list.slice(k), ...list.slice(0, k)];
}

/** Draws pairs that have not been played yet, and starts over once all have been. */
function draw(s: State, n: number) {
  let fresh = PAIRS.filter((p) => !s.used.includes(p));
  if (fresh.length < n) { s.used = []; fresh = PAIRS; }
  const drawn = shuffle(fresh).slice(0, n);
  s.used.push(...drawn);
  return drawn;
}

function drawWords(s: State): [WordRef, WordRef] {
  const [p] = draw(s, 1), side = coin();
  return [`${p}.${side}`, `${p}.${1 - side}`];
}

/* ---------- settings ---------- */

export const maxImpostors = (n: number) => Math.max(1, Math.floor((n - 1) / 2));
export const maxWolves = (n: number) => Math.max(1, Math.floor((n - 1) / 3));

/** Recommended settings for this number of players, overridden by what was chosen. */
export function config(s: State, id: GameId): Config {
  const n = s.players.length, ww = id === "ww";
  return {
    u: n >= 10 ? 3 : n >= 7 ? 2 : 1, w: n >= 5 ? 1 : 0,
    wolves: n >= 12 ? 3 : n >= 8 ? 2 : 1,
    s: ww || n >= 6, x: ww && n >= 6, h: ww && n >= 7, p: ww && n >= 9,
    stray: n >= 5, mins: 3,
    teams: 2, secs: 60, words: 30, three: true,
    byTeam: false, songs: 20,
    ...s.cfg[id],
  };
}

function resetCounts(s: State) {
  s.cfg.uc = {};
  for (const id of ["ww", "mix"] as const) s.cfg[id] = s.cfg[id].mins ? { mins: s.cfg[id].mins } : {};
  delete s.cfg.wg.teams;
  s.cfg.bt = s.cfg.bt.songs ? { songs: s.cfg.bt.songs } : {};
}

export function addPlayer(s: State, name: string) {
  s.players.push(name);
  resetCounts(s);
}

export function removePlayer(s: State, i: number) {
  s.players.splice(i, 1);
  resetCounts(s);
}

export function movePlayerUp(s: State, i: number) {
  [s.players[i - 1], s.players[i]] = [s.players[i], s.players[i - 1]];
}

/* ---------- hidden role games ---------- */

export function startGame(s: State, id: GameId) {
  const cfg = config(s, id);
  s.view = "play";
  if (id === "wg") {
    s.game = {
      id, cfg, step: "teams", teams: [], team: 0, round: 1, left: [], seen: [], endsAt: 0, paused: null,
      deck: draw(s, cfg.words).map((p) => `${p}.${coin()}`),
    };
    splitTeams(s, s.game);
    return;
  }
  if (id === "bt") {
    const g: BlindTest = { id, cfg, step: "teams", teams: [], songs: [], song: 0 };
    s.game = g;
    if (cfg.byTeam) splitTeams(s, g);
    else { g.teams = s.players.map((name) => ({ members: [name], score: 0, next: 0 })); startBlindTest(g); }
    return;
  }
  const n = s.players.length;
  const roles: Role[] = id === "uc"
    ? [...Array<Role>(cfg.u).fill("u"), ...Array<Role>(cfg.w).fill("w")]
    : [...Array<Role>(cfg.wolves).fill("g"), ...SPECIALS.filter((r) => cfg[r])].slice(0, n);
  while (roles.length < n) roles.push(id === "uc" ? "c" : "v");
  const dealt = shuffle(roles);
  const g: RoleGame = {
    id, cfg, step: "deal", players: s.players.map((name, i) => ({ name, role: dealt[i], alive: true })),
    day: id === "ww" ? 0 : 1, turn: 0, // werewolf opens with a night, before the first day
    queue: s.players.map((_, i) => i), open: false, acted: false,
    words: null, stray: null, order: [], timerEnd: null, out: null, guess: null, hunter: null, after: "day",
    night: null, dead: [], suspect: null, lastGuarded: null, lifePotion: true, deathPotion: true, winner: null,
  };
  s.game = g;
  if (id !== "ww") newWords(s, g);
}

export const alive = (g: RoleGame) => g.players.flatMap((p, i) => (p.alive ? [i] : []));

export const otherWolves = (g: RoleGame, me: number) =>
  g.players.filter((p, i) => i !== me && p.role === "g").map((p) => p.name);

function newWords(s: State, g: RoleGame) {
  g.words = drawWords(s);
  if (g.id !== "mix") return;
  const innocent = alive(g).filter((i) => g.players[i].role !== "g");
  g.stray = g.cfg.stray && innocent.length > 2 ? innocent[pick(innocent.length)] : null;
}

/** The word a player sees, or null for Mr White and the wolves. */
export function wordOf(g: RoleGame, i: number): WordRef | null {
  const { role } = g.players[i];
  if (!g.words || role === "w" || role === "g") return null;
  return g.words[role === "u" || g.stray === i ? 1 : 0];
}

export function nextCard(g: RoleGame) {
  g.open = false;
  g.turn++;
  if (g.turn < g.queue.length) return;
  if (g.id === "ww") startNight(g);
  else startDay(g);
}

function startDay(g: RoleGame) {
  g.step = "day";
  g.timerEnd = null;
  // Mr White never opens: there would be nothing to bluff from.
  do g.order = rotate(alive(g)); while (g.id === "uc" && g.players[g.order[0]].role === "w");
}

function startNight(g: RoleGame) {
  g.step = "night";
  g.turn = 0;
  g.open = g.acted = false;
  g.queue = rotate(alive(g));
  g.night = { target: null, picks: [], guarded: null, poisoned: null, saved: false, seen: null, suspects: {} };
}

function winner(g: RoleGame): Winner | null {
  const roles = alive(g).map((i) => g.players[i].role);
  if (g.id === "uc") {
    const civilians = roles.filter((r) => r === "c").length;
    return civilians === roles.length ? "civilians" : civilians <= 1 ? "impostors" : null;
  }
  const wolves = roles.filter((r) => r === "g").length;
  if (!roles.length) return "nobody";
  return !wolves ? "village" : wolves * 2 >= roles.length ? "wolves" : null;
}

function finish(s: State, g: RoleGame, w: Winner) {
  g.step = "end";
  g.winner = w;
  const give = (points: number, who: (p: Player, i: number) => boolean) =>
    g.players.forEach((p, i) => { if (who(p, i)) s.points[p.name] = (s.points[p.name] ?? 0) + points; });
  if (w === "civilians") give(2, (p) => p.role === "c");
  if (w === "impostors") { give(10, (p) => p.role === "u" && p.alive); give(6, (p) => p.role === "w" && p.alive); }
  if (w === "white") give(6, (_, i) => i === g.out);
  if (w === "village") give(2, (p) => p.role !== "g");
  if (w === "wolves") give(5, (p) => p.role === "g");
}

function kill(g: RoleGame, i: number) {
  g.players[i].alive = false;
  if (g.players[i].role === "h") g.hunter = i;
}

/** `i` is the player voted out, or null when the vote is tied. */
export function voteOut(s: State, g: RoleGame, i: number | null) {
  g.after = "night";
  g.guess = null;
  g.out = i;
  if (i === null) return proceed(s, g);
  kill(g, i);
  g.step = "out";
}

export const canGuess = (g: RoleGame) => {
  const role = g.out === null ? null : g.players[g.out].role;
  return g.guess === null && (role === "w" || (g.id === "mix" && role === "g"));
};

export function guessWord(s: State, g: RoleGame, text: string) {
  g.guess = text;
  if (text && isRight(text, g.words![0])) finish(s, g, g.id === "uc" ? "white" : "wolves");
}

/** After any death: the hunter shoots, then someone may have won, then the game moves on. */
export function proceed(s: State, g: RoleGame) {
  if (g.hunter !== null && alive(g).length) { g.step = "hunter"; return; }
  g.hunter = null;
  const w = winner(g);
  if (w) return finish(s, g, w);
  if (g.id === "uc" || g.after === "day") { g.day++; startDay(g); return; }
  if (g.id === "mix") newWords(s, g);
  startNight(g);
}

export function shoot(s: State, g: RoleGame, i: number) {
  g.hunter = null;
  kill(g, i);
  proceed(s, g);
}

export function nightAct(g: RoleGame, choice: number | null, save: boolean) {
  const n = g.night!, { role } = g.players[g.queue[g.turn]];
  g.acted = true;
  if (role === "x") {
    if (save && g.lifePotion) { n.saved = true; g.lifePotion = false; }
    if (choice !== null && g.deathPotion) { n.poisoned = choice; g.deathPotion = false; }
  } else if (choice !== null) {
    if (role === "g") { n.target = choice; n.picks.push(choice); }
    else if (role === "s") n.seen = choice;
    else if (role === "p") n.guarded = choice;
    else n.suspects[choice] = (n.suspects[choice] ?? 0) + 1;
  }
}

export function nightNext(g: RoleGame) {
  g.open = g.acted = false;
  g.turn++;
  if (g.turn >= g.queue.length) g.step = "wake";
}

export function dawn(g: RoleGame) {
  const n = g.night!, dead = new Set<number>();
  if (n.target !== null && n.target !== n.guarded && !n.saved) dead.add(n.target);
  if (n.poisoned !== null) dead.add(n.poisoned);
  g.dead = [...dead];
  g.dead.forEach((i) => kill(g, i));
  g.lastGuarded = n.guarded;
  // Only named when one living player is clearly ahead.
  const ranked = Object.entries(n.suspects).filter(([i]) => g.players[+i].alive).sort((a, b) => b[1] - a[1]);
  g.suspect = ranked.length && ranked[0][1] > (ranked[1]?.[1] ?? 0) ? +ranked[0][0] : null;
  g.step = "dawn";
  g.after = "day";
}

/* ---------- checking a typed guess ---------- */

const simplify = (text: string) =>
  text.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640ء]/g, "").trim()
    .replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/^(ال|l['’]|d['’]|(le|la|les|un|une|des|the|a|an)\s+)/, "").replace(/[^a-z0-9\u0620-\u064a]/g, "").replace(/s$/, "");

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Any language counts, without accents or articles, and with one typo allowed in longer words. */
export const isRight = (text: string, ref: WordRef) =>
  LANGS.some((lang) => {
    const a = simplify(text), b = simplify(word(ref, lang));
    return a !== "" && (a === b || (b.length > 4 && distance(a, b) < 2));
  });

/* ---------- word guess ---------- */

export function splitTeams(s: State, g: WordGame | BlindTest) {
  g.teams = Array.from({ length: g.cfg.teams }, () => ({ members: [], score: 0, next: 0 }));
  shuffle(s.players).forEach((name, i) => g.teams[i % g.teams.length].members.push(name));
}

export const rounds = (g: WordGame) => (g.cfg.three ? 3 : 1);

export function startRound(g: WordGame) {
  g.left = shuffle(g.deck);
  g.step = "turn";
}

export function startTurn(g: WordGame, now: number) {
  g.seen = [];
  g.paused = null;
  g.endsAt = now + g.cfg.secs * 1000;
  g.step = "play";
}

export function endTurn(g: WordGame) {
  if (g.step !== "play") return;
  if (g.left.length) g.seen.push({ word: g.left[0], ok: false });
  g.paused = null;
  g.step = "recap";
}

export function gotIt(g: WordGame) {
  g.seen.push({ word: g.left.shift()!, ok: true });
  if (!g.left.length) endTurn(g);
}

export const skip = (g: WordGame) => { g.left.push(g.left.shift()!); };

export function pause(g: WordGame, now: number) {
  if (g.step === "play") g.paused ??= Math.max(1, g.endsAt - now);
}

export function resume(g: WordGame, now: number) {
  g.endsAt = now + (g.paused ?? 0);
  g.paused = null;
}

export function scoreTurn(s: State, g: WordGame) {
  const team = g.teams[g.team];
  const ok = g.seen.filter((x) => x.ok).map((x) => x.word);
  const missed = g.seen.filter((x) => !x.ok).map((x) => x.word);
  team.score += ok.length;
  team.next++;
  g.team = (g.team + 1) % g.teams.length;
  g.left = shuffle([...new Set([...g.left, ...missed])].filter((w) => !ok.includes(w)));
  if (g.left.length) { g.step = "turn"; return; }
  if (g.round < rounds(g)) { g.round++; g.step = "round"; return; }
  g.step = "end";
  const best = Math.max(...g.teams.map((t) => t.score));
  for (const t of g.teams) if (t.score === best) for (const m of t.members) s.points[m] = (s.points[m] ?? 0) + 3;
}

/* ---------- blind test ---------- */

export function startBlindTest(g: BlindTest) {
  g.songs = Array.from({ length: g.cfg.songs }, () => blankSong(g));
  g.song = 0;
  g.step = "song";
}

const blankSong = (g: BlindTest): Found[] => g.teams.map(() => ({ title: false, artist: false }));

export const pointsOn = (g: BlindTest, song: number, team: number) => {
  const f = g.songs[song][team];
  return Number(f.title) + Number(f.artist);
};

export const total = (g: BlindTest, team: number) => g.songs.reduce((sum, _, i) => sum + pointsOn(g, i, team), 0);

/** Best first. Equal totals share a rank: 1, 1, 3. */
export function ranking(g: BlindTest) {
  const totals = g.teams.map((_, team) => ({ team, points: total(g, team) }));
  return totals
    .map((x) => ({ ...x, rank: 1 + totals.filter((y) => y.points > x.points).length }))
    .sort((a, b) => a.rank - b.rank || a.team - b.team);
}

export function finishBlindTest(s: State, g: BlindTest) {
  g.step = "end";
  for (const m of winners(g)) s.points[m] = (s.points[m] ?? 0) + 3;
}

const winners = (g: BlindTest) =>
  ranking(g).filter((x) => x.rank === 1 && x.points > 0).flatMap((x) => g.teams[x.team].members);

/** Back to the table from the results, to fix a score or, with `extra`, to play one more song. */
export function reopenBlindTest(s: State, g: BlindTest, extra: boolean) {
  for (const m of winners(g)) {
    s.points[m] = (s.points[m] ?? 0) - 3;
    if (s.points[m] <= 0) delete s.points[m];
  }
  if (extra) {
    if (g.song === g.songs.length - 1) g.songs.push(blankSong(g));
    g.song++;
  }
  g.step = "song";
}

/** Reloading, or coming back later, never shows a card that was open and never burns the clock. */
export function cover(s: State, now: number) {
  if (s.game?.id === "wg") pause(s.game, now);
  else if (s.game && s.game.id !== "bt") s.game.open = false;
}
