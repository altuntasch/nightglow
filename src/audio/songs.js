// Original score for YAKAMOZ. Notation: see theory.js.
// Leitmotif ("Yakamoz"): 1  5--- 6 5 | 4 5 3---  : a lamp rising a fifth, flickering on the b6, settling back.
// Heard whole in menu / finalboss / ending, and hinted at in story, sector3, sector6 and sector7.
const M = (k, i, g, o = {}) => ({ k, i, g, rev: .2, del: 0, pan: 0, lay: null, ...o });
const mel = (i, g, o) => M('mel', i, g, o), pad = (i, g, o) => M('chord', i, g, { rev: .35, pump: 1, ...o }), arp = (i, g, o) => M('arp', i, g, { del: .3, pump: 1, ...o }), bass = (i, g, o) => M('bass', i, g, { rev: 0, pump: 1, ...o }), drum = (g, o) => M('drum', null, g, { rev: .08, ...o });
// intensity windows: a layer fades in between lo and hi
const L = { perc: [.02, .15], bass: [.08, .25], kick: [.22, .38], hats: [.3, .5], snare: [.38, .55], hit: [.55, .75], lead: [.12, .3], arp: [0, .15] };
const B44 = [4, 4, 4, 4], S44 = { steps: 16, beats: B44, swing: 0 };

// The main theme, 16 + 8 bars
const THEME_A = '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 2:4 3 4 3 | 2:12 1:2 2 | 1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 4:6 5:2 4:4 2 | 2:12 .:4';
const THEME_A1 = '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 2:4 3 4 3 | 2:12 1:2 2 | 3:4 8:8 9:2 8 | 7:6 8:2 6:8 | 5:4 6 5 4 | 5:16';
const THEME_A2 = '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 2:4 3 4 3 | 2:12 1:2 2 | 3:4 8:8 9:2 8 | 7:6 8:2 6:4 5 | 4:4 3 2:6 1:2 | 1:16';
const THEME_B = '5:4 8 10:8 | 9:6 8:2 7:8 | 6:4 8 10 9 | 8:6 7:2 5:8 | 4:4 6 8:8 | 7:4 8 5:8 | 6:4 5 4 3 | 2:8 #7,';
const CH_A1 = '1 | 6 | 7 | 5M | 1 | 6 | 4 | 5M', CH_A2 = '1 | 6 | 7 | 5M | 1 | 6 | 4 5M | 1', CH_B = '3 | 7 | 6 | 3 | 4 | 1 | 4 | 5M';

const menu = {
  id: 'menu', name: 'Yakamoz', bpm: 80, ...S44, root: 62, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('padwarm', .451), high: pad('glass', .239, { lo: 69, hi: 88, n: 3, rev: .6 }), choir: pad('choir', .327, { lo: 57, hi: 76, rev: .5 }),
    bass: bass('sub', .191), qan: arp('qanun', .279, { base: 62, pan: -.25, rev: .35, pump: 0 }), harp: arp('harp', .232, { base: 62, pan: .3, rev: .35, pump: 0 }),
    ney: mel('ney', .174, { rev: .45, del: .22 }), dbl: mel('qanun', .741, { oct: 0, rev: .35, del: .25, pan: .12 }), frame: drum(.25, { rev: .25 }), sh: drum(.299, { pan: .3 }), fx: drum(.2, { rev: .5 }),
  },
  sections: {
    I: { bars: 4, chords: '1 | 6 | 7 | 5s 5M', pad: 1, qan: '0...2...3.......|0...2...3...4...', high: 1, dbl: '.:16*3 | .:8 5:2 6 5:4'.replace('.:16*3', '.:16 | . | .'), fx: 'W...............|................*3' },
    A: { bars: 8, chords: CH_A1, pad: 1, ney: THEME_A1, qan: '0...2...3...2...|0...2...3...2...|0...2...3...4.3.|0...2...3...2...', bass: 'r---------------', frame: '................*4|B.......b...B...*3|B.......b..bB.b.' },
    A2: { bars: 8, chords: CH_A2, pad: 1, ney: THEME_A2, choir: 1, harp: '..1...3...2...4.|..1...3...4...3.', qan: '0...2...3...2...|0...2...4...3...', bass: 'r-----------r---', frame: 'B.....b.B...b...|B.....b.B...b.b.', sh: '..y...y...y...y.' },
    B: { bars: 8, chords: CH_B, pad: 1, high: 1, choir: 1, ney: THEME_B, dbl: '5:4? 8 10:8 | 9:6? 8:2 7:8 | 6:4? 8 10 9 | 8:6? 7:2 5:8 | 4:4? 6 8:8 | 7:4? 8 5:8 | 6:4? 5 4 3 | 2:8? #7,', harp: '0.1.2.3.4.3.2.1.', bass: 'r-------5---r---', frame: 'B.....b.B...b...|B.....b.B..bb.b.', sh: '..y...y...y...yy' },
    A3: { bars: 8, chords: CH_A2, pad: 1, choir: 1, high: 1, dbl: '1:4 5:8 6:2 5 | ~4:6 5:2 3:8 | 2:4 3 4 3 | *2:12 1:2 2 | 3:4 8:8 9:2 8 | 7:6 8:2 6:4 5 | 4:4 3 ~2:6 1:2 | *1:12 .:4', harp: '0.1.2.3.4.3.2.1.', bass: 'r-------r---5---', frame: 'B.....b.B...b...|B.....b.B...b.bb', sh: 'y.y.y.y.y.y.y.y.' },
    C: { bars: 8, chords: '6 | 7 | 1 | 1 | 6 | 4 | 5s | 5M', pad: 1, high: 1, ney: '.:16 | .:8 8:2 7 6 7 | 5:16 | .:16 | .:8 6:2 7 8 9 | 8:6 7:2 6:8 | 5:16 | .:16', qan: '0.2.3.4.5.4.3.2.|0...3...4...3...', bass: 'r---------------', fx: '................*5|W...............|................*2' },
  },
  form: ['I', 'A', 'A2', 'B', 'A3', 'C', 'B', ['A2', { dbl: '.:16 | .:16 | .:8 9:2 8 7 6 | 5:16 | .:16 | .:16 | .:16 | .:4 5:2 6 8:8' }]],
};

const story = {
  id: 'story', name: 'Fener Notları', bpm: 66, ...S44, root: 57, scale: 'kurdi', delay: 3,
  ch: { pad: pad('paddark', .435, { lo: 48, hi: 67 }), high: pad('glass', .237, { lo: 69, hi: 86, n: 2, rev: .6 }), qan: mel('qanun', .521, { rev: .45, del: .3, pan: -.15 }), ney: mel('ney', .127, { oct: 1, rev: .6, del: .2, pan: .15 }), harp: arp('harp', .249, { base: 57, pan: .25, rev: .4, pump: 0 }), bass: bass('sub', .163), frame: drum(.173, { rev: .35 }) },
  sections: {
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 7 | 6 | 2 | 1', pad: 1, qan: '1:4 5:12 | .:16 | 6:2 5 4:12 | .:16 | .:8 4:4 5 | 3:16 | 4:2 3 2:12 | .:16', bass: 'r---------------' },
    B: { bars: 8, chords: '6 | 7 | 1 | 1 | 4 | 6 | 2 | 1', pad: 1, high: 1, ney: '5:12 6:2 5 | 4:16 | .:16 | .:16 | 6:8 5:4 4 | 5:4 3:12 | 4:6 3:2 2:8 | 1:16', harp: '0...1...2...3...|0...2...3.......', bass: 'r---------------', frame: 'B...........b...' },
    C: { bars: 8, chords: '1 | 2 | 1 | 7 | 6 | 7 | 2 | 1', pad: 1, qan: '.:16 | .:8 4:2 5 6:4 | 5:16 | .:16 | .:8 3:2 4 5:4 | 4:16 | ~2:4 3 4 2 | *1:12 .:4', high: 1, harp: '0.......2.......', bass: 'r---------------' },
  },
  form: ['A', 'B', 'C', 'A', ['B', { frame: 0 }]],
};

const sector0 = {
  id: 'sector0', name: 'Sığlık', bpm: 112, ...S44, root: 64, scale: 'dorian', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('padwarm', .406), str: pad('strings', .354, { lo: 64, hi: 83, n: 3, lay: L.snare }), arp: arp('arp', .232, { base: 64, lay: L.arp, pan: .2, lp: [900, 5200] }), qan: mel('qanun', .424, { del: .25, rev: .3, pan: -.2 }), ney: mel('ney', .167, { rev: .4, del: .25, lay: L.lead }), syn: mel('lead', .238, { rev: .3, del: .3, lay: L.hit, pan: .1 }),
    bass: bass('warm', .255, { lay: L.bass }), darb: drum(.405, { rev: .15, lay: L.perc, pan: -.1 }), kick: drum(.444, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.386, { lay: L.hats, pan: .2 }), snare: drum(.382, { rev: .16, lay: L.snare }), fx: drum(.224, { rev: .4 }),
  },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 4 | 4', pad: 1, arp: '0...2...1...3...|0...2...1...3...|0.2.1.3.2.4.3.2.|0.2.1.3.2.4.3.2.', darb: '................*2|D.......t.......|D...t...t..kt.kk', fx: '................*2|R...............|................' },
    A: { bars: 8, chords: '1 | 7 | 4 | 1 | 1 | 7 | 4 | 5', pad: 1, arp: '0.2.1.3.2.4.3.2.', ney: '5:3 4 5:2 8:8 | 7:3 5 4:2 5:8 | 6:3 5 4:2 3:4 4 | 5:16 | 5:3 4 5:2 9:8 | 8:3 7 5:2 7:8 | 6:3 7 6:2 5:4 4 | 4:4 3 2:8', bass: 'r--r--r-r--r--5-', darb: 'D.k.t.kkD.k.t.k.', kick: 'K...K...K...K...', hats: '..h...h...h...h.|..h...h...h..hh.', snare: '................*4|....S.......S...*4' },
    A2: { bars: 8, chords: '1 | 7 | 4 | 1 | 1 | 7 | 5 | 1', pad: 1, str: 1, arp: '0.2.1.3.2.4.3.2.|0.2.1.3.4.3.2.1.', ney: '5:3 4 5:2 8:8 | 7:3 5 4:2 5:8 | 6:3 5 4:2 3:4 4 | 5:16 | 5:3 4 5:2 9:8 | 8:3 7 5:2 7:8 | 4:3 3 2:2 3:4 2 | 1:12 .:4', qan: '.:8 5:2 4 3 1 | . :8 4:2 5 7 5 | .:8 6:2 5 4 3 | .:4 5:2 7 8 7 5 4 | .:8 5:2 4 3 1 | .:8 4:2 5 7 5 | .:8 4:2 3 2 7, | 1:8 . '.replace('. :8', '.:8'), bass: 'r--r--r-r--r--o-', darb: 'D.k.t.kkD.k.t.kk', kick: 'K...K...K...K...*7|K...K...K..K..K.', hats: 'h.h.h.h.h.h.h.hh', snare: '....S.......S...*7|....S.......S.SS', fx: 'X...............|................*7' },
    B: { bars: 8, chords: '3 | 7 | 1 | 1 | 3 | 7 | 4 | 4', pad: 1, str: 1, arp: '4.3.2.3.4.5.4.3.', ney: '8:6 7:2 5:8 | 9:6 8:2 7:4 5 | 5:4 8 10 9 | 8:16 | 10:6 9:2 8:8 | 9:6 8:2 7:8 | 6:4 8 9 8 | 6:8 4', syn: '8:6 7:2 5:8 | 9:6 8:2 7:4 5 | 5:4 8 10 9 | 8:16 | 10:6 9:2 8:8 | 9:6 8:2 7:8 | 6:4 8 9 8 | 6:8 4', bass: 'r-r.r-r.r-r.r-o.', darb: 'D.kkt.kkD.kkt.kk', kick: 'K...K...K...K...*7|K...K.K.K...K.K.', hats: 'h.H.h.H.h.H.h.H.', snare: '....C.......C...*7|....C.......C.CC', fx: 'X...............|................*7' },
    D: { bars: 8, chords: '1 | 1 | 4 | 4 | 7 | 7 | 5 | 5', pad: 1, qan: '1:2 3 5 8 .:8 | .:16 | 1:2 4 6 8 .:8 | .:8 9:2 8 6 4 | 7,:2 2 4 7 .:8 | .:8 9:2 7 5 4 | 2:2 4 6 9 .:8 | *9:8 .', bass: 'r---------------', darb: 'D.....t.D...t...*4|D..k..t.D..kt.k.*4', arp: '0...2...1...3...*4|0.2.1.3.2.4.3.2.*4', fx: 'W...............|................*5|R...............|................' },
  },
  form: ['I', 'A', 'A2', 'B', 'D', ['A', { ney: 0, qan: '5:3 4 5:2 8:8 | 7:3 5 4:2 5:8 | 6:3 5 4:2 3:4 4 | *5:12 .:4 | 5:3 4 5:2 9:8 | 8:3 7 5:2 7:8 | 6:3 7 6:2 5:4 4 | 4:4 3 ~2:8' }], 'B', 'A2'],
};

const sector1 = {
  id: 'sector1', name: 'Mercan Kuşağı', bpm: 122, ...S44, swing: .16, root: 57, scale: 'hicaz', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('padwarm', .405, { lo: 52, hi: 71 }), str: pad('strings', .36, { lo: 62, hi: 81, n: 3, lay: L.snare }), stab: pad('stac', .343, { lo: 57, hi: 76, n: 3, lay: L.hit, rev: .2 }), oud: mel('oud', .404, { rev: .16, del: .1, pan: -.15 }), clar: mel('clar', .192, { oct: 1, rev: .3, del: .2, lay: L.lead, pan: .1 }), kal: arp('kalimba', .168, { base: 69, pan: .35, lay: L.arp }),
    bass: bass('warm', .33, { lay: L.bass }), darb: drum(.366, { rev: .14 }), zil: drum(.114, { pan: .4, rev: .25, lay: L.hats }), kick: drum(.42, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.404, { lay: L.hats, pan: -.2 }), snare: drum(.495, { rev: .16, lay: L.snare }), fx: drum(.289, { rev: .4 }),
  },
  sections: {
    I: { bars: 4, chords: '1', pad: 1, darb: 'D.t...t.D...t...|D.t.kkt.D.k.t.kk', oud: '.:16 | .:16 | 1:2 1 2 1 3 2 1:4 | 1:2 1 2 3 4 3 2 1', kal: '................*2|2...1...0...1...*2' },
    A: { bars: 8, chords: '1 | 1 | 4 | 1 | 4 | 1 | 2 | 1', pad: 1, clar: '1:3 2:1 3:4 4:2 3 2 1 | 3:4 5:8 .:4 | 6:3 5:1 4:4 5:2 4 3 2 | 1:12 .:4 | 8:4 7:2 6 5:4 6:2 5 | 4:4 5:2 6 5:8 | 4:3 3:1 2:4 3:2 4 3 2 | 1:12 .:4', oud: '@1:2 . 1 3 . 3 5 3', bass: 'r-..r.r-..r.r.5.', darb: 'D.t.k.t.D.k.t.k.|D.tkk.t.D.k.tkkk', kick: 'K.....K.K.......', hats: '..h...h...h...h.', kal: '..2...3...4...3.', snare: '....C.......C...' },
    A2: { bars: 8, chords: '1 | 1 | 4 | 1 | 4 | 1 | 2 | 1', pad: 1, str: 1, clar: '1:3 2:1 3:4 4:2 3 2 1 | 3:4 5:8 .:4 | 6:3 5:1 4:4 5:2 4 3 2 | 1:12 .:4 | 8:4 7:2 6 5:4 6:2 5 | 4:4 5:2 6 ~5:8 | 4:3 3:1 2:4 3:2 4 3 2 | 1:12 .:4', oud: '1:3 2:1 3:4 4:2 3 2 1 | 3:4 5:4 .:2 5 4 3 | 6:3 5:1 4:4 5:2 4 3 2 | 1:4 1:2 2 3 4 5 7 | 8:4 7:2 6 5:4 6:2 5 | 4:4 5:2 6 5:4 4:2 3 | 4:3 3:1 2:4 3:2 4 3 2 | 1:4 3 5 .', stab: '......x.......x.', bass: 'r-..r.r-..r.r.5.|r-..r.r-..5.r.u.', darb: 'D.tkk.t.D.kkt.kk', kick: 'K.....K.K.......|K.....K.K.....K.', zil: '....z.......z...', hats: 'h.hhh.hhh.hhh.hh', kal: '..2...3...4...3.', snare: '....C.......C...*7|....C.......C.kk', fx: 'X...............|................*7' },
    B: { bars: 8, chords: '4 | 4 | 7 | 7 | 2 | 2 | 1 | 1', pad: 1, str: 1, clar: '8:6 9:2 8:4 6 | 5:4 6 4:8 | 7:6 8:2 7:4 4 | 6:4 5 4:8 | 6:6 7:2 6:4 4 | 4:4 3 2:8 | 3:4 4 5 6 | 5:8 3', oud: '@1:2 5, 1 3 5 3 1 5,', bass: 'r--r--r-r-r-5-r-', darb: 'D.k.t.k.D.D.t.k.|D.k.t.kkD.D.tkkk', kick: 'K...K...K...K...', zil: '....z.......z...', hats: '..H...H...H...H.', kal: '4.3.2.3.4.3.2.1.', snare: '....C.......C...', fx: 'X...............|................*7' },
    D: { bars: 8, chords: '1 | 1 | 2 | 2 | 7 | 7 | 1 | 1', pad: 1, oud: '1:2 1:1 1 2:2 1 3 2 1 7, | 1:4 5,:2 7, 1:8 | 2:2 2:1 2 4:2 2 6 4 3 2 | 4:4 3:2 2 2:8 | 4:2 4:1 4 6:2 4 7 6 5 4 | 6:4 5:2 4 4:8 | 5:2 4 3 2 4 3 2 1 | *1:8 .', darb: 'D..kt..kD.D.t...|D..kt..kD.D.tkkk', bass: 'r---------------*6|r-r-r-r-r-r-r-r-*2', kal: '................*4|0.1.2.3.4.3.2.1.*4', fx: '................*6|R...............|................' },
  },
  form: ['I', 'A', 'A2', 'B', 'D', 'A2', 'B', ['A', { clar: 0, oud: '1:3 2:1 3:4 4:2 3 2 1 | 3:4 5:8 .:4 | 6:3 5:1 4:4 5:2 4 3 2 | *1:8 . | 8:4 7:2 6 5:4 6:2 5 | 4:4 5:2 6 5:8 | 4:3 3:1 2:4 3:2 4 3 2 | 1:12 .:4' }]],
};

const sector2 = {
  id: 'sector2', name: 'Medusa Bulutsusu', bpm: 126, steps: 12, beats: [4, 4, 4], swing: 0, root: 66, scale: 'nihavent', delay: 4, loopFrom: 1,
  ch: {
    pad: pad('choir', .403, { lo: 54, hi: 73, rev: .5 }), low: pad('paddark', .438, { lo: 47, hi: 64, n: 3 }), glass: pad('glass', .267, { lo: 68, hi: 87, n: 3, rev: .6, lay: L.snare }), arp: arp('soft', .146, { base: 66, lay: L.arp, pan: -.25, del: .4 }), bell: arp('bell', .077, { base: 78, pan: .35, del: .35, rev: .5 }), ney: mel('ney', .157, { rev: .5, del: .25, lay: L.lead }), qan: mel('qanun', .424, { rev: .4, del: .3, pan: .1 }),
    bass: bass('warm', .264, { lay: L.bass }), frame: drum(.34, { rev: .25, lay: L.perc }), kick: drum(.375, { rev: .02, lay: L.kick, kick: 1 }), hats: drum(.433, { lay: L.hats, pan: .25 }), snare: drum(.324, { rev: .3, lay: L.snare }), fx: drum(.208, { rev: .6 }),
  },
  sections: {
    I: { bars: 8, chords: '1 | 1 | 6 | 6 | 1 | 1 | 5s | 5M', pad: 1, low: 1, arp: '0.1.2.3.2.1.', bell: '............|....2.......', fx: 'W...........|............*7' },
    A: { bars: 16, chords: '1 | 1 | 6 | 6 | 4 | 4 | 5M | 5M | 1 | 1 | 6 | 3 | 4 | 5M | 1 | 1', pad: 1, low: 1, arp: '0.1.2.3.2.1.', ney: '5:8 4:4 | 3:4 4 5 | 8:12 | 7:8 6:4 | 6:8 5:4 | 4:4 5 6 | 5:12 | .:12 | 5:8 4:4 | 3:4 4 5 | 10:12 | 9:4 8 7 | 6:8 8:4 | 5:4 4 2 | 1:12 | .:12', bell: '............|........4...|............|....3...2...', bass: 'r-------5---', frame: 'B...b...b...|B...b.b.b...', kick: 'K...........', hats: '....h...h...', snare: '............*8|........n...*8' },
    B: { bars: 16, chords: '3 | 7 | 4 | 1 | 6 | 3 | 4 | 5M | 3 | 7 | 4 | 1 | 6 | 4 | 5M | 1', pad: 1, low: 1, glass: 1, arp: '0.2.1.3.2.4.', ney: '5:4 10:8 | 9:8 7:4 | 8:4 6:8 | 5:12 | 6:4 8 10 | 9:4 7 5 | 4:4 6 8 | #7:12 | 5:4 10:8 | 11:8 9:4 | 8:4 6:8 | 5:8 3:4 | 6:4 8 10 | 11:4 10 8 | 9:4 8 #7 | 8:12', bell: '4...3...2...|5...4...3...', bass: 'r---r-5-r---', frame: 'B...b...b.b.|B.b.b.b.b...', kick: 'K.....K.....', hats: '..h.h.h.h.h.', snare: '........S...|........S..n', fx: 'X...........|............*15' },
    D: { bars: 8, chords: '4 | 4 | 1 | 1 | 6 | 6 | 5s | 5M', low: 1, glass: 1, pad: 1, qan: '4:2 6 8 6 4 6 | 9:4 8 6 | 1:2 3 5 3 1 3 | ~5:8 .:4 | 6,:2 1 3 5 3 1 | 6:4 5 3 | 5:2 4 2 4 5 6 | *5:12', bass: 'r-----------', frame: 'B...........|............', fx: 'W...........|............*5|R...........|............' },
  },
  form: ['I', 'A', 'B', 'D', ['A', { ney: 0, qan: '5:8 4:4 | 3:4 4 5 | 8:12 | 7:8 6:4 | 6:8 5:4 | 4:4 5 6 | *5:12 | .:12 | 5:8 4:4 | 3:4 4 5 | 10:12 | 9:4 8 7 | 6:8 8:4 | 5:4 4 2 | *1:12 | .:12', glass: 1 }], 'B'],
};

const sector3 = {
  id: 'sector3', name: 'Batık Filo', bpm: 100, ...S44, root: 60, scale: 'kurdi', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('paddark', .43, { lo: 46, hi: 65 }), choir: pad('choir', .377, { lo: 55, hi: 74, n: 3, rev: .5, lay: L.snare }), oud: mel('oud', .386, { oct: -1, rev: .28, del: .18, pan: -.2 }), horn: mel('brass', .276, { oct: -1, rev: .4, del: .12, lay: L.lead, pan: .1 }), ney: mel('ney', .153, { rev: .5, del: .25, pan: .1 }), arp: arp('soft', .192, { base: 60, pan: .3, lay: L.arp, del: .4 }),
    bass: bass('reese', .237, { lay: L.bass }), frame: drum(.401, { rev: .28 }), kick: drum(.48, { rev: .03, lay: L.kick, kick: 1 }), hats: drum(.474, { lay: L.hats, pan: .25 }), snare: drum(.373, { rev: .3, lay: L.snare }), metal: drum(.18, { rev: .5, pan: -.35 }), fx: drum(.282, { rev: .5 }),
  },
  sections: {
    I: { bars: 4, chords: '1', pad: 1, metal: '................|....L...........', frame: 'B...............|B.........b.b...', fx: 'N...............|................*3', oud: '.:16 | .:16 | 1:6 1:2 2 1 7,:4 | 1:16' },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 7 | 6 | 2 | 1', pad: 1, oud: '1:6 1:2 2 1 7,:4 | 1:8 .:2 1 2 3 | 4:6 4:2 3 2 1:4 | 1:8 . | 7,:6 7,:2 1 2 4:4 | 3:6 1:2 3 4 5:4 | 4:4 3 2:2 3 2 1 | 1:12 .:4', horn: '5:6 6:2 5:4 4 | 3:4 4:2 3 1:8 | 4:6 5:2 4:4 2 | 3:12 .:4 | 4:4 6 5 4 | 5:6 4:2 3:8 | 4:4 3 2:8 | 1:12 .:4', bass: 'r---------r-r---', frame: 'B..b..b.B...b...|B..b..b.B...b.bb', kick: 'K.........K.....', snare: '........S.......', hats: '..h...h...h...h.', arp: '0...2...1...3...', metal: '................|............L...' },
    B: { bars: 8, chords: '6 | 7 | 1 | 1 | 4 | 3 | 2 | 2', pad: 1, choir: 1, horn: '8:8 7:4 6 | 7:8 6:4 4 | 1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 8:6 7:2 6:4 4 | 5:6 6:2 7:8 | 6:4 5 4 2 | 4:8 2', oud: '@1:2 1 5 3 1 1 3 5', bass: 'r-----r-r---r-r-', frame: 'B..b..b.B..bb.b.', kick: 'K.....K...K.....', snare: '........S.......|........S......n', hats: 'h.h.h.h.h.h.h.hh', arp: '0.2.1.3.2.4.3.2.', fx: 'X...............|................*7' },
    D: { bars: 8, chords: '1 | 2 | 1 | 7 | 6 | 7 | 2 | 1', pad: 1, ney: '1:4 5:12 | .:4 6:6 5:2 4:4 | 5:16 | .:16 | .:4 5:2 6 8:8 | 7:6 6:2 4:8 | ~4:4 3 2:8 | 1:16', arp: '0.......2.......', bass: 'r---------------', frame: 'B.........b.....', metal: '........L.......|................*3', fx: '................*3|N...............|................*2|R...............|................' },
  },
  form: ['I', 'A', ['A', { choir: 1, oud: '@1:2 1 5 3 1 1 3 5' }], 'B', 'D', 'A', 'B'],
};

const sector4 = {
  id: 'sector4', name: 'Kaynar Akıntı', bpm: 140, ...S44, root: 64, scale: 'hicazkar', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('paddark', .448, { lo: 47, hi: 66 }), str: pad('strings', .359, { lo: 59, hi: 78, n: 3, lay: L.snare }), stab: pad('stac', .278, { lo: 52, hi: 71, n: 3, lay: L.hit }), oud: mel('oud', .31, { oct: -1, rev: .12, pan: -.2 }), zur: mel('reed', .249, { rev: .25, del: .2, lay: L.lead }), arp: arp('arp', .172, { base: 64, pan: .3, lay: L.arp, lp: [700, 6000] }),
    bass: bass('pulse', .276, { lay: L.bass }), davul: drum(.272, { rev: .12 }), kick: drum(.396, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.364, { lay: L.hats, pan: .2 }), snare: drum(.348, { rev: .12, lay: L.snare }), metal: drum(.209, { rev: .3, pan: -.4, lay: L.hats }), fx: drum(.224, { rev: .4 }),
  },
  sections: {
    I: { bars: 4, chords: '1', pad: 1, davul: 'V..V..V.........|V..V..V...V.V...', oud: '.:16 | .:16 | 1:2 1:1 1 2:2 1 3 2 1 7, | 1:2 1:1 1 2:2 1 3 4 3 2', bass: '................*2|rr.rr.rrr.rrr.rr*2', fx: 'O...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 1 | 2 | 4 | 1', pad: 1, zur: '8:6 7:2 8:4 9 | 8:4 7:2 6 5:8 | 6:6 5:2 4:4 5:2 6 | 5:12 .:4 | 8:6 7:2 8:4 9 | 9:6 8:2 6:8 | 8:4 6 5 4 | 3:4 2 1:8', oud: '1:2 1:1 1 2:2 1 3 2 1 7, | 1:2 1:1 1 2:2 1 3 4 3 2 | 2:2 2:1 2 4:2 2 6 4 3 2 | 1:2 1:1 1 2:2 1 3 2 1 7, | 1:2 1:1 1 2:2 1 3 2 1 7, | 2:2 2:1 2 4:2 2 6 4 3 2 | 4:2 4:1 4 6:2 4 8 6 5 4 | 1:2 1:1 1 2:2 1 3 2 1 7,', bass: 'rr.rr.rrr.rrr.rr', davul: 'V.....V.V.......', kick: 'K...K...K...K...', snare: '....S.......S...', hats: '..h...h...h...h.', arp: '0121012101210121' },
    B: { bars: 8, chords: '4 | 4 | 1 | 1 | 2 | 2 | 1 | 1', pad: 1, str: 1, stab: 'X..x..x...x.x...', zur: '4:4 5 6:8 | 8:6 6:2 5:8 | 5:4 3 5:8 | 6:2 5 3:4 1:8 | 4:4 6 9:8 | 8:4 6 4:8 | 5:3 6 5:2 3:8 | 2:4 3 1:8', oud: '@1:2 1 3 1 5 3 1 1', bass: 'r.rrr.rrr.rrr.o.', davul: 'V..V..V.V..V....', kick: 'K...K...K...K...*7|K...K...K.K.KKKK', snare: '....S.......S...*3|....S..S....S..S', hats: 'h.H.h.H.h.H.h.H.', metal: '..A.....A.....A.', arp: '0132013201320132', fx: 'X...............|................*7' },
    D: { bars: 8, chords: '1 | 1 | 2 | 2 | 1 | 1 | 4 | 2', pad: 1, str: 1, davul: 'V..V..V.V..V..V.|V..V..V.V.V.VVV.', oud: '1:3 1 2:2 3:4 2 | 1:8 .:8 | 2:3 2 4:2 6:4 4 | 4:8 . | 3:3 4 5:2 6:4 5 | 5:8 . | 6:3 5 4:2 3:4 4 | 2:4 4:4 2:4 .', bass: 'r--r--r-r--r--r-', metal: '....A...........', hats: '................*4|hhhhhhhhhhhhhhhh*4', fx: 'O...............|................*5|R...............|................' },
  },
  form: ['I', 'A', ['A', { str: 1, metal: '..A.....A.....A.', stab: '......x.......x.' }], 'B', 'D', 'B', ['A', { str: 1, zur: 0, stab: 'x..x..x...x.....' }], ['B', { arp: '0123012301230123' }]],
};

const sector5 = {
  id: 'sector5', name: 'Buz Sessizliği', bpm: 108, ...S44, root: 65, scale: 'lydian', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('glass', .386, { lo: 60, hi: 79, rev: .5 }), warm: pad('padwarm', .36, { lo: 50, hi: 69 }), choir: pad('choir', .381, { lo: 60, hi: 79, n: 3, rev: .6, lay: L.snare }), bell: arp('bell', .096, { base: 77, pan: -.3, del: .4, rev: .45 }), harp: arp('harp', .17, { base: 65, pan: .3, del: .3, rev: .35, lay: L.arp }), ney: mel('ney', .169, { oct: 0, rev: .55, del: .3, lay: L.lead }), qan: mel('qanun', .432, { rev: .5, del: .35, pan: .1 }),
    bass: bass('sub', .22, { lay: L.bass }), kick: drum(.358, { rev: .04, lay: L.kick, kick: 1 }), hats: drum(.379, { lay: L.hats, pan: .25 }), snare: drum(.501, { rev: .35, lay: L.snare }), frame: drum(.264, { rev: .3, lay: L.perc }), fx: drum(.272, { rev: .6 }),
  },
  sections: {
    I: { bars: 4, chords: '17 | 2 | 17 | 2', pad: 1, warm: 1, bell: '0.....2.....3...|1.....3.....2...' },
    A: { bars: 8, chords: '17 | 2 | 3 | 6 | 17 | 2 | 3 | 1', pad: 1, warm: 1, ney: '5:8 4:4 3 | 2:12 .:4 | 3:8 5:4 7 | 6:16 | 8:8 7:4 5 | 4:12 5:2 4 | 3:8 2 | 1:12 .:4', harp: '0.1.2.3.4.3.2.1.', bell: '....4.......3...|................', bass: 'r-----r---------', frame: 'B.....b...b.....', kick: 'K.....K.........', hats: '..y.y...y.y.y...', snare: '........n.......' },
    B: { bars: 8, chords: '6 | 3 | 1 | 2 | 6 | 3 | 2 | 2', pad: 1, warm: 1, choir: 1, ney: '6:4 8 10:8 | 9:8 7 | 8:6 7:2 5:8 | 4:8 5:4 6 | 6:4 8 10:8 | 12:8 11:4 9 | 9:8 11 | 9:16', harp: '0.2.1.3.2.4.3.5.', bell: '4.......3.......', bass: 'r-----r-r---5---', frame: 'B.....b...b..b..', kick: 'K.....K...K.....', hats: 'h.hhh.h.h.hhh.h.', snare: '........C.......|........C......n', fx: 'X...............|................*7' },
    D: { bars: 8, chords: '6 | 6 | 1 | 1 | 3 | 3 | 2 | 2', pad: 1, warm: 1, qan: '6,:2 1 3 5 8:8 | .:16 | 1:2 3 5 7 9:8 | .:16 | 3:2 5 7 10 9:8 | .:8 9:2 7 5 3 | 2:2 4 6 9 11:8 | *9:12 .:4', bell: '........2.......|....4...........', bass: 'r---------------', fx: '................*6|R...............|................' },
  },
  form: ['I', 'A', ['A', { choir: 1, qan: '.:8 8:2 7 5 4 | .:8 9:2 8 6 4 | .:8 10:2 9 7 5 | .:8 8:2 6 3 1 | .:8 8:2 7 5 4 | .:8 9:2 8 6 4 | .:8 7:2 5 3 2 | 1:8 .' }], 'B', 'D', 'A', 'B'],
};

const sector6 = {
  id: 'sector6', name: 'Kandilli', bpm: 120, ...S44, root: 55, scale: 'nikriz', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('organ', .385, { lo: 50, hi: 69, rev: .4 }), str: pad('strings', .321, { lo: 57, hi: 76, lay: L.arp }), choir: pad('choir', .381, { lo: 62, hi: 81, n: 3, rev: .5, lay: L.snare }), qan: mel('qanun', .449, { oct: 1, rev: .3, del: .25, pan: -.25 }), brass: mel('brass', .327, { rev: .35, del: .1, lay: L.lead }), hi: mel('lead', .242, { oct: 1, rev: .35, del: .25, lay: L.hit }), arp: arp('arp', .201, { base: 62, pan: .3, lay: L.arp, lp: [900, 5600] }), bell: arp('bell', .071, { base: 79, pan: -.35, rev: .5 }),
    bass: bass('warm', .287, { lay: L.bass }), clock: drum(.308, { pan: .3, rev: .25 }), frame: drum(.31, { rev: .22, lay: L.perc }), kick: drum(.43, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.371, { lay: L.hats, pan: -.2 }), snare: drum(.347, { rev: .22, lay: L.snare }), fx: drum(.289, { rev: .5 }),
  },
  sections: {
    I: { bars: 4, chords: '1 | 2 | 1 | 2', pad: 1, clock: 'c...c...c...c...', bell: '4...............|3...............', frame: '................*2|B...b...B...b.b.*2', fx: 'N...............|................*3' },
    A: { bars: 8, chords: '1 | 2 | 1 | 2 | 3 | 5 | 2 | 1', pad: 1, str: 1, clock: 'c.c.c.c.c.c.c.c.', brass: '1:4 5:8 4:2 5 | 4:6 5:2 2:8 | 3:6 4:2 5:4 6 | 6:12 5:2 4 | 5:4 7:8 8:2 7 | 8:6 7:2 5:8 | 4:4 5 6 4 | 5:12 .:4', arp: '0.1.2.3.4.3.2.1.', bass: 'r---r-r-r---5-r-', frame: 'B..b..b.B...b...', kick: 'K...K...K...K...', snare: '................*4|....S.......S...*4', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 2 | 1 | 2 | 3 | 5 | 2 | 1', pad: 1, str: 1, choir: 1, clock: 'c.c.c.c.c.c.c.c.', brass: '1:4 5:8 4:2 5 | 4:6 5:2 2:8 | 3:6 4:2 5:4 6 | 6:12 5:2 4 | 5:4 7:8 8:2 7 | 8:6 7:2 5:8 | 4:4 5 4 2 | 1:12 .:4', qan: '.:8 8:2 7 5 4 | .:8 6:2 5 4 2 | .:8 8:2 7 5 3 | .:8 9:2 8 6 4 | .:8 10:2 8 7 5 | .:8 7:2 5 4 2 | .:8 6:2 5 4 2 | *1:8 .', arp: '0123212301232123', bass: 'r---r-r-r---5-r-|r-r-r-r-r-r-5-l-', frame: 'B..b..b.B..bb.b.', kick: 'K...K...K...K...', snare: '....S.......S...', hats: 'h.h.h.hhh.h.h.hh', fx: 'X...............|................*7' },
    B: { bars: 8, chords: '3 | 3 | 5 | 5 | 1 | 1 | 2 | 2', pad: 1, str: 1, choir: 1, brass: '3:4 5 7:8 | 10:8 9:4 8 | 9:6 8:2 7:8 | 5:12 .:4 | 8:6 9:2 10:8 | 9:4 8 5:8 | 6:6 7:2 6:4 4 | 4:8 2', hi: '3:4 5 7:8 | 10:8 9:4 8 | 9:6 8:2 7:8 | 5:12 .:4 | 8:6 9:2 10:8 | 9:4 8 5:8 | 6:6 7:2 6:4 4 | 4:8 2', arp: '4.3.2.3.4.5.4.3.', bell: '4...3...2...3...', clock: 'c.c.c.c.c.c.c.c.', bass: 'r-r-r-r-r-r-o-r-', frame: 'B..b..b.B..bb.b.', kick: 'K...K...K...K...*7|K...K...K.K.K.K.', snare: '....S.......S...*7|....S.......SnSS', hats: 'h.H.h.H.h.H.h.H.', fx: 'X...............|................*7' },
    D: { bars: 8, chords: '1 | 1 | 2 | 2 | 1 | 1 | 6 | 5', pad: 1, qan: '1:2 3 5 8 7:4 5 | 4:4 ~5:12 | 2:2 4 6 9 8:4 6 | *4:12 .:4 | 1:2 3 5 8 7:4 5 | 4:2 5 4 3 3:8 | 6:4 8 6 3 | 5:4 4 ~2:8', clock: 'c.......c.......|c...c...c...c...', bell: '........3.......', bass: 'r---------------', fx: '................*6|R...............|................' },
  },
  form: ['I', 'A', 'A2', 'B', 'D', 'A2', 'B', ['A', { qan: 0, choir: 1 }]],
};

const sector7 = {
  id: 'sector7', name: 'Yıldız Yuvası', bpm: 128, ...S44, root: 59, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('choir', .405, { lo: 54, hi: 73, rev: .45 }), warm: pad('padwarm', .369, { lo: 47, hi: 66 }), str: pad('strings', .363, { lo: 62, hi: 81, n: 3, lay: L.snare }), harp: arp('harp', .155, { base: 66, pan: -.3, rev: .35, del: .3 }), arp: arp('arp', .217, { base: 59, pan: .3, lay: L.arp, lp: [800, 6000] }), ney: mel('ney', .172, { rev: .45, del: .25, lay: L.lead }), hi: mel('lead', .253, { rev: .35, del: .25, lay: L.hit }), qan: mel('qanun', .51, { oct: 1, rev: .35, del: .3, pan: .15 }), bell: arp('bell', .076, { base: 78, pan: .4, rev: .5 }),
    bass: bass('warm', .281, { lay: L.bass }), darb: drum(.365, { rev: .18, lay: L.perc, pan: -.15 }), kick: drum(.414, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.34, { lay: L.hats, pan: .2 }), snare: drum(.347, { rev: .22, lay: L.snare }), fx: drum(.207, { rev: .5 }),
  },
  sections: {
    I: { bars: 8, chords: '1 | 1 | 6 | 6 | 4 | 4 | 5s | 5M', pad: 1, warm: 1, harp: '0.1.2.3.4.3.2.1.', bell: '................|....4...........', ney: '.:16 | .:16 | .:16 | .:16 | 1:4 5:8 6:2 5 | 4:16 | 5:16 | .:16', fx: '................*6|R...............|................' },
    A: { bars: 8, chords: '1 | 6 | 3 | 7 | 1 | 6 | 4 | 5M', pad: 1, warm: 1, harp: '0.1.2.3.4.3.2.1.', arp: '0.2.1.3.2.4.3.2.', ney: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 5:4 10:8 9:4 | 9:6 8:2 7:8 | 3:4 8:8 9:2 8 | 7:6 8:2 6:8 | 5:4 6 4 3 | 5:12 .:4', bass: 'r--r--r-r--r--r-', darb: 'D.k.t.k.D.k.t.kk', kick: 'K...K...K...K...', snare: '................*4|....S.......S...*4', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 6 | 3 | 7 | 1 | 6 | 4 5M | 1', pad: 1, warm: 1, str: 1, harp: '0.1.2.3.4.3.2.1.', arp: '0123212301232123', ney: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 5:4 10:8 9:4 | 9:6 8:2 7:8 | 3:4 8:8 9:2 8 | 7:6 8:2 6:4 5 | 4:4 3 2:6 1:2 | 1:12 .:4', hi: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 5:4 10:8 9:4 | 9:6 8:2 7:8 | 3:4 8:8 9:2 8 | 7:6 8:2 6:4 5 | 4:4 3 2:6 1:2 | 1:12 .:4', bass: 'r-rrr-r-r-rrr-r-', darb: 'D.k.t.kkD.D.t.kk', kick: 'K...K...K...K...', snare: '....S.......S...', hats: 'h.H.h.H.h.H.h.H.', fx: 'X...............|................*7' },
    B: { bars: 8, chords: '6 | 7 | 1 | 3 | 6 | 7 | 4 | 5M', pad: 1, warm: 1, str: 1, harp: '4.3.2.3.4.5.4.3.', arp: '0.2.1.3.2.4.3.2.', bell: '4...3...2...3...', ney: '10:6 9:2 8:8 | 9:6 8:2 7:4 9 | 8:4 5 8 10 | 12:12 10:4 | 11:6 10:2 8:8 | 9:6 10:2 9:4 7 | 8:6 9:2 8:4 6 | 5:8 #7', hi: '10:6 9:2 8:8 | 9:6 8:2 7:4 9 | 8:4 5 8 10 | 12:12 10:4 | 11:6 10:2 8:8 | 9:6 10:2 9:4 7 | 8:6 9:2 8:4 6 | 5:8 #7', bass: 'r-r.r-r.r-r.r-o.', darb: 'D.kkt.kkD.kkt.kk', kick: 'K...K...K...K...*7|K...K...K.K.K.KK', snare: '....S.......S...*7|....S.......S.SS', hats: 'h.H.h.H.h.H.h.H.', fx: 'X...............|................*7' },
    D: { bars: 8, chords: '1 | 1 | 6 | 6 | 3 | 7 | 4 | 5M', pad: 1, warm: 1, qan: '1:2 2 3 5 8:8 | .:8 9:2 8 7 5 | 6:4 ~5:4 3:8 | .:16 | 5:2 7 10 9 9:8 | .:8 9:2 8 7 4 | 6:4 5 4 6 | *5:12 .:4', harp: '0.......2.......', bell: '........4.......|................', bass: 'r---------------', darb: '................*4|D..k..t.D...t...*4', fx: 'W...............|................*5|R...............|................' },
  },
  form: ['I', 'A', 'A2', 'B', 'D', 'A', 'B', 'A2'],
};

const boss = {
  id: 'boss', name: 'Derinlerden Gelen', bpm: 144, steps: 14, beats: [4, 4, 6], swing: 0, root: 60, scale: 'hicaz', delay: 4, loopFrom: 1,
  ch: {
    pad: pad('paddark', .448, { lo: 48, hi: 67 }), choir: pad('choir', .38, { lo: 58, hi: 77, n: 3, rev: .4, lay: [.2, .4] }), stab: pad('stac', .25, { lo: 55, hi: 74, n: 3, lay: [.1, .3] }), oud: mel('oud', .314, { oct: -1, rev: .1, pan: -.2 }), dbl: mel('stac', .289, { oct: 0, rev: .15, pan: .25, lay: [.3, .5] }), brass: mel('brass', .283, { rev: .3, del: .1 }), zur: mel('reed', .164, { oct: 0, rev: .25, del: .15, lay: [.5, .7] }),
    bass: bass('pulse', .32), davul: drum(.279, { rev: .14 }), kick: drum(.401, { rev: 0, lay: [.1, .3], kick: 1 }), hats: drum(.324, { lay: [.2, .4], pan: .2 }), snare: drum(.36, { rev: .14, lay: [.3, .5] }), fx: drum(.244, { rev: .4 }),
  },
  sections: {
    I: { bars: 4, chords: '1', pad: 1, davul: 'V.......V.....|V...V...V.V.V.', oud: '.:14 | .:14 | 1:2 1 2 1 3 2 1 | 1:2 1 2 1 7, 1 2', fx: 'O.............|..............|R.............|..............', bass: '..............*2|r.r.r.r.r.r.r.*2' },
    A: { bars: 8, chords: '1 | 1 | 2 | 2 | 1 | 1 | 7 | 2', pad: 1, oud: '1:2 1 2 1 3 2 1 | 1:2 1 2 1 7, 1 2 | 2:2 2 3 2 4 3 2 | 4:2 3 2 3 2 1 2 | 1:2 1 2 1 3 2 1 | 5:2 4 3 4 3 2 1 | 7,:2 7, 1 7, 2 1 7, | 2:2 2 4 2 4 3 2', dbl: '1:2 1 2 1 3 2 1 | 1:2 1 2 1 7, 1 2 | 2:2 2 3 2 4 3 2 | 4:2 3 2 3 2 1 2 | 1:2 1 2 1 3 2 1 | 5:2 4 3 4 3 2 1 | 7,:2 7, 1 7, 2 1 7, | 2:2 2 4 2 4 3 2', bass: 'r.r.r.r.r.r.r.', davul: 'V...V...V...V.', kick: 'K...K...K.....', hats: 'h.h.h.h.h.h.h.', snare: '........S.....|........S...n.' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 2 | 1 | 1 | 7 | 2', pad: 1, choir: 1, stab: 'X...x...x..x..', brass: '5:4 6 5:6 | 8:8 7:6 | 4:4 6 9:6 | 8:8 6:6 | 5:4 3 5:6 | 6:4 5 3:6 | 7:4 6 4:6 | 4:4 3 2:6', zur: '5:4 6 5:6 | 8:8 7:6 | 4:4 6 9:6 | 8:8 6:6 | 5:4 3 5:6 | 6:4 5 3:6 | 7:4 6 4:6 | 4:4 3 2:6', oud: '@1:2 1 2 1 3 2 1', bass: 'r.r.r.r.r.r.o.', davul: 'V...V...V...V.', kick: 'K...K...K...K.', hats: 'h.H.h.H.h.h.H.', snare: '....S.......S.', fx: 'X.............|..............*7' },
    B: { bars: 8, chords: '4 | 4 | 1 | 1 | 2 | 2 | 1 | 1', pad: 1, choir: 1, stab: 'X.....x.x.....', brass: '8:8 9:6 | 8:4 6 4:6 | 5:14 | 3:8 5:6 | 6:8 9:6 | 8:4 7 6:6 | 5:4 4 3:6 | 5:14', zur: '8:8 9:6 | 8:4 6 4:6 | 5:14 | 3:8 5:6 | 6:8 9:6 | 8:4 7 6:6 | 5:4 4 3:6 | 5:14', oud: '@1:2 3 5 3 1 3 5', dbl: '@1:2 3 5 3 1 3 5', bass: 'r...r...r.r.r.', davul: 'V.......V...VV', kick: 'K.......K.....', hats: 'h.h.h.h.h.h.hh', snare: '....S.........|....S.......SS', fx: 'X.............|..............*7' },
    D: { bars: 8, chords: '1 | 1 | 1 | 1 | 2 | 2 | 7 | 7', davul: 'V..VV...V.V.V.|V...V.V.V.VVV.', oud: '1:4 2 3:6 | 1:14 | 1:4 2 3:2 4 5 | 4:4 3 2:6 | 2:4 4 6:6 | 4:14 | 4:4 6 7:6 | 7:4 6 4:6', pad: 1, bass: 'r.............', hats: '..............*4|h.h.h.h.h.h.h.*4', fx: 'O.............|..............*5|R.............|..............' },
  },
  form: ['I', 'A', 'A2', 'B', 'A', 'A2', 'D', 'B', 'A2'],
};

// Theme in augmentation (one theme bar = two bars) over double-speed drums
const aug = s => s.split('|').map(b => { let len = 0; const h = [[], []]; let at = 0; for (const t of b.trim().split(/\s+/)) { const m = t.match(/^([^:]+)(?::(\d+))?$/); if (m[2]) len = +m[2]; let L = len * 2, k = at < 16 ? 0 : 1; const room = 16 * (k + 1) - at; if (L > room) { h[k].push(m[1] + ':' + room); const rest = L - room; h[1].push((rest >= 8 ? m[1] : '.') + ':' + rest); } else h[k].push(m[1] + ':' + L); at += L; } return h[0].join(' ') + ' | ' + h[1].join(' '); }).join(' | ');
const dblCh = s => s.split('|').map(b => { const t = b.trim().split(/\s+/); return t.length === 1 ? t[0] + ' | ' + t[0] : t[0] + ' | ' + t[1]; }).join(' | ');

const FB = t => aug(t.replace('2:4 3 4 3', '2:6 3:2 4:8')); // bar 3 opened up so the long notes sit on the chord
const finalboss = {
  id: 'finalboss', name: 'Son Fener', bpm: 148, ...S44, root: 62, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('choir', .414, { lo: 55, hi: 74, rev: .4 }), org: pad('organ', .273, { lo: 45, hi: 64, rev: .3 }), str: pad('strings', .36, { lo: 62, hi: 81, n: 3, lay: [.1, .3] }), stab: pad('stac', .27, { lo: 57, hi: 76, n: 3, lay: [.2, .45] }), rif: mel('stac', .364, { oct: -1, rev: .12, pan: -.25 }), oud: mel('oud', .3, { oct: -1, rev: .1, pan: .25 }), brass: mel('brass', .314, { oct: 0, rev: .3, del: .1 }), hi: mel('lead', .239, { oct: 1, rev: .3, del: .2, lay: [.4, .65] }), ney: mel('ney', .19, { rev: .5, del: .25 }), arp: arp('arp', .172, { base: 62, pan: .3, lp: [900, 6500] }),
    bass: bass('pulse', .295), davul: drum(.308, { rev: .16 }), kick: drum(.383, { rev: 0, lay: [.1, .3], kick: 1 }), hats: drum(.352, { lay: [.15, .35], pan: .2 }), snare: drum(.336, { rev: .16, lay: [.25, .45] }), fx: drum(.221, { rev: .5 }),
  },
  sections: {
    I: { bars: 8, chords: '1 | 1 | 6 | 6 | 4 | 4 | 5M | 5M', pad: 1, org: 1, davul: 'V...............|........V.V.V...|V...............|......V.V.V.V...|V..V..V.V..V..V.*4', rif: '. | . | . | . | @1:2 1:1 1 3:2 1 5 3 1:4 | @'.replace('. | . | . | . | @1:2 1:1 1 3:2 1 5 3 1:4 | @', '.:16 | . | . | . | 4:2 4:1 4 6:2 4 8 6 4 6 | 4:2 4:1 4 6:2 4 8 6 4 6 | 5:2 5:1 5 6:2 5 9 6 5 4 | 5:2 5:1 5 6:2 5 9 #7 5 4'), fx: 'O...............|................*3|O...............|................|R...............|................' },
    A: { bars: 16, chords: dblCh(CH_A1), pad: 1, org: 1, str: 1, brass: FB(THEME_A1), rif: '@1:2 1:1 1 3:2 1 5 3 1 3', arp: '0123012301230123', bass: 'rr.rr.rrrr.rr.rr', davul: 'V.....V.V.......', kick: 'K...K...K...K...', snare: '....S.......S...*15|....S.......SSSS', hats: '..h...h...h...h.', fx: 'X...............|................*15' },
    A2: { bars: 16, chords: dblCh(CH_A2), pad: 1, org: 1, str: 1, brass: FB(THEME_A2), hi: FB(THEME_A2), stab: 'X.....x...x.....', rif: '@1:2 1:1 1 3:2 1 5 3 1 3', oud: '@1:2 1:1 1 3:2 1 5 3 1 3', arp: '0123212301232123', bass: 'r.rrr.rrr.rrr.o.', davul: 'V..V..V.V.......', kick: 'K...K...K...K...*7|K...K...K.K.K.KK', snare: '....S.......S...*7|....S..S....S.SS', hats: 'h.H.h.H.h.H.h.H.', fx: 'X...............|................*15' },
    B: { bars: 16, chords: dblCh(CH_B), pad: 1, org: 1, str: 1, brass: FB(THEME_B), hi: FB(THEME_B), stab: 'X..x..x...x.x...', oud: '@1:2 3 5 3 1 3 5 3', arp: '4321432143214321', bass: 'r-r.r-r.r-r.r-o.', davul: 'V.......V.....V.', kick: 'K...K...K...K...*7|K...K...KKK.KKK.', snare: '....S.......S...*7|....S.....S.SSSS', hats: 'h.H.h.H.h.H.h.H.', fx: 'X...............|................*15' },
    C: { bars: 8, chords: '1 | 2 | 1 | 7 | 6 | 2 | 5M | 5M', pad: 1, stab: 'X..x..x..x..x...', rif: '1:3 1 3 1 5:4 | 4:3 4 6 4 8:4 | 5:3 5 3 5 1:4 | 7,:3 7, 2 7, 4:4 | 6:3 6 8 6 10:4 | 9:3 8 6 4 2:4 | 5:3 5 #7 5 9:4 | 8:3 #7 6 5 4:4', oud: '1:3 1 3 1 5:4 | 4:3 4 6 4 8:4 | 5:3 5 3 5 1:4 | 7,:3 7, 2 7, 4:4 | 6:3 6 8 6 10:4 | 9:3 8 6 4 2:4 | 5:3 5 #7 5 9:4 | 8:3 #7 6 5 4:4', bass: 'r--r--r--r--r---', davul: 'V..V..V..V..V...', kick: 'K..K..K..K..K...', snare: '............S...', hats: 'h.hh.hh.hh.hh.h.', fx: 'O...............|................*7' },
    D: { bars: 8, chords: CH_A1, pad: 1, ney: THEME_A1, org: 1, bass: 'r---------------', davul: 'V...............|........V.......', arp: '................*4|0.1.2.3.4.3.2.1.*4', fx: 'O...............|................*5|R...............|................' },
  },
  form: ['I', 'A', 'A2', 'C', 'D', 'B', 'C', 'A2'],
};

const bonus = {
  id: 'bonus', name: 'Işık Yağmuru', bpm: 150, steps: 18, beats: [4, 4, 4, 6], swing: 0, root: 67, scale: 'major', delay: 4,
  ch: {
    pad: pad('padwarm', .419), clar: mel('clar', .193, { rev: .25, del: .15 }), kal: mel('kalimba', .274, { oct: 0, rev: .25, del: .2, pan: .2 }), qan: mel('qanun', .454, { rev: .2, pan: -.2 }), pluck: arp('soft', .143, { base: 67, pan: -.3 }), bell: arp('bell', .092, { base: 79, pan: .35, rev: .4 }),
    bass: bass('warm', .392), darb: drum(.362, { rev: .12 }), kick: drum(.349, { rev: 0, kick: 1 }), hats: drum(.294, { pan: .25 }), snare: drum(.378, { rev: .14 }), zil: drum(.108, { pan: -.4, rev: .25 }),
  },
  sections: {
    A: { bars: 8, chords: '1 | 1 | 4 | 5 | 1 | 1 | 5 | 1', pad: 1, clar: '5:2 5 6 5 3:4 4:2 3 2 | 1:4 2:2 3 5:4 4:2 3 2 | 4:2 4 5 4 2:4 3:2 2 1 | 7,:4 1 2 5,:6 | 5:2 5 6 5 3:4 4:2 3 2 | 8:4 7:2 6 5:4 4:2 3 2 | 4:2 5 4 3 2:4 7,:2 1 2 | 1:4 5 1 .:6', pluck: '0...1...0...1.2...', bass: 'r...5...r...5.r...', darb: 'D...t...D...t.t...|D.k.t.k.D.k.t.t.kk', kick: 'K.......K.........', hats: 'h.h.h.h.h.h.h.h.h.', snare: '....C.......C.....' },
    A2: { bars: 8, chords: '1 | 1 | 4 | 5 | 1 | 1 | 5 | 1', pad: 1, clar: '5:2 5 6 5 3:4 4:2 3 2 | 1:4 2:2 3 5:4 4:2 3 2 | 4:2 4 5 4 2:4 3:2 2 1 | 7,:4 1 2 5,:6 | 5:2 5 6 5 3:4 4:2 3 2 | 8:4 7:2 6 5:4 4:2 3 2 | 4:2 5 4 3 2:4 7,:2 1 2 | 1:4 5 1 .:6', kal: '.:12 8:2 7 5 | .:12 8:2 7 5 | .:12 6:2 5 4 | .:12 5:2 6 7 | .:12 8:2 7 5 | .:12 8:2 7 5 | .:12 4:2 3 2 | 1:4 3 5 8:6', bell: '4.......3.........', pluck: '0.1.2.1.0.1.2.1.2.', bass: 'r...5...r...5.r.o.', darb: 'D.k.t.k.D.k.t.t.kk', kick: 'K...K...K...K.....', hats: 'h.H.h.H.h.H.h.h.H.', snare: '....C.......C.....|....C.......C..kk.', zil: 'z.......z.........' },
    B: { bars: 8, chords: '4 | 1 | 5 | 1 | 4 | 1 | 2 | 5', pad: 1, qan: '6:4 8 6 5:2 4 6 | 5:4 3 1 5:6 | 4:4 5 4 2:2 3 4 | 3:4 5 *8:10 | 6:4 8 6 9:2 8 6 | 5:4 8 5 3:6 | 4:4 6 4 2:2 3 4 | 5:4 6 7 9:6', kal: '.:12 6:2 8 10 | .:12 5:2 8 10 | .:12 7:2 9 11 | .:12 8:2 10 12 | .:12 6:2 8 10 | .:12 5:2 8 10 | .:12 6:2 9 11 | 12:2 11 9 7 5 7 9:6', pluck: '0.1.2.1.0.1.2.1.2.', bass: 'r...r...5...r.r...', darb: 'D.k.t.k.D.k.t.t.kk', kick: 'K...K...K...K.....', hats: 'h.H.h.H.h.H.h.h.H.', snare: '....C.......C.....' },
    D: { bars: 4, chords: '6 | 4 | 2 | 5', pad: 1, darb: 'D.kkt.kkD.kkt.t.kk', kal: '6,:2 1 3 1 6, 1 3 1 3 | 4,:2 6, 1 6, 4, 6, 1 4 6 | 2:2 4 6 4 2 4 6 4 6 | 5:2 7 9 7 5 4 2 7, 5,', bass: 'r.................', zil: 'z.................' },
  },
  form: ['A', 'A2', 'B', 'A2', 'D', 'B', 'A2'],
};

const T1 = '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 2:4 3 4 3 | 2:12 1:2 2 | 3:4 8:8 9:2 8 | 7:6 8:2 6:8 | 5:4 6 5 4 | 5:16', T2 = '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 2:4 3 4 3 | 2:12 1:2 2 | 3:4 8:8 9:2 8 | 7:6 8:2 6:4 5 | 4:4 3 2:6 1:2 | 1:16', TB = '5:4 8 10:8 | 9:6 8:2 7:8 | 6:4 8 10 9 | 8:6 7:2 5:8 | 4:4 6 8:8 | 7:4 8 5:8 | 6:4 5 4 3 | 2:8 7,';
const ending = {
  id: 'ending', name: 'Yakamoz (Şafak)', bpm: 84, ...S44, root: 62, scale: 'major', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('padwarm', .406), str: pad('strings', .309, { lo: 62, hi: 81, rev: .45 }), choir: pad('choir', .333, { lo: 57, hi: 76, rev: .5 }), harp: arp('harp', .216, { base: 62, pan: -.25, rev: .35, pump: 0 }), qan: mel('qanun', .578, { rev: .35, del: .25, pan: .15 }), ney: mel('ney', .174, { rev: .45, del: .25 }), brass: mel('brass', .176, { oct: 0, rev: .45 }), bell: arp('bell', .098, { base: 74, pan: .35, rev: .5 }),
    bass: bass('warm', .238), frame: drum(.283, { rev: .3 }), kick: drum(.3, { rev: .05, kick: 1 }), snare: drum(.474, { rev: .35 }), hats: drum(.266, { pan: .25 }), fx: drum(.282, { rev: .5 }),
  },
  sections: {
    I: { bars: 4, chords: '1 | 4 | 1 | 5s 5', pad: 1, harp: '0...1...2...3...', qan: '.:16 | .:16 | .:16 | .:8 5:2 6 5:4' },
    A: { bars: 8, chords: '1 | 4 | 2 | 5 | 1 | 6 | 4 | 5', pad: 1, qan: T1, harp: '0...2...3...2...', bass: 'r---------------', frame: '................*4|B.......b...b...*4' },
    A2: { bars: 8, chords: '1 | 4 | 2 | 5 | 1 | 6 | 4 5 | 1', pad: 1, str: 1, ney: T2, harp: '0.1.2.3.4.3.2.1.', bass: 'r-------5---r---', frame: 'B.....b.B...b...', hats: '..y...y...y...y.' },
    B: { bars: 8, chords: '1 | 5 | 4 | 1 | 4 | 3 | 2 | 5', pad: 1, str: 1, choir: 1, ney: TB, brass: TB, harp: '0.1.2.3.4.3.2.1.', bell: '4.......3.......', bass: 'r-----r-5---r---', frame: 'B.....b.B...b.b.', kick: 'K.......K.......', snare: '....n.......n...', hats: 'y.y.y.y.y.y.y.y.', fx: 'X...............|................*7' },
    A3: { bars: 8, chords: '1 | 4 | 2 | 5 | 1 | 6 | 4 5 | 1', pad: 1, str: 1, choir: 1, ney: T2, qan: T2, brass: T2, harp: '0.1.2.3.4.3.2.1.', bell: '4...3...2...3...', bass: 'r-----r-r-5-r---', frame: 'B.....b.B...b.b.', kick: 'K.....K.K.......', snare: '....S.......S...', hats: 'y.y.y.y.y.y.y.y.', fx: 'X...............|................*7' },
    C: { bars: 8, chords: '4 | 5 | 1/3 | 6 | 4 | 5 | 1 | 1', pad: 1, choir: 1, qan: '.:4 6:4 8 6 | 5:12 .:4 | .:4 5 8 10 | 9:4 8:12 | 6:6 5:2 4:4 6 | 5:6 4:2 2:8 | 1:16 | .:16', harp: '0...1...2...3...', bass: 'r---------------', bell: '................|........2.......' },
  },
  form: ['I', 'A', 'A2', 'B', 'A3', 'C', 'B', 'A3', ['C', { bars: 8 }]],
};

// Planet of the black sun: the first voyage's melody at half speed, as if half remembered
const HA = '1:8 5 | 5:8 6:4 5 | 4:12 5:4 | 3:16 | 2:8 3 | 4:8 3 | 2:16 | 1:8 2', HB = '1:8 5 | 5:8 6:4 5 | 4:12 5:4 | 3:16 | 3:8 8 | 7:8 6 | 5:12 4:4 | 5:16';
const sector15 = {
  id: 'sector15', name: 'Kara Güneş', bpm: 104, ...S44, root: 57, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: {
    dark: pad('paddark', .42, { lo: 45, hi: 64 }), pad: pad('choir', .36, { lo: 54, hi: 73, rev: .5, lay: [.1, .3] }), str: pad('strings', .33, { lo: 60, hi: 79, n: 3, lay: L.snare }), ney: mel('ney', .19, { rev: .55, del: .3, lay: L.lead }), low: mel('stac', .24, { oct: -1, rev: .15, pan: -.2, lay: L.hats }), qan: mel('qanun', .42, { oct: 1, rev: .45, del: .35, pan: .25 }), bell: arp('bell', .085, { base: 76, pan: .4, rev: .55 }), arp: arp('arp', .15, { base: 57, pan: -.3, lay: L.kick, lp: [500, 4200] }),
    bass: bass('warm', .33, { lay: L.bass }), davul: drum(.30, { rev: .25, lay: L.perc }), kick: drum(.38, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.27, { lay: L.hats, pan: .2 }), snare: drum(.30, { rev: .3, lay: L.snare }), fx: drum(.22, { rev: .6 }),
  },
  sections: {
    I: { bars: 8, chords: '1 | 1 | 6 | 6 | 4 | 4 | 5s | 5M', dark: 1, bell: '................|........2.......', ney: '.:16 | .:16 | .:16 | .:16 | 1:8 5 | 6:4 5:12 | .:16 | .:16', davul: 'V...............|................*7', fx: 'O...............|................*5|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 6 | 3 | 7 | 4 | 5s | 5M', dark: 1, pad: 1, ney: HA, bell: '4.......2.......', bass: 'r-----------r---', davul: 'V.....V...V.....', kick: 'K.......K.......', hats: '....h.......h...', arp: '0...2...1...3...' },
    A2: { bars: 8, chords: '1 | 1 | 6 | 3 | 1 | 7 | 4 | 5M', dark: 1, pad: 1, str: 1, ney: HB, low: '@1:2 1 5 1 3 1 5 1', bell: '4...2...3...1...', arp: '0.2.1.3.0.2.1.3.', bass: 'r--r--r-r--r--r-', davul: 'V..V..V...V.....', kick: 'K.....K.K.......', snare: '........S.......', hats: '..h...h...h...h.', fx: 'X...............|................*7' },
    B: { bars: 8, chords: '6 | 7 | 1 | 1 | 4 | 5s | 5M | 5M', dark: 1, pad: 1, str: 1, ney: '8:8 10 | 9:8 7 | 8:12 7:4 | 5:16 | 6:8 8 | 7:8 5 | #7:16 | 5:16', low: '@1:2 1 5 1 3 1 5 1', qan: '.:8 5:4 8 | .:8 4:4 9 | .:8 5:4 10 | .:16 | .:8 6:4 8 | .:8 5:4 8 | .:8 5:4 #7 | .:16', arp: '4.3.2.1.4.3.2.1.', bass: 'r--r--r-r--r--o-', davul: 'V..V..V...V.V...', kick: 'K.....K.K.....K.', snare: '........S.......*7|........S...S.SS', hats: '..h...h...h...h.' },
    D: { bars: 8, chords: '1 | 1 | 4 | 4 | 6 | 6 | 5s | 5M', dark: 1, qan: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 2:4 3 4 3 | 2:16 | .:16 | .:8 6:4 5 | 4:8 2 | 5:16', bell: '................|....3...........', bass: 'r---------------', davul: 'V...............|................', fx: 'W...............|................*5|R...............|................' },
  },
  form: ['I', 'A', 'A2', 'D', 'B', 'A2', 'A', 'B'],
};
// The fight: a lurching seven-step riff under the eclipse
const KR = '1:2 1 b2 1 5:4 4:2 b2 | 1:2 1 b2 1 6:4 5:2 4';
const karagunes = {
  id: 'karagunes', name: 'Tutulma', bpm: 140, ...S44, root: 57, scale: 'kurdi', delay: 3, loopFrom: 1,
  ch: {
    dark: pad('paddark', .42, { lo: 45, hi: 64 }), choir: pad('choir', .40, { lo: 55, hi: 74, rev: .4, lay: [.1, .3] }), stab: pad('stac', .27, { lo: 55, hi: 74, n: 3, lay: [.2, .45] }), rif: mel('stac', .36, { oct: -1, rev: .12, pan: -.2 }), oud: mel('oud', .29, { oct: -1, rev: .1, pan: .25 }), brass: mel('brass', .31, { rev: .35, del: .1 }), hi: mel('lead', .20, { oct: 1, rev: .35, del: .2, lay: [.45, .7] }), bell: arp('bell', .08, { base: 76, pan: .4, rev: .5 }),
    bass: bass('pulse', .31), davul: drum(.31, { rev: .16 }), kick: drum(.39, { rev: 0, lay: [.1, .3], kick: 1 }), hats: drum(.32, { lay: [.15, .35], pan: .2 }), snare: drum(.34, { rev: .16, lay: [.25, .45] }), fx: drum(.23, { rev: .5 }),
  },
  sections: {
    I: { bars: 8, chords: '1 | 1 | 1 | 1 | 2 | 2 | 1 | 1', dark: 1, choir: 1, bell: '4...............', rif: '.:16 | .:16 | .:16 | .:16 | ' + KR + ' | ' + KR, davul: 'V...............*4|V.....V...V.V...*4', fx: 'O...............|................*3|O...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 1 | 7 | 2 | 1', dark: 1, choir: 1, rif: KR, brass: '1:8 5 | 6:4 5:12 | 4:8 b2 | 1:16 | 1:8 5 | 7:8 5:4 4 | 6:6 5:2 4:4 b2 | 1:16', bass: 'r.r.r.rrr.r.rr.r', davul: 'V.....V...V.V...', kick: 'K...K...K...K...', snare: '....S.......S...*7|....S.......SSSS', hats: '..h...h...h...h.', fx: 'X...............|................*7' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 7 | 2 | 1', dark: 1, choir: 1, stab: 'X.....x...x.....', rif: KR, oud: KR, brass: '5:8 8 | 9:4 8:12 | 6:8 4 | 5:16 | 8:8 6 | 7:8 9 | 6:6 7:2 6:4 4 | 5:16', hi: '5:8 8 | 9:4 8:12 | 6:8 4 | 5:16 | 8:8 6 | 7:8 9 | 6:6 7:2 6:4 4 | 5:16', bass: 'r.r.r.rrr.r.r.o.', davul: 'V..V..V.V.V.V...', kick: 'K...K...K...K...', snare: '....S.......S...*7|....S..S....S.SS', hats: 'h.H.h.H.h.H.h.H.', fx: 'X...............|................*7' },
    C: { bars: 8, chords: '6 | 6 | 7 | 7 | 4 | 4 | 2 | 2', dark: 1, choir: 1, stab: 'X..x..x...x.x...', oud: '@1:2 3 5 3 1 3 5 3', bass: 'r--r--r-r--r--r-', davul: 'V..V..V...V.V.V.', kick: 'K..K..K...K.K...', snare: '............S...', hats: 'h.hh.hh.h.hh.hh.', bell: '4.3.2.1.4.3.2.1.', fx: 'O...............|................*7' },
    D: { bars: 4, chords: '1 | 1 | 2 | 2', dark: 1, choir: 1, rif: '1:16 | .:8 1:4 b2 | b2:16 | .:8 4:4 b2', bell: '4.......2.......', davul: 'V...............|........V.V.V.V.', fx: 'W...............|................|R...............|................' },
  },
  form: ['I', 'A', 'A2', 'C', 'A', 'D', 'A2', 'C'],
};
// Last phase: the crust is gone. The lamp theme in the open, major and quick
const CT = '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 2:4 3 4 3 | 2:12 1:2 2 | 3:4 8:8 9:2 8 | 7:6 8:2 6:8 | 5:4 6 5 4 | 5:16', CT2 = '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 2:4 3 4 3 | 2:12 1:2 2 | 3:4 8:8 9:2 8 | 7:6 8:2 6:4 5 | 4:4 3 2:6 1:2 | 1:16', CTB = '5:4 8 10:8 | 9:6 8:2 7:8 | 6:4 8 10 9 | 8:6 7:2 5:8 | 4:4 6 8:8 | 7:4 8 5:8 | 6:4 5 4 3 | 2:8 7,';
const coban = {
  id: 'coban', name: 'Çoban', bpm: 140, ...S44, root: 57, scale: 'major', delay: 3, loopFrom: 1,
  ch: {
    pad: pad('choir', .40, { lo: 54, hi: 73, rev: .4 }), str: pad('strings', .36, { lo: 61, hi: 80, n: 3 }), brass: mel('brass', .31, { rev: .35, del: .1 }), hi: mel('lead', .21, { oct: 1, rev: .35, del: .2, lay: [.4, .65] }), ney: mel('ney', .19, { oct: 1, rev: .5, del: .25 }), qan: mel('qanun', .40, { oct: 1, rev: .3, del: .25, pan: .2 }), arp: arp('arp', .17, { base: 57, pan: -.3, lp: [900, 6500] }), bell: arp('bell', .085, { base: 76, pan: .4, rev: .5 }),
    bass: bass('pulse', .28), davul: drum(.28, { rev: .16 }), kick: drum(.38, { rev: 0, kick: 1 }), hats: drum(.33, { pan: .2 }), snare: drum(.33, { rev: .2 }), fx: drum(.22, { rev: .5 }),
  },
  sections: {
    I: { bars: 2, chords: '4 | 5', pad: 1, str: 1, bell: '4.3.2.1.4.3.2.1.', davul: 'V...V...V.V.VVVV*2', fx: 'O...............|R...............' },
    A: { bars: 8, chords: '1 | 4 | 2 | 5 | 1 | 6 | 4 | 5', pad: 1, str: 1, brass: CT, arp: '0123012301230123', bass: 'rr.rr.rrrr.rr.rr', davul: 'V.....V.V.......', kick: 'K...K...K...K...', snare: '....S.......S...*7|....S.......SSSS', hats: '..h...h...h...h.', fx: 'X...............|................*7' },
    A2: { bars: 8, chords: '1 | 4 | 2 | 5 | 1 | 6 | 4 5 | 1', pad: 1, str: 1, brass: CT2, hi: CT2, arp: '0123212301232123', bell: '4...3...2...3...', bass: 'r.rrr.rrr.rrr.o.', davul: 'V..V..V.V.......', kick: 'K...K...K...K...', snare: '....S.......S...*7|....S..S....S.SS', hats: 'h.H.h.H.h.H.h.H.', fx: 'X...............|................*7' },
    B: { bars: 8, chords: '1 | 5 | 4 | 1 | 4 | 3 | 2 | 5', pad: 1, str: 1, ney: CTB, qan: CTB, arp: '4321432143214321', bell: '4.......3.......', bass: 'r-r.r-r.r-r.r-o.', davul: 'V.......V.....V.', kick: 'K...K...K...K...', snare: '....S.......S...*7|....S.....S.SSSS', hats: 'h.H.h.H.h.H.h.H.', fx: 'X...............|................*7' },
  },
  form: ['I', 'A', 'A2', 'B', 'A2'],
};

// ---------------- the other seven planets, each with its own instruments and groove
const S12 = { steps: 12, beats: [6, 6], swing: 0 }, X8 = 'X...............|................*7';
// Kızılkum: slow heavy frame drums, oud and ney over the dunes
const sector8 = {
  id: 'sector8', name: 'Kızılkum', bpm: 104, ...S44, root: 62, scale: 'hicaz', delay: 3, loopFrom: 1,
  ch: { pad: pad('paddark', .42, { lo: 48, hi: 67 }), str: pad('strings', .33, { lo: 60, hi: 79, n: 3, lay: L.snare }), oud: mel('oud', .36, { oct: -1, rev: .15, pan: -.2 }), ney: mel('ney', .20, { rev: .5, del: .25, lay: L.lead }), qan: mel('qanun', .40, { rev: .3, del: .3, pan: .25 }), zur: mel('reed', .17, { rev: .3, del: .15, lay: L.hit }),
    bass: bass('warm', .30, { lay: L.bass }), davul: drum(.33, { rev: .2 }), darb: drum(.40, { rev: .18, lay: L.perc, pan: -.15 }), kick: drum(.38, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.36, { lay: L.hats, pan: .25 }), fx: drum(.22, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1', pad: 1, davul: 'V.....V.V.......', oud: '.:16 | .:16 | 1:4 2 3:6 2:2 | 1:12 .:4', fx: 'W...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 4 | 7 | 1', pad: 1, ney: '5:6 6:2 5:8 | 4:4 5 3:8 | 4:6 3:2 2:8 | 1:16 | 8:6 7:2 6:8 | 5:4 6 4:8 | 3:4 4 2:4 7, | 1:12 .:4', oud: '1:2 1 3 2 1 1 5 4 | 3:2 2 1 1 7, 1 2 1', bass: 'r--r--r-r--r----', davul: 'V.....V.V.......', darb: 'D.t.tkD.D.t.tkkk', kick: 'K.....K.K.......', hats: '..r...r...r...r.' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 4 | 7 | 1', pad: 1, str: 1, ney: '8:6 9:2 8:8 | 7:4 8 6:8 | 5:6 6:2 4:4 5 | 5:16 | 8:4 10 9:6 8:2 | 7:4 6 5:8 | 4:4 3 2 3 | 1:12 .:4', qan: '.:8 5:2 4 3 2 | .:8 6:2 5 4 3 | .:8 4:2 3 2 2 | .:4 1:2 2 3 4 5:4 | .:8 8:2 7 6 5 | .:8 6:2 5 4 3 | .:8 4:2 3 2 7, | ~1:12 .:4', oud: '1:2 1 3 2 1 1 5 4', bass: 'r--r--r-r--r-rr-', davul: 'V.....V.V...V...', darb: 'D.tktkD.D.tktkkk', kick: 'K.....K.K.....K.', hats: 'r.r.r.r.r.r.r.z.', fx: X8 },
    B: { bars: 8, chords: '4 | 4 | 1 | 1 | 7 | 7 | 2 | 2', pad: 1, str: 1, zur: '8:4 9 8:6 6:2 | 8:12 .:4 | 5:4 6 5:6 3:2 | 5:12 .:4 | 7:4 8 9:6 8:2 | 7:8 4 | 6:4 5 4 3 | 2:12 .:4', ney: '.:12 8:2 9 | 10:4 9 8:8 | .:12 5:2 6 | 7:4 6 5:8 | .:16 | 9:4 8 7:8 | .:16 | 6:4 5 4 2', oud: '@1:2 1 3 1 5 3 1 1', bass: 'r.rr..r.r.rr..o.', davul: 'V..V..V.V..V....', darb: 'D.tkt.kkD.tkt.kk', kick: 'K..K..K.K..K....', hats: '..z...z...z...z.', fx: X8 },
    D: { bars: 8, chords: '1 | 1 | 2 | 2 | 4 | 4 | 2 | 2', pad: 1, qan: '1:2 2 3 5 6:8 | *5:12 .:4 | 4:2 3 2 4 6:8 | *4:12 .:4 | 8:2 7 6 5 4:8 | *6:12 .:4 | 5:2 4 3 2 3:8 | *2:12 .:4', davul: 'V...............|........V.V.....', hats: '....r.......r...', bass: 'r---------------', fx: 'W...............|................*5|R...............|................' },
  }, form: ['I', 'A', 'A2', 'D', 'B', 'A2', 'A', 'B'],
};
// Yeşil Ay: kalimba drops in a glowing forest
const sector9 = {
  id: 'sector9', name: 'Yeşil Ay', bpm: 98, ...S44, root: 65, scale: 'lydian', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .40, { lo: 53, hi: 72 }), gls: pad('glass', .22, { lo: 72, hi: 89, n: 2, rev: .6 }), kal: arp('kalimba', .34, { base: 65, pan: -.25, rev: .4, del: .4 }), soft: arp('soft', .20, { base: 53, pan: .3, rev: .3, lay: L.arp }), cla: mel('clar', .26, { rev: .4, del: .25, lay: L.lead }), top: mel('kalimba', .36, { oct: 1, rev: .45, del: .4, pan: .2 }),
    bass: bass('sub', .24, { lay: L.bass }), frame: drum(.30, { rev: .3, lay: L.perc }), kick: drum(.34, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.33, { lay: L.hats, pan: .25 }), snare: drum(.26, { rev: .3, lay: L.snare }), fx: drum(.2, { rev: .6 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 2 | 2', pad: 1, kal: '0.....2.....3...|....1.......4...', fx: 'W...............|................*3' },
    A: { bars: 8, chords: '1 | 1 | 2 | 2 | 6 | 3 | 4 | 5', pad: 1, gls: 1, kal: '0..2..3...1..4..|..3...2..0...3..', cla: '.:16 | 5:6 4:2 3:8 | .:16 | 6:6 5:2 2:8 | 3:4 5 8:8 | 7:6 5:2 3:8 | 6:4 5 3 2 | 2:12 .:4', bass: 'r-----r---------', frame: 'B.....b...B..b..', kick: 'K.........K.....', hats: '....y.......y.y.' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 2 | 6 | 3 | 2 | 5', pad: 1, gls: 1, kal: '0..2..3...1..4..|..3...2..0...3..', soft: '0.1.2.1.0.1.2.1.', cla: '5:6 4:2 3:8 | 5:4 7 8:8 | 9:6 8:2 6:8 | 4:12 .:4 | 8:4 7 5:8 | 7:6 6:2 5:8 | 4:4 6 9 8 | 9:12 .:4', top: '.:8 8:2 .:6 | .:4 5:2 .:10 | .:8 9:2 .:6 | .:4 6:2 .:10', bass: 'r--r--r-----r---', frame: 'B..b..b...B..b.b', kick: 'K.....K...K.....', hats: 'y.y.y.y.y.y.y.y.', snare: '........n.......' },
    B: { bars: 8, chords: '4 | 5 | 3 | 6 | 4 | 5 | 1 | 1', pad: 1, gls: 1, soft: '4.3.2.3.4.3.2.1.', kal: '4..3..2...3..1..', top: '8:4 6 4 6 | 9:4 7 5 7 | 10:4 7 5 7 | 8:4 10 12:8 | 11:4 8 6 8 | 9:4 7 5 9 | 8:16 | .:16', cla: '6:8 8 | 9:8 7 | 5:8 7 | 10:16 | 11:8 10:4 8 | 9:8 7:4 5 | 8:16 | .:16', bass: 'r-----r-r-----o-', frame: 'B..b..b.B..b..b.', kick: 'K.....K.K.......', hats: 'y.y.y.y.y.y.y.r.', snare: '....n.......n...', fx: X8 },
    D: { bars: 8, chords: '1 | 2 | 1 | 2 | 6 | 7 | 4 | 5', pad: 1, gls: 1, kal: '0.......4.......|......2.........', top: '.:16 | .:8 8:4 9 | .:16 | .:8 11:4 9 | .:16 | .:8 10:4 9 | .:16 | 8:4 7 5 2', bass: 'r---------------', fx: 'W...............|................*2' },
  }, form: ['I', 'A', 'A2', 'B', 'D', 'A2', 'B', 'A'],
};
// Fırtına: fast strings, rolling toms
const sector10 = {
  id: 'sector10', name: 'Fırtına', bpm: 152, ...S44, root: 59, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { pad: pad('paddark', .40, { lo: 47, hi: 66 }), choir: pad('choir', .34, { lo: 59, hi: 78, rev: .4, lay: L.snare }), run: mel('stac', .32, { rev: .15, pan: -.25 }), brass: mel('brass', .28, { rev: .3, del: .1, lay: L.lead }), hi: mel('lead', .19, { oct: 1, rev: .35, del: .2, lay: L.hit }), stab: pad('stac', .24, { lo: 55, hi: 74, n: 3, lay: L.hit }), arp: arp('arp', .17, { base: 59, pan: .3, lay: L.arp, lp: [700, 6000] }),
    bass: bass('pulse', .28, { lay: L.bass }), davul: drum(.30, { rev: .18 }), tom: drum(.30, { rev: .2, pan: .15, lay: L.perc }), kick: drum(.38, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.32, { lay: L.hats, pan: .2 }), snare: drum(.33, { rev: .15, lay: L.snare }), fx: drum(.24, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1', pad: 1, davul: 'V.......V.......|V.......V.V.V.VV', run: '.:16 | .:16 | 1:2 2 3 5 1 2 3 5 | 1:2 2 3 5 6 5 3 2', fx: 'O...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 6 | 7 | 1 | 1 | 6 | 4 | 5M', pad: 1, run: '@1:2 2 3 5 3 2 1 3', brass: '5:8 8 | 8:6 7:2 6:8 | 7:4 9 7:8 | 5:16 | 8:8 10 | 10:6 9:2 8:8 | 6:4 8 9 8 | #7:16', arp: '0123012301230123', bass: 'rr.rr.rr.rr.rr.r', davul: 'V.....V.....V...', tom: '..m..m..m..m..mm', kick: 'K...K...K...K...', hats: '..h...h...h...h.', snare: '....S.......S...' },
    B: { bars: 8, chords: '6 | 7 | 1 | 1 | 4 | 7 | 5M | 5M', pad: 1, choir: 1, stab: 'X..x..x...x.x...', run: '@1:2 3 5 3 1 3 5 3', brass: '10:6 9:2 8:8 | 9:6 8:2 7:8 | 8:4 9 10 12 | 12:16 | 11:6 10:2 8:8 | 9:6 10:2 11:8 | 9:8 #7 | 5:16', hi: '10:6 9:2 8:8 | 9:6 8:2 7:8 | 8:4 9 10 12 | 12:16 | 11:6 10:2 8:8 | 9:6 10:2 11:8 | 9:8 #7 | 5:16', arp: '4321432143214321', bass: 'r.rrr.rrr.rrr.o.', davul: 'V..V..V...V.V...', tom: '................*3|m.m.mm.mm.mmmmmm', kick: 'K...K...K...K...*7|K...K...K.K.KKKK', hats: 'h.H.h.H.h.H.h.H.', snare: '....S.......S...*7|....S..S....S.SS', fx: X8 },
    D: { bars: 8, chords: '1 | 1 | 6 | 6 | 4 | 4 | 5s | 5M', pad: 1, choir: 1, run: '1:4 .:12 | .:8 5:2 6 5 3 | 1:4 .:12 | .:8 6:2 8 6 5 | 1:4 .:12 | .:8 4:2 6 8 6 | 5:2 6 5 4 5 6 8 9 | 8:2 9 8 #7 5 6 #7 9', davul: 'V...............|........V.....V.*3|V.V.V.V.V.V.VVVV*2', bass: 'r---------------', fx: 'O...............|................*2|W...............|................|R...............|................' },
  }, form: ['I', 'A', 'B', 'D', 'A', ['A', { choir: 1, hi: '5:8 8 | 8:6 7:2 6:8 | 7:4 9 7:8 | 5:16 | 8:8 10 | 10:6 9:2 8:8 | 6:4 8 9 8 | #7:16' }], 'B'],
};
// Camova: glass and echoes; the qanun repeats what the bell said
const sector11 = {
  id: 'sector11', name: 'Cam Gezegen', bpm: 112, ...S44, root: 61, scale: 'dorian', delay: 3, loopFrom: 1,
  ch: { pad: pad('glass', .372, { lo: 61, hi: 80, n: 3, rev: .6 }), warm: pad('padwarm', .422, { lo: 49, hi: 68 }), bell: arp('bell', .161, { base: 73, pan: -.35, rev: .55, del: .45 }), harp: arp('harp', .248, { base: 61, pan: .35, rev: .45, del: .4, lay: L.arp }), say: mel('kalimba', .471, { oct: 1, rev: .5, del: .45, pan: -.3 }), echo: mel('qanun', .372, { oct: 1, rev: .5, del: .4, pan: .35 }), ney: mel('ney', .198, { rev: .5, del: .3, lay: L.hit }),
    bass: bass('sub', .298, { lay: L.bass }), kick: drum(.446, { rev: 0, lay: L.kick, kick: 1 }), tick: drum(.372, { rev: .4, pan: .3, lay: L.perc }), hats: drum(.372, { lay: L.hats, pan: -.2 }), snare: drum(.347, { rev: .35, lay: L.snare }), fx: drum(.248, { rev: .6 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 4 | 4', pad: 1, bell: '4.......2.......|......3.........', fx: 'W...............|................*3' },
    A: { bars: 8, chords: '1 | 1 | 4 | 4 | 7 | 7 | 1 | 1', pad: 1, warm: 1, bell: '4.....3...2.....', say: '5:2 8 .:12 | .:16 | 6:2 8 .:12 | .:16 | 7:2 9 .:12 | .:16 | 5:2 7 8:4 .:8 | .:16', echo: '.:8 5:2 8 .:4 | .:16 | .:8 6:2 8 .:4 | .:16 | .:8 7:2 9 .:4 | .:16 | .:8 5:2 7 8:4 | .:16', bass: 'r-------r-----r-', tick: 'c.....c...c.....', kick: 'K.......K.......', hats: '....y.......y...' },
    A2: { bars: 8, chords: '1 | 3 | 4 | 6 | 7 | 5 | 4 | 1', pad: 1, warm: 1, bell: '4.....3...2.....', harp: '0.2.4.2.1.3.5.3.', say: '8:2 7 5:4 .:8 | 10:2 9 7:4 .:8 | 11:2 10 8:4 .:8 | 10:2 8 6:4 .:8 | 9:2 8 7:4 .:8 | 9:2 7 5:4 .:8 | 8:2 6 4:4 .:8 | 5:4 8:12', echo: '.:8 8:2 7 5:4 | .:8 10:2 9 7:4 | .:8 11:2 10 8:4 | .:8 10:2 8 6:4 | .:8 9:2 8 7:4 | .:8 9:2 7 5:4 | .:8 8:2 6 4:4 | .:16', bass: 'r--r--r-r--r--r-', tick: 'c..c..c.c..c..c.', kick: 'K...K...K...K...', snare: '....n.......n...', hats: 'y.y.y.y.y.y.y.y.', fx: X8 },
    B: { bars: 8, chords: '3 | 7 | 4 | 1 | 3 | 7 | 4 | 5', pad: 1, warm: 1, harp: '4.3.2.1.4.3.2.1.', bell: '4...3...2...1...', ney: '7:8 10 | 9:12 7:4 | 8:8 6:4 8 | 5:16 | 10:8 12 | 11:6 9:2 7:8 | 8:4 9 10 8 | 9:16', echo: '.:16 | .:12 9:2 7 | .:16 | .:12 8:2 5 | .:16 | .:12 11:2 9 | .:16 | .:12 9:2 7', bass: 'r-r.r-r.r-r.r-o.', tick: 'c.c.c.c.c.c.c.c.', kick: 'K...K...K...K...', snare: '....S.......S...', hats: 'h.H.h.H.h.H.h.H.', fx: X8 },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Pasova: the factory still keeps time
const sector12 = {
  id: 'sector12', name: 'Hurda Gezegen', bpm: 118, ...S44, root: 57, scale: 'nikriz', delay: 3, loopFrom: 1,
  ch: { pad: pad('organ', .26, { lo: 50, hi: 69, lay: L.bass }), dark: pad('paddark', .36, { lo: 45, hi: 64 }), stab: pad('stac', .26, { lo: 52, hi: 71, n: 3, lay: L.snare }), rif: mel('stac', .32, { oct: -1, rev: .1, pan: -.25 }), cla: mel('clar', .28, { rev: .25, del: .15, lay: L.lead }), brass: mel('brass', .25, { rev: .25, lay: L.hit }), qan: mel('qanun', .36, { rev: .2, del: .25, pan: .3 }),
    bass: bass('reese', .24, { lay: L.bass }), metal: drum(.24, { rev: .25, pan: -.35 }), tick: drum(.30, { rev: .1, pan: .35 }), kick: drum(.40, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.30, { lay: L.hats, pan: .2 }), snare: drum(.34, { rev: .14, lay: L.snare }), fx: drum(.22, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1', dark: 1, tick: 'c.c.c.c.c.c.c.c.', metal: 'L.......A.......|L.......A...L.L.', fx: 'O...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 1 | 1 | 7 | 1', dark: 1, pad: 1, rif: '1:2 1 3 1 4 3 1 1 | 1:2 1 3 1 5 4 3 1', cla: '5:3 4:1 5:4 8:8 | 7:3 6:1 5:4 4:8 | 6:3 5:1 4:4 2:8 | 3:4 2 1:8 | 5:3 4:1 5:4 8:8 | 9:3 8:1 7:4 5:8 | 7:4 6 5 4 | 5:12 .:4', bass: 'r-r.r-r.r-r.r-r.', tick: 'c.c.c.c.c.c.c.c.', metal: 'L.....L.A.......', kick: 'K...K...K...K...', snare: '....S.......S...', hats: '..h...h...h...h.' },
    B: { bars: 8, chords: '4 | 4 | 1 | 1 | 2 | 2 | 5 | 5', dark: 1, pad: 1, stab: 'X..x..X...x.x...', rif: '@1:2 1 3 1 5 3 1 3', brass: '8:4 6 4:8 | 6:4 8 9:8 | 8:6 7:2 5:8 | 5:16 | 9:4 6 4:8 | 6:4 9 11:8 | 9:6 8:2 7:8 | 5:16', bass: 'r.rrr.rrr.rrr.o.', tick: 'c.c.c.ccc.c.c.cc', metal: 'L..A..L.A..L..A.', kick: 'K...K...K...K...*7|K.K.K.K.K.K.KKKK', snare: '....S.......S...*7|....S..S....S.SS', hats: 'h.H.h.H.h.H.h.H.', fx: X8 },
    D: { bars: 8, chords: '1 | 1 | 1 | 1 | 7 | 7 | 2 | 2', dark: 1, qan: '1:2 3 5 3 8:8 | .:8 7:2 5 4 3 | 1:2 3 5 3 9:8 | .:8 8:2 7 5 4 | 7,:2 2 4 2 7:8 | .:8 6:2 4 3 2 | 2:2 4 6 4 9:8 | *8:12 .:4', tick: 'c...c...c...c.c.', metal: '........A.......|........A...L...', bass: 'r---------------', fx: 'N...............|................*5|R...............|................' },
  }, form: ['I', 'A', ['A', { stab: '......x.......x.', qan: '.:12 8:2 7 | .:16 | .:12 6:2 4 | .:16' }], 'B', 'D', 'A', 'B'],
};
// Külhan: low, slow and hot
const sector13 = {
  id: 'sector13', name: 'Yanardağ', bpm: 88, ...S44, root: 52, scale: 'hicazkar', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .44, { lo: 47, hi: 66 }), choir: pad('choir', .34, { lo: 52, hi: 71, rev: .45, lay: L.kick }), brass: mel('brass', .34, { rev: .35, del: .1, lay: L.lead }), oud: mel('oud', .33, { rev: .2, pan: -.2 }), zur: mel('reed', .18, { oct: 1, rev: .35, del: .2, lay: L.hit }), stab: pad('stac', .27, { lo: 52, hi: 71, n: 3, lay: L.snare }),
    bass: bass('reese', .30), davul: drum(.36, { rev: .25 }), anv: drum(.20, { rev: .4, pan: .35, lay: L.hats }), kick: drum(.42, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.30, { lay: L.hats, pan: .2 }), snare: drum(.34, { rev: .25, lay: L.snare }), fx: drum(.26, { rev: .6 }) },
  sections: {
    I: { bars: 4, chords: '1', dark: 1, davul: 'V...............|V.......V.....V.', bass: 'r---------------', fx: 'O...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 4 | 2 | 1', dark: 1, choir: 1, brass: '8:12 7:4 | 8:8 5 | 6:12 5:4 | 5:16 | 8:12 9:4 | 8:8 6 | 6:4 5 4 2 | 1:16', oud: '1:2 1 .:4 2:2 1 .:4 | 1:2 1 .:4 3:2 2 1 1', bass: 'r--.r--.r-----r-', davul: 'V.....V...V.....', kick: 'K.....K...K.....', snare: '........S.......', anv: '............A...', hats: '..h...h...h...h.' },
    B: { bars: 8, chords: '4 | 1 | 2 | 1 | 4 | 1 | 2 | 5', dark: 1, choir: 1, stab: 'X.....X...x.x...', brass: '6:8 8 | 5:12 3:4 | 4:8 6 | 5:16 | 8:8 11 | 10:8 8 | 9:6 8:2 6:8 | 5:16', zur: '6:8 8 | 5:12 3:4 | 4:8 6 | 5:16 | 8:8 11 | 10:8 8 | 9:6 8:2 6:8 | 5:16', oud: '@1:2 1 3 1 5 3 2 1', bass: 'r--rr-r-r--rr-o-', davul: 'V..V..V.V...V.V.', kick: 'K..K..K.K.......', snare: '........S.......*7|........S...S.SS', anv: '....A.......A...', hats: 'h.h.h.h.h.h.h.hh', fx: X8 },
    D: { bars: 8, chords: '1 | 1 | 2 | 2 | 1 | 1 | 4 | 2', dark: 1, oud: '1:6 2:2 3:8 | 5:4 4 3 2 | 2:6 3:2 4:8 | 6:4 5 4 3 | 5:6 6:2 7:8 | 8:4 7 6 5 | 6:6 5:2 4:8 | 4:4 3 2:8', davul: 'V...............|............V.V.', bass: 'r---------------', fx: 'O...............|................*5|R...............|................' },
  }, form: ['I', 'A', 'B', 'D', 'A', 'B'],
};
// İnci Denizi: a rocking six, harp and ney
const sector14 = {
  id: 'sector14', name: 'İnci Denizi', bpm: 96, ...S12, root: 62, scale: 'major', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .42, { lo: 50, hi: 69 }), str: pad('strings', .34, { lo: 62, hi: 81, n: 3, lay: L.snare }), harp: arp('harp', .30, { base: 62, pan: -.2, rev: .45, del: .3 }), soft: arp('soft', .18, { base: 50, pan: .3, rev: .3, lay: L.arp }), ney: mel('ney', .20, { rev: .5, del: .25, lay: L.lead }), qan: mel('qanun', .36, { oct: 1, rev: .4, del: .3, pan: .25 }), bell: arp('bell', .08, { base: 74, pan: .4, rev: .6 }),
    bass: bass('warm', .27, { lay: L.bass }), frame: drum(.32, { rev: .3, lay: L.perc }), kick: drum(.34, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.32, { lay: L.hats, pan: .2 }), snare: drum(.26, { rev: .3, lay: L.snare }), fx: drum(.2, { rev: .6 }) },
  sections: {
    I: { bars: 4, chords: '1 | 4 | 1 | 5', pad: 1, harp: '0.1.2.3.2.1.', fx: 'W...........|............*3' },
    A: { bars: 8, chords: '1 | 5 | 6 | 3 | 4 | 1 | 2 | 5', pad: 1, harp: '0.1.2.3.2.1.', ney: '5:6 3:4 4:2 | 5:12 | 8:6 7:4 5:2 | 7:12 | 6:6 8:4 6:2 | 5:6 3 | 4:6 3:4 2:2 | 2:12', bass: 'r-----r-----', frame: 'B..b..B..b.b', kick: 'K.....K.....', hats: '..y..y..y..y' },
    A2: { bars: 8, chords: '1 | 5 | 6 | 3 | 4 | 1 | 2 5 | 1', pad: 1, str: 1, harp: '0.1.2.3.2.1.', soft: '0.2.1.3.1.2.', bell: '4.....3.....', ney: '5:6 3:4 4:2 | 5:12 | 8:6 9:4 10:2 | 10:6 7 | 8:6 6:4 8:2 | 5:6 3 | 4:6 3:4 2:2 | 1:12', qan: '.:12 | .:6 8:2 7 5 | .:12 | .:6 10:2 9 7 | .:12 | .:6 8:2 5 3 | .:12 | 5:2 6 5 3 2 1', bass: 'r--r--r--r--', frame: 'B..b..B..bbb', kick: 'K.....K.....', snare: '......n.....', hats: 'y.y.y.y.y.y.', fx: 'X...........|............*7' },
    B: { bars: 8, chords: '4 | 5 | 3 | 6 | 4 | 5 | 1 | 5', pad: 1, str: 1, harp: '4.3.2.1.2.3.', soft: '0.2.1.3.1.2.', bell: '4..3..2..1..', ney: '8:6 6:4 8:2 | 9:6 7 | 10:6 7:4 5:2 | 8:12 | 11:6 10:4 8:2 | 9:6 7 | 8:12 | .:12', qan: '.:12 | .:12 | .:12 | .:6 10:2 8 6 | .:12 | .:12 | .:6 8:2 5 3 | 2:2 5 7 9 7 5', bass: 'r--r--r--o--', frame: 'B..b.bB..b.b', kick: 'K..K..K..K..', snare: '......S.....', hats: 'h.hh.hh.hh.h', fx: 'X...........|............*7' },
    D: { bars: 8, chords: '6 | 3 | 4 | 1 | 2 | 6 | 4 | 5', pad: 1, harp: '0.....2.....', bell: '4...........|......3.....', qan: '3:4 5:2 8:6 | 7:12 | 6:4 5:2 3:6 | 5:12 | 4:4 6:2 9:6 | 8:12 | 6:4 8:2 6:6 | 5:12', bass: 'r-----------', fx: 'W...........|............*3' },
  }, form: ['I', 'A', 'A2', 'B', 'D', 'A2', 'B', 'A'],
};

// ---- third voyage. Pusula's own tune is a needle swinging and settling: 5 8 6 5 | 3. Every sea hears it another way; the last boss takes it away from her.
// Kâğıt Denizi: light plucks, folded in two
const sector16 = {
  id: 'sector16', name: 'Kâğıt Denizi', bpm: 116, ...S44, root: 64, scale: 'dorian', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .40, { lo: 52, hi: 71 }), str: pad('strings', .30, { lo: 62, hi: 81, n: 3, lay: L.snare }), pl: arp('kalimba', .32, { base: 64, pan: -.25, rev: .35, del: .3 }), qan: mel('qanun', .42, { oct: 1, rev: .3, del: .25, pan: .2 }), ney: mel('ney', .20, { rev: .45, del: .22, lay: L.lead }),
    bass: bass('warm', .28, { lay: L.bass }), darb: drum(.38, { rev: .18, lay: L.perc, pan: -.15 }), kick: drum(.40, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.36, { lay: L.hats, pan: .25 }), snare: drum(.30, { rev: .2, lay: L.snare }), fx: drum(.2, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 4 | 4', pad: 1, pl: '0...2...4...2...|0.2.4.2.0.2.4.2.', fx: 'W...............|................*3' },
    A: { bars: 8, chords: '1 | 4 | 1 | 7 | 1 | 4 | 7 | 1', pad: 1, pl: '0.2.4.2.1.3.4.3.', qan: '5:2 8 6 5 3:8 | 4:2 6 5 4 2:8 | 5:2 8 6 5 8:8 | 7:12 .:4 | 8:2 10 9 8 5:8 | 6:2 8 7 6 4:8 | 5:2 7 6 4 2:8 | 1:12 .:4', bass: 'r-----r-r-----5-', darb: 'D...t.k.D...t.kk', kick: 'K.......K.......', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 4 | 1 | 7 | 3 | 4 | 7 | 1', pad: 1, str: 1, pl: '0.2.4.2.1.3.4.3.', qan: '5:2 8 6 5 3:8 | 4:2 6 5 4 2:8 | 5:2 8 6 5 8:8 | 7:12 .:4 | 10:2 8 7 8 5:8 | 6:2 8 7 6 4:8 | 5:2 7 6 4 2:8 | 1:12 .:4', ney: '.:16 | .:8 8:4 9 | 10:16 | 9:12 7:4 | 8:16 | 11:8 10:4 8 | 9:16 | 8:12 .:4', bass: 'r-----r-r-----5-', darb: 'D.k.t.kkD.k.t.kk', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.hh', snare: '....S.......S...' },
    B: { bars: 8, chords: '3 | 7 | 4 | 1 | 3 | 7 | 5 | 5', pad: 1, str: 1, pl: '4.3.2.3.4.3.2.1.', ney: '10:6 9:2 8:8 | 9:6 7:2 5:8 | 8:4 6 8 11 | 10:16 | 12:6 11:2 10:8 | 9:6 10:2 9:4 7 | 9:16 | .:16', qan: '.:12 5:2 8 | .:12 5:2 7 | .:12 4:2 6 | .:8 8:2 7 6 5 | .:12 5:2 8 | .:12 5:2 7 | 5:2 6 7 9 11 9 7 6 | 5:16', bass: 'r--r--r-r--r--r-', darb: 'D.t.tkD.D.t.tkkk', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.', snare: '....S.......S.S.' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Mürekkep Çukuru: slow drops in the dark
const sector17 = {
  id: 'sector17', name: 'Mürekkep Çukuru', bpm: 92, ...S44, root: 57, scale: 'kurdi', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .44, { lo: 47, hi: 66 }), gls: pad('glass', .22, { lo: 69, hi: 86, n: 2, rev: .6, lay: L.hats }), drop: arp('bell', .17, { base: 69, pan: -.35, rev: .55, del: .45 }), cla: mel('clar', .28, { rev: .4, del: .25, lay: L.lead }), oud: mel('oud', .32, { oct: -1, rev: .2, pan: .25 }), str: pad('strings', .30, { lo: 57, hi: 76, n: 3, lay: L.snare }),
    bass: bass('reese', .24, { lay: L.bass }), frame: drum(.34, { rev: .35, lay: L.perc }), kick: drum(.40, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.32, { lay: L.hats, pan: .3 }), snare: drum(.30, { rev: .35, lay: L.snare }), fx: drum(.22, { rev: .6 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 2 | 2', dark: 1, drop: '4.........2.....|......3.........', fx: 'W...............|................*3' },
    A: { bars: 8, chords: '1 | 1 | 2 | 2 | 6 | 7 | 2 | 1', dark: 1, drop: '4.....3...2.....', cla: '.:4 5:2 8 6:4 5 | 3:16 | .:4 4:2 6 5:4 4 | 2:16 | .:4 6:2 8 7:4 6 | 7:12 5:4 | 4:6 3:2 2:8 | 1:16', bass: 'r-----------r---', frame: 'B.....b...B..b..', kick: 'K.........K.....', hats: '....y.......y...' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 2 | 6 | 7 | 2 | 1', dark: 1, str: 1, gls: 1, drop: '4..3..2...3..2..', oud: '1:2 1 3 1 5 3 2 1 | 1:2 1 3 1 6 5 3 1', cla: '.:4 5:2 8 9:4 8 | 6:16 | .:4 4:2 6 9:4 8 | 6:16 | .:4 6:2 8 10:4 8 | 9:12 7:4 | 6:6 5:2 4:4 2 | 1:16', bass: 'r--r--r-r-----r-', frame: 'B..b..b.B..b.bb.', kick: 'K.....K...K.....', hats: '..h...h...h...hh', snare: '........S.......' },
    B: { bars: 8, chords: '4 | 1 | 6 | 7 | 4 | 6 | 2 | 2', dark: 1, str: 1, gls: 1, oud: '@1:2 1 5 1 3 1 5 3', cla: '8:8 6 | 5:16 | 8:8 10 | 9:16 | 11:8 8 | 10:8 6 | 9:6 8:2 6:8 | 4:16', bass: 'r--rr.r-r--rr.o-', frame: 'B..b..b.B..b.bbb', kick: 'K...K...K...K...', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S...' },
    D: { bars: 8, chords: '1 | 1 | 6 | 6 | 2 | 2 | 1 | 1', dark: 1, gls: 1, drop: '4.......2.......|......3.........', oud: '1:4 2 3:8 | .:16 | 6:4 5 3:8 | .:16 | 4:4 3 2:8 | .:16 | ~1:16 | .:16', bass: 'r---------------', fx: 'W...............|................*3|R...............|................*3' },
  }, form: ['I', 'A', 'A2', 'B', 'D', 'A2', 'B'],
};
// Batık Şehir: a song people used to sing here, in six
const sector18 = {
  id: 'sector18', name: 'Batık Şehir', bpm: 100, ...S12, root: 59, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { pad: pad('paddark', .40, { lo: 47, hi: 66 }), choir: pad('choir', .33, { lo: 55, hi: 74, rev: .5, lay: L.kick }), harp: arp('harp', .30, { base: 59, pan: -.25, rev: .45, del: .3 }), ney: mel('ney', .20, { oct: 1, rev: .5, del: .25, lay: L.lead }), qan: mel('qanun', .42, { rev: .35, del: .25, pan: .25 }), bell: arp('bell', .13, { base: 71, pan: .35, rev: .6, del: .4 }),
    bass: bass('warm', .28, { lay: L.bass }), frame: drum(.36, { rev: .3, lay: L.perc }), kick: drum(.38, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.32, { lay: L.hats, pan: .2 }), snare: drum(.28, { rev: .35, lay: L.snare }), fx: drum(.2, { rev: .6 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 6 | 6', pad: 1, bell: '4.....3.....', fx: 'W...........|............*3' },
    A: { bars: 8, chords: '1 | 4 | 7 | 3 | 6 | 4 | 5M | 1', pad: 1, harp: '0.1.2.3.2.1.', qan: '5:4 8:2 6:4 5:2 | 4:6 .:6 | 4:4 7:2 5:4 4:2 | 3:6 .:6 | 3:4 6:2 5:4 3:2 | 4:4 3:2 2:4 1:2 | 2:6 #7, | 1:12', bass: 'r-----r-----', frame: 'B..b..B..b.b', kick: 'K.....K.....', hats: '..y..y..y..y' },
    A2: { bars: 8, chords: '1 | 4 | 7 | 3 | 6 | 4 | 5M | 1', pad: 1, choir: 1, harp: '0.1.2.3.2.1.', bell: '4.....3.....', ney: '5:4 8:2 6:4 5:2 | 4:12 | 4:4 7:2 5:4 4:2 | 3:12 | 6:4 8:2 10:4 8:2 | 6:4 5:2 4:4 3:2 | 2:6 5 | 1:12', qan: '.:12 | .:6 8:2 6 4 | .:12 | .:6 7:2 5 3 | .:12 | .:6 8:2 6 4 | 2:2 5 #7 5 #7 9 | 8:12', bass: 'r--r--r-----', frame: 'B.bb..B.bb.b', kick: 'K.....K.....', hats: 'h.yh.yh.yh.y', snare: '......S.....' },
    B: { bars: 8, chords: '3 | 7 | 6 | 3 | 4 | 1 | 4 | 5M', pad: 1, choir: 1, harp: '4.3.2.1.2.3.', ney: '10:6 9:4 8:2 | 7:12 | 8:6 7:4 6:2 | 5:12 | 6:6 8 | 8:6 5 | 6:4 5:2 4:4 3:2 | 2:12', qan: '.:12 | .:6 7:2 9 7 | .:12 | .:6 5:2 7 10 | .:12 | .:12 | .:12 | 5:2 #7 9 5 #7 9', bass: 'r--r--r--r--', frame: 'B.bb.bB.bb.b', kick: 'K..K..K..K..', hats: 'h.yh.yh.yh.y', snare: '......S..S..' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Saat Mezarlığı: tick, tock, and a bar that forgets to move
const sector19 = {
  id: 'sector19', name: 'Saat Mezarlığı', bpm: 120, ...S44, root: 55, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .38, { lo: 45, hi: 64 }), org: pad('organ', .24, { lo: 55, hi: 74, lay: L.bass }), bell: arp('bell', .17, { base: 67, pan: .3, rev: .5, del: .35 }), qan: mel('qanun', .40, { rev: .3, del: .2, pan: -.25 }), cla: mel('clar', .28, { rev: .3, del: .2, lay: L.lead }), stab: pad('stac', .25, { lo: 55, hi: 74, n: 3, lay: L.snare }),
    bass: bass('warm', .30, { lay: L.bass }), tick: drum(.34, { rev: .15, pan: .35 }), tock: drum(.22, { rev: .25, pan: -.35 }), kick: drum(.42, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.30, { lay: L.hats, pan: .15 }), snare: drum(.32, { rev: .18, lay: L.snare }), fx: drum(.22, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1', dark: 1, tick: 'c...c...c...c...', tock: '....A.......A...', bell: '................*3|0.......0.......' },
    A: { bars: 8, chords: '1 | 1 | 4 | 4 | 5M | 5M | 1 | 1', dark: 1, org: 1, tick: 'c.c.c.c.c.c.c.c.', tock: '....A.......A...', qan: '1:2 5 3 5 1 5 3 5 | 1:2 5 3 5 1 6 5 3', cla: '5:2 8 6 5 3:8 | .:16 | 6:2 8 7 6 4:8 | .:16 | 5:2 9 8 #7 5:8 | .:8 4:4 2 | 3:4 2 1:8 | .:16', bass: 'r...r...r...r...', kick: 'K.......K.......', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 6 | 4 | 7 | 5M | 5M | 1 | 1', dark: 1, org: 1, stab: '......x.......x.', tick: 'c.c.c.c.c.c.c.cc', tock: '....A.......A...', bell: '4...3...2...3...', qan: '@1:2 5 3 5 1 5 3 5', cla: '8:2 10 9 8 5:8 | .:8 6:4 8 | 6:2 8 7 6 4:8 | .:8 7:4 9 | 8:2 9 8 #7 5:8 | 5:4 #7 9 11 | 10:4 9 8:8 | .:16', bass: 'r...r.r.r...r.o.', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.', snare: '....S.......S...' },
    B: { bars: 8, chords: '3 | 7 | 6 | 3 | 4 | 1 | 2 | 5M', dark: 1, org: 1, stab: 'X..x..X...x.x...', tick: 'c.c.ccc.c.c.cccc', bell: '4.3.2.1.4.3.2.1.', cla: '10:8 7 | 9:8 7 | 8:8 6 | 7:16 | 8:8 6 | 8:8 5 | 6:4 5 4 3 | 2:16', bass: 'r.rrr.rrr.rrr.o.', kick: 'K...K...K...K...', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S..S' },
    D: { bars: 4, chords: '1 | 1 | 1 | 5M', dark: 1, tick: 'c...............|................|c.......c.......|c...c...c.c.cccc', bell: '0...............|................|0.......0.......|4.3.2.1.4.3.2.1.' },
  }, form: ['I', 'A', 'A2', 'B', 'D', 'A2', 'B'],
};
// Mıknatıs Kutbu: two voices that push each other away
const sector20 = {
  id: 'sector20', name: 'Mıknatıs Kutbu', bpm: 126, ...S44, root: 62, scale: 'dorian', delay: 3, loopFrom: 1,
  ch: { pad: pad('glass', .33, { lo: 62, hi: 81, n: 3, rev: .55 }), warm: pad('padwarm', .38, { lo: 50, hi: 69 }), arpL: arp('arp', .22, { base: 62, pan: -.5, lay: L.arp, lp: [900, 5000] }), arpR: arp('soft', .20, { base: 62, pan: .5, lay: L.arp }), lead: mel('lead', .20, { oct: 1, rev: .4, del: .3, lay: L.lead }), ney: mel('ney', .20, { rev: .5, del: .25, pan: .1 }),
    bass: bass('pulse', .27, { lay: L.bass }), kick: drum(.42, { rev: 0, lay: L.kick, kick: 1 }), darb: drum(.34, { rev: .15, lay: L.perc, pan: -.15 }), hats: drum(.34, { lay: L.hats, pan: .2 }), snare: drum(.34, { rev: .18, lay: L.snare }), fx: drum(.22, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 7 | 7', pad: 1, arpL: '0...1...2...3...', arpR: '..4...3...2...1.', fx: 'W...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 7 | 7 | 4 | 4 | 1 | 5', pad: 1, warm: 1, arpL: '0...1...2...3...', arpR: '..4...3...2...1.', ney: '5:2 8 6 5 3:8 | .:16 | 4:2 7 5 4 2:8 | .:16 | 6:2 8 9 8 11:8 | 10:4 8 6:8 | 5:8 3 | 2:12 .:4', bass: 'r-r-..r-r-r-..5-', darb: 'D..kt..kD..kt.kk', kick: 'K...K...K...K...', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 3 | 7 | 5 | 4 | 6 | 7 | 1', pad: 1, warm: 1, arpL: '0.2.1.3.2.4.3.2.', arpR: '.4.3.2.1.4.3.2.1', lead: '5:2 8 6 5 8:8 | 7:4 8 10:8 | 9:2 7 5 7 9:8 | 7:12 .:4 | 8:2 11 9 8 11:8 | 10:4 11 13:8 | 12:4 11 9 7 | 8:12 .:4', bass: 'r.rr.rr.r.rr.ro.', darb: 'D.tkt.tkD.tkt.kk', kick: 'K...K...K...K...', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S...' },
    B: { bars: 8, chords: '4 | 1 | 7 | 4 | 3 | 7 | 5 | 5', pad: 1, warm: 1, arpL: '4.3.2.3.4.3.2.1.', arpR: '.0.1.2.1.0.1.2.3', ney: '8:8 11 | 10:12 8:4 | 9:8 7 | 8:16 | 10:8 12 | 11:6 9:2 7:8 | 9:16 | .:16', lead: '.:12 4:2 6 | .:12 5:2 8 | .:12 4:2 7 | .:8 8:2 9 10 11 | .:12 5:2 7 | .:12 7:2 9 | 5:2 7 9 7 9 11 9 11 | 12:16', bass: 'r-r.r-r.r-r.r-o.', darb: 'D.tkt.tkD.tkt.kk', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.', snare: '....S.......S.SS' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// İpek Geçit: threads, one note tied to the next
const sector21 = {
  id: 'sector21', name: 'İpek Geçit', bpm: 104, ...S44, root: 60, scale: 'hicaz', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .38, { lo: 50, hi: 69 }), str: pad('strings', .34, { lo: 60, hi: 79, n: 3, lay: L.kick }), harp: arp('harp', .30, { base: 60, pan: -.3, rev: .45, del: .35 }), qan: mel('qanun', .42, { oct: 1, rev: .4, del: .35, pan: .25 }), ney: mel('ney', .20, { rev: .5, del: .25, lay: L.lead }), oud: mel('oud', .30, { oct: -1, rev: .2, pan: -.1 }),
    bass: bass('sub', .27, { lay: L.bass }), darb: drum(.40, { rev: .2, lay: L.perc, pan: -.15 }), kick: drum(.38, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.33, { lay: L.hats, pan: .25 }), snare: drum(.26, { rev: .3, lay: L.snare }), fx: drum(.2, { rev: .6 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 2 | 1', pad: 1, harp: '0.1.2.3.4.3.2.1.', fx: 'W...............|................*3' },
    A: { bars: 8, chords: '1 | 2 | 1 | 7 | 4 | 1 | 2 | 1', pad: 1, harp: '0.1.2.3.4.3.2.1.', qan: '5:2 8 6 5 *3:8 | 4:2 6 5 4 *2:8 | 5:2 8 9 8 *6:8 | 5:2 4 3 2 *7,:8 | 4:2 6 8 6 *4:8 | 5:2 4 3 2 *1:8 | 2:2 4 3 2 7,:4 2 | *1:12 .:4', bass: 'r-----r-----r---', darb: 'D..kt.k.D..kt...', kick: 'K.......K.......', hats: '....r.......r...' },
    A2: { bars: 8, chords: '1 | 2 | 1 | 7 | 4 | 1 | 2 | 1', pad: 1, str: 1, harp: '0.2.1.3.2.4.3.2.', ney: '8:6 9:2 8:8 | 6:12 4:4 | 5:6 6:2 8:8 | 7:16 | 8:4 10 11:8 | 10:6 9:2 8:8 | 6:4 5 4 2 | 1:16', oud: '1:2 1 3 1 5 1 3 1 | 2:2 1 4 2 6 4 2 1', bass: 'r--r--r-r--r----', darb: 'D.tkt.tkD.tkt.kk', kick: 'K.....K.K.......', hats: '..h...h...h...h.', snare: '........S.......' },
    B: { bars: 8, chords: '4 | 4 | 1 | 1 | 7 | 7 | 2 | 2', pad: 1, str: 1, harp: '4.3.2.1.4.3.2.1.', ney: '11:8 8 | 10:4 9 8:8 | 8:8 5 | 6:4 5 5:8 | 9:8 7 | 8:4 7 7:8 | 6:4 8 9 8 | 9:16', qan: '.:16 | .:8 8:2 6 4 6 | .:16 | .:8 8:2 5 3 5 | .:16 | .:8 7:2 4 2 4 | .:16 | 9:2 8 6 4 6 4 2 4', bass: 'r--rr-r-r--rr-o-', darb: 'D.tkt.tkD.tkt.kk', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.', snare: '....S.......S...' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Oyuncak Tersanesi: a wind-up march
const sector22 = {
  id: 'sector22', name: 'Oyuncak Tersanesi', bpm: 132, ...S44, root: 60, scale: 'major', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .34, { lo: 50, hi: 69 }), stab: pad('stac', .28, { lo: 58, hi: 77, n: 3, lay: L.bass }), box: arp('bell', .16, { base: 72, pan: .35, rev: .35, del: .2 }), kal: mel('kalimba', .46, { oct: 1, rev: .25, pan: -.2 }), cla: mel('clar', .28, { rev: .2, lay: L.lead }), brass: mel('brass', .26, { rev: .25, lay: L.snare }),
    bass: bass('warm', .32, { lay: L.bass }), wood: drum(.34, { rev: .12, pan: .3 }), kick: drum(.42, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.32, { lay: L.hats, pan: -.2 }), snare: drum(.32, { rev: .14, lay: L.perc }), fx: drum(.2, { rev: .4 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 5 | 5', box: '0.2.4.2.0.2.4.2.', wood: 'c...c...c...c...|c...c...c...c.cc' },
    A: { bars: 8, chords: '1 | 4 | 5 | 1 | 1 | 4 | 2 5 | 1', pad: 1, stab: '..x...x...x...x.', box: '0...2...4...2...', kal: '5:2 8 6 5 3:4 5 | 6:2 8 7 6 4:8 | 5:2 7 6 5 2:4 4 | 3:12 .:4 | 5:2 8 6 5 3:4 5 | 6:2 8 10 8 6:8 | 4:2 6 5 4 7,:4 2 | 1:12 .:4', bass: 'r...5...r...5...', wood: 'c...c.c.c...c.cc', snare: '....S..s....S.ss', kick: 'K.......K.......' },
    A2: { bars: 8, chords: '1 | 4 | 5 | 1 | 6 | 4 | 2 5 | 1', pad: 1, stab: '..x...x...x...x.', box: '0.2.4.2.0.2.4.2.', cla: '5:2 8 6 5 3:4 5 | 6:2 8 7 6 4:8 | 5:2 7 9 7 5:8 | 8:12 .:4 | 10:2 8 6 8 10:8 | 11:2 8 6 8 11:8 | 9:2 6 4 6 7:4 9 | 8:12 .:4', kal: '.:16 | .:8 8:2 6 4 6 | .:16 | .:8 8:2 5 3 5 | .:16 | .:8 8:2 6 4 6 | .:16 | 8:2 5 3 5 8:4 .', bass: 'r...5...r.r.5...', wood: 'c.c.c.c.c.c.c.cc', snare: '....S..s....S.ss', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.' },
    B: { bars: 8, chords: '4 | 1 | 5 | 6 | 4 | 1 | 2 | 5', pad: 1, stab: 'X...x...X..xx...', box: '4.3.2.1.4.3.2.1.', brass: '8:6 6:2 4:8 | 5:6 8:2 10:8 | 9:6 7:2 5:8 | 8:16 | 11:6 10:2 8:8 | 10:6 8:2 5:8 | 6:4 8 9 6 | 7:16', kal: '.:12 8:2 6 | .:12 8:2 5 | .:12 7:2 5 | .:8 6:2 8 10 8 | .:12 8:2 6 | .:12 8:2 5 | .:16 | 5:2 7 9 7 9 11 9 7', bass: 'r.r.5.r.r.r.5.o.', wood: 'c.ccc.ccc.ccc.cc', snare: '....S..s....SsSs', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.hh' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'A2', 'B'],
};
// Haritacı'nın Evi: Pusula's tune, whole, in the room where it was written
const sector23 = {
  id: 'sector23', name: 'Haritacı\'nın Evi', bpm: 110, ...S44, root: 57, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { pad: pad('paddark', .40, { lo: 47, hi: 66 }), str: pad('strings', .36, { lo: 59, hi: 78, n: 3, lay: L.kick }), choir: pad('choir', .30, { lo: 57, hi: 76, rev: .5, lay: L.hit }), harp: arp('harp', .28, { base: 57, pan: -.3, rev: .4, del: .3 }), bell: arp('bell', .14, { base: 69, pan: .35, rev: .55, del: .4 }), ney: mel('ney', .21, { oct: 1, rev: .45, del: .25, lay: L.lead }), qan: mel('qanun', .42, { rev: .3, del: .25, pan: .2 }),
    bass: bass('warm', .30, { lay: L.bass }), darb: drum(.38, { rev: .18, lay: L.perc, pan: -.15 }), kick: drum(.42, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.34, { lay: L.hats, pan: .2 }), snare: drum(.32, { rev: .2, lay: L.snare }), fx: drum(.22, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 6 | 5M', pad: 1, bell: '4...3...2...3...', qan: '.:16 | .:16 | 5:4 8 6 5 | 3:16', fx: 'W...............|................*3' },
    A: { bars: 8, chords: '1 | 1 | 4 | 4 | 7 | 3 | 5M | 1', pad: 1, harp: '0.1.2.3.4.3.2.1.', ney: '5:4 8 6 5 | 3:16 | 4:4 8 6 4 | 2:16 | 4:4 7 5 4 | 3:12 5:4 | 4:4 3 2 #7, | 1:16', bass: 'r-----r-r-----5-', darb: 'D...t.k.D.k.t...', kick: 'K.......K.......', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 6 | 4 | 7 | 3 | 6 | 5M | 1', pad: 1, str: 1, harp: '0.1.2.3.4.3.2.1.', bell: '4...3...2...3...', ney: '5:4 8 6 5 | 8:12 10:4 | 11:4 8 6 8 | 9:16 | 10:4 7 8 10 | 8:8 6 | 5:4 9 8 #7 | 8:16', qan: '.:16 | .:8 8:2 6 5 3 | .:16 | .:8 9:2 7 5 4 | .:16 | .:8 8:2 6 5 3 | .:16 | 8:2 5 3 5 1:8', bass: 'r-r.r-r.r-r.r-5.', darb: 'D.k.t.kkD.k.t.kk', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.', snare: '....S.......S...' },
    B: { bars: 8, chords: '6 | 7 | 3 | 1 | 6 | 7 | 5M | 5M', pad: 1, str: 1, choir: 1, harp: '4.3.2.1.4.3.2.1.', ney: '10:8 8 | 9:6 8:2 7:8 | 10:8 12 | 12:16 | 13:8 10 | 11:6 10:2 9:8 | 9:4 11 9 #7 | 9:16', bell: '4.3.2.1.4.3.2.1.', bass: 'r--r--r-r--r--r-', darb: 'D.tkt.tkD.tkt.kk', kick: 'K...K...K...K...', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S.SS' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// The maker of maps: her tune turned into a machine, then given back
const haritaci = {
  id: 'haritaci', name: 'Haritacı', bpm: 138, ...S44, root: 57, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 45, hi: 64 }), choir: pad('choir', .38, { lo: 55, hi: 74, rev: .4, lay: [.1, .3] }), org: pad('organ', .24, { lo: 57, hi: 76, lay: [.2, .45] }), stab: pad('stac', .27, { lo: 55, hi: 74, n: 3, lay: [.2, .45] }), rif: mel('stac', .34, { oct: -1, rev: .12, pan: -.2 }), brass: mel('brass', .31, { rev: .3, del: .1 }), qan: mel('qanun', .36, { oct: 1, rev: .25, del: .2, pan: .3 }), bell: arp('bell', .15, { base: 69, pan: .35, rev: .45, del: .3 }),
    bass: bass('pulse', .31), tick: drum(.28, { rev: .12, pan: .35 }), davul: drum(.30, { rev: .16 }), kick: drum(.40, { rev: 0, lay: [.1, .3], kick: 1 }), hats: drum(.32, { lay: [.15, .35], pan: .2 }), snare: drum(.34, { rev: .16, lay: [.25, .45] }), fx: drum(.23, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 6 | 5M', dark: 1, tick: 'c.c.c.c.c.c.c.c.', bell: '4...3...2...3...', davul: 'V...............|........V.V.V.V.', fx: 'O...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 6 | 5M | 1 | 4 | 5M | 1', dark: 1, choir: 1, tick: 'c.c.c.c.c.c.c.c.', rif: '1:2 1 5 1 3 1 5 1', brass: '5:4 8 6 5 | 3:16 | 6:4 8 6 3 | 2:16 | 5:4 8 9 8 | 11:8 8 | 9:4 8 #7 5 | 8:16', bass: 'r.rrr.rrr.rrr.r.', davul: 'V.....V...V.V...', kick: 'K...K...K...K...', hats: '..h...h...h...h.', snare: '....S.......S...' },
    A2: { bars: 8, chords: '1 | 1 | 6 | 5M | 1 | 4 | 5M | 1', dark: 1, choir: 1, org: 1, stab: 'X.....x...x.....', rif: '1:2 1 5 1 3 1 5 1', brass: '8:4 12 10 8 | 10:16 | 10:4 13 10 8 | 9:16 | 8:4 12 10 8 | 11:8 13 | 12:4 11 9 #7 | 8:16', qan: '@5:2 8 6 5 3 5 6 8', bass: 'r.rrr.rrr.rrr.o.', davul: 'V..V..V.V.V.V...', kick: 'K...K...K...K...', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S..S' },
    B: { bars: 8, chords: '4 | 7 | 3 | 6 | 4 | 2 | 5M | 5M', dark: 1, choir: 1, org: 1, stab: 'X..x..x...x.x...', brass: '11:8 8 | 9:8 11 | 10:8 7 | 8:16 | 11:8 13 | 11:8 9 | 9:4 11 9 #7 | 9:16', bell: '4.3.2.1.4.3.2.1.', bass: 'r--r--r-r--r--r-', davul: 'V..V..V...V.V.V.', kick: 'K..K..K...K.K...', hats: 'h.hh.hh.h.hh.hh.', snare: '............S...' },
    D: { bars: 4, chords: '1 | 1 | 6 | 5M', dark: 1, qan: '5:4 8 6 5 | 3:16 | 6:4 8 6 5 | *2:16', tick: 'c.......c.......', fx: 'W...............|................|R...............|................' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'D', 'A2', 'B'],
};

// ---- fourth voyage. The other shore sings a work song: 1 1 5 4 | 3 2 1. Nearly Ada's lamp, only it falls where hers rises.
const RH = (b, bg = .28, o = {}) => ({ bass: bass(b, bg, { lay: L.bass }), frame: drum(.34, { rev: .28, lay: L.perc, pan: -.1 }), kick: drum(.40, { rev: 0, lay: L.kick, kick: 1 }), hats: drum(.33, { lay: L.hats, pan: .25 }), snare: drum(.30, { rev: .25, lay: L.snare }), fx: drum(.21, { rev: .55 }), ...o });
const FX4 = 'W...............|................*3', FX12 = 'W...........|............*3';
// Sisli Liman: a bell buoy, an old reed and slow water
const sector24 = {
  id: 'sector24', name: 'Sisli Liman', bpm: 96, ...S12, root: 57, scale: 'dorian', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 47, hi: 66 }), org: pad('organ', .17, { lo: 57, hi: 74, lay: L.snare }), buoy: arp('bell', .13, { base: 69, pan: .35, rev: .6, del: .4 }), reed: mel('reed', .20, { rev: .35, del: .15, pan: -.1 }), qan: mel('qanun', .40, { rev: .35, del: .25, pan: .25 }), str: pad('strings', .28, { lo: 57, hi: 76, n: 3, lay: L.snare }), ...RH('warm') },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 4 | 4', dark: 1, buoy: '4.....2.....', frame: 'B.....b.....', fx: FX12 },
    A: { bars: 8, chords: '1 | 1 | 4 | 1 | 7 | 4 | 5 | 1', dark: 1, buoy: '4.....2.....', reed: '1:4 1:2 5:4 4:2 | 3:4 2:2 1:6 | 4:4 4:2 8:4 6:2 | 5:12 | 7:4 7:2 9:4 7:2 | 6:4 5:2 4:6 | 5:4 4:2 3:4 2:2 | 1:12', bass: 'r-----r--5--', frame: 'B..b..B.bb..', kick: 'K.....K.....', hats: '..y..y..y..y' },
    A2: { bars: 8, chords: '1 | 1 | 4 | 1 | 7 | 4 | 5 | 1', dark: 1, org: 1, buoy: '4..3..2..3..', qan: '1:4 1:2 5:4 4:2 | 3:4 2:2 1:6 | 4:4 4:2 8:4 6:2 | ~5:12 | 9:4 9:2 11:4 9:2 | 8:4 7:2 6:6 | 5:4 7:2 9:4 7:2 | *8:12', reed: '.:12 | .:6 5:2 6 7 | 8:12 | .:12 | 7:12 | 6:6 8 | 9:6 7 | 8:12', bass: 'r--r--r--5--', frame: 'B.bb..B.bb.b', kick: 'K..K..K.....', hats: 'h.yh.yh.yh.y', snare: '......S.....' },
    B: { bars: 8, chords: '3 | 7 | 4 | 1 | 3 | 7 | 5 | 5', dark: 1, org: 1, str: 1, reed: '10:6 9:4 8:2 | 9:6 7 | 8:4 6:2 8:4 11:2 | 10:12 | 12:6 11:4 10:2 | 9:6 11 | 9:12 | .:12', qan: '.:12 | .:6 7:2 9 11 | .:12 | .:6 8:2 5 8 | .:12 | .:6 7:2 9 11 | 5:2 7 9 7 9 12 | 9:12', bass: 'r--r--r--r--', frame: 'B.bb.bB.bb.b', kick: 'K..K..K..K..', hats: 'h.yh.yh.yh.y', snare: '......S..S..' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Rüzgâr Tarlası: a field dance, wide and warm
const sector25 = {
  id: 'sector25', name: 'Rüzgâr Tarlası', bpm: 124, ...S44, root: 62, scale: 'major', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .40, { lo: 52, hi: 71 }), str: pad('strings', .30, { lo: 62, hi: 81, n: 3, lay: L.snare }), wind: arp('soft', .30, { base: 62, pan: .3, rev: .35, del: .3 }), cla: mel('clar', .29, { rev: .3, del: .18 }), oud: mel('oud', .32, { oct: -1, pan: -.25, rev: .15 }), ...RH('warm') },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 4 | 5', pad: 1, wind: '0.1.2.3.4.3.2.1.', fx: FX4 },
    A: { bars: 8, chords: '1 | 4 | 1 | 5 | 6 | 4 | 5 | 1', pad: 1, wind: '0.1.2.3.4.3.2.1.', cla: '1:2 1 5:4 4:2 3 5:4 | 6:4 4:2 6 8:8 | 5:2 5 3:4 2:2 1 3:4 | 2:12 .:4 | 6:2 6 10:4 9:2 8 6:4 | 8:4 6:2 5 4:8 | 5:2 4 3 2 5,:4 7, | 1:12 .:4', oud: '@1:2 5 3 5 1 5 3 5', bass: 'r---5---r---5---', frame: 'B..b..b.B..b.b..', kick: 'K...K...K...K...', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 4 | 1 | 5 | 6 | 4 | 5 | 1', pad: 1, str: 1, wind: '4.3.2.1.0.1.2.3.', cla: '8:2 8 12:4 11:2 10 12:4 | 13:4 11:2 13 15:8 | 12:2 12 10:4 9:2 8 10:4 | 9:12 .:4 | 13:2 12 10:4 9:2 8 10:4 | 11:4 10:2 9 8:8 | 9:2 8 7 5 9:4 7 | 8:12 .:4', oud: '@1:2 5 3 5 1 5 3 5', bass: 'r--r5---r--r5-o-', frame: 'B..b..b.B..b.bb.', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.hh', snare: '....S.......S...' },
    B: { bars: 8, chords: '4 | 5 | 3 | 6 | 4 | 5 | 2 | 5', pad: 1, str: 1, oud: '8:4 6 4:8 | 9:4 7 5:8 | 7:4 5 3:8 | 8:4 6 3:8 | 8:4 6 4:8 | 9:4 7 5:8 | 6:4 4 2:8 | 5:2 6 7 9 5:8', cla: '11:12 10:2 9 | 9:16 | 10:12 9:2 7 | 8:16 | 11:12 13:2 11 | 12:16 | 11:4 9 6:8 | 9:16', bass: 'r--r--r-r--r--r-', frame: 'B.bbB.b.B.bbB.bb', kick: 'K...K...K...K...', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S.S.' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Gece Rayları: the rhythm is a train over the joints
const sector26 = {
  id: 'sector26', name: 'Gece Rayları', bpm: 132, ...S44, root: 55, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .38, { lo: 46, hi: 65 }), stab: pad('stac', .24, { lo: 55, hi: 74, n: 3, lay: L.snare }), rail: mel('stac', .30, { oct: 0, pan: -.25, rev: .12 }), brass: mel('brass', .25, { rev: .35, del: .15 }), qan: mel('qanun', .40, { oct: 1, rev: .3, del: .25, pan: .25 }), ...RH('pulse', .27), cl: drum(.17, { pan: .4, rev: .2 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 1 | 1', dark: 1, cl: 'L.L.....L.L.....', frame: 'b.b...b.b.b...b.', fx: 'N...............|................*3' },
    A: { bars: 8, chords: '1 | 1 | 6 | 7 | 1 | 4 | 5M | 1', dark: 1, cl: 'L.L.....L.L.....', rail: '1:1 1 5:2 1:1 1 5:2 1:1 1 5:2 1:1 1 3:2 | @1:1 1 5:2 1:1 1 5:2 1:1 1 5:2 1:1 1 3:2'.split(' | ')[0], qan: '1:4 5:2 4 3 2 1:4 | .:16 | 6:4 8:2 7 6 5 3:4 | 4:16 | 1:4 5:2 4 3 2 1:4 | 4:4 6:2 8 11:8 | 9:4 #7 5:8 | 8:12 .:4', bass: 'r.rrr.rrr.rrr.rr', kick: 'K...K...K...K...', frame: 'b.bb..bbb.bb..bb', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 1 | 6 | 7 | 1 | 4 | 5M | 1', dark: 1, cl: 'L.L.....L.L.....', stab: 'X.....x...x.....', rail: '@1:1 1 5:2 1:1 1 5:2 1:1 1 5:2 1:1 1 3:2', brass: '8:8 7:4 5 | 5:16 | 10:8 8:4 6 | 7:16 | 8:8 10:4 12 | 11:8 8 | 9:6 11:2 9:4 #7 | 8:16', bass: 'r.rrr.rrr.rrr.o.', kick: 'K...K...K...K...', frame: 'b.bb..bbb.bb..bb', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S...' },
    B: { bars: 8, chords: '4 | 7 | 3 | 6 | 4 | 2 | 5M | 5M', dark: 1, stab: 'x..x..x.x..x..x.', brass: '11:12 10:4 | 9:12 7:4 | 10:12 9:4 | 8:16 | 13:12 11:4 | 9:12 8:4 | 9:4 11 #7 9 | 5:16', rail: '@1:2 3 5 3 8 5 3 5', bass: 'r--r--r-r--r--r-', kick: 'K..K..K.K..K..K.', frame: 'b.bbb.bbb.bbb.bb', hats: 'h.hh.hh.h.hh.hh.', snare: '............S...', cl: 'L.L.....L.L.....' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Ayna Göl: every phrase is answered upside down
const sector27 = {
  id: 'sector27', name: 'Ayna Göl', bpm: 100, ...S44, root: 60, scale: 'lydian', delay: 4, loopFrom: 1,
  ch: { pad: pad('padwarm', .38, { lo: 50, hi: 69 }), gls: pad('glass', .22, { lo: 72, hi: 88, n: 2, rev: .6, lay: L.hats }), up: mel('kalimba', .40, { pan: -.35, rev: .4, del: .3 }), dn: mel('kalimba', .34, { pan: .35, rev: .5, del: .35 }), harp: arp('harp', .26, { base: 60, rev: .4 }), ney: mel('ney', .19, { rev: .5, del: .25, lay: L.lead }), ...RH('warm', .27) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 2 | 2', pad: 1, up: '1:4 3 5 8 | .:16 | 2:4 4 6 9 | .:16', dn: '.:16 | 8:4 6 4 1 | .:16 | 9:4 7 5 2', fx: FX4 },
    A: { bars: 8, chords: '1 | 1 | 2 | 2 | 6 | 3 | 5 | 1', pad: 1, harp: '0...1...2...1...', up: '1:4 3 5:2 6 8:4 | .:16 | 2:4 4 6:2 7 9:4 | .:16 | 6:4 8 10:8 | .:16 | 5:4 7 9:8 | .:16', dn: '.:16 | 8:4 6 4:2 3 1:4 | .:16 | 9:4 7 5:2 4 2:4 | .:16 | 10:4 7 3:8 | .:16 | 8:4 5 1:8', bass: 'r-----------5---', frame: 'B.....b...b.....', kick: 'K.......K.......', hats: '....y.......y...' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 2 | 6 | 3 | 5 | 1', pad: 1, gls: 1, harp: '0.1.2.3.4.3.2.1.', up: '1:4 3 5:2 6 8:4 | .:16 | 2:4 4 6:2 7 9:4 | .:16 | 6:4 8 10:8 | .:16 | 5:4 7 9:8 | .:16', dn: '.:16 | 8:4 6 4:2 3 1:4 | .:16 | 9:4 7 5:2 4 2:4 | .:16 | 10:4 7 3:8 | .:16 | 8:4 5 1:8', ney: '5:16 | 4:12 3:4 | 6:16 | 5:12 4:4 | 8:16 | 7:12 5:4 | 9:16 | 8:16', bass: 'r-----r-----5---', frame: 'B..b..b.B..b.b..', kick: 'K...K...K...K...', hats: '..h...h...h...h.', snare: '....S.......S...' },
    B: { bars: 8, chords: '6 | 2 | 5 | 1 | 6 | 2 | 3 | 5', pad: 1, gls: 1, harp: '4.3.2.1.2.3.4.3.', ney: '10:8 8:4 6 | 9:16 | 9:8 7:4 5 | 8:16 | 10:8 12:4 13 | 11:16 | 10:8 7 | 9:16', up: '6:2 8 10 8 6:8 | .:16 | 5:2 7 9 7 5:8 | .:16 | 6:2 8 10 8 6:8 | .:16 | 3:2 5 7 5 3:8 | .:16', dn: '.:16 | 9:2 6 4 6 9:8 | .:16 | 8:2 5 3 5 8:8 | .:16 | 9:2 6 4 6 9:8 | .:16 | 9:2 7 5 7 9:8', bass: 'r--r--r-r--r--5-', frame: 'B..b..b.B..b.bb.', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.', snare: '....S.......S...' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Mayınlı Sular: hold your breath, then run
const sector28 = {
  id: 'sector28', name: 'Mayınlı Sular', bpm: 118, steps: 14, beats: [4, 4, 6], swing: 0, root: 58, scale: 'hicaz', delay: 4, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 46, hi: 65 }), ping: arp('bell', .12, { base: 70, pan: .4, rev: .6, del: .5 }), oud: mel('oud', .34, { oct: -1, pan: -.2, rev: .15 }), reed: mel('reed', .19, { rev: .3, del: .15 }), str: pad('strings', .28, { lo: 58, hi: 77, n: 3, lay: L.snare }), ...RH('reese', .24) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 2 | 1', dark: 1, ping: '4.............', fx: 'W.............|..............*3' },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 1 | 7 | 2 | 1', dark: 1, ping: '4.............', oud: '1:2 1 5 4 3 2 1 | 1:2 1 5 4 5:6 | 2:2 2 6 5 4 3 2 | 1:14 | 1:2 1 5 4 3 2 1 | 7,:2 2 4 5 4:6 | 4:2 3 2 3 4 3 2 | 1:14', bass: 'r---r---r-----', frame: 'B...b...B..b..', kick: 'K.......K.....', hats: '..y...y...y.y.' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 7 | 2 | 1', dark: 1, str: 1, ping: '4.......2.....', oud: '@1:2 5 8 5 1 5 3', reed: '5:8 6:6 | 5:14 | 6:8 4:6 | 5:14 | 8:8 6:6 | 7:8 5:2 4 2 | 4:4 3 2:6 | 1:14', bass: 'r--rr---r--r--', frame: 'B..bb.b.B..b.b', kick: 'K...K...K..K..', hats: 'h.h.h.h.h.hh.h', snare: '....S.....S...' },
    B: { bars: 8, chords: '6 | 7 | 1 | 1 | 4 | 7 | 2 | 2', dark: 1, str: 1, reed: '8:4 6 8:6 | 9:4 7 9:6 | 10:8 9:2 8 9 | 8:14 | 11:4 10 8:6 | 9:4 8 7:6 | 6:4 5 4:6 | 2:14', oud: '@1:2 3 5 8 5 3 5', bass: 'r--rr--rr--r--', frame: 'B.bbB.bbB.bb.b', kick: 'K...K...K..K..', hats: 'h.hhh.hhh.hh.h', snare: '....S.....S.S.' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Işıldak Ormanı: tiptoe
const sector29 = {
  id: 'sector29', name: 'Işıldak Ormanı', bpm: 108, ...S44, swing: .18, root: 62, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .38, { lo: 50, hi: 69 }), tip: mel('stac', .34, { oct: -1, pan: -.2, rev: .2 }), cla: mel('clar', .27, { rev: .35, del: .2, pan: .1 }), gls: pad('glass', .20, { lo: 74, hi: 90, n: 2, rev: .6, lay: L.hats }), kal: arp('kalimba', .26, { base: 62, pan: .35, rev: .35, del: .35 }), ...RH('sub', .22), tick: drum(.20, { pan: -.4, rev: .2 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 6 | 5M', dark: 1, tick: 'c.......c.......', tip: '1:2 . 3 . 5 . 3 .', fx: FX4 },
    A: { bars: 8, chords: '1 | 4 | 1 | 5M | 6 | 4 | 5M | 1', dark: 1, tick: 'c...c...c...c...', tip: '@1:2 . 3 . 5 . 3 .', cla: '5:2 #4 5 . 8 . 5 . | 4:2 3 4 . 6:8 | 5:2 #4 5 . 3 . 1 . | 2:16 | 6:2 5 6 . 10 . 8 . | 6:2 5 4 . 8:8 | 9:2 8 #7 . 5:4 #7 | 8:12 .:4', bass: 'r.......5.......', frame: 'B.....b.....b...', kick: 'K.......K.......', hats: '....y.......y..y' },
    A2: { bars: 8, chords: '1 | 4 | 1 | 5M | 6 | 4 | 5M | 1', dark: 1, gls: 1, tick: 'c...c...c...c...', kal: '0..1..2.3..2..1.', tip: '@1:2 . 3 . 5 . 3 .', cla: '8:2 #7 8 . 12 . 10 . | 11:2 10 8 . 6:8 | 8:2 #7 8 . 10 . 8 . | 9:16 | 10:2 9 8 . 13 . 10 . | 11:2 10 8 . 11:8 | 12:2 11 9 . #7:4 9 | 8:12 .:4', bass: 'r..r....5..r....', frame: 'B..b..b.B..b..b.', kick: 'K...K...K...K...', hats: '..h...h...h...hh', snare: '....n.......S...' },
    B: { bars: 8, chords: '3 | 7 | 6 | 3 | 4 | 1 | 2 | 5M', dark: 1, gls: 1, kal: '4..3..2.1..2..3.', cla: '10:6 9:2 8:8 | 9:6 8:2 7:8 | 8:6 10:2 8:4 6 | 7:16 | 11:6 10:2 8:8 | 10:6 8:2 5:8 | 6:4 8 9 11 | 9:16', tip: '@1:2 5 3 5 1 5 3 5', bass: 'r--r--r-r--r--5-', frame: 'B..b..b.B..b.bb.', kick: 'K...K...K...K...', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S...' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Sessiz Cephe: a song with nobody left to sing it, and a slow drum
const sector30 = {
  id: 'sector30', name: 'Sessiz Cephe', bpm: 84, ...S44, root: 59, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 47, hi: 66 }), choir: pad('choir', .34, { lo: 55, hi: 74, rev: .5, lay: L.kick }), ney: mel('ney', .20, { rev: .5, del: .25 }), qan: mel('qanun', .42, { rev: .4, del: .3, pan: .2 }), harp: arp('harp', .28, { base: 59, pan: -.3, rev: .4 }), str: pad('strings', .30, { lo: 59, hi: 78, n: 3, lay: L.snare }), ...RH('sub', .24), mar: drum(.24, { rev: .4, pan: -.2 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 6 | 5s 5M', dark: 1, mar: 'n.......n.n.n...', fx: FX4 },
    A: { bars: 8, chords: '1 | 4 | 7 | 3 | 6 | 4 | 5M | 1', dark: 1, mar: 'n.......n.n.n...', qan: '1:6 2:2 3:4 5 | 4:12 3:2 4 | 2:6 3:2 4:4 7, | 3:16 | 6:6 5:2 3:4 1 | 4:8 6 | 5:6 4:2 2:4 #7, | 1:16', bass: 'r---------------', frame: 'B.......b.......', kick: 'K.......K.......', hats: '....y.......y...' },
    A2: { bars: 8, chords: '1 | 4 | 7 | 3 | 6 | 4 | 5M | 1', dark: 1, choir: 1, str: 1, harp: '0.1.2.3.4.3.2.1.', ney: '8:6 9:2 10:4 12 | 11:12 10:2 11 | 9:6 10:2 11:4 7 | 10:16 | 13:6 12:2 10:4 8 | 11:8 8 | 9:6 11:2 9:4 #7 | 8:16', qan: '.:16 | .:8 8:2 6 4 6 | .:16 | .:8 7:2 5 3 5 | .:16 | .:8 8:2 6 4 6 | .:16 | 1:2 3 5 8 5 3 1:4', bass: 'r-----r-----5---', frame: 'B.....b.B...b...', kick: 'K.......K.....K.', hats: '..h...h...h...h.', snare: '....S.......S...' },
    B: { bars: 8, chords: '3 | 7 | 4 | 1 | 6 | 3 | 2 | 5M', dark: 1, choir: 1, str: 1, harp: '4.3.2.1.2.3.4.3.', ney: '12:8 10:4 9 | 9:16 | 11:8 8:4 6 | 8:16 | 13:8 12:4 10 | 10:12 9:4 | 8:4 6 4 6 | 5:16', bass: 'r-----r-r-----5-', frame: 'B.....b.B..b..b.', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.', snare: '....S.......S.SS', mar: 'n...n...n.n.n...' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Karşı Fener: her lamp and theirs, one after the other
const sector31 = {
  id: 'sector31', name: 'Karşı Fener', bpm: 128, ...S44, root: 62, scale: 'dorian', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .38, { lo: 52, hi: 71 }), choir: pad('choir', .34, { lo: 57, hi: 76, rev: .4, lay: L.snare }), arp: arp('arp', .19, { base: 62, pan: .3, lp: [900, 6000] }), stab: pad('stac', .24, { lo: 57, hi: 76, n: 3, lay: L.hit }), brass: mel('brass', .26, { rev: .3, del: .12 }), qan: mel('qanun', .40, { oct: 1, rev: .3, del: .22, pan: -.25 }), ...RH('pulse', .28) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 4 | 5', pad: 1, arp: '0123212301232123', fx: FX4 },
    A: { bars: 8, chords: '1 | 4 | 1 | 5 | 1 | 4 | 7 | 1', pad: 1, arp: '0123212301232123', qan: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | .:16 | .:16 | 1:4 5:8 6:2 8 | 9:6 8:2 6:8 | .:16 | .:16', brass: '.:16 | .:16 | 1:4 1 5 4 | 3:4 2 1:8 | .:16 | .:16 | 7:4 7 9 7 | 8:16', bass: 'r.rrr.rrr.rrr.o.', frame: 'B..b..b.B..b.b..', kick: 'K...K...K...K...', hats: '..H...H...H...H.' },
    A2: { bars: 8, chords: '1 | 4 | 1 | 5 | 1 | 4 | 7 | 1', pad: 1, choir: 1, stab: 'X.....x...x.....', arp: '4321232143212321', qan: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 1:2 3 5 8 5 8 5 3 | 2:2 5 7 9 7 9 7 5 | 1:4 5:8 6:2 8 | 9:6 8:2 6:8 | 4:2 7 9 11 9 11 9 7 | 8:16', brass: '8:4 8 12 11 | 10:4 9 8:8 | 8:4 8 12 11 | 9:16 | 8:4 8 12 11 | 13:4 11 8:8 | 7:4 9 11 9 | 8:16', bass: 'r.rrr.rrr.rrr.o.', frame: 'B..b..b.B..b.bb.', kick: 'K...K...K...K...', hats: 'h.H.h.H.h.H.h.Hh', snare: '....S.......S...' },
    B: { bars: 8, chords: '3 | 7 | 4 | 1 | 3 | 7 | 5 | 5', pad: 1, choir: 1, stab: 'X..x..x...x.x...', arp: '4321432143214321', brass: '10:8 12 | 11:8 9 | 8:8 11 | 10:4 9 8:8 | 12:8 10 | 9:8 11 | 9:16 | 12:16', bass: 'r--r--r-r--r--r-', frame: 'B.bbB.b.B.bbB.bb', kick: 'K...K...K...K...', hats: 'h.H.h.H.h.H.h.H.', snare: '....S.......S.S.' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// the last boss of the other shore: a cage of clockwork closing on both tunes
const karsifener = {
  id: 'karsifener', name: 'Karşı Fener Uyanıyor', bpm: 144, ...S44, root: 60, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 47, hi: 66 }), choir: pad('choir', .39, { lo: 57, hi: 76, rev: .4, lay: [.1, .3] }), org: pad('organ', .22, { lo: 57, hi: 76, lay: [.2, .45] }), stab: pad('stac', .27, { lo: 57, hi: 76, n: 3, lay: [.2, .45] }), rif: mel('stac', .35, { oct: -1, rev: .12, pan: -.2 }), brass: mel('brass', .31, { rev: .3, del: .1 }), hi: mel('lead', .20, { oct: 1, rev: .3, del: .2, lay: [.4, .65] }), qan: mel('qanun', .34, { oct: 1, rev: .25, del: .2, pan: .3 }),
    bass: bass('pulse', .31), davul: drum(.31, { rev: .16 }), kick: drum(.40, { rev: 0, lay: [.1, .3], kick: 1 }), hats: drum(.32, { lay: [.15, .35], pan: .2 }), snare: drum(.34, { rev: .16, lay: [.25, .45] }), cl: drum(.18, { rev: .25, pan: .35 }), fx: drum(.23, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 6 | 5M', dark: 1, org: 1, cl: 'L...L...L...L...', rif: '.:16 | .:8 1:2 1 5 4 | 3:16 | .:8 2:2 2 #7 5', davul: 'V...............|........V.V.V.V.', fx: 'O...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 1 | 6 | 3 | 4 | 1 | 5M | 1', dark: 1, choir: 1, cl: 'L.....L...L.....', rif: '1:2 1 5 4 3 2 1 5,', brass: '1:4 1 5 4 | 3:4 2 1:8 | 6:4 6 10 8 | 7:16 | 8:4 8 6 4 | 5:4 4 3:8 | 2:4 4 5 #7 | 8:16', bass: 'r.rrr.rrr.rrr.r.', davul: 'V.....V...V.V...', kick: 'K...K...K...K...', hats: '..h...h...h...h.', snare: '....S.......S...' },
    A2: { bars: 8, chords: CH_A2, dark: 1, choir: 1, org: 1, stab: 'X.....x...x.....', rif: '@1:2 1 5 4 3 2 1 5', brass: THEME_A2, hi: '8:4 8 12 11 | 10:4 9 8:8 | 7:4 7 11 9 | 9:16 | 8:4 8 12 11 | 13:4 10 8:8 | 11:4 9 9 #7 | 8:16', bass: 'r.rrr.rrr.rrr.o.', davul: 'V..V..V.V.V.V...', kick: 'K...K...K...K...', hats: 'h.H.h.H.h.H.h.H.', snare: '....S.......S..S', fx: X8 },
    C: { bars: 8, chords: '6 | 7 | 1 | 1 | 4 | 7 | 5M | 5M', dark: 1, choir: 1, org: 1, stab: 'X..x..x...x.x...', brass: '10:8 8 | 11:8 9 | 12:8 10 | 8:16 | 11:8 13 | 14:8 11 | 12:4 11 9 #7 | 9:16', qan: '@8:2 5 3 5 8 5 3 1', bass: 'r--r--r-r--r--r-', davul: 'V..V..V...V.V.V.', kick: 'K..K..K...K.K...', hats: 'h.hh.hh.h.hh.hh.', snare: '............S...', cl: 'L..L..L...L.L...' },
    D: { bars: 4, chords: '1 | 6 | 4 | 5M', dark: 1, choir: 1, qan: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 1:4 1 5 4 | 2:16', davul: 'V...............|........V.......', fx: 'W...............|................|R...............|................' },
  }, form: ['I', 'A', 'A2', 'C', 'A', 'D', 'A2', 'C'],
};
// ---- fifth voyage. The Night hums a lullaby, 5 3 2 3 | 1, quieter at every step down; in the last fight Ada's lamp is played over it and they fit.
// Son Işıklar: the evening ferry
const sector32 = {
  id: 'sector32', name: 'Son Işıklar', bpm: 104, ...S44, root: 60, scale: 'major', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .40, { lo: 50, hi: 69 }), choir: pad('choir', .30, { lo: 57, hi: 76, rev: .5, lay: L.snare }), harp: arp('harp', .30, { base: 60, pan: -.25, rev: .4, del: .25 }), cla: mel('clar', .28, { rev: .35, del: .2 }), qan: mel('qanun', .38, { oct: 1, rev: .35, del: .25, pan: .25 }), ...RH('warm') },
  sections: {
    I: { bars: 4, chords: '1 | 6 | 4 | 5', pad: 1, harp: '0.1.2.3.4.3.2.1.', fx: FX4 },
    A: { bars: 8, chords: '1 | 6 | 4 | 5 | 3 | 6 | 2 | 5', pad: 1, harp: '0.1.2.3.4.3.2.1.', cla: '5:6 3:2 2:4 3 | 1:12 2:2 3 | 4:6 6:2 5:4 4 | 2:16 | 7:6 5:2 3:4 5 | 6:12 5:2 3 | 4:6 3:2 2:4 1 | 2:16', bass: 'r-------r---5---', frame: 'B.....b.B...b...', kick: 'K.......K.......', hats: '....y.......y...' },
    A2: { bars: 8, chords: '1 | 6 | 4 | 5 | 3 | 6 | 2 5 | 1', pad: 1, choir: 1, harp: '4.3.2.1.0.1.2.3.', cla: '12:6 10:2 9:4 10 | 8:12 9:2 10 | 11:6 13:2 12:4 11 | 9:16 | 14:6 12:2 10:4 12 | 13:12 12:2 10 | 11:4 9 9 7 | 8:16', qan: '.:12 5:2 8 | .:12 6:2 8 | .:12 4:2 6 | 5:2 7 9 7 5:8 | .:12 5:2 7 | .:12 6:2 8 | .:16 | 1:2 3 5 8 5 3 1:4', bass: 'r--r--r-r---5---', frame: 'B..b..b.B..b.b..', kick: 'K...K...K...K...', hats: '..h...h...h...h.', snare: '....S.......S...' },
    B: { bars: 8, chords: '4 | 5 | 3 | 6 | 4 | 4m | 1 | 5', pad: 1, choir: 1, harp: '4.3.2.1.4.3.2.1.', cla: '13:8 11:4 8 | 9:12 7:4 | 10:8 7:4 5 | 8:16 | 13:8 11:4 8 | b13:8 11:4 8 | 10:8 8 | 9:16', qan: '@1:2 3 5 8 5 3 5 3', bass: 'r--r--r-r--r--r-', frame: 'B..b..b.B..b.bb.', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.hh', snare: '....S.......S...' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Gölge Ormanı: every phrase comes back one step late
const sector33 = {
  id: 'sector33', name: 'Gölge Ormanı', bpm: 116, ...S44, root: 57, scale: 'hicaz', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 47, hi: 66 }), one: mel('oud', .36, { pan: -.4, rev: .15 }), two: mel('oud', .24, { oct: -1, pan: .45, rev: .4, del: .3 }), reed: mel('reed', .18, { rev: .4, del: .2, lay: L.lead }), gls: pad('glass', .20, { lo: 69, hi: 86, n: 2, rev: .6, lay: L.hats }), ...RH('reese', .24) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 2 | 1', dark: 1, one: '1:2 2 3 5 .:8 | .:16 | 4:2 3 2 3 .:8 | .:16', two: '.:8 1:2 2 3 5 | .:16 | .:8 4:2 3 2 3 | .:16', fx: FX4 },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 1 | 2 | 1', dark: 1, one: '1:2 2 3 5 .:8 | 6:2 5 3 5 .:8 | 4:2 3 2 4 .:8 | 3:2 2 1 3 .:8 | 6:2 8 6 4 .:8 | 5:2 3 5 8 .:8 | 6:2 4 3 2 .:8 | 1:8 .', two: '.:8 1:2 2 3 5 | .:8 6:2 5 3 5 | .:8 4:2 3 2 4 | .:8 3:2 2 1 3 | .:8 6:2 8 6 4 | .:8 5:2 3 5 8 | .:8 6:2 4 3 2 | .:8 1', bass: 'r-----r---r-----', frame: 'B..b..b.B..b....', kick: 'K.......K.......', hats: '..y...y...y...y.' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 1 | 2 | 1', dark: 1, gls: 1, one: '1:2 2 3 5 .:8 | 6:2 5 3 5 .:8 | 4:2 3 2 4 .:8 | 3:2 2 1 3 .:8 | 6:2 8 6 4 .:8 | 5:2 3 5 8 .:8 | 6:2 4 3 2 .:8 | 1:8 .', two: '.:8 1:2 2 3 5 | .:8 6:2 5 3 5 | .:8 4:2 3 2 4 | .:8 3:2 2 1 3 | .:8 6:2 8 6 4 | .:8 5:2 3 5 8 | .:8 6:2 4 3 2 | .:8 1', reed: '8:12 9:2 10 | 9:16 | 6:12 7:2 8 | 5:16 | 11:12 10:2 9 | 10:16 | 9:8 6 | 8:16', bass: 'r--r--r-r--r----', frame: 'B..b..b.B..b.bb.', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.hh', snare: '....S.......S...' },
    B: { bars: 8, chords: '4 | 4 | 7 | 7 | 6 | 6 | 2 | 2', dark: 1, gls: 1, reed: '11:8 13 | 12:4 11 8:8 | 9:8 11 | 12:4 11 9:8 | 10:8 13 | 12:4 10 8:8 | 9:8 11 | 9:16', one: '@1:2 3 5 3 .:8', two: '@.:8 1:2 3 5 3', bass: 'r--r--r-r--r--r-', frame: 'B.bbB.b.B.bbB.bb', kick: 'K...K...K...K...', hats: 'h.hhh.hhh.hhh.hh', snare: '....S.......S.S.' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Unutulan Rüyalar: a music box in three, a little out of breath
const sector34 = {
  id: 'sector34', name: 'Unutulan Rüyalar', bpm: 138, steps: 12, beats: [4, 4, 4], swing: 0, root: 65, scale: 'lydian', delay: 4, loopFrom: 1,
  ch: { pad: pad('padwarm', .40, { lo: 53, hi: 72 }), gls: pad('glass', .22, { lo: 72, hi: 89, n: 2, rev: .6, lay: L.hats }), box: mel('kalimba', .44, { oct: 1, rev: .4, del: .3 }), harp: arp('harp', .28, { base: 65, pan: -.3, rev: .4 }), ney: mel('ney', .18, { rev: .5, del: .25, lay: L.lead }), choir: pad('choir', .30, { lo: 58, hi: 77, rev: .5, lay: L.snare }), ...RH('warm') },
  sections: {
    I: { bars: 4, chords: '1 | 2 | 1 | 2', pad: 1, harp: '0...2...3...', fx: FX12 },
    A: { bars: 16, chords: '1 | 1 | 2 | 2 | 6 | 3 | 2 | 5 | 1 | 1 | 2 | 2 | 6 | 3 | 5 | 1', pad: 1, harp: '0...2...3...', box: '5:4 3 5 | 8:8 7:4 | 6:4 4 6 | 9:12 | 8:4 6 3 | 5:8 3:4 | 4:4 2 4 | 5:12 | 5:4 3 5 | 8:8 10:4 | 9:4 6 9 | 11:12 | 10:4 8 6 | 7:8 5:4 | 9:4 7 5 | 8:12', bass: 'r-----------', frame: 'B...b...b...', kick: 'K...........', hats: '....y...y...' },
    A2: { bars: 16, chords: '1 | 1 | 2 | 2 | 6 | 3 | 2 | 5 | 1 | 1 | 2 | 2 | 6 | 3 | 5 | 1', pad: 1, gls: 1, choir: 1, harp: '0.1.2.3.2.1.', box: '5:4 3 5 | 8:8 7:4 | 6:4 4 6 | 9:12 | 8:4 6 3 | 5:8 3:4 | 4:4 2 4 | 5:12 | 5:4 3 5 | 8:8 10:4 | 9:4 6 9 | 11:12 | 10:4 8 6 | 7:8 5:4 | 9:4 7 5 | 8:12', ney: '8:12 | 10 | 9 | 11 | 10 | 7 | 9 | 9 | 8 | 12 | 11 | 9 | 10 | 10 | 9 | 8', bass: 'r-------5---', frame: 'B...b...b.b.', kick: 'K.......K...', hats: '..h.h.h.h.h.', snare: '....n...n...' },
    B: { bars: 8, chords: '6 | 2 | 5 | 1 | 6 | 2 | 3 | 5', pad: 1, gls: 1, choir: 1, harp: '4.3.2.1.2.3.', ney: '10:8 8:4 | 9:8 6:4 | 9:8 7:4 | 8:12 | 13:8 10:4 | 11:8 9:4 | 10:4 9 7 | 9:12', box: '.:4 6:2 8 10 8 | .:4 6:2 9 11 9 | .:4 5:2 7 9 7 | .:4 5:2 8 10 8 | .:4 6:2 8 10 8 | .:4 6:2 9 11 9 | .:4 5:2 7 10 7 | .:4 5:2 7 9 12', bass: 'r---r---5---', frame: 'B...b.b.b.b.', kick: 'K...K...K...', hats: 'h.h.h.h.h.h.', snare: '....S...S...' },
  }, form: ['I', 'A', 'A2', 'B', 'B', 'A', 'B', 'A2'],
};
// Ay Merdiveni: a scale that climbs one stair a bar
const sector35 = {
  id: 'sector35', name: 'Ay Merdiveni', bpm: 90, ...S44, root: 59, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .38, { lo: 47, hi: 66 }), gls: pad('glass', .23, { lo: 71, hi: 88, n: 2, rev: .65, lay: L.perc }), st: arp('harp', .34, { base: 59, pan: -.2, rev: .45, del: .3 }), choir: pad('choir', .33, { lo: 55, hi: 74, rev: .5, lay: L.snare }), ney: mel('ney', .20, { rev: .5, del: .25 }), bell: arp('bell', .11, { base: 71, pan: .4, rev: .65, del: .4 }), ...RH('sub', .24) },
  sections: {
    I: { bars: 4, chords: '1 | 2 | 3 | 4', pad: 1, st: '0...1...2...3...', fx: FX4 },
    A: { bars: 8, chords: '1 | 2 | 3 | 4 | 5 | 6 | 7 | 1', pad: 1, gls: 1, st: '0.1.2.3.4.3.2.1.', ney: '5:12 3:4 | 4:12 6:4 | 5:12 7:4 | 6:12 8:4 | 7:12 9:4 | 8:12 10:4 | 9:8 7:4 9 | 8:16', bass: 'r---------------', frame: 'B.......b.......', kick: 'K.......K.......', hats: '....y.......y...' },
    A2: { bars: 8, chords: '1 | 2 | 3 | 4 | 5 | 6 | 7 | 1', pad: 1, gls: 1, choir: 1, bell: '4.......2.......', st: '0123432101234321', ney: '8:6 7:2 5:4 3 | 9:6 8:2 6:4 4 | 10:6 9:2 7:4 5 | 11:6 10:2 8:4 6 | 12:6 11:2 9:4 7 | 13:6 12:2 10:4 8 | 11:8 9 | 8:16', bass: 'r-----r-----5---', frame: 'B..b..b.B..b....', kick: 'K...K...K...K...', hats: '..h...h...h...h.', snare: '....S.......S...' },
    B: { bars: 8, chords: '6 | 4 | 1 | 5M | 6 | 4 | 5s | 5M', pad: 1, gls: 1, choir: 1, bell: '4...3...2...1...', st: '4321012343210123', ney: '10:8 12:4 13 | 11:16 | 12:8 10:4 8 | 9:16 | 10:8 12:4 13 | 15:16 | 12:8 11 | #14:16', bass: 'r--r--r-r--r--5-', frame: 'B..b..b.B..b.bb.', kick: 'K...K...K...K...', hats: 'h.h.h.h.h.h.h.h.', snare: '....S.......S...' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Donmuş Dalgalar: long notes, thin air, and suddenly wolves
const sector36 = {
  id: 'sector36', name: 'Donmuş Dalgalar', bpm: 122, ...S44, root: 61, scale: 'dorian', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .36, { lo: 51, hi: 70 }), gls: pad('glass', .24, { lo: 73, hi: 90, n: 3, rev: .6 }), ice: arp('bell', .13, { base: 73, pan: .35, rev: .5, del: .4 }), howl: mel('ney', .21, { rev: .6, del: .35 }), stab: pad('stac', .22, { lo: 56, hi: 75, n: 3, lay: L.hit }), qan: mel('qanun', .36, { pan: -.3, rev: .3, del: .2 }), ...RH('pulse', .27) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 7 | 7', pad: 1, gls: 1, howl: '.:16 | 5:4 /8:12 | .:16 | 4:4 /7:12', fx: FX4 },
    A: { bars: 8, chords: '1 | 1 | 7 | 7 | 4 | 4 | 1 | 1', pad: 1, gls: 1, ice: '4...3.....2.....', howl: '5:4 /8:12 | 9:4 8 5:8 | 4:4 /7:12 | 8:4 7 4:8 | 6:4 /11:12 | 10:4 8 6:8 | 5:4 /8:12 | .:16', bass: 'r.r.r.r.r.r.r.r.', frame: 'B.....b...b.....', kick: 'K...K...K...K...', hats: '..h...h...h...h.' },
    A2: { bars: 8, chords: '1 | 1 | 7 | 7 | 4 | 4 | 7 | 1', pad: 1, gls: 1, stab: 'x.....x...x.....', ice: '4.3.2.3.4.3.2.1.', qan: '@1:2 5 8 5 3 5 8 5', howl: '8:4 /12:12 | 13:4 12 10:8 | 7:4 /11:12 | 12:4 11 9:8 | 8:4 /13:12 | 11:4 10 8:8 | 9:8 7 | 8:16', bass: 'r.rrr.rrr.rrr.o.', frame: 'B..b..b.B..b.b..', kick: 'K...K...K...K...', hats: 'h.H.h.H.h.H.h.H.', snare: '....S.......S...' },
    B: { bars: 8, chords: '3 | 7 | 4 | 1 | 3 | 7 | 5 | 5', pad: 1, gls: 1, stab: 'X..x..x...x.x...', howl: '10:12 12:4 | 11:16 | 13:12 11:4 | 12:16 | 14:12 12:4 | 11:12 9:4 | 12:16 | .:16', qan: '@1:2 3 5 8 5 3 5 8', bass: 'r--r--r-r--r--r-', frame: 'B.bbB.b.B.bbB.bb', kick: 'K...K...K...K...', hats: 'h.H.h.H.h.H.h.Hh', snare: '....S.......S.S.' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Sönmüş Güneşler: heat under the ash
const sector37 = {
  id: 'sector37', name: 'Sönmüş Güneşler', bpm: 134, steps: 14, beats: [6, 4, 4], swing: 0, root: 57, scale: 'hicazkar', delay: 4, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 45, hi: 64 }), stab: pad('stac', .25, { lo: 57, hi: 76, n: 3, lay: L.snare }), oud: mel('oud', .34, { oct: -1, pan: -.25, rev: .12 }), brass: mel('brass', .26, { rev: .3, del: .12 }), qan: mel('qanun', .38, { oct: 1, pan: .25, rev: .25, del: .2 }), ...RH('pulse', .28) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 2 | 1', dark: 1, oud: '1:2 1 2 3 1 3 2 | 1:2 1 2 3 5:6 | 4:2 4 3 2 3 2 1 | 1:14', fx: 'O.............|..............*3' },
    A: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 1 | 2 | 1', dark: 1, oud: '1:2 1 2 3 1 3 2 | 1:2 1 2 3 5:6 | 4:2 4 3 2 3 2 1 | 1:14 | 6:2 6 5 4 6 5 4 | 5:2 5 4 3 5 4 3 | 4:2 3 2 3 4 3 2 | 1:14', bass: 'r--r--r-r-r-r-', frame: 'B.b.b.B.b.B.b.', kick: 'K.....K...K...', hats: '..h.h...h...h.' },
    A2: { bars: 8, chords: '1 | 1 | 2 | 1 | 4 | 1 | 2 | 1', dark: 1, stab: 'X..x..x...x...', oud: '@1:2 1 5 3 1 5 3', qan: '8:2 8 9 10 8 10 9 | 8:2 8 9 10 12:6 | 11:2 11 10 9 10 9 8 | 8:14 | 13:2 13 12 11 13 12 11 | 12:2 12 11 10 12 11 10 | 11:2 10 9 10 11 10 9 | 8:14', bass: 'r--r--r-r-r-o-', frame: 'B.bbb.B.b.B.bb', kick: 'K..K..K...K...', hats: 'h.hh.hh.h.h.hh', snare: '......S.....S.' },
    B: { bars: 8, chords: '6 | 6 | 4 | 4 | 2 | 2 | 5M | 5M', dark: 1, stab: 'X..x..x...x...', brass: '10:6 8:8 | 6:6 8:4 10 | 11:6 8:8 | 6:6 8:4 11 | 9:6 6:8 | 4:6 6:4 9 | 5:6 #7:8 | 9:14', oud: '@1:2 3 5 8 5 3 5', bass: 'r-rr-rr-r-r-r-', frame: 'B.bbb.B.bbB.bb', kick: 'K..K..K...K...', hats: 'h.hhh.h.h.h.hh', snare: '......S.....SS' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Gecenin Kalbi: the lullaby itself, very close
const NIN = '5:6 3:2 2:4 3 | 1:16 | 6:6 5:2 3:4 5 | 2:16 | 5:6 3:2 2:4 3 | 1:8 4 | 3:6 2:2 1:4 7, | 1:16', NIN2 = '12:6 10:2 9:4 10 | 8:16 | 13:6 12:2 10:4 12 | 9:16 | 12:6 10:2 9:4 10 | 8:8 11 | 10:6 9:2 8:4 7 | 8:16';
const sector38 = {
  id: 'sector38', name: 'Gecenin Kalbi', bpm: 78, ...S44, root: 61, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 49, hi: 68 }), gls: pad('glass', .22, { lo: 73, hi: 90, n: 2, rev: .65 }), choir: pad('choir', .36, { lo: 57, hi: 76, rev: .5, lay: L.kick }), box: mel('kalimba', .46, { oct: 1, rev: .5, del: .35 }), ney: mel('ney', .20, { rev: .55, del: .3 }), harp: arp('harp', .28, { base: 61, pan: -.25, rev: .45 }), ...RH('sub', .25) },
  sections: {
    I: { bars: 4, chords: '1 | 1 | 6 | 7', dark: 1, gls: 1, box: '5:6 3:2 2:4 3 | 1:16 | .:16 | .:16', kick: 'K..K............', fx: FX4 },
    A: { bars: 8, chords: '1 | 6 | 4 | 7 | 1 | 4 | 5 | 1', dark: 1, gls: 1, box: NIN, harp: '0...1...2...1...', bass: 'r---------------', frame: 'q..q............', kick: 'K..K............', hats: '........y.......' },
    A2: { bars: 8, chords: '1 | 6 | 4 | 7 | 1 | 4 | 5 | 1', dark: 1, gls: 1, choir: 1, box: NIN, ney: NIN2, harp: '0.1.2.3.4.3.2.1.', bass: 'r-----r-----5---', frame: 'B.....b...b.....', kick: 'K..K....K..K....', hats: '..h...h...h...h.', snare: '........n.......' },
    B: { bars: 8, chords: '3 | 7 | 6 | 3 | 4 | 1 | 2 | 5', dark: 1, gls: 1, choir: 1, ney: '10:8 12:4 11 | 11:12 9:4 | 10:8 8:4 6 | 7:16 | 11:8 13:4 12 | 12:12 10:4 | 9:8 6:4 8 | 9:16', harp: '4.3.2.1.2.3.4.3.', bass: 'r-----r-r---5---', frame: 'B..b..b.B..b....', kick: 'K..K....K..K....', hats: 'h.h.h.h.h.h.h.h.', snare: '....n.......S...' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// Ufuk: all of them flying the same way
const sector39 = {
  id: 'sector39', name: 'Ufuk', bpm: 130, ...S44, root: 62, scale: 'major', delay: 3, loopFrom: 1,
  ch: { pad: pad('padwarm', .38, { lo: 52, hi: 71 }), choir: pad('choir', .36, { lo: 57, hi: 76, rev: .45, lay: L.hats }), str: pad('strings', .32, { lo: 62, hi: 81, n: 3, lay: L.snare }), arp: arp('arp', .19, { base: 62, pan: .3, lp: [900, 7000] }), brass: mel('brass', .28, { rev: .3, del: .12 }), qan: mel('qanun', .40, { oct: 1, rev: .3, del: .22, pan: -.25 }), ...RH('pulse', .28), fx: drum(.21, { rev: .5 }) },
  sections: {
    I: { bars: 4, chords: '4 | 5 | 6 | 5', pad: 1, arp: '0123432101234321', fx: 'W...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 4 | 6 | 5 | 1 | 4 | 2 5 | 1', pad: 1, arp: '0123432101234321', qan: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 3:4 6:8 7:2 6 | 5:16 | 1:4 5:8 6:2 8 | 8:6 6:2 4:8 | 6:4 4 2 5 | 3:4 2 1:8', bass: 'r.rrr.rrr.rrr.o.', frame: 'B..b..b.B..b.b..', kick: 'K...K...K...K...', hats: '..H...H...H...H.', snare: '....S.......S...' },
    A2: { bars: 8, chords: '1 | 4 | 6 | 5 | 1 | 4 | 2 5 | 1', pad: 1, choir: 1, str: 1, arp: '4321232143212321', brass: '1:4 5:8 6:2 5 | 4:6 5:2 3:8 | 3:4 6:8 7:2 6 | 5:16 | 8:4 12:8 13:2 12 | 11:6 12:2 10:8 | 9:4 11 9 7 | 8:16', qan: '@8:2 5 3 5 8 5 3 5', bass: 'r.rrr.rrr.rrr.o.', frame: 'B..b..b.B..b.bb.', kick: 'K...K...K...K...', hats: 'h.H.h.H.h.H.h.Hh', snare: '....S.......S..S', fx: X8 },
    B: { bars: 8, chords: '4 | 5 | 3 | 6 | 4 | 5 | 1 | 5s 5', pad: 1, choir: 1, str: 1, arp: '4321432143214321', brass: '13:8 11 | 12:8 9 | 14:8 12 | 13:16 | 11:4 13 15:8 | 14:4 12 9:8 | 10:8 12 | 12:8 11', bass: 'r--r--r-r--r--r-', frame: 'B.bbB.b.B.bbB.bb', kick: 'K...K...K...K...', hats: 'h.H.h.H.h.H.h.H.', snare: '....S.......S.S.' },
  }, form: ['I', 'A', 'A2', 'B', 'A', 'B', 'A2'],
};
// the last fight: the lullaby turned to iron, then the lamp played over it; the two are one tune
const gece = {
  id: 'gece', name: 'Gece', bpm: 146, ...S44, root: 62, scale: 'nihavent', delay: 3, loopFrom: 1,
  ch: { dark: pad('paddark', .40, { lo: 47, hi: 66 }), choir: pad('choir', .41, { lo: 57, hi: 76, rev: .45, lay: [.05, .25] }), org: pad('organ', .24, { lo: 45, hi: 64, rev: .3 }), stab: pad('stac', .27, { lo: 57, hi: 76, n: 3, lay: [.2, .45] }), rif: mel('stac', .35, { oct: -1, rev: .12, pan: -.2 }), brass: mel('brass', .31, { rev: .3, del: .1 }), hi: mel('lead', .21, { oct: 1, rev: .3, del: .2, lay: [.4, .65] }), box: mel('kalimba', .42, { oct: 1, rev: .5, del: .35, pan: .2 }), ney: mel('ney', .19, { rev: .5, del: .25 }), arp: arp('arp', .16, { base: 62, pan: .3, lp: [900, 6500] }),
    bass: bass('pulse', .31), davul: drum(.32, { rev: .16 }), kick: drum(.40, { rev: 0, lay: [.1, .3], kick: 1 }), hats: drum(.33, { lay: [.15, .35], pan: .2 }), snare: drum(.34, { rev: .16, lay: [.25, .45] }), fx: drum(.23, { rev: .5 }) },
  sections: {
    I: { bars: 8, chords: '1 | 6 | 4 | 7 | 1 | 4 | 5M | 5M', dark: 1, box: '5:6 3:2 2:4 3 | 1:16 | 6:6 5:2 3:4 5 | 2:16 | 5:6 3:2 2:4 3 | 1:8 4 | 2:16 | .:16', davul: '................*4|V...............|........V.V.....|V.....V.V.V.V...|V.V.V.V.V.V.V.V.', fx: 'W...............|................*3|O...............|................|R...............|................' },
    A: { bars: 8, chords: '1 | 6 | 4 | 7 | 1 | 4 | 5M | 1', dark: 1, choir: 1, org: 1, rif: '@1:2 1 3 2 1 5 3 1', brass: '5:6 3:2 2:4 3 | 1:16 | 6:6 5:2 3:4 5 | 2:16 | 8:6 7:2 5:4 3 | 4:8 6 | 5:6 4:2 2:4 #7, | 1:16', bass: 'r.rrr.rrr.rrr.r.', davul: 'V.....V...V.V...', kick: 'K...K...K...K...', hats: '..h...h...h...h.', snare: '....S.......S...', fx: X8 },
    A2: { bars: 8, chords: CH_A2, dark: 1, choir: 1, org: 1, stab: 'X.....x...x.....', rif: '@1:2 1 3 2 1 5 3 1', brass: THEME_A2, hi: NIN2.replace('9:16', '#7:16').replace('10:6 9:2 8:4 7', '11:4 10 9 #7'), arp: '0123212301232123', bass: 'r.rrr.rrr.rrr.o.', davul: 'V..V..V.V.V.V...', kick: 'K...K...K...K...', hats: 'h.H.h.H.h.H.h.H.', snare: '....S.......S..S', fx: X8 },
    B: { bars: 8, chords: CH_B, dark: 1, choir: 1, org: 1, stab: 'X..x..x...x.x...', brass: THEME_B, hi: THEME_B, arp: '4321432143214321', bass: 'r--r--r-r--r--r-', davul: 'V..V..V...V.V.V.', kick: 'K..K..K...K.K...', hats: 'h.hh.hh.h.hh.hh.', snare: '............S...', fx: X8 },
    D: { bars: 8, chords: '1 | 6 | 4 | 7 | 1 | 4 | 5s | 5M', dark: 1, choir: 1, box: NIN, ney: '.:16 | .:8 5:4 8 | 8:16 | 7:16 | .:16 | 8:8 6 | 5:16 | .:16', bass: 'r---------------', davul: 'V..V............*6|V.....V.V.V.V...|V.V.V.V.V.V.V.V.', fx: 'O...............|................*5|R...............|................' },
  }, form: ['I', 'A', 'A2', 'B', 'D', 'A2', 'B', 'A'],
};

// measured loudness differences, evened out (dB)
for (const [q, d] of [[sector24, 1.9], [sector25, -1.2], [sector26, .5], [sector27, 1.6], [sector28, 1.2], [sector29, 2.1], [sector30, 3.1], [sector33, 2.1], [sector36, -1], [sector37, .8], [sector38, 1.9], [gece, 1]]) for (const k in q.ch) q.ch[k].g *= 10 ** (d / 20);

export const SONGS = { menu, story, sector0, sector1, sector2, sector3, sector4, sector5, sector6, sector7, sector8, sector9, sector10, sector11, sector12, sector13, sector14, sector15, sector16, sector17, sector18, sector19, sector20, sector21, sector22, sector23, sector24, sector25, sector26, sector27, sector28, sector29, sector30, sector31, sector32, sector33, sector34, sector35, sector36, sector37, sector38, sector39, haritaci, karsifener, gece, boss, finalboss, karagunes, coban, bonus, ending };
