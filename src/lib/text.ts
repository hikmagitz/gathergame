import type { GameId, Role } from "./engine.ts";

/** [French, English, Arabic], in the order of LANGS in words.ts */
export type T = readonly [string, string, string];

export const GAMES: Record<GameId, { art: string; color: string; name: T; pitch: T }> = {
  uc: { art: "u", color: "#ff5238", name: ["Undercover", "Undercover", "المتخفي"], pitch: ["Un mot chacun, un intrus parmi vous. Trouvez-le.", "Everyone gets a word. Someone's is different.", "لكل لاعب كلمة، وكلمة أحدكم مختلفة. اكتشفوه."] },
  ww: { art: "g", color: "#ffe6d2", name: ["Loup-Garou", "Loup-Garou", "المستذئب"], pitch: ["Le téléphone mène la nuit : tout le monde joue.", "Werewolf, with the phone running the night so everybody plays.", "الهاتف يدير الليل، فيلعب الجميع."] },
  mix: { art: "m", color: "#ffb59f", name: ["Loup sous couverture", "Wolf Undercover", "الذئب المتخفي"], pitch: ["Le mélange : les loups ignorent le mot du village.", "The mix: wolves don't know the village's word.", "مزيج من اللعبتين: الذئاب لا تعرف كلمة القرية."] },
  wg: { art: "q", color: "#f0705c", name: ["Devine le mot", "Word Guess", "خمن الكلمة"], pitch: ["En équipes : décrire, un seul mot, puis mimer.", "In teams: describe, one word only, then mime.", "بالفرق: وصف، ثم كلمة واحدة، ثم تمثيل."] },
  bt: { art: "b", color: "#ffd0c0", name: ["Blind test", "Blind Test", "تحدي الأغاني"], pitch: ["Le tableau des scores, pendant que vous lancez la musique.", "The score table, while you play the music.", "جدول النقاط، وأنتم تشغلون الموسيقى."] },
};

export const ROLES: Record<Role, T> = {
  c: ["Civil", "Civilian", "المدني"], u: ["Undercover", "Undercover", "المتخفي"], w: ["Mr White", "Mr White", "السيد وايت"],
  v: ["Villageois", "Villager", "القروي"], g: ["Loup-garou", "Werewolf", "المستذئب"], s: ["Voyante", "Seer", "العرافة"],
  x: ["Sorcière", "Witch", "الساحرة"], h: ["Chasseur", "Hunter", "الصياد"], p: ["Salvateur", "Guard", "الحارس"],
};

export const POWERS: Partial<Record<Role, T>> = {
  v: ["Repérez les loups et faites-les éliminer.", "Spot the wolves and vote them out.", "اكتشف الذئاب وصوت لإقصائها."],
  g: ["Chaque nuit, choisissez une victime.", "Pick a victim every night.", "اختر ضحية كل ليلة."],
  s: ["Chaque nuit, découvrez le rôle d'un joueur.", "Learn one player's role every night.", "اكتشف دور لاعب واحد كل ليلة."],
  x: ["Une potion pour sauver, une pour tuer. Une fois chacune.", "One potion to save, one to kill. Once each.", "جرعة للإنقاذ وجرعة للقتل، مرة واحدة لكل منهما."],
  h: ["Si vous mourez, vous emportez quelqu'un.", "If you die, you take someone with you.", "إذا مت، تأخذ معك لاعبا آخر."],
  p: ["Chaque nuit, protégez quelqu'un. Jamais deux fois de suite la même personne.", "Protect someone every night. Never the same person twice in a row.", "احم لاعبا كل ليلة، وليس الشخص نفسه مرتين متتاليتين."],
};

export const RULES: Record<GameId, T[]> = {
  uc: [
    ["Chacun regarde son mot en secret. Les Undercover ont un mot proche, sans le savoir. Mr White n'en a pas.", "Everyone looks at their word in secret. Undercovers have a similar word and don't know it. Mr White has none.", "ينظر كل لاعب إلى كلمته سرا. لدى المتخفي كلمة قريبة وهو لا يعرف ذلك. أما السيد وايت فليست لديه كلمة."],
    ["À tour de rôle, donnez un indice d'un seul mot.", "Take turns giving a one-word clue.", "يعطي كل لاعب بدوره تلميحا من كلمة واحدة."],
    ["Débattez, puis votez en pointant du doigt. Le rôle de l'éliminé est révélé. Mr White peut encore gagner en devinant le mot.", "Discuss, then vote by pointing. The role is revealed. Mr White can still win by guessing the word.", "تناقشوا ثم صوتوا بالإشارة. يكشف دور من تم إقصاؤه، ويمكن للسيد وايت أن يفوز إذا خمن الكلمة."],
    ["Les civils gagnent s'ils éliminent tous les intrus. Les intrus gagnent s'il ne reste qu'un civil.", "Civilians win by removing every impostor. Impostors win when one civilian is left.", "يفوز المدنيون بإقصاء كل الدخلاء. ويفوز الدخلاء إذا بقي مدني واحد."],
  ],
  ww: [
    ["La nuit, le téléphone passe à chaque survivant. Tout le monde choisit un nom, donc personne ne sait qui agit vraiment.", "At night the phone goes to every survivor. Everyone picks a name, so nobody can tell who is really acting.", "في الليل يمر الهاتف على كل الأحياء. يختار الجميع اسما، فلا يعرف أحد من يتصرف حقا."],
    ["S'il y a plusieurs loups, le dernier à tenir le téléphone décide.", "With several wolves, the last one to hold the phone decides.", "إذا كان هناك عدة ذئاب، فآخر من يحمل الهاتف منهم هو من يقرر."],
    ["La sorcière sauve sans savoir qui est attaqué.", "The witch saves without knowing who was attacked.", "تنقذ الساحرة دون أن تعرف من هوجم."],
    ["Le jour, débattez et votez. Le village gagne quand il n'y a plus de loup, les loups quand ils sont aussi nombreux que les autres.", "By day, discuss and vote. The village wins when no wolf is left. Wolves win when they equal everyone else.", "في النهار تناقشوا وصوتوا. تفوز القرية إذا لم يبق أي ذئب، وتفوز الذئاب إذا تساوى عددها مع الباقين."],
  ],
  mix: [
    ["Le village partage un mot secret. Les loups se connaissent, mais ne voient que le thème.", "The village shares a secret word. Wolves know each other but only see its theme.", "لأهل القرية كلمة سرية واحدة. الذئاب تعرف بعضها، لكنها لا ترى إلا موضوع الكلمة."],
    ["Le jour, chacun donne un indice d'un seul mot, puis on vote.", "By day, everyone gives a one-word clue, then you vote.", "في النهار يعطي كل لاعب تلميحا من كلمة واحدة، ثم تصوتون."],
    ["Un loup éliminé par le vote peut deviner le mot. S'il trouve, les loups gagnent.", "A wolf who is voted out may guess the word. If they get it, the wolves win.", "الذئب الذي يقصى بالتصويت يمكنه تخمين الكلمة. إذا أصاب، تفوز الذئاب."],
    ["La nuit, les loups dévorent quelqu'un et un nouveau mot est distribué.", "At night the wolves eat someone and a new word is dealt.", "في الليل تلتهم الذئاب أحد اللاعبين وتوزع كلمة جديدة."],
    ["Avec l'Égaré, un innocent reçoit chaque jour un mot proche, sans le savoir.", "With the Stray, one innocent player gets a similar word each day without knowing it.", "مع دور التائه، يحصل بريء كل يوم على كلمة قريبة دون أن يعرف."],
  ],
  wg: [
    ["Une personne fait deviner un maximum de mots à son équipe avant la fin du temps.", "One person gets their team to guess as many words as they can before time runs out.", "يساعد لاعب فريقه على تخمين أكبر عدد من الكلمات قبل انتهاء الوقت."],
    ["Manche 1 : décrivez librement, sans dire le mot. Manche 2 : un seul mot. Manche 3 : mimez.", "Round 1: describe freely without saying the word. Round 2: one word only. Round 3: mime.", "الجولة 1: وصف حر دون قول الكلمة. الجولة 2: كلمة واحدة فقط. الجولة 3: تمثيل بلا كلام."],
    ["Les mêmes mots reviennent à chaque manche, alors retenez-les.", "The same words return each round, so remember them.", "تعود الكلمات نفسها في كل جولة، فتذكروها."],
  ],
  bt: [
    ["Lancez vos chansons sur une autre appli ou une enceinte. Ici, on compte les points.", "Play your songs from another app or a speaker. This keeps the score.", "شغلوا أغانيكم من تطبيق آخر أو مكبر صوت. هنا نحسب النقاط."],
    ["Pour chaque chanson, touchez Titre ou Artiste à côté de qui a trouvé. Chacun vaut 1 point.", "For each song, tap Title or Artist next to whoever got it. Each is worth 1 point.", "في كل أغنية، اضغط على العنوان أو الفنان بجانب من عرفه. لكل منهما نقطة واحدة."],
    ["Une erreur ? Revenez à n'importe quelle chanson pour la corriger.", "Made a mistake? Go back to any song and fix it.", "أخطأت؟ ارجع إلى أي أغنية وصحح نقاطها."],
    ["À la fin, une chanson de plus peut départager les ex æquo.", "At the end, one more song can break a tie.", "في النهاية، يمكن لأغنية إضافية أن تكسر التعادل."],
  ],
};

export const HOW: T[] = [
  ["Décrivez sans dire le mot", "Describe it without saying it", "صف الكلمة دون أن تقولها"],
  ["Un seul mot", "One word only", "كلمة واحدة فقط"],
  ["Mimez", "Mime it", "تمثيل بلا كلام"],
];
