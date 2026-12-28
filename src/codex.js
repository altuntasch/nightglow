// Ada's log: one entry per creature, unlocked when it is first met.
import { TYPES } from './data.js'; import { BOSSES } from './bosslogic.js'; import { codex as more } from './story2.js'; import { codex as more3 } from './story3.js'; import { codex as more4 } from './story4.js';
const E = (id, name, sub, text) => ({ id, name, kind: 'enemy', sub, text });
export const CODEX = [
  { id: 'ship', name: 'Yakamoz', kind: 'ship', sub: 'Son Fener\'in gemisi', text: 'Eski bir yelkenlinin planına göre pirinçten ve camdan yapıldı. Kalbindeki lamba hiç sönmedi.' },
  E('zerre', 'Zerre', 'Sürü', 'Tek başına bir kıvılcım. Yüz tanesi birden gelince iş değişiyor.'),
  E('vatoz', 'Vatoz', 'Sessiz kanat', 'Dalmadan önce bir an durur. Pusula buna nezaket diyor, ben nişan alma.'),
  E('fener', 'Fener Balığı', 'Işık avcısı', 'Işığının altında durma, gemini kapar. Zarar vermez, yalnızca götürür. Nedenini geç anladım.'),
  E('yildiz', 'Denizyıldızı', 'İki canlı', 'Kırılınca bitmiyor, ikiye çıkıyor.'),
  E('balon', 'Balon', 'Alıngan top', 'Kimseye saldırmaz. Vurursan dikenlerini sekiz yana saçar.'),
  E('medusa', 'Medusa', 'Halka atan', 'Ateşi halka halka gelir. Halkaların arasından geçebilirsin.'),
  E('kalamar', 'Kalamar', 'Ani hızlanan', 'Durur, düşünür, fırlar.'),
  E('muren', 'Müren', 'Uzun beden', 'Başını vurursan hepsi durur. Ortasından vurursan ikiye bölünür.'),
  E('yengec', 'Yengeç', 'Kalkan tutan', 'Kalkanını kendine değil yanındakilere tutar. Önce onu vur.'),
  E('denizati', 'Denizatı', 'İnce nişancı', 'Önce ince bir çizgi çizer, "burada durma" der gibi. Sonra ateş eder.'),
  E('nautilus', 'Nautilus', 'Kabuklu', 'Kabuğuna çekilince bekle, açılınca vur.'),
  E('turna', 'Kâğıt Turna', 'Zikzak uçan', 'Kanat çırpınca hışırdıyor. Vurunca açılıyor, içinden yarım kalmış bir mektup çıkıyor.'),
  E('cark', 'Çark', 'Dört yöne ateş', 'Dönmeye başlayınca dört yana ateş eder. Durursa paslanacağını sanıyor.'),
  E('mercek', 'Mercek', 'Işın nişancısı', 'Önce ince bir çizgiyle bakar, sonra yakar. Göz göze gelme.'),
  E('murekkep', 'Mürekkep', 'İz bırakan', 'Geçtiği yerde damlalar asılı kalıyor. İzini takip etmek kolay, içinden geçmek zor.'),
  E('ucak', 'Avcı Uçağı', 'Çift namlu', 'Öteki kıyının uçakları. Düşerken pilotları paraşütle atlıyor. İkisi bana el salladı.'),
  E('drone', 'Uçan Göz', 'Havada asılı', 'Dört pervanesi var, bir de merakı. Altında durma.'),
  E('torpil', 'Torpilci', 'Yavaş başlar', 'Torpili önce süzülür, sonra birden hızlanır. Yavaşken yolundan çekil.'),
  E('zirh', 'Zırhlı', 'Ateş ederken açık', 'Kapakları kapalıyken vurmak zaman kaybı. Ateş etmek için açılmak zorunda.'),
  E('yarasa', 'Yarasa', 'Zikzak sürü', 'Hep birlikte dönüyorlar. Hiç çarpışmıyorlar, ben iki kez çarptım.'),
  E('golge', 'Gölge', 'Kaybolan', 'Kaybolunca vurulmuyor, ateş edince görünüyor.'),
  E('goz', 'Uykusuz Göz', 'Açılınca vur', 'Kapalıyken taş gibi. Açılınca hem görüyor hem ateş ediyor.'),
  E('pervane', 'Pervane', 'Işığa gelen', 'Lambama geliyor, kötü niyeti yok. Ama kanat tozu can yakıyor.'),
  E('sandik', 'Sandık Balığı', 'Hediye taşıyan', 'Kimseye ateş etmez. Taşıdığı silahlar batık gemilerimizden. Meğer geri getiriyormuş.'),
  ...[['fenerana', 'Üç yıl önce Mira\'yı alan ışık. Lambasının içinde tuttuğu şey bir tuzak değil, bir sesti.'], ['kiskac', 'Tahtının altında bir yavru saklıyordu. Kıskaçlarını bize değil, ona doğru kapatıyordu.'], ['binkollu', 'Bulutsunun uykusunu tutan kalp. Uyandırdık. İlk sözü bir soru oldu.'], ['vatozlar', 'Gelgit çeker, Mehtap yansıtır. Birini vurunca öbürü öne geçiyordu. Bunu hiç unutmayacağım.'], ['leviathan', 'Sönmüş bir yıldızın son bekçisi. Ölürken bile onu bedeniyle örttü.'], ['sarmal', 'Kabuğundaki her çizgi, sakladığı bir yıldızın adı. Bin yıldır hepsini ezbere biliyor.'], ['muhafiz', 'Dümeninde bana uçmayı öğreten adam vardı. Hâlâ sağını boş bırakıyor.'], ['buyukfener', 'Çocuklar karanlıktan korkmasın diye yakıldı. Sonra yanmayı kendisi öğrendi. Kalbinde hâlâ canlı bir yıldız var.'], ...more, ...more3, ...more4].map(([id, text]) => ({ id, name: BOSSES[id].name, kind: 'boss', sub: BOSSES[id].sub, text })),
];
export function codexEntries(seen, kills) { return CODEX.map(c => ({ ...c, seen: c.kind === 'ship' || !!seen[c.id], stats: c.kind === 'enemy' ? [{ label: 'Dayanıklılık', value: Math.ceil(TYPES[c.id].hp) }, { label: 'Puan', value: TYPES[c.id].score }, { label: 'Avladığın', value: kills[c.id] || 0 }] : c.kind === 'boss' ? [{ label: 'Dayanıklılık', value: BOSSES[c.id].hp }, { label: 'Kaç kez yendin', value: kills[c.id] || 0 }] : [{ label: 'Mürettebat', value: 'Ada ve Pusula' }] })); }
