/** Position of each language in every [French, English, Arabic] text. */
export type Lang = 0 | 1 | 2;
export const LANGS: readonly Lang[] = [0, 1, 2];

/** A word is stored as "category.pair.side", so it can be shown in either language. */
export type WordRef = string;

// One theme per "#" line. Each pair reads "fr/en/ar : similar fr/similar en/similar ar".
// Add your own lines anywhere, the games pick them up.
const RAW = `
#Nourriture/Food/الطعام
Pizza/Pizza/بيتزا : Quiche/Quiche/فطيرة مالحة
Crêpe/Crepe/كريب : Gaufre/Waffle/وافل
Fromage/Cheese/جبن : Beurre/Butter/زبدة
Chocolat/Chocolate/شوكولاتة : Caramel/Caramel/كراميل
Couscous/Couscous/كسكس : Riz/Rice/أرز
Hamburger/Burger/همبرغر : Kebab/Kebab/كباب
Miel/Honey/عسل : Confiture/Jam/مربى
Glace/Ice cream/مثلجات : Yaourt/Yogurt/زبادي
Croissant/Croissant/كرواسون : Brioche/Brioche/بريوش
Soupe/Soup/حساء : Purée/Mashed potatoes/بطاطس مهروسة
#Boissons et fruits/Drinks and fruit/المشروبات والفواكه
Café/Coffee/قهوة : Thé/Tea/شاي
Limonade/Lemonade/عصير الليمون : Jus d'orange/Orange juice/عصير البرتقال
Fraise/Strawberry/فراولة : Framboise/Raspberry/توت
Citron/Lemon/ليمون : Pamplemousse/Grapefruit/ليمون هندي
Pastèque/Watermelon/بطيخ أحمر : Melon/Melon/شمام
Pomme/Apple/تفاح : Poire/Pear/إجاص
Banane/Banana/موز : Mangue/Mango/مانجو
#Animaux/Animals/الحيوانات
Chien/Dog/كلب : Loup/Wolf/ذئب
Lion/Lion/أسد : Tigre/Tiger/نمر
Abeille/Bee/نحلة : Guêpe/Wasp/دبور
Dauphin/Dolphin/دلفين : Requin/Shark/قرش
Grenouille/Frog/ضفدع : Lézard/Lizard/سحلية
Cheval/Horse/حصان : Âne/Donkey/حمار
Papillon/Butterfly/فراشة : Libellule/Dragonfly/يعسوب
Hibou/Owl/بومة : Aigle/Eagle/نسر
Pingouin/Penguin/بطريق : Phoque/Seal/فقمة
Lapin/Rabbit/أرنب : Hamster/Hamster/هامستر
#Lieux/Places/الأماكن
Plage/Beach/شاطئ : Piscine/Swimming pool/مسبح
Cinéma/Cinema/سينما : Théâtre/Theatre/مسرح
Hôpital/Hospital/مستشفى : Pharmacie/Pharmacy/صيدلية
Bibliothèque/Library/مكتبة عامة : Librairie/Bookshop/متجر كتب
Montagne/Mountain/جبل : Colline/Hill/تل
Hôtel/Hotel/فندق : Camping/Campsite/مخيم
Zoo/Zoo/حديقة حيوانات : Cirque/Circus/سيرك
École/School/مدرسة : Université/University/جامعة
Gare/Train station/محطة قطار : Aéroport/Airport/مطار
Désert/Desert/صحراء : Île/Island/جزيرة
#Objets/Objects/الأشياء
Stylo/Pen/قلم حبر : Crayon/Pencil/قلم رصاص
Montre/Watch/ساعة يد : Bracelet/Bracelet/سوار
Parapluie/Umbrella/مظلة : Imperméable/Raincoat/معطف مطر
Canapé/Sofa/أريكة : Lit/Bed/سرير
Miroir/Mirror/مرآة : Fenêtre/Window/نافذة
Bougie/Candle/شمعة : Lampe/Lamp/مصباح
Valise/Suitcase/حقيبة سفر : Sac à dos/Backpack/حقيبة ظهر
Clé/Key/مفتاح : Cadenas/Padlock/قفل
Fourchette/Fork/شوكة : Cuillère/Spoon/ملعقة
Oreiller/Pillow/وسادة : Couverture/Blanket/بطانية
#Transport/Transport/وسائل النقل
Vélo/Bicycle/دراجة هوائية : Trottinette/Scooter/سكوتر
Métro/Subway/مترو : Tramway/Tram/ترام
Avion/Airplane/طائرة : Hélicoptère/Helicopter/مروحية
Bateau/Boat/سفينة : Sous-marin/Submarine/غواصة
Taxi/Taxi/سيارة أجرة : Bus/Bus/حافلة
Fusée/Rocket/صاروخ : Satellite/Satellite/قمر صناعي
Moto/Motorbike/دراجة نارية : Voiture/Car/سيارة
#Sports et loisirs/Sports and hobbies/الرياضة والهوايات
Football/Football/كرة القدم : Rugby/Rugby/رغبي
Tennis/Tennis/كرة المضرب : Badminton/Badminton/كرة الريشة
Ski/Skiing/تزلج على الثلج : Patinage/Ice skating/تزلج على الجليد
Boxe/Boxing/ملاكمة : Judo/Judo/جودو
Guitare/Guitar/غيتار : Violon/Violin/كمان
Échecs/Chess/شطرنج : Dames/Checkers/داما
Natation/Swimming/سباحة : Surf/Surfing/ركوب الأمواج
Danse/Dancing/رقص : Yoga/Yoga/يوغا
Puzzle/Jigsaw puzzle/أحجية الصور : Mots croisés/Crossword/كلمات متقاطعة
#Métiers/Jobs/المهن
Médecin/Doctor/طبيب : Infirmier/Nurse/ممرض
Professeur/Teacher/أستاذ : Entraîneur/Coach/مدرب
Policier/Police officer/شرطي : Pompier/Firefighter/إطفائي
Boulanger/Baker/خباز : Cuisinier/Cook/طباخ
Acteur/Actor/ممثل : Chanteur/Singer/مغن
Avocat/Lawyer/محام : Juge/Judge/قاض
Pilote/Pilot/طيار : Astronaute/Astronaut/رائد فضاء
Coiffeur/Hairdresser/مصفف شعر : Barbier/Barber/حلاق
#Personnages/Characters/الشخصيات
Vampire/Vampire/مصاص دماء : Zombie/Zombie/زومبي
Pirate/Pirate/قرصان : Cow-boy/Cowboy/راعي بقر
Roi/King/ملك : Président/President/رئيس
Batman/Batman/باتمان : Spider-Man/Spider-Man/سبايدرمان
Sorcière/Witch/ساحرة : Fée/Fairy/جنية
Cendrillon/Cinderella/سندريلا : Blanche-Neige/Snow White/بياض الثلج
Sherlock Holmes/Sherlock Holmes/شارلوك هولمز : James Bond/James Bond/جيمس بوند
Père Noël/Santa Claus/بابا نويل : Lutin/Elf/قزم
Ninja/Ninja/نينجا : Samouraï/Samurai/ساموراي
#Nature et météo/Nature and weather/الطبيعة والطقس
Soleil/Sun/شمس : Lune/Moon/قمر
Pluie/Rain/مطر : Neige/Snow/ثلج
Volcan/Volcano/بركان : Tremblement de terre/Earthquake/زلزال
Rivière/River/نهر : Lac/Lake/بحيرة
Orage/Thunderstorm/عاصفة رعدية : Tornade/Tornado/إعصار
Rose/Rose/وردة : Tulipe/Tulip/توليب
Forêt/Forest/غابة : Jungle/Jungle/أدغال
Arc-en-ciel/Rainbow/قوس قزح : Feu d'artifice/Fireworks/ألعاب نارية
#Vie quotidienne/Everyday life/الحياة اليومية
Mariage/Wedding/عرس : Anniversaire/Birthday/عيد ميلاد
Douche/Shower/دش : Bain/Bath/حوض استحمام
Sieste/Nap/قيلولة : Grasse matinée/Lie-in/نوم متأخر
Réveil/Alarm clock/منبه : Minuteur/Timer/مؤقت
Télévision/Television/تلفاز : Ordinateur/Computer/حاسوب
E-mail/Email/بريد إلكتروني : Lettre/Letter/رسالة ورقية
Selfie/Selfie/سيلفي : Portrait/Portrait/لوحة شخصية
Vacances/Holiday/إجازة : Week-end/Weekend/عطلة نهاية الأسبوع
Dentiste/Dentist/طبيب أسنان : Opticien/Optician/طبيب عيون
#Vêtements/Clothes/الملابس
Écharpe/Scarf/وشاح : Cravate/Tie/ربطة عنق
Chaussettes/Socks/جوارب : Gants/Gloves/قفازات
Jupe/Skirt/تنورة : Robe/Dress/فستان
Casquette/Cap/قبعة رياضية : Bonnet/Beanie/قبعة صوف
Baskets/Trainers/حذاء رياضي : Sandales/Sandals/صندل
Pyjama/Pyjamas/بيجاما : Peignoir/Bathrobe/رداء حمام
Lunettes de soleil/Sunglasses/نظارة شمسية : Masque de ski/Ski goggles/نظارة تزلج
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
  return CATEGORIES[c].pairs[p][side * LANGS.length + lang];
}

export const theme = (ref: WordRef, lang: Lang) => CATEGORIES[Number(ref.split(".")[0])].name[lang];
