// Third voyage: levels 81..120, Pusula's own sea. Every formation is a small picture of the level's name.
// Letters as in levels.js plus T turna, C cark, L mercek, I murekkep. run = a flight through walls with gaps (see sim.startRun).
export const SEA = [
  { name: 'Kâğıt Denizi', sub: 'Dalgaları katlanmış sular' }, { name: 'Mürekkep Çukuru', sub: 'Haritanın silinen yeri' }, { name: 'Batık Şehir', sub: 'Yıldız ışığıyla yaşayanlar' }, { name: 'Saat Mezarlığı', sub: 'Aynı anda duran bin saat' },
  { name: 'Mıknatıs Kutbu', sub: 'Hiçbir iğnenin durmadığı yer' }, { name: 'İpek Geçit', sub: 'Yıldızların örüldüğü ağ' }, { name: 'Oyuncak Tersanesi', sub: 'Kurulmayı bekleyenler' }, { name: 'Haritacı\'nın Evi', sub: 'Her yolun çıktığı masa' },
];
const L = [];
const at = (s, k) => ({ n: 81 + s * 5 + k, sector: 16 + s, hp: 2.7 + s * .1, bspd: 1.1 + s * .02 });
const N = (s, k, name, waves, o = {}) => L.push({ kind: 'normal', name, waves, diveEvery: 1.25 - s * .015, maxDive: 5 + (s >> 2), fire: 1.35 + s * .02, tractor: .25, pack: .5, entryFire: .15, slotFire: .4, eelFire: 1.6, early: 20, ...at(s, k), ...o });
const B = (s, name, waves) => L.push({ kind: 'bonus', name, waves: waves.map(w => ({ bonus: w })), ...at(s, 2) });
const X = (s, name, boss) => L.push({ kind: 'boss', name, boss, mods: {}, ...at(s, 4), hp: 2.4 });
const g = (grid, paths, o = {}) => ({ grid, paths, ...o }), run = (n, style, types, o = {}) => ({ run: { n, style, types, ...o } });
const b = (t, type, path, n = 9, o = {}) => ({ t, type, path, n, both: true, spd: 18, gap: .19, ...o }), eel = (t, path, n = 10, flip) => ({ t, path, n, flip });

// 81 Kâğıt Denizi: cranes, fans, a paper boat
N(0, 0, 'Katlanan Rüya', [g(['T..TT..T', '.TTTTTT.', '..VTTV..'], ['fold', 'side', 'fold']), g(['...TT...', 'V.TTTT.V', 'VVVVVVVV', '.ZZZZZZ.'], ['zigzag', 'wave', 'comet'], { motion: 'pages', carrier: 6 }), { rush: [{ t: .4, lanes: [-.8, .8], type: 'turna', n: 6, gap: .18 }, { t: 2.4, lanes: [-.4, .4], type: 'turna', n: 6, gap: .18 }, { t: 4.6, lanes: [-.8, 0, .8], type: 'vatoz', n: 7 }] }]);
N(0, 1, 'Dar Sayfalar', [run(7, 'gap', ['turna', 'vatoz']), g(['T.TTTT.T', '.VVVVVV.', '..TVVT..'], ['zigzag', 'cross'], { motion: 'pages', carrier: 5 }), run(9, 'gap', ['turna', 'zerre'], { shift: 7 })]);
B(0, 'Kâğıt Gemiler', [[b(.3, 'turna', 'zig', 10), b(4.8, 'turna', 'flower', 9)], [b(.3, 'vatoz', 'infinity', 10), b(4.9, 'sandik', 'crown', 6, { gap: .35 })]]);
N(0, 3, 'Buruşuk Gökyüzü', [g(['.L.TT.L.', 'TTTTTTTT', 'VV.VV.VV'], ['fold', 'loop', 'spiral'], { motion: 'wave' }), g(['T.T..T.T', '.TVTTVT.', 'VVVVVVVV'], ['comet', 'fold'], { motion: 'pendulum', eel: eel(7, 'sweep') }), g(['VT.TT.TV', '.VVVVVV.'], ['zigzag', 'wave'], { giant: 'turna' })], { mods: { wind: { force: 4, freq: .6 } } });
X(0, 'Kâğıt Ejder', 'kagitejder');
// 86 Mürekkep Çukuru: dark, drops that hang
N(1, 0, 'Silinen Yer', [g(['.I.II.I.', 'IKKIIKKI', '.VVVVVV.'], ['drop', 'side', 'wave']), g(['..IIII..', '.IVVVVI.', 'KVV..VVK', 'ZZZZZZZZ'], ['spiral', 'eight', 'cross'], { motion: 'orbit', carrier: 6 }), g(['I.I..I.I', 'KKKKKKKK', '.VVVVVV.'], ['fountain', 'hook'], { motion: 'wave' })], { mods: { dark: .4 } });
N(1, 1, 'Karanlık Koridor', [run(7, 'slide', ['kalamar', 'zerre']), g(['..I..I..', '.KIKKIK.', 'VVVVVVVV'], ['drop', 'screw'], { motion: 'twin', carrier: 5 }), run(9, 'slide', ['kalamar', 'vatoz'], { shift: 5 })], { mods: { dark: .45 } });
B(1, 'Mürekkep Avı', [[b(.3, 'murekkep', 'shell', 10), b(5, 'kalamar', 'infinity', 9)], [b(.3, 'zerre', 'crown', 12), b(4.6, 'murekkep', 'zig', 9)]]);
N(1, 3, 'Taşan Hokka', [g(['I.LIIL.I', '.IKIIKI.', 'VVVVVVVV'], ['eight', 'drop', 'side'], { motion: 'pendulum' }), g(['.IIIIII.', 'K.KVVK.K', 'ZZVVVVZZ'], ['screw', 'fountain'], { motion: 'wave', eel: [eel(6, 'coil'), eel(10, 'rise', 9, 1)] }), g(['KK.II.KK', '.VVVVVV.'], ['spiral', 'cross'], { giant: 'murekkep' })], { mods: { dark: .35, chorus: 7 } });
X(1, 'Kara Kalem', 'karakalem');
// 91 Batık Şehir: brick walls, columns, a drowned crowd
N(2, 0, 'Uyuyan Sokaklar', [g(['Y.N..N.Y', 'V.V..V.V', 'VVV..VVV', 'VVVVVVVV'], ['side', 'cross', 'loop']), g(['..NYYN..', '.V.VV.V.', '.V.VV.V.', 'ZZZZZZZZ'], ['hook', 'wave', 'drop'], { motion: 'march', carrier: 6 }), { rush: [{ t: .4, lanes: [-.85, -.45], type: 'vatoz', n: 7 }, { t: 2.2, lanes: [.45, .85], type: 'vatoz', n: 7 }, { t: 4.2, lanes: [-.65, 0, .65], type: 'yildiz', n: 6 }] }], { mods: { rocks: { every: 2.4, min: .8, max: 1.6, spd: 6 } } });
N(2, 1, 'Eski Surlar', [run(6, 'brick', ['vatoz', 'zerre']), g(['N.Y..Y.N', 'VVVVVVVV', '.V.VV.V.'], ['side', 'eight'], { motion: 'shear', carrier: 5 }), run(8, 'brick', ['yildiz', 'vatoz'])]);
B(2, 'Batık Hazine', [[b(.3, 'sandik', 'crown', 6, { gap: .34 }), b(5, 'yildiz', 'star', 9)], [b(.3, 'denizati', 'heart', 9), b(4.8, 'sandik', 'infinity', 6, { gap: .34 })]]);
N(2, 3, 'Sular Çekilirken', [g(['L.NNNN.L', 'Y.VVVV.Y', 'VV.VV.VV'], ['cross', 'loop'], { motion: 'pendulum' }), g(['N..II..N', 'VIV..VIV', 'VVVVVVVV'], ['spiral', 'side'], { motion: 'twin', eel: eel(7, 'coil', 11) }), g(['V.V..V.V', 'VVV..VVV'], ['drop', 'wave'], { giant: 'yengec' })], { mods: { rocks: { every: 1.9, min: .8, max: 1.7, spd: 6.5 }, wind: { force: 2.6, freq: .35 } } });
X(2, 'Taş Bekçi', 'heykel');
// 96 Saat Mezarlığı: time stops and starts
const H = { halt: { every: 6.5, len: 1.3 } };
N(3, 0, 'Duran Saat', [g(['..CCCC..', '.V....V.', '.V.VV.V.', '..VVVV..'], ['tick', 'loop']), g(['C.C..C.C', '.C.CC.C.', 'VVVVVVVV'], ['spiral', 'tick'], { motion: 'clock', carrier: 6 }), g(['...CC...', '..CVVC..', '.VVVVVV.', 'ZZZZZZZZ'], ['tick', 'eight'], { motion: 'tick' })], { mods: H });
N(3, 1, 'On İki Kapı', [run(6, 'door', ['zerre', 'vatoz']), g(['CC.VV.CC', '.VVVVVV.', '..VCCV..'], ['tick', 'side'], { motion: 'tick', carrier: 5 }), run(8, 'door', ['vatoz', 'turna'])]);
B(3, 'Guguklu Saat', [[b(.3, 'turna', 'dive', 10), b(4.6, 'cark', 'clockring', 8)], [b(.3, 'turna', 'clockring', 10), b(5, 'cark', 'infinity', 8)]]);
N(3, 3, 'Geri Sayım', [g(['LC.CC.CL', '.VVCCVV.', 'V.V..V.V'], ['tick', 'comet'], { motion: 'clock' }), g(['C.C.C.C.', '.C.C.C.C', 'VVVVVVVV'], ['fold', 'tick'], { motion: 'pages', eel: eel(7, 'rise', 10) }), g(['VVC..CVV', '.V.CC.V.'], ['spiral', 'loop'], { giant: 'cark' })], { mods: { ...H, chorus: 7 } });
X(3, 'Gece Yarısı', 'geceyarisi');
// 101 Mıknatıs Kutbu: Pusula flies beside you from here on; shots bend
N(4, 0, 'Şaşkın İğne', [g(['D..NN..D', 'CC.VV.CC', '.VVVVVV.'], ['comet', 'side']), g(['VVV..DDD', 'VCV..DND', 'VVV..DDD'], ['cross', 'wave'], { motion: 'twin', carrier: 6 }), { rush: [{ t: .4, lanes: [-.9, -.6, -.3], type: 'yildiz', n: 5 }, { t: 2.6, lanes: [.3, .6, .9], type: 'yildiz', n: 5 }, { t: 5, lanes: [-.7, 0, .7], type: 'cark', n: 4, gap: .3, spd: 15 }] }], { mods: { wind: { force: 6, freq: .75 }, bend: 1 } });
N(4, 1, 'Kuzey Işıkları', [run(8, 'slide', ['yildiz', 'zerre'], { shift: 6 }), g(['DD.LL.DD', '.VVVVVV.', 'VV....VV'], ['spiral', 'comet'], { motion: 'wave', carrier: 5 }), run(9, 'twogap', ['vatoz', 'yildiz'])], { mods: { wind: { force: 3, freq: .5 } } });
B(4, 'Işık Perdesi', [[b(.3, 'medusa', 'zig', 10), b(4.8, 'denizati', 'flower', 9)], [b(.3, 'yildiz', 'clockring', 10), b(4.8, 'medusa', 'crown', 9)], [b(.3, 'zerre', 'infinity', 12)]]);
N(4, 3, 'İki Uç Arasında', [g(['CDCDDCDC', 'V.VVVV.V', '..VVVV..'], ['side', 'fold'], { motion: 'shear' }), g(['N.LVVL.N', '.CVVVVC.', 'V......V'], ['cross', 'eight'], { motion: 'orbit', eel: [eel(6, 'sweep'), eel(9, 'sweep', 10, 1)] }), g(['DD....DD', 'VVV..VVV'], ['wave', 'loop'], { giant: 'denizati' })], { mods: { wind: { force: 6.5, freq: .6 }, bend: 1.2, lasers: { every: 6, n: 1, tilt: .5 } } });
X(4, 'İkiz Kutup', 'ikizkutup');
// 106 İpek Geçit: threads of light, a web that breathes
const T3 = (every, n) => ({ lasers: { every, n, tilt: 1.3, w: .5 } });
N(5, 0, 'İlk İplik', [g(['Y..LL..Y', '.V.VV.V.', '..VVVV..', '.V.VV.V.'], ['drop', 'spiral']), g(['L.V..V.L', '.VYVVYV.', '..VVVV..', 'V..VV..V'], ['fold', 'drop'], { motion: 'web', carrier: 6 }), g(['VVVVVVVV', 'V..YY..V', 'VVVVVVVV'], ['screw', 'cross'], { motion: 'web' })], { mods: T3(5.5, 2) });
N(5, 1, 'Ağın Gözleri', [run(8, 'twogap', ['zerre', 'vatoz']), g(['.L.YY.L.', 'VVVVVVVV', 'V.V..V.V'], ['drop', 'eight'], { motion: 'web', carrier: 5 }), run(10, 'gap', ['vatoz', 'turna'], { shift: 8 })]);
B(5, 'Çiy Damlaları', [[b(.3, 'zerre', 'flower', 12), b(4.8, 'medusa', 'shell', 9)], [b(.3, 'kalamar', 'star', 10), b(4.6, 'zerre', 'clockring', 12)], [b(.3, 'sandik', 'heart', 6, { gap: .34 })]]);
N(5, 3, 'Titreyen Düğüm', [g(['LY.II.YL', '.VVIIVV.', 'V.VVVV.V'], ['spiral', 'drop'], { motion: 'web' }), g(['I.LVVL.I', '.V.YY.V.', 'VVVVVVVV'], ['screw', 'fold'], { motion: 'pendulum', eel: [eel(6, 'coil', 11), eel(11, 'rise')] }), g(['V.VVVV.V', '..VVVV..'], ['drop', 'side'], { giant: 'mercek' })], { mods: { ...T3(5, 3), chorus: 7.5 } });
X(5, 'Dokumacı', 'dokumaci');
// 111 Oyuncak Tersanesi: everything bounces
N(6, 0, 'Kurmalı Donanma', [g(['..C..C..', '.BCBBCB.', 'VVVVVVVV', '.ZZZZZZ.'], ['tick', 'zigzag']), g(['B.T..T.B', '.TTTTTT.', 'CVVVVVVC'], ['zigzag', 'fold'], { motion: 'march', carrier: 6 }), { rush: [{ t: .4, lanes: [-.8, -.3, .3, .8], type: 'zerre', n: 9 }, { t: 2.8, lanes: [-.55, .55], type: 'cark', n: 5, gap: .28, spd: 15 }, { t: 5, lanes: [-.8, 0, .8], type: 'turna', n: 6 }] }], { mods: { mirror: 1 } });
N(6, 1, 'Raylı Yol', [run(8, 'door', ['cark', 'zerre']), g(['BB.CC.BB', '.VVVVVV.', 'T.T..T.T'], ['zigzag', 'comet'], { motion: 'tick', carrier: 5 }), run(9, 'slide', ['turna', 'vatoz'], { shift: 7, spd: 8.4 })], { mods: { mirror: 1 } });
B(6, 'Bayram Yeri', [[b(.3, 'balon', 'crown', 10), b(4.8, 'turna', 'infinity', 10)], [b(.3, 'yildiz', 'flower', 10), b(4.8, 'balon', 'zig', 10)], [b(.3, 'sandik', 'clockring', 6, { gap: .34 })]]);
N(6, 3, 'Unutulan Dolap', [g(['L.CBBC.L', 'T.TTTT.T', '.VVVVVV.'], ['fold', 'tick'], { motion: 'pages' }), g(['CB.NN.BC', '.T.TT.T.', 'VVVVVVVV'], ['zigzag', 'loop'], { motion: 'clock', eel: eel(7, 'sweep', 11) }), g(['TT....TT', 'B.VVVV.B'], ['comet', 'fold'], { giant: 'cark' })], { mods: { mirror: 1, rocks: { every: 2.4, min: .8, max: 1.7, spd: 7 } } });
X(6, 'Kutudan Çıkan', 'kutucu');
// 116 Haritacı'nın Evi: all of it at once, in small doses
N(7, 0, 'Tanıdık Işık', [g(['LT.CC.TL', 'TCVVVVCT', '..VVVV..'], ['comet', 'fold', 'tick'], { motion: 'orbit' }), g(['I.CLLC.I', '.IVVVVI.', 'V.VVVV.V'], ['drop', 'spiral'], { motion: 'clock', carrier: 6 }), g(['T.T..T.T', 'CCCCCCCC', '.VVVVVV.'], ['tick', 'zigzag'], { motion: 'pendulum' })], { mods: { halt: { every: 8, len: 1.2 } } });
N(7, 1, 'Çizilmemiş Yol', [run(7, 'brick', ['vatoz', 'turna']), run(8, 'door', ['turna', 'cark']), g(['L.CTTC.L', '.TVVVVT.'], ['comet', 'fold'], { motion: 'web', carrier: 4 }), run(8, 'slide', ['turna', 'vatoz'], { shift: 7 })]);
B(7, 'Bütün Rotalar', [[b(.3, 'turna', 'clockring', 10), b(4.8, 'cark', 'crown', 9)], [b(.3, 'murekkep', 'flower', 9), b(4.8, 'turna', 'star', 10)], [b(.3, 'sandik', 'infinity', 6, { gap: .34 }), b(4.8, 'zerre', 'zig', 12)]]);
N(7, 3, 'Eve Dönüş', [g(['CLTCCTLC', 'TTIVVITT', 'VVVVVVVV'], ['fold', 'tick', 'drop'], { motion: 'web' }), g(['L.IIII.L', 'CTVVVVTC', 'V.VVVV.V'], ['comet', 'spiral'], { motion: 'clock', eel: [eel(6, 'coil', 11), eel(10, 'sweep', 10, 1)] }), g(['TC....CT', '.VVVVVV.'], ['zigzag', 'loop'], { giant: 'mercek' })], { mods: { halt: { every: 7.5, len: 1.2 }, lasers: { every: 6, n: 2, tilt: .9, w: .55 } } });
X(7, 'Haritacı', 'haritaci');
export const voyage3 = () => L.slice().sort((a, b) => a.n - b.n);
