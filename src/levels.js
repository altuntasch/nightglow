// 40 levels. Grid letters: Z zerre, V vatoz, F fener, M medusa, K kalamar, N nautilus, D denizati, B balon, Y yengec, S yildiz.
// Knobs: diveEvery (s), maxDive, diveSpeed, tractor (chance), pack, fire, entryFire, slotFire, bspd, hp, pace, mods{rocks,wind,lasers,dark,tint}
import { PLANETS, voyage2 } from './levels2.js'; import { SEA, voyage3 } from './levels3.js'; import { SHORE, DAWN, voyage4 } from './levels4.js';
export const SECTORS = [
  { name: 'Sığlık', sub: 'Evin son aydınlık suları' }, { name: 'Mercan Kuşağı', sub: 'Taşların çiçek açtığı yer' },
  { name: 'Medusa Bulutsusu', sub: 'Uyuyan devlerin üstünde' }, { name: 'Batık Filo', sub: 'Dönmeyenlerin limanı' },
  { name: 'Kaynar Akıntı', sub: 'Yıldız kabuğunun altı' }, { name: 'Buz Sessizliği', sub: 'Sesin donduğu derinlik' },
  { name: 'Fener Yolu', sub: 'Büyük Fener\'in gölgesi' }, { name: 'Yıldız Yuvası', sub: 'Çalınan ışıkların evi' },
  ...PLANETS, ...SEA, ...SHORE, ...DAWN,
];
const L = [];
const N = (name, o) => L.push({ kind: 'normal', name, ...o });
const B = (name, bonus, o = {}) => L.push({ kind: 'bonus', name, waves: bonus.map(b => ({ bonus: b })), ...o });
const X = (name, boss, o = {}) => L.push({ kind: 'boss', name, boss, ...o });
const en = (pick, n, path, o = {}) => ({ pick, n, path, ...o });

// ---- 1 Sığlık
N('İlk Dalga', { diveEvery: 1.7, maxDive: 2, fire: 1.05, waves: [
  { grid: ['..VVVV..', '.ZZZZZZ.', 'ZZZZZZZZ'], entries: [en('Z', 8, 'loop'), en('V', 4, 'side'), en('Z', 6, 'wave')] },
  { grid: ['.VVVVVV.', 'ZZZZZZZZ', 'ZZZZZZZZ'], paths: ['side', 'loop', 'cross'], carrier: 7, carrierKind: 'yelpaze' },
  { grid: ['..VVVV..', '..VVVV..', 'ZZZZZZZZ', 'ZZZZZZZZ'], paths: ['wave', 'hook', 'cross'], motion: 'wave' }] });
N('Fenerler Uyanıyor', { diveEvery: 1.7, maxDive: 3, fire: 1.05, tractor: .55, waves: [
  { grid: ['...FF...', '.VVVVVV.', 'ZZZZZZZZ'], entries: [en('Z', 8, 'cross'), en('F', 2, 'spiral'), en('V', 6, 'loop')], carrier: 8, carrierKind: 'igne' },
  { grid: ['..FFFF..', 'VVVVVVVV', 'ZZZZZZZZ', '.ZZZZZZ.'], entries: [en('V', 8, 'side'), en('Z', 8, 'loop'), en('F', 4, 'spiral'), en('Z', 6, 'wave')] },
  { grid: ['.F.FF.F.', 'VVVVVVVV', 'ZZZZZZZZ', 'ZZZZZZZZ'], paths: ['spiral', 'cross', 'hook'] }] });
B('Plankton Yağmuru', [
  [{ t: .3, type: 'zerre', path: 'arc', n: 8, both: true }, { t: 3.8, type: 'zerre', path: 'weave', n: 8, both: true }],
  [{ t: .3, type: 'vatoz', path: 'dive', n: 8 }, { t: 2.6, type: 'vatoz', path: 'dive', n: 8, flip: true }, { t: 5.2, type: 'zerre', path: 'heart', n: 8, both: true, gap: .2 }]]);
N('Klasik Dizi', { diveEvery: 1.7, maxDive: 4, fire: .9, tractor: .5, entryFire: .08, pack: .35, waves: [
  { grid: ['...FFFF...', '.VVVVVVVV.', '.VVVVVVVV.', 'ZZZZZZZZZZ', 'ZZZZZZZZZZ'], carrier: 14, carrierKind: 'gudum',
    entries: [en('VZ', 8, 'loop'), en('FV', 8, 'side'), en('V', 8, 'cross'), en('Z', 8, 'spiral'), en('Z', 12, 'wave')] },
  { grid: ['..FFFFFF..', 'VVVVVVVVVV', 'ZZZZZZZZZZ', '.ZZZZZZZZ.'], paths: ['eight', 'loop', 'fountain', 'side'], motion: 'wave' }] });
X('Fener Ana', 'fenerana');

// ---- 2 Mercan Kuşağı
N('Taş Çiçekler', { diveEvery: 1.8, maxDive: 3, fire: .9, entryFire: .05, mods: { rocks: { every: 2.2, min: .7, max: 1.4, spd: 5 } }, waves: [
  { grid: ['..SSSS..', '.VVVVVV.', 'ZZZZZZZZ'], paths: ['hook', 'side', 'loop'] },
  { grid: ['.S.SS.S.', 'VVVVVVVV', '.ZZZZZZ.'], paths: ['eight', 'cross', 'fountain'], carrier: 6, carrierKind: 'mizrak' },
  { grid: ['SS.SS.SS', 'VVVVVVVV', 'ZZZZZZZZ', '..ZZZZ..'], paths: ['spiral', 'side', 'screw'], motion: 'shear' },
  { rush: [{ t: .4, lanes: [-.7, .7], type: 'zerre', n: 7 }, { t: 2.2, lanes: [-.25, .25], type: 'vatoz', n: 6 }, { t: 4.2, lanes: [-.8, 0, .8], type: 'zerre', n: 7 }] }] });
N('Balon Tarlası', { diveEvery: 1.6, maxDive: 4, fire: .9, tractor: .4, waves: [
  { grid: ['...FF...', 'BB.BB.BB', 'ZZZZZZZZ', 'ZZZZZZZZ'], paths: ['side', 'spiral', 'loop'], motion: 'wave' },
  { grid: ['B.BFFB.B', 'VVVVVVVV', 'ZBZZZZBZ'], paths: ['wave', 'hook', 'cross', 'loop'], carrier: 9 },
  { grid: ['BBFFFFBB', '.VVVVVV.', 'ZZZZZZZZ', 'ZZZZZZZZ'], paths: ['drop', 'eight', 'side'] }] });
B('Mercan Halkaları', [
  [{ t: .3, type: 'yildiz', path: 'ring', n: 8, both: true, spd: 14 }, { t: 5, type: 'zerre', path: 'shell', n: 10, spd: 17 }],
  [{ t: .3, type: 'zerre', path: 'tide', n: 9, both: true, spd: 15 }, { t: 5, type: 'yildiz', path: 'star', n: 8, both: true, spd: 15 }]]);
N('Dönen Bahçe', { diveEvery: 1.5, maxDive: 4, fire: 1, tractor: .4, pack: .4, entryFire: .1, mods: { rocks: { every: 3, min: .9, max: 1.7, spd: 5.5 } }, waves: [
  { grid: ['..FSSF..', '.SVVVVS.', '.ZZZZZZ.', '..ZZZZ..'], motion: 'orbit', paths: ['spiral', 'eight', 'loop'] },
  { grid: ['.FBSSBF.', 'VVVVVVVV', 'ZZZZZZZZ', '.ZZZZZZ.'], paths: ['cross', 'side', 'screw', 'hook'], carrier: 8 },
  { grid: ['..SFFS..', '.SVVVVS.', '.VZZZZV.', '..ZZZZ..'], motion: 'orbit', paths: ['fountain', 'loop', 'eight'] },
  { grid: ['.ZZZZZZ.'], paths: ['loop'], giant: 'yildiz' }] });
X('Kıskaç Kral', 'kiskac', { mods: {} });

// ---- 3 Medusa Bulutsusu
N('Mor Sessizlik', { diveEvery: 1.6, maxDive: 4, fire: 1, waves: [
  { grid: ['.MM..MM.', 'VVVVVVVV', 'ZZZZZZZZ'], paths: ['drop', 'wave', 'loop'], motion: 'twin' },
  { grid: ['MM.KK.MM', '.VVVVVV.', 'ZZZZZZZZ'], paths: ['spiral', 'hook', 'side'], carrier: 6, carrierKind: 'gudum' },
  { grid: ['.MKMMKM.', 'VVVVVVVV', 'SSSSSSSS', 'ZZZZZZZZ'], paths: ['drop', 'cross', 'fountain'], motion: 'wave' }] });
N('Mürekkep İzi', { diveEvery: 1.45, maxDive: 4, fire: 1, tractor: .35, entryFire: .12, pack: .5, mods: { chorus: 7 }, waves: [
  { grid: ['..KKKK..', '.KVVVVK.', 'ZZZZZZZZ'], paths: ['screw', 'cross', 'loop'] },
  { grid: ['.FK..KF.', 'KKVVVVKK', 'ZZZZZZZZ', '.ZZZZZZ.'], paths: ['fountain', 'eight', 'side', 'hook'], carrier: 8 },
  { grid: ['KKFKKFKK', 'VVVVVVVV', 'ZZZZZZZZ', 'ZZZZZZZZ'], paths: ['spiral', 'side', 'wave'], motion: 'shear' }] });
B('Denizanası Valsi', [
  [{ t: .3, type: 'medusa', path: 'heart', n: 7, both: true, spd: 12, gap: .28 }, { t: 6, type: 'zerre', path: 'weave', n: 10, both: true, spd: 17 }],
  [{ t: .3, type: 'medusa', path: 'shell', n: 12, spd: 14, gap: .22 }, { t: 6.4, type: 'kalamar', path: 'arc', n: 8, both: true, spd: 17 }]]);
N('Yılan Dansı', { diveEvery: 1.6, maxDive: 4, fire: 1, tractor: .3, waves: [
  { grid: ['..MKKM..', '.VVVVVV.', '.ZZZZZZ.'], paths: ['spiral', 'loop', 'side'], eel: { t: 9, path: 'sweep', n: 10 } },
  { grid: ['.FMKKMF.', 'VVVVVVVV', 'ZZZZZZZZ'], paths: ['hook', 'cross', 'wave', 'screw'], eel: [{ t: 8, path: 'coil', n: 9 }], carrier: 5 },
  { grid: ['.KMFFMK.', 'VVVVVVVV', '.ZZZZZZ.'], paths: ['eight', 'loop', 'drop'], eel: [{ t: 7, path: 'sweep', n: 10 }, { t: 11, path: 'rise', n: 8, flip: true }] },
  { grid: ['ZZZ..ZZZ'], paths: ['wave'], giant: 'medusa' }] });
X('Bin Kollu', 'binkollu');

// ---- 4 Batık Filo
N('Sisin İçinde', { diveEvery: 1.6, maxDive: 4, fire: 1, mods: { dark: .8 }, waves: [
  { grid: ['..FFFF..', '.VVVVVV.', 'ZZZZZZZZ'], paths: ['hook', 'drop', 'side'] },
  { grid: ['.K.FF.K.', 'VVVVVVVV', 'ZZZZZZZZ'], paths: ['cross', 'eight', 'loop'], carrier: 6, carrierKind: 'yelpaze' },
  { grid: ['F.KFFK.F', '.VVVVVV.', 'KKZZZZKK', 'ZZZZZZZZ'], paths: ['fountain', 'screw', 'wave'], motion: 'wave' },
  { rush: [{ t: .4, lanes: [-.5, .5], type: 'vatoz', n: 7 }, { t: 2.4, lanes: [-.85, 0, .85], type: 'zerre', n: 8 }, { t: 4.6, lanes: [-.3, .3], type: 'kalamar', n: 6 }] }] });
N('Kabuk Nöbeti', { diveEvery: 1.5, maxDive: 4, fire: 1, tractor: .3, waves: [
  { grid: ['..V.V.V..', '.VVYVYVV.', 'ZZZZZZZZZ'], paths: ['side', 'loop', 'wave'] },
  { grid: ['.FKYYKF.', 'VVVVVVVV', '.ZYZZYZ.', 'ZZZZZZZZ'], paths: ['spiral', 'screw', 'cross', 'hook'], carrier: 9 },
  { grid: ['.F.FF.F.', 'VYKYYKYV', 'VVVVVVVV', 'ZZZZZZZZ'], paths: ['drop', 'hook', 'loop'], motion: 'twin' }] });
B('Batıktan Kaçış', [
  [{ t: .3, type: 'vatoz', path: 'tide', n: 9, both: true, spd: 17 }, { t: 5, type: 'sandik', path: 'arc', n: 6, both: true, spd: 13, gap: .4 }],
  [{ t: .3, type: 'kalamar', path: 'dive', n: 9, both: true, spd: 17 }, { t: 5, type: 'vatoz', path: 'ring', n: 9, both: true, spd: 16 }]], { mods: { dark: .55 } });
N('Mızrakçılar', { diveEvery: 1.45, maxDive: 4, fire: 1, tractor: .3, pack: .4, mods: { dark: .5, rocks: { every: 3.4, min: .9, max: 1.8, spd: 4.5 } }, waves: [
  { grid: ['D..DD..D', '.VVVVVV.', 'ZZZZZZZZ'], paths: ['drop', 'side', 'loop'] },
  { grid: ['D.DFFD.D', '.KKYYKK.', 'VVVVVVVV', '.ZZZZZZ.'], paths: ['cross', 'eight', 'hook', 'spiral'], carrier: 8 },
  { grid: ['.D.FF.D.', 'DVVYYVVD', 'KKKKKKKK', 'ZZZZZZZZ'], paths: ['screw', 'wave', 'side'] },
  { grid: ['D......D'], paths: ['drop'], giant: 'yengec' }] });
X('İkiz Vatozlar', 'vatozlar', { mods: { dark: .25 } });

// ---- 5 Kaynar Akıntı
N('Köz Rüzgârı', { diveEvery: 1.5, maxDive: 4, fire: 1.05, entryFire: .1, mods: { wind: { force: 4.5, freq: .55 } }, waves: [
  { grid: ['..NNNN..', '.SSSSSS.', 'ZZZZZZZZ'], paths: ['spiral', 'hook', 'loop'] },
  { grid: ['.N.FF.N.', 'SVVVVVVS', 'ZZZZZZZZ'], paths: ['screw', 'wave', 'cross'], motion: 'shear', carrier: 6, carrierKind: 'mizrak' },
  { grid: ['.NSFFSN.', 'VVVVVVVV', 'SZZZZZZS', '..ZZZZ..'], paths: ['eight', 'side', 'drop'], motion: 'shear' },
  { rush: [{ t: .4, lanes: [-.8, -.4], type: 'yildiz', n: 6 }, { t: 1.8, lanes: [.4, .8], type: 'yildiz', n: 6 }, { t: 3.6, lanes: [-.6, 0, .6], type: 'zerre', n: 9 }] }] });
N('Bazalt Yağmuru', { diveEvery: 1.45, maxDive: 5, fire: 1.05, tractor: .3, mods: { rocks: { every: 1.35, min: .8, max: 1.9, spd: 7 } }, waves: [
  { grid: ['..BNNB..', '.VVVVVV.', '.ZZZZZZ.'], paths: ['side', 'eight', 'loop'] },
  { grid: ['.BNFFNB.', 'KVVVVVVK', 'ZZZZZZZZ'], paths: ['fountain', 'drop', 'screw'], carrier: 7 },
  { grid: ['N.BFFB.N', 'KVBVVBVK', 'BZZBBZZB', 'ZZZZZZZZ'], paths: ['cross', 'loop', 'spiral'] }] });
B('Lav Köprüsü', [
  [{ t: .3, type: 'yildiz', path: 'weave', n: 10, both: true, spd: 18 }, { t: 5, type: 'zerre', path: 'heart', n: 10, both: true, spd: 19 }],
  [{ t: .3, type: 'zerre', path: 'shell', n: 14, spd: 20, gap: .12 }, { t: 4.8, type: 'yildiz', path: 'star', n: 10, both: true, spd: 18 }]]);
N('Müren Yuvası', { diveEvery: 1.7, maxDive: 4, fire: 1.05, eelFire: 2.1, mods: { wind: { force: 3, freq: .4 } }, waves: [
  { grid: ['..NKKN..', '.VVVVVV.'], paths: ['loop', 'cross'], eel: [{ t: 3, path: 'sweep', n: 11 }, { t: 9, path: 'coil', n: 9, flip: true }] },
  { grid: ['.NKNNKN.', 'SSSSSSSS', 'ZZZZZZZZ'], paths: ['hook', 'spiral', 'side'], eel: [{ t: 9, path: 'rise', n: 13 }], carrier: 5 },
  { grid: ['.KNFFNK.', 'VVVVVVVV', 'ZZZZZZZZ'], paths: ['wave', 'screw', 'cross'], eel: [{ t: 6, path: 'sweep', n: 10 }, { t: 6.8, path: 'sweep', n: 10, flip: true }] },
  { grid: ['.VV..VV.'], paths: ['cross'], giant: 'nautilus' }] });
X('Leviathan', 'leviathan');

// ---- 6 Buz Sessizliği
N('Kırık Aynalar', { diveEvery: 1.4, maxDive: 5, fire: 1.1, entryFire: .12, mods: { rocks: { every: 2.4, min: .8, max: 1.8, spd: 5 } }, waves: [
  { grid: ['.D.DD.D.', '.SVVVVS.', 'ZZZZZZZZ'], paths: ['drop', 'wave', 'screw'] },
  { grid: ['.DMFFMD.', 'VVVVVVVV', 'ZZZZZZZZ', '..ZZZZ..'], paths: ['cross', 'spiral', 'hook', 'loop'], motion: 'wave', carrier: 7 },
  { grid: ['D.MNNM.D', 'SVVVVVVS', 'KKKKKKKK', 'ZZZZZZZZ'], paths: ['eight', 'side', 'fountain'], motion: 'twin' }] });
N('Kutup Zırhı', { diveEvery: 1.4, maxDive: 5, fire: 1.1, tractor: .3, pack: .45, waves: [
  { grid: ['..N.N.N..', '.VYVYVYV.', 'ZZZZZZZZZ'], paths: ['side', 'eight', 'loop'] },
  { grid: ['.DNFFND.', '.VYVVYV.', 'KKKKKKKK', 'ZZZZZZZZ'], paths: ['fountain', 'hook', 'cross', 'wave'], motion: 'march', carrier: 9 },
  { grid: ['.NFNNFN.', 'YVVVVVVY', 'KVVVVVVK', 'ZZZZZZZZ'], paths: ['spiral', 'drop', 'screw'], motion: 'wave' },
  { rush: [{ t: .4, lanes: [-.75, .75], type: 'kalamar', n: 7 }, { t: 2.3, lanes: [-.35, .35], type: 'vatoz', n: 8 }, { t: 4.3, lanes: [-.85, -.3, .3, .85], type: 'zerre', n: 7 }] }] });
B('Kutup Işıkları', [
  [{ t: .3, type: 'medusa', path: 'tide', n: 9, both: true, spd: 16, gap: .22 }, { t: 5.4, type: 'vatoz', path: 'ring', n: 10, both: true, spd: 19 }],
  [{ t: .3, type: 'zerre', path: 'heart', n: 14, both: true, spd: 20 }, { t: 5.4, type: 'denizati', path: 'arc', n: 9, both: true, spd: 18 }]]);
N('Donmuş Koro', { diveEvery: 1.3, maxDive: 5, fire: 1.1, tractor: .25, pack: .5, entryFire: .12, mods: { chorus: 5.5, rocks: { every: 3.2, min: 1, max: 2, spd: 5.5 } }, waves: [
  { grid: ['..MMMM..', '.MVVVVM.', '..VVVV..', '...ZZ...'], motion: 'orbit', paths: ['spiral', 'eight', 'screw'] },
  { grid: ['D.MNNM.D', '.KYKKYK.', 'VVVVVVVV', 'ZZZZZZZZ'], paths: ['side', 'drop', 'hook', 'cross'], carrier: 8, eel: { t: 14, path: 'rise', n: 10 } },
  { grid: ['..FMMF..', '.NVVVVN.', '.KVVVVK.', '..ZZZZ..'], motion: 'orbit', paths: ['wave', 'loop', 'fountain'] },
  { grid: ['VVV..VVV'], paths: ['side'], giant: 'kalamar' }] });
X('Sarmal', 'sarmal');

// ---- 7 Kandilli (tinted: machines built from what the lighthouse caught)
N('Dost Ateşi', { diveEvery: 1.35, maxDive: 5, fire: 1.15, mods: { tint: 1, lasers: { every: 5.5, n: 1 } }, waves: [
  { grid: ['..VVVV..', '.VVVVVV.', 'ZZZZZZZZ', 'ZZZZZZZZ'], paths: ['cross', 'wave', 'loop', 'side'] },
  { grid: ['.K.FF.K.', 'VVVVVVVV', 'SSZZZZSS'], paths: ['screw', 'hook', 'eight'], carrier: 6, carrierKind: 'igne' },
  { grid: ['D.NFFN.D', 'SVVVVVVS', 'KKKKKKKK', 'ZZZZZZZZ'], paths: ['spiral', 'cross', 'drop'], motion: 'march' },
  { rush: [{ t: .4, lanes: [-.6, .6], type: 'zerre', n: 9 }, { t: 2.2, lanes: [-.2, .2], type: 'vatoz', n: 8 }, { t: 4.2, lanes: [-.8, 0, .8], type: 'kalamar', n: 6 }] }] });
N('Pirinç Saatler', { diveEvery: 1.3, maxDive: 5, fire: 1.15, tractor: .25, pack: .5, mods: { tint: 1, lasers: { every: 5, n: 2 } }, waves: [
  { grid: ['..NYYN..', '.VVVVVV.', '.VVVVVV.', '..ZZZZ..'], motion: 'clock', paths: ['spiral', 'side', 'loop'] },
  { grid: ['DNFFFFND', '.KKYYKK.', 'VVVVVVVV', 'ZZZZZZZZ'], paths: ['drop', 'cross', 'fountain', 'wave'], carrier: 9 },
  { grid: ['..FNNF..', '.YVVVVY.', '.KVVVVK.', '..SSSS..'], motion: 'clock', paths: ['eight', 'screw', 'hook'] }] });
B('Ayna Salonu', [
  [{ t: .3, type: 'zerre', path: 'star', n: 12, both: true, spd: 20 }, { t: 5, type: 'vatoz', path: 'heart', n: 10, both: true, spd: 20 }],
  [{ t: .3, type: 'kalamar', path: 'weave', n: 11, both: true, spd: 20 }, { t: 5, type: 'yildiz', path: 'shell', n: 14, spd: 21 }]], { mods: { tint: 1 } });
N('Işığın Bedeli', { diveEvery: 1.25, maxDive: 6, fire: 1.2, tractor: .25, pack: .5, entryFire: .15, mods: { tint: 1, lasers: { every: 5.2, n: 2, tilt: .5 } }, waves: [
  { grid: ['.D.NN.D.', 'SVVVVVVS', 'ZZZZZZZZ'], paths: ['hook', 'eight', 'side'], eel: { t: 9, path: 'sweep', n: 10 } },
  { grid: ['.BFNNFB.', 'VYVVVVYV', 'KKKKKKKK', 'ZZZZZZZZ'], paths: ['wave', 'spiral', 'cross', 'screw'], carrier: 8 },
  { grid: ['D.FNNF.D', 'SVYVVYVS', 'KKKKKKKK', 'ZZZZZZZZ'], paths: ['fountain', 'loop', 'eight'], eel: { t: 10, path: 'coil', n: 12 } },
  { grid: ['.KK..KK.'], paths: ['wave'], giant: 'denizati' }] });
X('Muhafız', 'muhafiz', { mods: { tint: 1 } });

// ---- 8 Yıldız Yuvası
N('Çalınan Gökyüzü', { diveEvery: 1.25, maxDive: 6, fire: 1.2, pack: .5, entryFire: .15, tractor: .2, waves: [
  { grid: ['..MFFM..', '.VVVVVV.', 'ZZZZZZZZ'], paths: ['spiral', 'cross', 'fountain'], motion: 'wave' },
  { grid: ['.NMKKMN.', 'VVVVVVVV', 'SSSSSSSS'], paths: ['eight', 'screw', 'hook'], carrier: 6 },
  { grid: ['D.FYYF.D', 'KVVVVVVK', 'ZZZZZZZZ'], paths: ['side', 'drop', 'loop'] },
  { rush: [{ t: .4, lanes: [-.8, -.3, .3, .8], type: 'zerre', n: 7 }, { t: 2.4, lanes: [-.55, .55], type: 'medusa', n: 6 }, { t: 4.6, lanes: [-.85, 0, .85], type: 'vatoz', n: 8 }] }] });
N('İki Ateş Arasında', { diveEvery: 1.2, maxDive: 6, fire: 1.2, pack: .5, tractor: .2, mods: { chorus: 6, lasers: { every: 5, n: 2 }, rocks: { every: 3.2, min: .8, max: 1.6, spd: 6 } }, waves: [
  { grid: ['..KNNK..', '.SVVVVS.', 'ZZZZZZZZ'], paths: ['wave', 'loop', 'screw'], eel: { t: 8, path: 'coil', n: 11 } },
  { grid: ['.BDFFDB.', '.VYVVYV.', 'KKKKKKKK', 'ZZZZZZZZ'], paths: ['cross', 'side', 'spiral', 'hook'], motion: 'march', carrier: 7 },
  { grid: ['N.DFFD.N', 'MVVVVVVM', 'SSSSSSSS', 'ZZZZZZZZ'], paths: ['eight', 'drop', 'fountain'], motion: 'shear' }] });
B('Yıldız Tozu', [
  [{ t: .3, type: 'zerre', path: 'heart', n: 14, both: true, spd: 20 }, { t: 5, type: 'medusa', path: 'ring', n: 10, both: true, spd: 18, gap: .2 }],
  [{ t: .3, type: 'vatoz', path: 'shell', n: 16, spd: 22 }, { t: 4.6, type: 'yildiz', path: 'tide', n: 12, both: true, spd: 20 }],
  [{ t: .3, type: 'sandik', path: 'weave', n: 8, both: true, spd: 16, gap: .3 }]]);
N('Son Dizi', { diveEvery: 1.1, maxDive: 7, fire: 1.25, pack: .55, entryFire: .16, tractor: .2, waves: [
  { grid: ['...FFFF...', '.VVVVVVVV.', '.KKKKKKKK.', 'ZZZZZZZZZZ'], paths: ['loop', 'side', 'cross', 'spiral', 'wave'] },
  { grid: ['.NDNNDN.', 'YSSSSSSY', 'VVVVVVVV', 'ZZZZZZZZ'], paths: ['hook', 'eight', 'screw', 'fountain'], eel: { t: 12, path: 'rise', n: 12 }, carrier: 8 },
  { grid: ['.FMNNMF.', 'DKYVVYKD', 'VVVVVVVV', 'SSSSSSSS', 'ZZZZZZZZ'], paths: ['spiral', 'cross', 'loop', 'drop'], motion: 'wave' },
  { grid: ['VVVVVVVV'], paths: ['spiral'], giant: 'fener' }] });
X('Büyük Fener', 'buyukfener', { mira: true });

export const LEVELS = [...L.map((l, i) => { const s = Math.floor(i / 5); return { ...l, n: i + 1, sector: s, hp: 1 + s * .17, bspd: .84 + s * .04, slotFire: s < 1 ? .6 : .4, early: l.early ?? (s < 1 ? 6 : 14 + s * 2), entryFire: (l.entryFire || 0) + (s < 1 ? .2 : .12) + s * .01 }; }), ...voyage2(), ...voyage3(), ...voyage4()];

// ---- endless night: waves are drawn from the whole cast, getting denser and faster
const ROW = [['..FFFF..', '.KFFFFK.', '..MMMM..', '.NN..NN.', 'D.FFFF.D', '.SFFFFS.', 'BBFFFFBB', 'D.NNNN.D'], ['VVVVVVVV', '.VVVVVV.', 'SVVVVVVS', '.VYVVYV.', 'KVVVVVVK', 'KKKKKKKK', 'YVVVVVVY'], ['ZZZZZZZZ', '.ZZZZZZ.', 'SSSSSSSS', 'BZZZZZZB', 'VVVVVVVV'], ['ZZZZZZZZ', '..ZZZZ..', '.ZZZZZZ.', 'KKZZZZKK']];
export const ENDLESS = { n: 0, endless: true, kind: 'normal', name: 'Sonsuz Gece', sector: 0, diveEvery: 1.7, maxDive: 3, fire: .9, tractor: .4, pack: .4, waves: [], early: 10, slotFire: .25, hp: 1, bspd: .9, mods: {} };
export function endlessWave(def, i, r) {
  const pk = a => a[Math.floor(r() * a.length)], k = Math.min(1, i / 40), hard = Math.min(ROW[0].length, 2 + Math.floor(i / 2)); def.sector = Math.floor(i / 4) % 16; def.hp = 1 + i * .045; def.bspd = Math.min(1.25, .88 + i * .01); def.fire = .9 + k * .6; def.diveEvery = 1.7 - k * .8; def.maxDive = 3 + Math.floor(k * 5); def.entryFire = .04 + k * .14; def.pack = .3 + k * .3; def.eelFire = 1.7 - k * .5;
  const s = def.sector % 8; def.mods = { tint: s === 6 ? 1 : 0, dark: s === 3 ? .55 : 0, rocks: [1, 4, 5].includes(s) ? { every: 3 - k, min: .7, max: 1.6, spd: 5 + k * 2 } : null, wind: s === 4 ? { force: 3, freq: .5 } : null, lasers: s >= 6 ? { every: 5.5 - k * 1.5, n: 1 + (k > .5 ? 1 : 0) } : null };
  if (i % 8 === 7) { const P = Object.keys({ arc: 1, heart: 1, weave: 1, ring: 1, star: 1, tide: 1 }); return { bonus: [{ t: .3, type: pk(['zerre', 'vatoz', 'yildiz']), path: pk(P), n: 10, both: true, spd: 16 + k * 5 }, { t: 5, type: pk(['medusa', 'kalamar', 'sandik']), path: pk(P), n: 7, both: true, spd: 15 + k * 4, gap: .25 }] }; }
  if (i % 8 === 4) return { grid: ['.ZZZZZZ.'], paths: ['wave'], giant: pk(['yildiz', 'medusa', 'yengec', 'nautilus', 'kalamar', 'denizati', 'fener']) }; if (i % 8 === 2 && i > 2) return { rush: [{ t: .4, lanes: [-.7, .7], type: pk(['zerre', 'vatoz']), n: 8 }, { t: 2.3, lanes: [-.3, .3], type: pk(['kalamar', 'vatoz']), n: 7 }, { t: 4.3, lanes: [-.85, 0, .85], type: 'zerre', n: 8 }] };
  const n = i < 2 ? 2 : i < 8 ? 3 : 4, grid = [pk(ROW[0].slice(0, hard)), pk(ROW[1].slice(0, Math.min(7, 2 + Math.floor(i / 3)))), pk(ROW[2].slice(0, i < 4 ? 2 : 5)), pk(ROW[3])].slice(0, n), names = ['loop', 'side', 'wave', 'spiral', 'cross', 'eight', 'hook', 'fountain', 'screw', 'drop'], paths = []; while (paths.length < 4) { const q = pk(names); if (!paths.includes(q)) paths.push(q); }
  return { grid, paths, motion: pk([null, null, 'wave', 'shear', 'orbit', 'march', 'twin', 'clock']), carrier: i % 2 ? 6 : undefined, eel: i > 5 && r() < .3 ? { t: 8, path: pk(['sweep', 'coil', 'rise']), n: 9 + Math.floor(k * 4) } : undefined };
}
