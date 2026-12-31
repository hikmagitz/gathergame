# Gathergame

Party games for friends in the same room, on one phone that gets passed around. In French, English and Arabic.

- **Undercover**: 3 players or more, with Mr White.
- **Loup-Garou**: 5 or more, with Seer, Witch, Hunter and Guard. The phone replaces the narrator.
- **Wolf Undercover**: 4 or more, a mix of the two. The wolves do not know the village's secret word.
- **Word Guess**: 4 or more, in teams, over three rounds: describe, one word, mime.
- **Blind Test**: 2 or more, solo or in teams. A score table for music you play from another app.

## Run it

Needs Node 22 or newer.

    npm install
    npm run dev        # http://localhost:3000
    npm test           # rules, including thousands of random moves
    npm run build      # writes a static site to out/

There is no server or database. Names, scores and the current game stay in the phone's browser.
Any static host works. On Vercel, import the repository and keep the defaults.
Every push to `main` is tested and deployed to GitHub Pages by `.github/workflows/deploy.yml`.

## Where things are

- `src/lib/words.ts`: the word pairs. Add a line to add a pair.
- `src/lib/engine.ts`: all the rules, without any interface code.
- `src/lib/text.ts`: names, rules and role descriptions in every language.
- `src/components/`: the screens.
