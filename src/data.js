// Balance tables shared by the simulation, the renderer and the menus.
export const TYPES = { // hp, score, r = hit radius, spd = path speed, col = explosion colour
  zerre:    { hp: 1.5, score: 50,  r: .78, spd: 13, col: 0x5ff2e0, col2: 0x2a7bff, scale: .95 },
  vatoz:    { hp: 3,  score: 80,  r: .92, spd: 13, col: 0x6aa8ff, col2: 0xb06bff, scale: 1.05 },
  fener:    { hp: 8,  score: 150, r: 1.0, spd: 11, col: 0xffc060, col2: 0x47ffd0, scale: 1.2 },
  medusa:   { hp: 5,  score: 120, r: .95, spd: 10, col: 0xe58bff, col2: 0x7de8ff, scale: 1.1 },
  kalamar:  { hp: 4,  score: 110, r: .9,  spd: 14, col: 0xff7d6a, col2: 0xffd08a, scale: 1.1 },
  nautilus: { hp: 11, score: 180, r: 1.0, spd: 10, col: 0xffd9a0, col2: 0xff8bb0, scale: 1.1 },
  denizati: { hp: 4,  score: 140, r: .85, spd: 11, col: 0xa6ff8a, col2: 0x4fffd8, scale: 1.1 },
  balon:    { hp: 3,  score: 130, r: .95, spd: 9,  col: 0xffe27a, col2: 0xff9a4d, scale: 1.05 },
  muren:    { hp: 3,  score: 60,  r: .85, spd: 10, col: 0x7dffb0, col2: 0x2fd0ff, scale: 1.1 },
  yengec:   { hp: 11, score: 200, r: 1.05,spd: 9,  col: 0xff8f6a, col2: 0x6affea, scale: 1.15 },
  yildiz:   { hp: 4,  score: 120, r: .9,  spd: 13, col: 0xff9ad0, col2: 0xffe08a, scale: 1.05 },
  turna:    { hp: 3,  score: 110, r: .88, spd: 16, col: 0xfff0dc, col2: 0xff8a9a, scale: 1.1, fx: 'kagit' },
  cark:     { hp: 8,  score: 170, r: 1.0, spd: 10, col: 0xffc878, col2: 0x7fe0ff, scale: 1.1, fx: 'cark' },
  mercek:   { hp: 6,  score: 190, r: .95, spd: 10, col: 0xa8e8ff, col2: 0xffb0f0, scale: 1.15, fx: 'cark' },
  // the other shore: people's machines
  ucak:     { hp: 3,  score: 120, r: .90, spd: 18, col: 0xf0e2c8, col2: 0xff6a4a, scale: 1.1, fx: 'havai' },
  drone:    { hp: 4,  score: 140, r: .85, spd: 12, col: 0xb8d0e0, col2: 0xffb04a, scale: 1.05, fx: 'havai' },
  torpil:   { hp: 5,  score: 170, r: .92, spd: 12, col: 0x9ab07a, col2: 0xff7a3a, scale: 1.1, fx: 'yakit' },
  zirh:     { hp: 9,  score: 230, r: 1.1, spd: 9,  col: 0x8a94a8, col2: 0xffa050, scale: 1.2, fx: 'yakit' },
  // the night's own
  yarasa:   { hp: 2,  score: 110, r: .80, spd: 18, col: 0x7a5cff, col2: 0xff5a9a, scale: 1.05, fx: 'golge' },
  golge:    { hp: 6,  score: 210, r: .95, spd: 13, col: 0x9a80ff, col2: 0xff70b0, scale: 1.15, fx: 'golge' },
  goz:      { hp: 7,  score: 220, r: 1.0, spd: 9,  col: 0xffd0a0, col2: 0xff4a7a, scale: 1.15, fx: 'golge' },
  pervane:  { hp: 4,  score: 160, r: .90, spd: 13, col: 0xffe0a8, col2: 0xff9a6a, scale: 1.1, fx: 'toz' },
  murekkep: { hp: 5,  score: 150, r: .92, spd: 11, col: 0x7a6cff, col2: 0x20d0e0, scale: 1.1, fx: 'murekkep' },
  sandik:   { hp: 5,  score: 300, r: 1.0, spd: 7,  col: 0xffdf80, col2: 0xfff4d0, scale: 1.1 },
};
export const BULLET_R = { inci: .27, damla: .24, halka: .34, dikende: .2, kor: .3, yildizcik: .28, buyuk: .6 };
export const WEAPONS = ['igne', 'yelpaze', 'mizrak', 'gudum'];
// from: the first level that drops it
export const NEW_WEAPONS = [{ id: 'simsek', from: 81 }, { id: 'hilal', from: 81 }, { id: 'fisek', from: 121 }, { id: 'isin', from: 161 }];
export const ALL_WEAPONS = [...WEAPONS, ...NEW_WEAPONS.map(w => w.id)];
export const BUFFS = [{ id: 'guc', from: 81, t: 9 }, { id: 'kure', from: 81, t: 12 }, { id: 'yavas', from: 81, t: 7 }, { id: 'altin', from: 121, t: 10 }, { id: 'zincir', from: 121, t: 10 }, { id: 'ayna', from: 161, t: 8 }];
export const TREASURES = ['anahtar', 'deniz', 'tac']; // worth five gold each, one look for each late voyage
export const PICKUP_NAMES = { igne: 'İğne', yelpaze: 'Yelpaze', mizrak: 'Mızrak', gudum: 'Ateş böceği', simsek: 'Şimşek', hilal: 'Hilal', fisek: 'Havai fişek', isin: 'Güneş ışını', kalkan: 'Kalkan', can: 'Yedek gemi', nova: 'Işık patlaması', guc: 'Çift güç', kure: 'Koruyucu küreler', yavas: 'Ağır zaman', altin: 'Yıldız yağmuru', zincir: 'Zincirleme patlama', ayna: 'Ayna' };
export const PICKUP_HINTS = { simsek: 'Düşmandan düşmana sıçrar', hilal: 'Gider, döner, mermi keser', fisek: 'Çarpınca patlar, kabuk kırar', isin: 'Önündeki her şeyi yakar', guc: 'Kabukları kırmanın tam zamanı', kure: 'Mermileri durdurur', yavas: 'Düşmanlar yavaşlar', altin: 'Her düşmandan bol yıldız kırığı', zincir: 'Vurduğun yanındakini de patlatır', ayna: 'Mermiler geri döner' };
export const DIFF = {
  hikaye: { lives: 5, bspd: .74, fire: .8,  dive: .8, hp: .8,  shield: 1, drop: 1.5, score: .7, levelShield: 1 },
  klasik: { lives: 3, bspd: 1,   fire: 1,   dive: 1,   hp: 1,   shield: 0, drop: 1,   score: 1,  levelShield: 0 },
  usta:   { lives: 2, bspd: 1.22,fire: 1.4, dive: 1.3, hp: 1.25,shield: 0, drop: .75, score: 1.6,levelShield: 0 },
};
// what each step of these two adds in all: big steps first, so the ship grows early and the last steps are for collectors
export const POWER = [0, .16, .3, .43, .55, .66, .73, .76, .79, .82, .86, .9, .94, .98, 1.02], HUNT = [0, .08, .14, .19, .23, .27, .31, .35, .39];
/** light for beating a boss of 81..200 the first time: it pays for the later steps */
export const bossPrize = n => n > 80 ? 250 + Math.round((n - 80) * 2.5) : 0;
export const UPGRADES = [
  { id: 'ates',    name: 'Ateş gücü',          desc: 'Tüm silahların gücü artar.',                      max: 14, cost: [80, 120, 170, 230, 310, 430, 750, 950, 1150, 1350, 1550, 1800, 2000, 2200] },
  { id: 'hiz',     name: 'Motor',         desc: 'Gemi hızlanır, kaçış daha çabuk dolar.',           max: 3, cost: [80, 220, 1000] },
  { id: 'kalkan',  name: 'Kalkan',       desc: 'Her bölüme bir fazla kalkanla başlarsın.',        max: 3, cost: [90, 220, 460] },
  { id: 'miknatis',name: 'Mıknatıs', desc: 'Yıldız kırıkları sana daha uzaktan gelir.',          max: 3, cost: [80, 350, 900] },
  { id: 'nova',    name: 'Işık patlaması',desc: 'Bir patlama daha taşırsın, enerjisi çabuk dolar.',   max: 3, cost: [130, 320, 900] },
  { id: 'yedek',   name: 'Yedek gemi',     desc: 'Her bölüme bir fazla gemiyle başlarsın.',        max: 3, cost: [260, 560, 1100] },
  { id: 'cift',    name: 'İkiz gemi',   desc: 'Her bölüme ikiz gemiyle başlarsın.',               max: 1, cost: [540] },
  { id: 'sans',    name: 'Şans',  desc: 'Daha çok silah ve kalkan düşer.',                  max: 3, cost: [150, 650, 1400] },
  { id: 'pusu',    name: 'Dev avcısı',    desc: 'Dev düşmanlar ve bosslar daha çabuk düşer.',     max: 8, cost: [220, 340, 480, 900, 1250, 1550, 1850, 2150] },
  { id: 'kombo',   name: 'Uzun seri',     desc: 'Seri daha geç söner.',                             max: 3, cost: [110, 600, 1200] },
  // these parts are sold from level 81 on
  { id: 'kanat',   name: 'Kanat topları',  desc: 'İki yandan kendiliğinden hedef bulan ateş.',       max: 3, cost: [800, 1700, 3000], from: 81 },
  { id: 'sure',    name: 'Uzun bonus',     desc: 'Süreli bonuslar daha uzun sürer.',                 max: 3, cost: [500, 1100, 1900], from: 81 },
  { id: 'darbe',   name: 'Kaçış darbesi',  desc: 'Hızlı kaçışla içinden geçtiğin düşman ezilir.',    max: 3, cost: [600, 1200, 2100], from: 81 },
  { id: 'onarim',  name: 'Onarım',         desc: 'Bir süre darbe almazsan kalkanın yenilenir.',      max: 3, cost: [800, 1700, 3000], from: 81 },
];
export const LETTER = { Z: 'zerre', V: 'vatoz', F: 'fener', M: 'medusa', K: 'kalamar', N: 'nautilus', D: 'denizati', B: 'balon', Y: 'yengec', S: 'yildiz', T: 'turna', C: 'cark', L: 'mercek', I: 'murekkep', P: 'ucak', R: 'drone', O: 'torpil', U: 'zirh', A: 'yarasa', G: 'golge', E: 'goz', H: 'pervane' };
