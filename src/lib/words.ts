export type Lang = 0 | 1; // 0 = French, 1 = English

/** A word is stored as "category.pair.side", so it can be shown in either language. */
export type WordRef = string;

// One theme per "#" line. Each pair reads "fr/en : similar fr/similar en".
// Add your own lines anywhere, the games pick them up.
const RAW = `
#Nourriture/Food
Pizza/Pizza : Quiche/Quiche
Crêpe/Crepe : Gaufre/Waffle
Fromage/Cheese : Beurre/Butter
Chocolat/Chocolate : Caramel/Caramel
Couscous/Couscous : Riz/Rice
Hamburger/Burger : Kebab/Kebab
Miel/Honey : Confiture/Jam
Glace/Ice cream : Yaourt/Yogurt
Croissant/Croissant : Brioche/Brioche
Soupe/Soup : Purée/Mashed potatoes
#Boissons et fruits/Drinks and fruit
Café/Coffee : Thé/Tea
Limonade/Lemonade : Jus d'orange/Orange juice
Fraise/Strawberry : Framboise/Raspberry
Citron/Lemon : Pamplemousse/Grapefruit
Pastèque/Watermelon : Melon/Melon
Pomme/Apple : Poire/Pear
Banane/Banana : Mangue/Mango
#Animaux/Animals
Chien/Dog : Loup/Wolf
Lion/Lion : Tigre/Tiger
Abeille/Bee : Guêpe/Wasp
Dauphin/Dolphin : Requin/Shark
Grenouille/Frog : Lézard/Lizard
Cheval/Horse : Âne/Donkey
Papillon/Butterfly : Libellule/Dragonfly
Hibou/Owl : Aigle/Eagle
Pingouin/Penguin : Phoque/Seal
Lapin/Rabbit : Hamster/Hamster
#Lieux/Places
Plage/Beach : Piscine/Swimming pool
Cinéma/Cinema : Théâtre/Theatre
Hôpital/Hospital : Pharmacie/Pharmacy
Bibliothèque/Library : Librairie/Bookshop
Montagne/Mountain : Colline/Hill
Hôtel/Hotel : Camping/Campsite
Zoo/Zoo : Cirque/Circus
École/School : Université/University
Gare/Train station : Aéroport/Airport
Désert/Desert : Île/Island
#Objets/Objects
Stylo/Pen : Crayon/Pencil
Montre/Watch : Bracelet/Bracelet
Parapluie/Umbrella : Imperméable/Raincoat
Canapé/Sofa : Lit/Bed
Miroir/Mirror : Fenêtre/Window
Bougie/Candle : Lampe/Lamp
Valise/Suitcase : Sac à dos/Backpack
Clé/Key : Cadenas/Padlock
Fourchette/Fork : Cuillère/Spoon
Oreiller/Pillow : Couverture/Blanket
#Transport/Transport
Vélo/Bicycle : Trottinette/Scooter
Métro/Subway : Tramway/Tram
Avion/Airplane : Hélicoptère/Helicopter
Bateau/Boat : Sous-marin/Submarine
Taxi/Taxi : Bus/Bus
Fusée/Rocket : Satellite/Satellite
Moto/Motorbike : Voiture/Car
#Sports et loisirs/Sports and hobbies
Football/Football : Rugby/Rugby
Tennis/Tennis : Badminton/Badminton
Ski/Skiing : Patinage/Ice skating
Boxe/Boxing : Judo/Judo
Guitare/Guitar : Violon/Violin
Échecs/Chess : Dames/Checkers
Natation/Swimming : Surf/Surfing
Danse/Dancing : Yoga/Yoga
Puzzle/Jigsaw puzzle : Mots croisés/Crossword
#Métiers/Jobs
Médecin/Doctor : Infirmier/Nurse
Professeur/Teacher : Entraîneur/Coach
Policier/Police officer : Pompier/Firefighter
Boulanger/Baker : Cuisinier/Cook
Acteur/Actor : Chanteur/Singer
Avocat/Lawyer : Juge/Judge
Pilote/Pilot : Astronaute/Astronaut
Coiffeur/Hairdresser : Barbier/Barber
#Personnages/Characters
Vampire/Vampire : Zombie/Zombie
Pirate/Pirate : Cow-boy/Cowboy
Roi/King : Président/President
Batman/Batman : Spider-Man/Spider-Man
Sorcière/Witch : Fée/Fairy
Cendrillon/Cinderella : Blanche-Neige/Snow White
Sherlock Holmes/Sherlock Holmes : James Bond/James Bond
Père Noël/Santa Claus : Lutin/Elf
Ninja/Ninja : Samouraï/Samurai
#Nature et météo/Nature and weather
Soleil/Sun : Lune/Moon
Pluie/Rain : Neige/Snow
Volcan/Volcano : Tremblement de terre/Earthquake
Rivière/River : Lac/Lake
Orage/Thunderstorm : Tornade/Tornado
Rose/Rose : Tulipe/Tulip
Forêt/Forest : Jungle/Jungle
Arc-en-ciel/Rainbow : Feu d'artifice/Fireworks
#Vie quotidienne/Everyday life
Mariage/Wedding : Anniversaire/Birthday
Douche/Shower : Bain/Bath
Sieste/Nap : Grasse matinée/Lie-in
Réveil/Alarm clock : Minuteur/Timer
Télévision/Television : Ordinateur/Computer
E-mail/Email : Lettre/Letter
Selfie/Selfie : Portrait/Portrait
Vacances/Holiday : Week-end/Weekend
Dentiste/Dentist : Opticien/Optician
#Vêtements/Clothes
Écharpe/Scarf : Cravate/Tie
Chaussettes/Socks : Gants/Gloves
Jupe/Skirt : Robe/Dress
Casquette/Cap : Bonnet/Beanie
Baskets/Trainers : Sandales/Sandals
Pyjama/Pyjamas : Peignoir/Bathrobe
Lunettes de soleil/Sunglasses : Masque de ski/Ski goggles
`;

type Category = { name: string[]; pairs: string[][] };

const CATEGORIES: Category[] = [];
for (const line of RAW.trim().split("\n")) {
  if (line.startsWith("#")) CATEGORIES.push({ name: line.slice(1).split("/"), pairs: [] });
  else CATEGORIES.at(-1)!.pairs.push(line.split(" : ").flatMap((side) => side.split("/")));
}

export const PAIRS = CATEGORIES.flatMap((c, i) => c.pairs.map((_, j) => `${i}.${j}`));

export function word(ref: WordRef, lang: Lang) {
  const [c, p, side] = ref.split(".").map(Number);
  return CATEGORIES[c].pairs[p][side * 2 + lang];
}

export const theme = (ref: WordRef, lang: Lang) => CATEGORIES[Number(ref.split(".")[0])].name[lang];
