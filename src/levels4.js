// Fourth voyage (121..160, the other shore) and fifth voyage (161..200, dawn). Letters as in levels3.js plus
// P ucak, R drone, O torpil, U zirh (people's machines) and A yarasa, G golge, E goz, H pervane (the night's own).
// New mods: search (searchlights that call fire on you), shadow (your own shadow repeats your path). New run style: canyon.
export const SHORE = [
  { name: 'Sisli Liman', sub: 'Haritada olmayan kıyı' }, { name: 'Rüzgâr Tarlası', sub: 'Dev değirmenlerin arası' }, { name: 'Gece Rayları', sub: 'Son trenin geçtiği yer' }, { name: 'Ayna Göl', sub: 'İki gemi, tek yansıma' },
  { name: 'Mayınlı Sular', sub: 'Kimsenin geçmediği boğaz' }, { name: 'Işıldak Ormanı', sub: 'Işığa yakalanma' }, { name: 'Sessiz Cephe', sub: 'Bizden korkanların duvarı' }, { name: 'Karşı Fener', sub: 'Yıldızların saklandığı kafes' },
];
export const DAWN = [
  { name: 'Son Işıklar', sub: 'Akşamı uzun süren şehir' }, { name: 'Gölge Ormanı', sub: 'Ağaçların bile gölgesi yürür' }, { name: 'Unutulan Rüyalar', sub: 'Uyanınca kaybolan yer' }, { name: 'Ay Merdiveni', sub: 'Göğe çıkan basamaklar' },
  { name: 'Donmuş Dalgalar', sub: 'Sesin bile üşüdüğü deniz' }, { name: 'Sönmüş Güneşler', sub: 'Külün altında köz var' }, { name: 'Gecenin Kalbi', sub: 'Karanlığın en eski yeri' }, { name: 'Ufuk', sub: 'Sabahın saklandığı çizgi' },
];
const L = [];
const at = (s, k) => ({ n: 121 + s * 5 + k, sector: 24 + s, hp: 3.5 + s * .08, bspd: 1.16 + s * .012 });
const N = (s, k, name, waves, o = {}) => L.push({ kind: 'normal', name, waves, diveEvery: 1.2 - s * .012, maxDive: 6, fire: 1.25 + s * .015, tractor: .2, pack: .5, entryFire: .14, slotFire: .38, eelFire: 1.6, early: 20, ...at(s, k), ...o });
const B = (s, name, waves) => L.push({ kind: 'bonus', name, waves: waves.map(w => ({ bonus: w })), ...at(s, 2) });
const X = (s, name, boss, mods = {}) => L.push({ kind: 'boss', name, boss, mods, ...at(s, 4), hp: 2.7 });
const g = (grid, paths, o = {}) => ({ grid, paths, ...o }), run = (n, style, types, o = {}) => ({ run: { n, style, types, ...o } });
const b = (t, type, path, n = 9, o = {}) => ({ t, type, path, n, both: true, spd: 18.5, gap: .19, ...o }), eel = (t, path, n = 10, flip) => ({ t, path, n, flip });
const r = (t, type, lanes, n = 6, o = {}) => ({ t, type, lanes, n, gap: .18, ...o });

// 121 Sisli Liman: patrols, a harbour wall, a boom that opens
N(0, 0, 'Yabancı Kıyı', [g(['P..PP..P', '.PPPPPP.', '..RRRR..'], ['side', 'loop']), g(['...OO...', 'R.PPPP.R', 'PP.PP.PP', '.VVVVVV.'], ['cross', 'wave', 'hook'], { motion: 'march', carrier: 6 }), { rush: [r(.4, 'ucak', [-.8, .8]), r(2.2, 'ucak', [-.35, .35]), r(4.2, 'ucak', [-.8, 0, .8], 5)] }]);
N(0, 1, 'Liman Ağzı', [run(8, 'door', ['ucak', 'zerre']), g(['R.OPPO.R', '.PPPPPP.', 'VV.VV.VV'], ['side', 'comet'], { motion: 'twin', carrier: 5 }), run(9, 'gap', ['ucak', 'drone'], { shift: 7 })]);
B(0, 'Tören Uçuşu', [[b(.3, 'ucak', 'heart', 10), b(4.8, 'ucak', 'star', 10)], [b(.3, 'drone', 'crown', 9), b(4.8, 'sandik', 'infinity', 6, { gap: .34 })]]);
N(0, 3, 'Devriye', [g(['U.RRRR.U', '.PPPPPP.', '..OOOO..'], ['cross', 'loop'], { motion: 'wave' }), g(['O.PPPP.O', 'RRR..RRR', '.V.VV.V.'], ['fold', 'side'], { motion: 'orbit', eel: eel(7, 'sweep') }), g(['PP.PP.PP', '.RRRRRR.'], ['comet', 'wave'], { giant: 'ucak' })], { mods: { search: { n: 1 } } });
X(0, 'Amiral Gemisi', 'amiral');
// 126 Rüzgâr Tarlası: side winds, a winding canyon
const W4 = f => ({ wind: { force: f, freq: .55 } });
N(1, 0, 'Ters Rüzgâr', [g(['R.R..R.R', '.PPPPPP.', 'PP....PP'], ['wave', 'comet']), g(['..RRRR..', 'P.OPPO.P', '.PPPPPP.', '..VVVV..'], ['zigzag', 'side'], { motion: 'shear', carrier: 6 }), g(['BB.RR.BB', '.PPPPPP.'], ['fold', 'cross'], { motion: 'wave' })], { mods: W4(5.5) });
N(1, 1, 'Kanyon Uçuşu', [run(30, 'canyon', ['ucak', 'zerre']), g(['P.RRRR.P', 'PPPPPPPP', '.O.VV.O.'], ['side', 'eight'], { motion: 'pendulum', carrier: 5 }), run(36, 'canyon', ['drone', 'ucak'], { spd: 8 })]);
B(1, 'Uçurtma Günü', [[b(.3, 'turna', 'infinity', 10), b(4.8, 'ucak', 'zig', 10)], [b(.3, 'balon', 'heart', 10), b(4.8, 'drone', 'flower', 9)], [b(.3, 'sandik', 'star', 6, { gap: .34 })]]);
N(1, 3, 'Kopan Kanatlar', [g(['URR..RRU', 'PPPPPPPP', '.OO..OO.'], ['cross', 'spiral'], { motion: 'orbit' }), g(['P.P..P.P', '.PRPPRP.', 'V.VVVV.V'], ['zigzag', 'loop'], { motion: 'pendulum', eel: eel(8, 'rise') }), g(['OP.RR.PO', '.PPPPPP.'], ['wave', 'fold'], { giant: 'drone' })], { mods: { ...W4(4), rocks: { every: 1.9, min: .7, max: 1.5, spd: 8 } } });
X(1, 'Rüzgâr Zeplini', 'zeplin');
// 131 Gece Rayları: lanes, timetables
N(2, 0, 'İstasyon', [g(['U.PPPP.U', '.RRRRRR.', 'VVVVVVVV'], ['tick', 'side']), { rush: [r(.4, 'ucak', [-.9, -.6], 8, { spd: 24 }), r(2, 'torpil', [.6, .9], 6, { spd: 22 }), r(3.6, 'ucak', [-.3, 0, .3], 8, { spd: 24 }), r(5.4, 'drone', [-.9, .9], 6)] }, g(['PP.UU.PP', 'OPPPPPPO', '..RRRR..'], ['tick', 'cross'], { motion: 'march', carrier: 6 })]);
N(2, 1, 'Makas Değişimi', [run(9, 'twogap', ['ucak', 'torpil']), g(['R.PUUP.R', 'PPPPPPPP', '.V.VV.V.'], ['tick', 'comet'], { motion: 'tick', carrier: 5 }), run(10, 'slide', ['ucak', 'zerre'], { shift: 7, spd: 8.6 })]);
B(2, 'Gece Ekspresi', [[b(.3, 'cark', 'zig', 9), b(4.8, 'ucak', 'clockring', 10)], [b(.3, 'drone', 'infinity', 9), b(4.8, 'zerre', 'crown', 12)]]);
N(2, 3, 'Son Durak', [g(['OU.RR.UO', '.PPPPPP.', 'P.PPPP.P'], ['tick', 'fold'], { motion: 'march' }), g(['RPRPPRPR', 'OOPPPPOO', 'VVV..VVV'], ['side', 'zigzag'], { motion: 'tick', eel: [eel(5, 'sweep', 12), eel(9, 'sweep', 12, 1)] }), g(['UU....UU', '.PPPPPP.'], ['cross', 'tick'], { giant: 'zirh' })], { mods: { lasers: { every: 5.5, n: 2, tilt: 0, w: .7 } } });
X(2, 'Gece Treni', 'tren');
// 136 Ayna Göl: everything has a twin, shots bounce
N(3, 0, 'Yansıma', [g(['PR....RP', '.PR..RP.', '..PPPP..'], ['side', 'eight'], { motion: 'twin' }), g(['..RPPR..', '.PO..OP.', 'P..PP..P', '..VVVV..'], ['loop', 'wave'], { motion: 'twin', carrier: 6 }), g(['P.P..P.P', 'RP.PP.PR', '.PPPPPP.'], ['cross', 'spiral'], { motion: 'wave' })], { mods: { mirror: 1 } });
N(3, 1, 'Camın Üstünde', [run(9, 'slide', ['ucak', 'medusa'], { shift: 6 }), g(['L.PPPP.L', 'RR.PP.RR', '.V.VV.V.'], ['eight', 'comet'], { motion: 'twin', carrier: 5 }), run(9, 'twogap', ['drone', 'ucak'])], { mods: { mirror: 1 } });
B(3, 'Çift Halka', [[b(.3, 'ucak', 'infinity', 11), b(4.8, 'medusa', 'flower', 9)], [b(.3, 'ucak', 'shell', 11), b(4.8, 'drone', 'heart', 9)], [b(.3, 'sandik', 'crown', 6, { gap: .34 })]]);
N(3, 3, 'Aynı Hamle', [g(['O.LRRL.O', 'PPPPPPPP', '.P.PP.P.'], ['spiral', 'side'], { motion: 'twin' }), g(['PU.RR.UP', '.PPOOPP.', 'VV.VV.VV'], ['loop', 'fold'], { motion: 'pendulum', eel: [eel(6, 'coil', 11), eel(6.5, 'coil', 11, 1)] }), g(['P..PP..P', 'PPPPPPPP'], ['cross', 'eight'], { giant: 'mercek' })], { mods: { mirror: 1, wind: { force: 3, freq: .4 } } });
X(3, 'Deniz', 'deniz', { mirror: 1 });
// 141 Mayınlı Sular: thorns everywhere, slow and careful
N(4, 0, 'İğneli Su', [g(['B.BPPB.B', '.PPBBPP.', 'OO.PP.OO'], ['side', 'drop']), g(['.B.BB.B.', 'BOPPPPOB', '.PPPPPP.', 'V.VVVV.V'], ['hook', 'cross'], { motion: 'march', carrier: 6 }), g(['OBBOOBBO', 'PPPPPPPP'], ['wave', 'loop'], { motion: 'orbit' })], { mods: { rocks: { every: 2.2, min: .9, max: 1.8, spd: 5 } } });
N(4, 1, 'Boğaz', [run(34, 'canyon', ['torpil', 'zerre'], { spd: 6.6 }), g(['O.BUUB.O', '.PPPPPP.', 'B.VVVV.B'], ['side', 'spiral'], { motion: 'shear', carrier: 5 }), run(8, 'brick', ['ucak', 'torpil'])]);
B(4, 'Balon Balığı Geçidi', [[b(.3, 'balon', 'infinity', 10), b(4.8, 'torpil', 'star', 9)], [b(.3, 'denizati', 'crown', 9), b(4.8, 'balon', 'clockring', 10)]]);
N(4, 3, 'Derin Nöbet', [g(['KOB..BOK', 'OOPPPPOO', '.V.VV.V.'], ['drop', 'eight'], { motion: 'wave' }), g(['U.OBBO.U', 'BPPPPPPB', 'VVVVVVVV'], ['screw', 'side'], { motion: 'pendulum', eel: [eel(6, 'rise', 11), eel(10, 'coil', 10)] }), g(['OO.BB.OO', '.PPPPPP.'], ['fountain', 'cross'], { giant: 'torpil' })], { mods: { dark: .4, rocks: { every: 2.6, min: .9, max: 1.7, spd: 5 } } });
X(4, 'Demir Balık', 'denizalti');
// 146 Işıldak Ormanı: dark woods, cones of light
N(5, 0, 'Işıkta Durma', [g(['R.RPPR.R', '.PPPPPP.', 'V.V..V.V'], ['side', 'wave']), g(['RR.UU.RR', 'P.PPPP.P', '..OPPO..'], ['hook', 'eight'], { motion: 'pendulum', carrier: 6 }), g(['LPRPPRPL', '.PPPPPP.'], ['cross', 'fold'], { motion: 'web' })], { mods: { dark: .45, search: { n: 2 } } });
N(5, 1, 'Sessiz Uçuş', [run(8, 'gap', ['drone', 'zerre'], { shift: 7 }), g(['L.RRRR.L', 'PP.PP.PP', '.VVVVVV.'], ['drop', 'side'], { motion: 'wave', carrier: 5 }), run(9, 'door', ['ucak', 'zerre'])], { mods: { dark: .45, search: { n: 1 } } });
B(5, 'Uçuşan Işıklar', [[b(.3, 'zerre', 'flower', 13), b(4.8, 'zerre', 'heart', 13)], [b(.3, 'medusa', 'clockring', 9), b(4.8, 'drone', 'zig', 9)], [b(.3, 'sandik', 'infinity', 6, { gap: .34 })]]);
N(5, 3, 'Alarm', [g(['UR.LL.RU', '.PPPPPP.', 'O.PPPP.O'], ['comet', 'spiral'], { motion: 'orbit' }), g(['RPLPPLPR', 'PPOPPOPP', 'V.V..V.V'], ['zigzag', 'cross'], { motion: 'shear', eel: eel(7, 'sweep', 12) }), g(['R.RRRR.R', '.PPPPPP.'], ['fold', 'loop'], { giant: 'drone' })], { mods: { dark: .4, search: { n: 2, spd: 1.2 } } });
X(5, 'Nöbetçi Kule', 'kule', { dark: .3 });
// 151 Sessiz Cephe: armour, walls of brick
N(6, 0, 'Siper', [g(['UU.PP.UU', '.OPPPPO.', 'VVVVVVVV'], ['side', 'loop']), g(['U.U..U.U', 'PRPRRPRP', '.PPPPPP.', '..OOOO..'], ['cross', 'hook'], { motion: 'march', carrier: 6 }), { rush: [r(.4, 'zirh', [-.7, .7], 3, { gap: .5, spd: 12 }), r(2.6, 'ucak', [-.9, -.3, .3, .9], 7), r(5, 'torpil', [-.6, 0, .6], 5, { spd: 24 })] }], { mods: { rocks: { every: 2, min: .6, max: 1.2, spd: 10 } } });
N(6, 1, 'Duvarın Dili', [run(8, 'brick', ['ucak', 'drone'], { spd: 7.6 }), g(['OUPRRPUO', 'PPPPPPPP', '..VVVV..'], ['tick', 'side'], { motion: 'shear', carrier: 5 }), run(9, 'brick', ['torpil', 'ucak'], { spd: 7.8 })]);
B(6, 'Mektup Güvercinleri', [[b(.3, 'turna', 'crown', 11), b(4.8, 'turna', 'zig', 11)], [b(.3, 'ucak', 'flower', 10), b(4.8, 'sandik', 'heart', 6, { gap: .34 })]]);
N(6, 3, 'Son Hat', [g(['U.UOOU.U', 'RPPPPPPR', 'P.PPPP.P'], ['comet', 'cross'], { motion: 'pendulum' }), g(['ORU..URO', 'PPPPPPPP', 'VV.VV.VV'], ['side', 'fold'], { motion: 'orbit', eel: [eel(6, 'rise', 11), eel(9, 'rise', 11, 1)] }), g(['UP.PP.PU', 'OPPPPPPO'], ['loop', 'tick'], { giant: 'zirh' })], { mods: { search: { n: 2 }, lasers: { every: 8, n: 1, tilt: .4 } } });
X(6, 'Kara Top', 'karatop');
// 156 Karşı Fener: the whole fleet, and the bars of a cage
N(7, 0, 'Beyaz Bayrak', [g(['P......P', 'PP....PP', 'PPP..PPP', 'RPPPPPPR'], ['side', 'cross']), g(['LR.OO.RL', '.PPPPPP.', 'UPPPPPPU'], ['comet', 'spiral'], { motion: 'wave', carrier: 6 }), g(['RRRRRRRR', 'O.PPPP.O', '.PPPPPP.'], ['fold', 'eight'], { motion: 'orbit' })], { mods: { search: { n: 1 }, lasers: { every: 6, n: 2, tilt: .15 } } });
N(7, 1, 'Kafesin Yolu', [run(9, 'twogap', ['ucak', 'drone'], { spd: 7.6 }), run(32, 'canyon', ['ucak', 'zerre'], { spd: 8.4 }), g(['LUPRRPUL', '.OPPPPO.'], ['tick', 'comet'], { motion: 'web', carrier: 4 }), run(8, 'door', ['torpil', 'ucak'])]);
B(7, 'Kaçan Yıldızlar', [[b(.3, 'yildiz', 'star', 11), b(4.8, 'yildiz', 'infinity', 11)], [b(.3, 'ucak', 'crown', 11), b(4.8, 'yildiz', 'heart', 11)], [b(.3, 'sandik', 'clockring', 6, { gap: .34 }), b(4.8, 'zerre', 'flower', 13)]]);
N(7, 3, 'Yan Yana', [g(['OURLLRUO', 'PPPPPPPP', '.PPPPPP.'], ['cross', 'zigzag'], { motion: 'twin' }), g(['RLPUUPLR', 'OPPPPPPO', 'V.VVVV.V'], ['spiral', 'side'], { motion: 'orbit', eel: [eel(5, 'coil', 12), eel(9, 'sweep', 12)] }), g(['P.PRRP.P', 'PPPPPPPP'], ['fold', 'loop'], { giant: 'ucak' })], { mods: { search: { n: 2 }, rocks: { every: 2.4, min: .7, max: 1.4, spd: 8 } } });
X(7, 'Karşı Fener', 'karsifener');

// ================= fifth voyage: the night wakes
// 161 Son Işıklar: moths and bats at dusk
N(8, 0, 'Uzayan Akşam', [g(['A.AAAA.A', '.HAAAAH.', '..ZZZZ..'], ['zigzag', 'fold']), g(['..HHHH..', 'AAAAAAAA', 'A.VVVV.A', '.VVVVVV.'], ['spiral', 'comet'], { motion: 'wave', carrier: 6 }), { rush: [r(.4, 'yarasa', [-.8, -.4], 9, { gap: .13 }), r(2, 'yarasa', [.4, .8], 9, { gap: .13 }), r(3.8, 'yarasa', [-.9, 0, .9], 9, { gap: .13 })] }]);
N(8, 1, 'Sokak Lambaları', [run(8, 'gap', ['yarasa', 'pervane'], { spd: 7.6, shift: 8 }), g(['H.AEEA.H', '.AAAAAA.', 'VV.VV.VV'], ['drop', 'zigzag'], { motion: 'pendulum', carrier: 5 }), run(9, 'door', ['pervane', 'yarasa'])]);
B(8, 'Pervane Dansı', [[b(.3, 'pervane', 'flower', 11), b(4.8, 'yarasa', 'infinity', 12)], [b(.3, 'pervane', 'clockring', 11), b(4.8, 'sandik', 'crown', 6, { gap: .34 })]]);
N(8, 3, 'Fener Alayı', [g(['E.HHHH.E', 'AAAAAAAA', '.HAAAAH.'], ['fold', 'side'], { motion: 'orbit' }), g(['AH.EE.HA', 'A.AAAA.A', 'VVVVVVVV'], ['comet', 'spiral'], { motion: 'web', eel: eel(7, 'coil', 12) }), g(['HAAAAAAH', '.AAAAAA.'], ['zigzag', 'cross'], { giant: 'pervane' })], { mods: { dark: .3 } });
X(8, 'Gece Baykuşu', 'baykus');
// 166 Gölge Ormanı: your shadow follows
const S5 = d => ({ shadow: { delay: d } });
N(9, 0, 'Peşimdeki Ben', [g(['G.GAAG.G', '.AAAAAA.', 'VV....VV'], ['side', 'hook']), g(['.GG..GG.', 'AAHAAHAA', '.VVVVVV.'], ['fold', 'wave'], { motion: 'shear', carrier: 6 }), g(['GAGAAGAG', '..AAAA..'], ['spiral', 'zigzag'], { motion: 'twin' })], { mods: S5(2.6) });
N(9, 1, 'İki Gövde Arası', [run(9, 'twogap', ['yarasa', 'golge']), g(['GH.EE.HG', 'AAAAAAAA', '.V.VV.V.'], ['drop', 'side'], { motion: 'pendulum', carrier: 5 }), run(34, 'canyon', ['yarasa', 'zerre'], { spd: 7.2 })], { mods: S5(3) });
B(9, 'Körebe', [[b(.3, 'golge', 'infinity', 10), b(4.8, 'yarasa', 'zig', 12)], [b(.3, 'pervane', 'heart', 10), b(4.8, 'golge', 'star', 10)], [b(.3, 'sandik', 'shell', 6, { gap: .34 })]]);
N(9, 3, 'Yürüyen Ağaçlar', [g(['EG.GG.GE', '.AAAAAA.', 'H.AAAA.H'], ['eight', 'fold'], { motion: 'web' }), g(['GGHAAHGG', 'A.AAAA.A', 'VVVVVVVV'], ['comet', 'drop'], { motion: 'orbit', eel: eel(7, 'sweep', 12) }), g(['GAAAAAAG', '.GAAAAG.'], ['zigzag', 'cross'], { giant: 'golge' })], { mods: { ...S5(3.2), wind: { force: 2.6, freq: .4 } } });
X(9, 'Kendi Gölgen', 'golgen', S5(3));
// 171 Unutulan Rüyalar: nothing keeps its shape
N(10, 0, 'Yastık Bulutları', [g(['H.TMMT.H', '.TTTTTT.', 'M.AAAA.M'], ['fold', 'eight'], { motion: 'pages' }), g(['..EHHE..', 'TATATATA', '.MMMMMM.'], ['spiral', 'zigzag'], { motion: 'web', carrier: 6 }), g(['C.HTTH.C', 'TTTTTTTT', 'AAAAAAAA'], ['eight', 'comet'], { motion: 'orbit' })], { mods: { halt: { every: 7, len: 1.1 } } });
N(10, 1, 'Merdivensiz Kapı', [run(10, 'door', ['turna', 'pervane'], { spd: 7.6 }), g(['E.CTTC.E', 'HTTTTTTH', '.A.AA.A.'], ['tick', 'fold'], { motion: 'pages', carrier: 5 }), run(9, 'slide', ['golge', 'turna'], { shift: 8 })]);
B(10, 'Uçan Balıklar', [[b(.3, 'denizati', 'zig', 11), b(4.8, 'vatoz', 'flower', 11)], [b(.3, 'medusa', 'infinity', 10), b(4.8, 'yildiz', 'crown', 10)], [b(.3, 'turna', 'heart', 12)]]);
N(10, 3, 'Yarım Kalan Rüya', [g(['EHTCCTHE', 'TTAAAATT', '..TTTT..'], ['fold', 'spiral'], { motion: 'web' }), g(['HG.MM.GH', 'TATTTTAT', 'VVVVVVVV'], ['comet', 'tick'], { motion: 'pages', eel: [eel(6, 'coil', 12), eel(10, 'coil', 12, 1)] }), g(['TTTTTTTT', 'H.AAAA.H'], ['eight', 'zigzag'], { giant: 'medusa' })], { mods: { halt: { every: 6.5, len: 1.2 }, bend: 1, wind: { force: 4, freq: .7 } } });
X(10, 'Atlıkarınca', 'atlikarinca');
// 176 Ay Merdiveni: low pull, falling stones
N(11, 0, 'İlk Basamak', [g(['E.EGGE.E', '.HAAAAH.', 'AAAAAAAA'], ['drop', 'side']), g(['G.HEEH.G', 'AAAAAAAA', '.V.VV.V.', '..VVVV..'], ['hook', 'comet'], { motion: 'pendulum', carrier: 6 }), g(['EHAAAAHE', 'A.GAAG.A'], ['loop', 'fold'], { motion: 'orbit' })], { mods: { rocks: { every: 1.7, min: .8, max: 1.9, spd: 7 } } });
N(11, 1, 'Yarım Ay', [run(9, 'slide', ['golge', 'yarasa'], { shift: 8, spd: 7.8 }), g(['E.GHHG.E', 'AAAAAAAA', 'V.V..V.V'], ['spiral', 'cross'], { motion: 'wave', carrier: 5 }), run(38, 'canyon', ['yarasa', 'pervane'], { spd: 8 })]);
B(11, 'Yıldız Yağmuru', [[b(.3, 'yildiz', 'shell', 11), b(4.8, 'pervane', 'infinity', 11)], [b(.3, 'yildiz', 'clockring', 11), b(4.8, 'sandik', 'zig', 6, { gap: .34 })]]);
N(11, 3, 'Kabaran Sular', [g(['GEHAAHEG', 'AAAAAAAA', '.HH..HH.'], ['eight', 'side'], { motion: 'twin' }), g(['EE.GG.EE', 'HAAAAAAH', 'VV.VV.VV'], ['fountain', 'zigzag'], { motion: 'pendulum', eel: [eel(6, 'rise', 12), eel(9, 'sweep', 12)] }), g(['AAEAAEAA', '.GAAAAG.'], ['drop', 'comet'], { giant: 'goz' })], { mods: { wind: { force: 5, freq: .32 }, rocks: { every: 3.4, min: .8, max: 1.6, spd: 7 } } });
X(11, 'Dolunay', 'ay');
// 181 Donmuş Dalgalar: silence that stops the shots
N(12, 0, 'Buz Üstünde İz', [g(['G.AHHA.G', 'AGAAAAGA', '.V.VV.V.'], ['side', 'zigzag']), g(['GAAGGAAG', '.HAAAAH.', 'VVVVVVVV'], ['cross', 'hook'], { motion: 'shear', carrier: 6 }), { rush: [r(.4, 'golge', [-.8, 0, .8], 5, { spd: 17 }), r(2.6, 'yarasa', [-.9, -.5, .5, .9], 9, { gap: .13 }), r(4.8, 'golge', [-.4, .4], 6, { spd: 18 })] }], { mods: { halt: { every: 6, len: 1.4 }, dark: .25 } });
N(12, 1, 'Kırılan Sessizlik', [run(8, 'brick', ['golge', 'yarasa'], { spd: 7.8 }), g(['EA.GG.AE', 'AAAAAAAA', 'H.VVVV.H'], ['fold', 'loop'], { motion: 'twin', carrier: 5 }), run(10, 'gap', ['yarasa', 'golge'], { shift: 9, spd: 7.8 })]);
B(12, 'Kar Taneleri', [[b(.3, 'zerre', 'star', 13), b(4.8, 'zerre', 'clockring', 13)], [b(.3, 'yildiz', 'flower', 11), b(4.8, 'medusa', 'heart', 9)], [b(.3, 'sandik', 'infinity', 6, { gap: .34 })]]);
N(12, 3, 'Uluma', [g(['GEAGGAEG', '.AAAAAA.', 'AAHAAHAA'], ['comet', 'cross'], { motion: 'orbit' }), g(['G.G..G.G', 'AAEAAEAA', '.VVVVVV.'], ['zigzag', 'side'], { motion: 'march', eel: eel(6, 'sweep', 13) }), g(['GGAAAAGG', 'H.AAAA.H'], ['fold', 'spiral'], { giant: 'golge' })], { mods: { halt: { every: 7, len: 1.3 }, wind: { force: 4, freq: .8 }, lasers: { every: 8.5, n: 1, tilt: .6 } } });
X(12, 'Buz Kurdu', 'kurt');
// 186 Sönmüş Güneşler: embers under ash
N(13, 0, 'Kül Rüzgârı', [g(['H.HEEH.H', '.HHHHHH.', 'A.AAAA.A'], ['spiral', 'fold']), g(['EHAHHAHE', 'HAAAAAAH', '..VVVV..'], ['wave', 'comet'], { motion: 'web', carrier: 6 }), g(['HHHHHHHH', '.AGAAGA.'], ['eight', 'zigzag'], { motion: 'orbit' })], { mods: { wind: { force: 5, freq: .5 }, rocks: { every: 2, min: .8, max: 1.8, spd: 8 } } });
N(13, 1, 'Köz Tüneli', [run(40, 'canyon', ['pervane', 'yarasa'], { spd: 8.6 }), g(['E.HGGH.E', 'HHAAAAHH', '.V.VV.V.'], ['side', 'drop'], { motion: 'pendulum', carrier: 5 }), run(9, 'twogap', ['golge', 'pervane'], { spd: 7.8 })]);
B(13, 'Kıvılcımlar', [[b(.3, 'pervane', 'crown', 11), b(4.8, 'zerre', 'infinity', 13)], [b(.3, 'fener', 'star', 8), b(4.8, 'pervane', 'zig', 12)]]);
N(13, 3, 'İkinci Yanış', [g(['GEHHHHEG', 'AHAAAAHA', '.HH..HH.'], ['fold', 'cross'], { motion: 'twin' }), g(['HE.AA.EH', 'HHAAAAHH', 'VVV..VVV'], ['comet', 'spiral'], { motion: 'wave', eel: [eel(5, 'rise', 12), eel(9, 'coil', 12)] }), g(['HAHAAHAH', 'EAAAAAAE'], ['zigzag', 'eight'], { giant: 'pervane' })], { mods: { lasers: { every: 6.5, n: 2, tilt: .2, w: .55 }, rocks: { every: 3.4, min: .8, max: 1.6, spd: 8 } } });
X(13, 'Kül Anka', 'anka');
// 191 Gecenin Kalbi: nearly no light
N(14, 0, 'En Eski Karanlık', [g(['E.EEEE.E', '.GAAAAG.', 'AAAAAAAA'], ['drop', 'side']), g(['GEGHHGEG', '.AAAAAA.', 'HAAAAAAH'], ['spiral', 'fold'], { motion: 'orbit', carrier: 6 }), g(['EEGAAGEE', 'AAAAAAAA', '.HHHHHH.'], ['comet', 'eight'], { motion: 'web' })], { mods: { dark: .6 } });
N(14, 1, 'Kendi Işığın', [run(9, 'slide', ['golge', 'yarasa'], { shift: 7, spd: 7.4 }), g(['EGHEEHGE', 'AAAAAAAA', 'V.VVVV.V'], ['zigzag', 'cross'], { motion: 'pendulum', carrier: 5 }), run(9, 'door', ['yarasa', 'golge'])], { mods: { dark: .55, ...S5(3) } });
B(14, 'Hatırlanan Şarkı', [[b(.3, 'medusa', 'clockring', 9), b(4.8, 'yarasa', 'heart', 13)], [b(.3, 'turna', 'flower', 12), b(4.8, 'golge', 'crown', 10)], [b(.3, 'sandik', 'star', 6, { gap: .34 }), b(4.8, 'yildiz', 'infinity', 11)]]);
N(14, 3, 'Balinanın Nefesi', [g(['GEEHHEEG', 'AAGAAGAA', '.AAAAAA.'], ['fountain', 'side'], { motion: 'wave' }), g(['HGEAAEGH', 'AAAAAAAA', 'VV.VV.VV'], ['spiral', 'comet'], { motion: 'twin', eel: [eel(5, 'sweep', 13), eel(8, 'sweep', 13, 1)] }), g(['E.GAAG.E', 'AAAAAAAA'], ['drop', 'zigzag'], { giant: 'goz' })], { mods: { dark: .5, wind: { force: 5.5, freq: .35 } } });
X(14, 'Gece Balinası', 'balina', { dark: .35 });
// 196 Ufuk: everyone you met, and the first light
N(15, 0, 'Herkes Burada', [g(['T.GPPG.T', 'CAAHHAAC', '.VVVVVV.'], ['fold', 'side', 'comet']), g(['E.LUUL.E', 'PAPAAPAP', 'HTTTTTTH'], ['tick', 'spiral'], { motion: 'orbit', carrier: 6 }), g(['GCIOOICG', 'ATPAAPTA', 'HHVVVVHH'], ['cross', 'zigzag', 'drop'], { motion: 'web' })]);
N(15, 1, 'Bütün Kapılar', [run(8, 'brick', ['ucak', 'yarasa'], { spd: 7.8 }), run(9, 'twogap', ['turna', 'golge'], { spd: 7.8 }), run(36, 'canyon', ['pervane', 'yarasa'], { spd: 9 }), g(['EGCUUCGE', '.PATTAP.'], ['comet', 'fold'], { motion: 'tick', carrier: 4 })]);
B(15, 'Sabah Kuşları', [[b(.3, 'turna', 'infinity', 12), b(4.8, 'ucak', 'heart', 12)], [b(.3, 'yildiz', 'flower', 12), b(4.8, 'vatoz', 'star', 12)], [b(.3, 'sandik', 'crown', 6, { gap: .34 }), b(4.8, 'zerre', 'clockring', 14)]]);
N(15, 3, 'Şafaktan Önce', [g(['GEUHHUEG', 'PATAATAP', 'AAAAAAAA'], ['spiral', 'cross'], { motion: 'web' }), g(['LCIEEICL', 'HGPAAPGH', 'V.VVVV.V'], ['fold', 'comet'], { motion: 'orbit', eel: eel(7, 'coil', 13) }), g(['HTPGGPTH', 'AAAAAAAA', 'E.AAAA.E'], ['tick', 'zigzag'], { giant: 'golge' })], { mods: { ...S5(3.2), halt: { every: 9, len: 1.1 } } });
X(15, 'Gece', 'gece');
export const voyage4 = () => L.slice().sort((a, b) => a.n - b.n);
