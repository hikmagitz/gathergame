import type { GameId, Role } from "./engine.ts";

/** [French, English] */
export type T = readonly [string, string];

export const GAMES: Record<GameId, { art: string; color: string; name: T; pitch: T }> = {
  uc: { art: "u", color: "#ff5238", name: ["Undercover", "Undercover"], pitch: ["Un mot chacun, un intrus parmi vous. Trouvez-le.", "Everyone gets a word. Someone's is different."] },
  ww: { art: "g", color: "#ffe6d2", name: ["Loup-Garou", "Loup-Garou"], pitch: ["Le téléphone mène la nuit : tout le monde joue.", "Werewolf, with the phone running the night so everybody plays."] },
  mix: { art: "m", color: "#ffb59f", name: ["Loup sous couverture", "Wolf Undercover"], pitch: ["Le mélange : les loups ignorent le mot du village.", "The mix: wolves don't know the village's word."] },
  wg: { art: "q", color: "#f0705c", name: ["Devine le mot", "Word Guess"], pitch: ["En équipes : décrire, un seul mot, puis mimer.", "In teams: describe, one word only, then mime."] },
  bt: { art: "b", color: "#ffd0c0", name: ["Blind test", "Blind Test"], pitch: ["Le tableau des scores, pendant que vous lancez la musique.", "The score table, while you play the music."] },
};

export const ROLES: Record<Role, T> = {
  c: ["Civil", "Civilian"], u: ["Undercover", "Undercover"], w: ["Mr White", "Mr White"],
  v: ["Villageois", "Villager"], g: ["Loup-garou", "Werewolf"], s: ["Voyante", "Seer"],
  x: ["Sorcière", "Witch"], h: ["Chasseur", "Hunter"], p: ["Salvateur", "Guard"],
};

export const POWERS: Partial<Record<Role, T>> = {
  v: ["Repérez les loups et faites-les éliminer.", "Spot the wolves and vote them out."],
  g: ["Chaque nuit, choisissez une victime.", "Pick a victim every night."],
  s: ["Chaque nuit, découvrez le rôle d'un joueur.", "Learn one player's role every night."],
  x: ["Une potion pour sauver, une pour tuer. Une fois chacune.", "One potion to save, one to kill. Once each."],
  h: ["Si vous mourez, vous emportez quelqu'un.", "If you die, you take someone with you."],
  p: ["Chaque nuit, protégez quelqu'un. Jamais deux fois de suite la même personne.", "Protect someone every night. Never the same person twice in a row."],
};

export const RULES: Record<GameId, T[]> = {
  uc: [
    ["Chacun regarde son mot en secret. Les Undercover ont un mot proche, sans le savoir. Mr White n'en a pas.", "Everyone looks at their word in secret. Undercovers have a similar word and don't know it. Mr White has none."],
    ["À tour de rôle, donnez un indice d'un seul mot.", "Take turns giving a one-word clue."],
    ["Débattez, puis votez en pointant du doigt. Le rôle de l'éliminé est révélé. Mr White peut encore gagner en devinant le mot.", "Discuss, then vote by pointing. The role is revealed. Mr White can still win by guessing the word."],
    ["Les civils gagnent s'ils éliminent tous les intrus. Les intrus gagnent s'il ne reste qu'un civil.", "Civilians win by removing every impostor. Impostors win when one civilian is left."],
  ],
  ww: [
    ["La nuit, le téléphone passe à chaque survivant. Tout le monde choisit un nom, donc personne ne sait qui agit vraiment.", "At night the phone goes to every survivor. Everyone picks a name, so nobody can tell who is really acting."],
    ["S'il y a plusieurs loups, le dernier à tenir le téléphone décide.", "With several wolves, the last one to hold the phone decides."],
    ["La sorcière sauve sans savoir qui est attaqué.", "The witch saves without knowing who was attacked."],
    ["Le jour, débattez et votez. Le village gagne quand il n'y a plus de loup, les loups quand ils sont aussi nombreux que les autres.", "By day, discuss and vote. The village wins when no wolf is left. Wolves win when they equal everyone else."],
  ],
  mix: [
    ["Le village partage un mot secret. Les loups se connaissent, mais ne voient que le thème.", "The village shares a secret word. Wolves know each other but only see its theme."],
    ["Le jour, chacun donne un indice d'un seul mot, puis on vote.", "By day, everyone gives a one-word clue, then you vote."],
    ["Un loup éliminé par le vote peut deviner le mot. S'il trouve, les loups gagnent.", "A wolf who is voted out may guess the word. If they get it, the wolves win."],
    ["La nuit, les loups dévorent quelqu'un et un nouveau mot est distribué.", "At night the wolves eat someone and a new word is dealt."],
    ["Avec l'Égaré, un innocent reçoit chaque jour un mot proche, sans le savoir.", "With the Stray, one innocent player gets a similar word each day without knowing it."],
  ],
  wg: [
    ["Une personne fait deviner un maximum de mots à son équipe avant la fin du temps.", "One person gets their team to guess as many words as they can before time runs out."],
    ["Manche 1 : décrivez librement, sans dire le mot. Manche 2 : un seul mot. Manche 3 : mimez.", "Round 1: describe freely without saying the word. Round 2: one word only. Round 3: mime."],
    ["Les mêmes mots reviennent à chaque manche, alors retenez-les.", "The same words return each round, so remember them."],
  ],
  bt: [
    ["Lancez vos chansons sur une autre appli ou une enceinte. Ici, on compte les points.", "Play your songs from another app or a speaker. This keeps the score."],
    ["Pour chaque chanson, touchez Titre ou Artiste à côté de qui a trouvé. Chacun vaut 1 point.", "For each song, tap Title or Artist next to whoever got it. Each is worth 1 point."],
    ["Une erreur ? Revenez à n'importe quelle chanson pour la corriger.", "Made a mistake? Go back to any song and fix it."],
    ["À la fin, une chanson de plus peut départager les ex æquo.", "At the end, one more song can break a tie."],
  ],
};

export const HOW: T[] = [
  ["Décrivez sans dire le mot", "Describe it without saying it"],
  ["Un seul mot", "One word only"],
  ["Mimez", "Mime it"],
];
