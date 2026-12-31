// Achievements: every one is a number read from the save and a goal, so progress can always be shown and old saves earn theirs at once.
// save.ach = {id: when}, save.tot = running totals kept across new games (game.js `count`).
import { ALL_WEAPONS, BUFFS, TYPES, UPGRADES } from './data.js';
import { LEVELS } from './levels.js'; import { owned } from './yard.js';
const BOSSES = LEVELS.filter(l => l.boss), sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0), T = (s, k) => +(s.tot || {})[k] || 0, has = (s, p, a) => a.filter(k => T(s, p + k)).length;
const done = s => Object.keys(s.stars).length, killed = s => Object.keys(TYPES).reduce((n, k) => n + (+(s.kills || {})[k] || 0), 0), bosses = s => BOSSES.filter(l => (s.kills || {})[l.boss]).length, clean3 = s => BOSSES.filter(l => s.stars[l.n] === 3).length;
const till = n => s => s.stars[n] ? 1 : 0, full = s => UPGRADES.filter(u => (s.up[u.id] || 0) >= u.max).length;
const A = (g, id, icon, name, text, goal, val) => ({ g, id, icon, name, text, goal, val });
export const GROUPS = ['Yolculuk', 'Bosslar', 'Uçuş', 'Hazine', 'Büyük işler'];
export const ACHIEVEMENTS = [
  A(0, 'ilk', 'isik', 'İlk ışık', 'Bir bölüm bitir.', 1, done), A(0, 'derin', 'harita', 'Derinden dönüş', '40. bölümü bitir.', 1, till(40)), A(0, 'gezegen', 'harita', 'Uzak kum', '80. bölümü bitir.', 1, till(80)),
  A(0, 'pusula', 'harita', 'Kuzeyi bulan', '120. bölümü bitir.', 1, till(120)), A(0, 'kiyi', 'harita', 'Karşı kıyı', '160. bölümü bitir.', 1, till(160)), A(0, 'safak', 'harita', 'Sabah oldu', '200. bölümü bitir.', 1, till(200)),
  A(0, 'son1', 'check', 'Bir son', 'Hikâyenin bir sonunu gör.', 1, s => s.endings.length), A(0, 'son6', 'check', 'Ya öyle olsaydı?', '6 farklı son gör.', 6, s => s.endings.length),
  A(1, 'boss1', 'boss', 'Boyundan büyük', 'Bir boss yen.', 1, bosses), A(1, 'boss10', 'boss', 'Dev avcısı', '10 farklı boss yen.', 10, bosses), A(1, 'boss25', 'boss', 'Korkulan pilot', '25 farklı boss yen.', 25, bosses), A(1, 'boss40', 'boss', 'Hepsi tamam', '40 bossun hepsini yen.', 40, bosses),
  A(1, 'temiz1', 'kalkan', 'Dokunamadı', 'Bir bossu hiç darbe almadan yen.', 1, clean3), A(1, 'temiz8', 'kalkan', 'Hayalet gibi', '8 bossu hiç darbe almadan yen.', 8, clean3), A(1, 'son_gemi', 'can', 'Son gemiyle', 'Bir bossu son geminle yen.', 1, s => T(s, 'lastShip')),
  A(2, 'av500', 'mizrak', 'Isınma turu', '500 düşman vur.', 500, killed), A(2, 'av5000', 'mizrak', 'Usta nişancı', '5.000 düşman vur.', 5000, killed), A(2, 'av20000', 'mizrak', 'Gökyüzü boşaldı', '20.000 düşman vur.', 20000, killed),
  A(2, 'seri60', 'kombo', 'Durma', '60 düşmanlık seri yap.', 60, s => T(s, 'combo')), A(2, 'seri150', 'kombo', 'Zincir kopmadı', '150 düşmanlık seri yap.', 150, s => T(s, 'combo')), A(2, 'siyir', 'dash', 'Kıl payı', '1.000 mermiyi sıyır.', 1000, s => T(s, 'graze')),
  A(2, 'patla', 'nova', 'Işık saçan', '100 ışık patlaması yap.', 100, s => T(s, 'nova')), A(2, 'bonus', 'bonus', 'Kaçan olmadı', 'Bir bonus bölümünde hepsini vur.', 1, s => LEVELS.filter(l => l.kind === 'bonus' && s.stars[l.n] === 3).length),
  A(3, 'isik2000', 'isik', 'Cep dolusu yıldız', '2.000 yıldız kırığı topla.', 2000, s => T(s, 'shards')), A(3, 'isik15000', 'isik', 'Fener doldu', '15.000 yıldız kırığı topla.', 15000, s => T(s, 'shards')), A(3, 'hirsiz1', 'altin', 'Hırsız kim şimdi?', 'Hazine kaçıran bir düşmanı vur.', 1, s => T(s, 'thief')), A(3, 'hirsiz40', 'altin', 'Hazine bekçisi', '40 hazine kaçıranı vur.', 40, s => T(s, 'thief')),
  A(3, 'kabuk', 'zincir', 'Kabuk kıran', '150 kristal kabuk kır.', 150, s => T(s, 'shell')), A(3, 'silah', 'simsek', 'Silah ustası', `${ALL_WEAPONS.length} silahın hepsini kullan.`, ALL_WEAPONS.length, s => has(s, 'w_', ALL_WEAPONS.slice(1)) + 1), A(3, 'bonuslar', 'guc', 'Hepsinden bir tane', `${BUFFS.length} süreli bonusun hepsini al.`, BUFFS.length, s => has(s, 'b_', BUFFS)),
  A(3, 'parca', 'ates', 'Son kademe', 'Atölyede bir parçayı sonuna kadar yükselt.', 1, full), A(3, 'atolye', 'kanat', 'Kusursuz gemi', 'Atölyedeki her parçayı sonuna kadar yükselt.', UPGRADES.length, full),
  A(4, 'yildiz100', 'star', 'Yüz yıldız', '100 yıldız topla.', 100, s => sum(s.stars)), A(4, 'yildiz300', 'star', 'Yıldız haritası', '300 yıldız topla.', 300, s => sum(s.stars)), A(4, 'yildiz600', 'star', 'Bütün gökyüzü', '200 bölümün hepsinden üç yıldız al.', 600, s => sum(s.stars)),
  A(4, 'usta', 'firtina', 'Fırtına pilotu', 'Usta zorlukta 20 bölüm bitir.', 20, s => T(s, 'usta')), A(4, 'gece10', 'sakin', 'Uykusuz', 'Sonsuz gecede 10 dalga dayan.', 10, s => s.endless.wave), A(4, 'gece30', 'sakin', 'Gecenin dostu', 'Sonsuz gecede 30 dalga dayan.', 30, s => s.endless.wave),
  A(4, 'gece60', 'sakin', 'Sabahı olmayan', 'Sonsuz gecede 60 dalga dayan.', 60, s => s.endless.wave), A(4, 'gecebos5', 'boss', 'Beş dev, bir gece', 'Tek gecede 5 boss yen.', 5, s => T(s, 'nightBoss')),
  A(4, 'gun1', 'dalga', 'Bugün de çıktın', 'Günün gecesinde bir boss yen.', 1, s => T(s, 'days')), A(4, 'gun7', 'dalga', 'Yedi gece', '7 ayrı günün gecesinde bir boss yen.', 7, s => T(s, 'days')), A(4, 'gun30', 'dalga', 'Nöbetçi', '30 ayrı günün gecesinde bir boss yen.', 30, s => T(s, 'days')), A(3, 'boya5', 'ates', 'Yeni elbise', 'Tersaneden 5 parça edin.', 5, owned), A(3, 'boya20', 'ates', 'Rengârenk', 'Tersaneden 20 parça edin.', 20, owned),
  A(4, 'iki1', 'cift', 'İki fener', 'İki kişiyle bir bölüm bitir.', 1, s => T(s, 'coop')), A(4, 'iki20', 'cift', 'Yol arkadaşı', 'İki kişiyle 20 bölüm bitir.', 20, s => T(s, 'coop')),
];
/** marks what has been reached and returns only the new ones */
export function earn(s) { const a = s.ach || (s.ach = {}); return ACHIEVEMENTS.filter(x => !a[x.id] && x.val(s) >= x.goal && (a[x.id] = Date.now())); }
export const achView = s => ({ groups: GROUPS, items: ACHIEVEMENTS.map(x => { const got = !!(s.ach || {})[x.id]; return { g: x.g, icon: x.icon, name: x.name, text: x.text, goal: x.goal, got, val: got ? x.goal : Math.min(x.goal, x.val(s)) }; }) });
