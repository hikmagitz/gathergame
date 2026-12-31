import assert from "node:assert/strict";
import { test } from "node:test";
import * as E from "./engine.ts";
import { LANGS, PAIRS, word } from "./words.ts";

const any = <X>(list: X[]) => list[Math.floor(Math.random() * list.length)];

function table(n: number) {
  const s = E.newState();
  for (let i = 0; i < n; i++) E.addPlayer(s, `P${i}`);
  return s;
}

/** Plays a hidden role game with random choices until it ends. */
function playOut(s: E.State) {
  const g = s.game as E.RoleGame;
  for (let i = 0; g.step !== "end"; i++) {
    assert.ok(i < 2000, "the game never ends");
    const living = E.alive(g);
    switch (g.step) {
      case "deal": E.nextCard(g); break;
      case "day":
        assert.deepEqual([...g.order].sort(), [...living].sort());
        if (g.id === "uc") assert.notEqual(g.players[g.order[0]].role, "w");
        g.step = "vote"; break;
      case "vote": E.voteOut(s, g, Math.random() < 0.15 ? null : any(living)); break;
      case "out": if (E.canGuess(g)) E.guessWord(s, g, "zzz"); else E.proceed(s, g); break;
      case "night": E.nightAct(g, any(living), Math.random() < 0.3); E.nightNext(g); break;
      case "wake": E.dawn(g); break;
      case "dawn": E.proceed(s, g); break;
      case "hunter": E.shoot(s, g, any(living)); break;
    }
  }
  return g;
}

test("every word is complete in every language", () => {
  for (const p of PAIRS) for (const side of [0, 1]) for (const lang of LANGS) assert.ok(word(`${p}.${side}`, lang), p);
});

test("no pair could accept its own decoy as a right guess", () => {
  for (const p of PAIRS) for (const lang of LANGS) assert.ok(!E.isRight(word(`${p}.1`, lang), `${p}.0`), word(`${p}.0`, 1));
});

test("recommended settings deal a legal, playable game at every size", () => {
  for (const id of ["uc", "ww", "mix"] as const)
    for (let n = E.MIN_PLAYERS[id]; n <= 20; n++)
      for (let k = 0; k < 40; k++) {
        const s = table(n);
        E.startGame(s, id);
        const g = s.game as E.RoleGame;
        assert.equal(g.players.length, n);
        const bad = g.players.filter((p) => "uwg".includes(p.role)).length;
        assert.ok(bad >= 1 && bad < n / 2, `${id} with ${n}: ${bad} impostors`);
        assert.ok(playOut(s).winner);
      }
});

/** A werewolf game with fixed roles, at the start of its first night, phone going in seat order. */
function night(roles: string) {
  const s = table(roles.length);
  E.startGame(s, "ww");
  const g = s.game as E.RoleGame;
  [...roles].forEach((r, i) => { g.players[i].role = r as E.Role; });
  while (g.step === "deal") E.nextCard(g);
  g.queue = g.players.map((_, i) => i);
  return { s, g };
}
function run(g: E.RoleGame, choices: (number | null)[], save = false) {
  for (const c of choices) { E.nightAct(g, c, save); E.nightNext(g); }
  E.dawn(g);
}

test("the last wolf decides, and the village's top suspect is named", () => {
  const { g } = night("gvgvvvv");
  run(g, [1, 0, 3, 0, 0, 2, 2]);
  assert.deepEqual(g.dead, [3]);
  assert.equal(g.suspect, 0);
});

test("the guard and the life potion both save, the death potion still kills", () => {
  const a = night("gpvvvv").g;
  run(a, [2, 2, 0, 0, 0, 0]);
  assert.deepEqual(a.dead, []);
  assert.equal(a.lastGuarded, 2);
  const b = night("gxvvvv").g;
  run(b, [2, 3, 0, 0, 0, 0], true);
  assert.deepEqual(b.dead, [3]);
  assert.ok(!b.lifePotion && !b.deathPotion);
});

test("a dead hunter shoots before anyone wins", () => {
  const { s, g } = night("ghvvv");
  run(g, [1, 0, 0, 0, 0]);
  E.proceed(s, g);
  assert.equal(g.step, "hunter");
  E.shoot(s, g, 0);
  assert.equal(g.winner, "village");
});

test("wolves win at parity", () => {
  const { s, g } = night("gvvvv");
  run(g, [1, 0, 0, 0, 0]);
  E.proceed(s, g);
  E.voteOut(s, g, 2);
  E.proceed(s, g);
  assert.equal(g.step, "night");
  E.nightAct(g, null, false);
  g.night!.target = 3;
  E.dawn(g);
  E.proceed(s, g);
  assert.equal(g.winner, "wolves");
});

test("Mr White, or a wolf in the mix, wins by guessing the word", () => {
  for (const [id, role, winner] of [["uc", "w", "white"], ["mix", "g", "wolves"]] as const) {
    const s = table(6);
    E.startGame(s, id);
    const g = s.game as E.RoleGame;
    while (g.step === "deal") E.nextCard(g);
    E.voteOut(s, g, g.players.findIndex((p) => p.role === role));
    assert.ok(E.canGuess(g));
    E.guessWord(s, g, word(g.words![0], 0).toUpperCase());
    assert.equal(g.winner, winner);
  }
});

test("guesses forgive accents, articles, plurals and one typo", () => {
  const ref = PAIRS.map((p) => `${p}.0`).find((r) => word(r, 0) === "Médecin")!;
  for (const ok of ["medecin", "le Médecin", "medecins", "medcin", "the doctor", "طبيب", "الطَّبيب"]) assert.ok(E.isRight(ok, ref), ok);
  for (const no of ["", "infirmier", "nurse", "ممرض"]) assert.ok(!E.isRight(no, ref), no);
});

test("word guess scores every word exactly once per round", () => {
  for (const players of [4, 5, 9]) {
    const s = table(players);
    E.startGame(s, "wg");
    const g = s.game as E.WordGame;
    E.startRound(g);
    for (let i = 0; g.step !== "end"; i++) {
      assert.ok(i < 5000);
      if (g.step === "turn") E.startTurn(g, 0);
      else if (g.step === "play") { const r = Math.random(); if (r < 0.6) E.gotIt(g); else if (r < 0.8) E.skip(g); else E.endTurn(g); }
      else if (g.step === "recap") { if (g.seen.length && Math.random() < 0.3) g.seen[0].ok = !g.seen[0].ok; E.scoreTurn(s, g); }
      else E.startRound(g);
    }
    assert.equal(g.teams.reduce((sum, t) => sum + t.score, 0), g.deck.length * 3);
  }
});

test("blind test adds up points, shares ranks, and re-opening takes the prize back", () => {
  const s = table(3);
  s.cfg.bt = { songs: 5 };
  E.startGame(s, "bt");
  const g = s.game as E.BlindTest;
  assert.equal(g.step, "song");
  g.songs[0][0] = { title: true, artist: true };
  g.songs[1][2].title = g.songs[4][2].artist = true;
  g.songs[2][1].title = true;
  assert.deepEqual(E.ranking(g).map((x) => [x.team, x.points, x.rank]), [[0, 2, 1], [2, 2, 1], [1, 1, 3]]);
  g.song = 4;
  E.finishBlindTest(s, g);
  assert.deepEqual(s.points, { P0: 3, P2: 3 });
  E.reopenBlindTest(s, g, true);
  assert.deepEqual(s.points, {});
  assert.equal(g.song, 5);
  g.songs[5][2].title = true;
  E.finishBlindTest(s, g);
  assert.deepEqual(s.points, { P2: 3 });
});

test("a blind test nobody scored in has no winner, and teams hold everyone once", () => {
  const s = table(7);
  s.cfg.bt = { byTeam: true, teams: 3 };
  E.startGame(s, "bt");
  const g = s.game as E.BlindTest;
  assert.equal(g.step, "teams");
  assert.deepEqual(g.teams.flatMap((x) => x.members).sort(), s.players);
  E.startBlindTest(g);
  E.finishBlindTest(s, g);
  assert.deepEqual(s.points, {});
});
