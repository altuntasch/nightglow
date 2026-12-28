// YAKAMOZ portraits: six busts drawn in code, one light set-up for all of them.
// Key light: warm lantern from the front (the side a character looks at). Rim light: cold sea-glow from behind.
// Everything is a static SVG that is decoded once as an image, so a portrait costs nothing per frame.

import { T } from './i18n.js';
const W = 480, H = 560;

/* ------------------------------------------------------------------ geometry helpers */
const f = n => Math.round(n * 10) / 10;
// Smooth path through points (Catmull-Rom). A third value of 1 makes that point a sharp corner.
function S(pts, close = true, k = 0.17) {
  const n = pts.length, g = i => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2), m = k * 1.0;
    const t1 = b[2] ? [(c[0] - b[0]) * m, (c[1] - b[1]) * m] : [(c[0] - a[0]) * m, (c[1] - a[1]) * m];
    const t2 = c[2] ? [(c[0] - b[0]) * m, (c[1] - b[1]) * m] : [(e[0] - b[0]) * m, (e[1] - b[1]) * m];
    d += `C${f(b[0] + t1[0])} ${f(b[1] + t1[1])} ${f(c[0] - t2[0])} ${f(c[1] - t2[1])} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (close ? 'Z' : '');
}
// Tapered brush stroke along points; w0..w1..w2 widths at start, middle, end.
function B(pts, w0, w1, w2 = 0) {
  const L = [], R = [], n = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], t = i / n;
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const w = (t < .5 ? w0 + (w1 - w0) * t * 2 : w1 + (w2 - w1) * (t - .5) * 2) / 2;
    L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]);
    R.unshift([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]);
  }
  L[0][2] = R[R.length - 1][2] = 1; L[n][2] = R[0][2] = 1;
  return S(L.concat(R));
}
const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`;
const ST = (d, stroke, w, x = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x ? ' ' + x : ''}/>`;
const G = (x, inner) => `<g ${x}>${inner}</g>`;
const lin = (id, x1, y1, x2, y2, ...st) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(st)}</linearGradient>`;
const rad = (id, cx, cy, r, ...st) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops(st)}</radialGradient>`;
const stops = st => st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
const clip = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`;

const RIM = '#7ff5e6';
const COMMON = `
<filter id="paint" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".011 .05" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .82  1.9 0 0 0 -.98" result="l"/><feColorMatrix in="n" values="0 0 0 0 .05  0 0 0 0 .04  0 0 0 0 .12  0 1.9 0 0 -1.0" result="k"/>
<feComposite in="l" in2="d" operator="in" result="li"/><feComposite in="k" in2="d" operator="in" result="ki"/>
<feBlend in="li" in2="d" mode="soft-light" result="a"/><feBlend in="ki" in2="a" mode="soft-light" result="b"/><feComposite in="b" in2="d" operator="in"/></filter>
<filter id="b1" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.2"/></filter>
<filter id="b3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="b7" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="b14" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="b28" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="28"/></filter>
${rimFilter('rim', RIM, 5.5, 2.5, .95)}${rimFilter('rimS', RIM, 3, 1.4, .75)}${rimFilter('key', '#ffd9a0', -4, 3, .6)}`;
function rimFilter(id, col, dx, dy, op) {
  return `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
<feOffset in="SourceAlpha" dx="${dx}" dy="${dy}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/>
<feGaussianBlur in="e" stdDeviation="${Math.abs(dx) * .2}" result="eb"/><feFlood flood-color="${col}" flood-opacity="${op}"/><feComposite in2="eb" operator="in" result="c"/>
<feComposite in="c" in2="SourceAlpha" operator="in" result="ci"/><feBlend in="ci" in2="SourceGraphic" mode="screen" result="r"/><feComposite in="r" in2="SourceAlpha" operator="in"/></filter>`;
}

/* ------------------------------------------------------------------ face parts */
// An eye. lx,ly = inner..outer handled by dir (1: outer corner to the left / near eye, -1: far eye)
function eye(id, cx, cy, w, h, o = {}) {
  const d = o.dir ?? 1, X = u => cx - d * u * w / 2; // u -1 inner .. 1 outer
  const top = [[X(-1), cy + h * .22, 1], [X(-.55), cy - h * .30], [X(0), cy - h * .56], [X(.55), cy - h * .42], [X(1), cy - h * .02, 1]];
  const bot = [[X(.55), cy + h * .36], [X(0), cy + h * .5], [X(-.55), cy + h * .42]];
  const shape = S(top.concat(bot)), ix = cx + (o.look ?? .1) * w * .5, iy = cy - h * .04, ir = h * (o.ir ?? .5);
  const [c1, c2, c3] = o.iris || ['#ffcf7a', '#b8651f', '#3d1a10'];
  return `<defs>${clip('ec' + id, shape)}${rad('ir' + id, ix, iy + ir * .45, ir * 1.25, [0, c1], [.5, c2], [1, c3])}</defs>
${P(shape, o.white || '#f2e6dc')}
<g clip-path="url(#ec${id})"><ellipse cx="${cx}" cy="${cy - h * .55}" rx="${w * .6}" ry="${h * .42}" fill="#5b2f3c" opacity=".55" filter="url(#b3)"/>
<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="url(#ir${id})"/><circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir)}" fill="none" stroke="#2a0f12" stroke-width="1.6" opacity=".8"/>
<circle cx="${f(ix)}" cy="${f(iy)}" r="${f(ir * .44)}" fill="#160709"/>
<ellipse cx="${cx}" cy="${cy - h * .6}" rx="${w * .6}" ry="${h * .3}" fill="#1c0a12" opacity=".6"/></g>
<circle cx="${f(ix + ir * .38)}" cy="${f(iy - ir * .34)}" r="${f(ir * .24)}" fill="#fffaf0"/><circle cx="${f(ix - ir * .4)}" cy="${f(iy + ir * .42)}" r="${f(ir * .13)}" fill="#bff" opacity=".7"/>
${P(B(top.concat([[X(1.16), cy - h * (o.wing ?? .2)]]).map(p => [p[0], p[1] - .5]), 1.5, o.lid ?? 5.5, .4), o.lash || '#1d0c12')}
${ST(S([[X(.9), cy + h * .2], [X(.4), cy + h * .5], [X(-.3), cy + h * .54]], false), o.lash || '#4a2026', 1.3, 'opacity=".55"')}
${ST(S([[X(-.8), cy - h * .42], [X(-.1), cy - h * .92], [X(.65), cy - h * .74], [X(1.05), cy - h * .36]], false), '#6b3036', 1.8, 'opacity=".6"')}`;
}

/* ------------------------------------------------------------------ Ada */
function face(o) { // shared bone structure of the two sisters; o tweaks colours and age
  const sk = o.skin, shape = S([[176, 160], [196, 104], [250, 84], [304, 104], [324, 150], [323, 178], [316, 196], [322, 220], [317, 252], [302, 284], [280, 309], [263, 315], [241, 308], [209, 285], [186, 252], [174, 210]]);
  return { shape, svg: `<defs>${clip('fc', shape)}${lin('sk', 176, 150, 322, 222, [0, sk[2]], [.34, sk[1]], [.72, sk[0]], [1, sk[6]])}</defs>
${P(shape, 'url(#sk)')}
<g clip-path="url(#fc)">
${P(S([[160, 100], [210, 130], [200, 190], [218, 236], [212, 268], [246, 302], [262, 330], [160, 330]]), sk[3], 'opacity=".6" filter="url(#b14)"')}
${P(S([[170, 120], [230, 176], [250, 146], [280, 128], [312, 150], [330, 190], [340, 90], [250, 60]]), sk[3], 'opacity=".55" filter="url(#b3)"')}
<ellipse cx="236" cy="196" rx="33" ry="15" fill="${sk[3]}" opacity=".5" filter="url(#b7)"/><ellipse cx="300" cy="193" rx="22" ry="14" fill="${sk[3]}" opacity=".45" filter="url(#b7)"/>
${P(S([[194, 232], [222, 236], [250, 246], [240, 260], [214, 258], [198, 248]]), sk[4], 'opacity=".5" filter="url(#b7)"')}<ellipse cx="311" cy="238" rx="12" ry="12" fill="${sk[4]}" opacity=".45" filter="url(#b7)"/>
${P(S([[266, 194, 1], [276, 200], [280, 222], [285, 244], [274, 253], [262, 250, 1], [268, 226]]), sk[3], 'opacity=".42" filter="url(#b3)"')}
${P(S([[268, 170], [280, 186], [285, 210], [293, 236], [288, 243], [280, 222], [275, 196]]), sk[6], 'opacity=".75" filter="url(#b3)"')}
<ellipse cx="290" cy="239" rx="4.6" ry="3.6" fill="#fff6e6" opacity=".8" filter="url(#b1)"/>
<ellipse cx="274" cy="303" rx="15" ry="7" fill="${sk[6]}" opacity=".6" filter="url(#b7)"/>
${P(S([[302, 214], [316, 208], [321, 222], [314, 236], [304, 230]]), sk[6], 'opacity=".7" filter="url(#b3)"')}
${P(S([[204, 226], [226, 224], [248, 232], [230, 240], [212, 238]]), sk[0], 'opacity=".55" filter="url(#b7)"')}
${(o.freckles || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${sk[5]}" opacity=".42"/>`).join('')}
</g>
${ST(S([[287, 196], [290, 212], [297, 235], [297, 245], [289, 250]], false), sk[5], 1.7, 'opacity=".5"')}
${P(B([[264, 244], [266, 251], [274, 251], [280, 250]], .6, 3.4, .8), sk[5], 'opacity=".75"')}${P(B([[285, 251], [290, 250], [294, 247]], .8, 2.8, .4), sk[5], 'opacity=".6"')}` };
}
const mouth = (o = {}) => { const s = o.smile ?? 1.5; return `
${P(S([[251, 277 - s, 1], [264, 272], [274, 270], [280, 272], [286, 270], [297, 275 - s, 1], [286, 278], [276, 279], [264, 279]]), o.up || '#a4483f')}
${P(S([[253, 278 - s, 1], [265, 280], [277, 280], [288, 279], [296, 276 - s, 1], [290, 287], [277, 291], [262, 288]]), o.lo || '#cf6d5c')}
<ellipse cx="280" cy="285" rx="8" ry="2.6" fill="#ffd9c4" opacity=".6"/>
${P(B([[247, 275 - s * 1.6], [254, 278 - s * .4], [266, 279.5], [277, 279], [288, 278.5], [299, 273 - s * 1.4]], 1, 3.2, .8), '#4a1620')}
${P(B([[264, 295], [276, 297], [287, 295]], .5, 3, .5), '#7c3a36', 'opacity=".35"')}`; };
const SKIN = ['#ffd3a6', '#eab083', '#c07c5e', '#8a4a4d', '#e0705c', '#6d2f36', '#ffe7c4'];

function lock(pts, w, c1, c2) { // one lock of hair with a lit ridge
  return P(B(pts, w * .75, w, 0), c1) + (c2 ? P(B(pts.map(p => [p[0] + w * .14, p[1] + 1]), w * .1, w * .26, 0), c2, 'opacity=".55"') : '');
}

function hairWisps(list, c, w = 1.6, op = .8) { return list.map(p => P(B(p, w * .5, w, 0), c, `opacity="${op}"`)).join(''); }
function ada() {
  const F = face({ skin: SKIN, freckles: [[214, 236, 1.6], [222, 242, 1.3], [230, 235, 1.5], [238, 243, 1.2], [246, 237, 1.3], [306, 234, 1.3], [312, 240, 1.2], [301, 241, 1.1], [276, 229, 1.1]] });
  const hd = '#150e1b', hm = '#33202e', hl = '#a3624a', hc = '#5d4658';
  const collarN = S([[92, 420, 1], [112, 352], [164, 312], [202, 312, 1], [212, 368], [250, 446, 1], [170, 452]]);
  const collarF = S([[322, 308, 1], [360, 318], [382, 354], [394, 414, 1], [322, 442], [258, 450, 1], [302, 384]]);
  return `<defs>${COMMON}
${lin('hr', 150, 60, 330, 250, [0, '#120d1a'], [.5, '#291927'], [1, '#4f3032'])}
${lin('ct', 60, 400, 420, 520, [0, '#6f8798'], [.3, '#c4c8c4'], [.62, '#fdf3df'], [1, '#f1dcb8'])}
${lin('ctd', 96, 400, 240, 340, [0, '#7f95a3'], [.55, '#c9c8bf'], [1, '#efe3cb'])}${lin('ctl', 262, 330, 394, 400, [0, '#d9c8a8'], [.35, '#fff6e2'], [1, '#efd9b2'])}
${lin('am', 200, 320, 340, 450, [0, '#8a3f16'], [.55, '#ee8f2c'], [1, '#ffcf6e'])}
${lin('br', 0, -34, 0, 34, [0, '#ffe9b0'], [.3, '#d99c42'], [.65, '#8a551d'], [1, '#e0aa52'])}
${rad('gl', 4, 6, 34, [0, '#fff3c8'], [.3, '#ffc254'], [.7, '#c65c1c'], [1, '#4d1d14'])}
${rad('br2', 5, -5, 24, [0, '#ffe9b0'], [.6, '#c0822f'], [1, '#6b4218'])}
${lin('nk', 200, 290, 306, 360, [0, '#6b3640'], [.6, '#b06a54'], [1, '#e9ab80'])}</defs>
<g filter="url(#rim)">
${P(S([[210, 34], [162, 62], [132, 118], [122, 176], [100, 214], [108, 256], [90, 296, 1], [116, 292], [112, 322], [98, 340, 1], [134, 334], [160, 322], [172, 346, 1], [196, 326], [240, 320], [312, 318], [340, 322, 1], [332, 292], [356, 280, 1], [344, 246], [352, 206], [344, 176], [356, 142], [336, 78], [290, 36], [250, 26]]), 'url(#hr)')}
</g>
${P(S([[204, 380, 1], [256, 360], [318, 380, 1], [300, 440], [258, 470], [224, 440]]), '#1d1420')}
<g filter="url(#rimS)">
${P(S([[206, 262, 1], [205, 318], [190, 362], [254, 426, 1], [326, 356], [304, 330], [300, 270, 1]]), 'url(#nk)')}</g>
${P(S([[205, 272], [240, 318], [284, 318], [304, 292], [303, 330], [268, 352], [212, 322]]), '#431c30', 'opacity=".62" filter="url(#b3)"')}
${P(B([[268, 336], [262, 370], [256, 404]], 2, 7, 1), '#7a3c3c', 'opacity=".35" filter="url(#b3)"')}
<g filter="url(#rim)">
${P(S([[6, 580, 1], [16, 500], [50, 442], [110, 412], [188, 400], [254, 436, 1], [330, 398], [396, 412], [448, 444], [472, 500], [482, 580, 1]]), 'url(#ct)')}
</g>
${P(S([[0, 580, 1], [16, 498], [52, 440], [112, 412], [104, 470], [128, 580, 1]]), '#3f6078', 'opacity=".5" filter="url(#b14)"')}
${P(S([[60, 470], [100, 452], [190, 456], [256, 470], [330, 452], [400, 430], [396, 446], [330, 472], [256, 500], [180, 478]]), '#4a5f72', 'opacity=".42" filter="url(#b7)"')}
${P(S([[232, 450, 1], [256, 472], [284, 446, 1], [296, 500], [300, 580, 1], [236, 580, 1], [240, 500]]), 'url(#am)')}
${P(S([[232, 450, 1], [250, 500], [252, 580, 1], [232, 580, 1], [240, 510]]), '#5c2412', 'opacity=".55" filter="url(#b3)"')}
<g filter="url(#rim)">${P(collarN, 'url(#ctd)')}${P(collarF, 'url(#ctl)')}</g>
${P(S([[202, 312, 1], [212, 368], [250, 446, 1], [222, 410], [192, 350], [190, 313, 1]]), 'url(#am)')}${P(S([[322, 308, 1], [302, 384], [258, 450, 1], [292, 408], [318, 362], [336, 311, 1]]), 'url(#am)')}
${ST(S([[104, 416], [124, 358], [170, 322], [190, 320]], false), '#fffaf0', 1.6, 'opacity=".55"')}${ST(S([[340, 320], [354, 328], [372, 360], [382, 410]], false), '#fff', 1.6, 'opacity=".8"')}
${ST(S([[62, 452], [94, 502], [98, 580]], false), '#4f6677', 2.2, 'opacity=".6"')}${ST(S([[430, 446], [406, 500], [402, 580]], false), '#b7975f', 2.2, 'opacity=".6"')}
${ST(S([[300, 470], [312, 510], [316, 580]], false), '#b2915c', 2, 'opacity=".9"')}${ST(S([[306, 468], [318, 510], [322, 580]], false), '#fff', 1.4, 'opacity=".8"')}
${ST(S([[22, 522], [58, 474], [108, 454]], false), '#5ff2dc', 10, 'opacity=".4" filter="url(#b3)"')}${ST(S([[22, 522], [58, 474], [108, 454]], false), '#c9fff5', 2.6)}
${ST(S([[460, 522], [434, 476], [398, 456]], false), '#ffb347', 9, 'opacity=".35" filter="url(#b3)"')}${ST(S([[460, 522], [434, 476], [398, 456]], false), '#ffd88f', 2.4)}
${[[336, 492], [342, 540]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.3)"><circle r="33" fill="#5b3711"/><circle r="29" fill="url(#br)"/><circle r="18" fill="#c98f3a"/><circle cx="6" cy="-8" r="9" fill="#fff0c0" opacity=".9"/></g>`).join('')}
<g transform="translate(150 508)"><circle r="20" fill="#4b2c10" opacity=".5" cy="3"/><circle r="18" fill="url(#br2)"/><circle r="13.5" fill="#173b4a"/><path d="M0-15L3.4-3.4 15 0 3.4 3.4 0 15-3.4 3.4-15 0-3.4-3.4Z" fill="#ffe9b0"/><circle r="3.4" fill="#ff9d2f"/></g>
<g filter="url(#rimS)">${F.svg}</g>
${eye('n', 232, 206, 44, 23, { dir: 1, look: .2, lid: 6, ir: .54 })}${eye('f', 299, 203, 31, 21.5, { dir: -1, look: .02, lid: 5.4, ir: .54 })}
${P(B([[203, 186], [216, 177], [236, 176], [259, 184]], 1.5, 8, 5), '#1f121b')}${P(B([[285, 183], [299, 175], [312, 173], [322, 178]], 4.5, 7, 1.5), '#1f121b')}
${mouth({ smile: 2.2 })}
<g filter="url(#rimS)">
${P(S([[178, 252, 1], [158, 214], [154, 156], [164, 96], [204, 52], [262, 36], [320, 58], [350, 112], [350, 168], [336, 218, 1], [329, 176], [314, 140], [294, 124], [264, 134], [236, 156], [216, 164], [206, 188], [198, 230, 1], [190, 214]]), 'url(#hr)')}
</g>
${lock([[300, 70], [258, 90], [216, 128], [200, 172], [182, 206], [192, 246], [182, 272]], 26, hm, hl)}
${lock([[310, 80], [288, 110], [258, 126], [244, 150], [224, 160], [214, 186]], 22, hd, hl)}
${lock([[300, 92], [276, 118], [262, 140], [246, 156], [240, 172]], 11, hm, '#c07a52')}
${lock([[308, 84], [328, 114], [334, 150], [346, 184], [334, 216], [344, 252], [336, 276]], 18, hm, '#c98258')}
${lock([[176, 96], [146, 150], [150, 204], [124, 240], [138, 286], [116, 322]], 28, hm, hc)}
${lock([[160, 120], [136, 176], [128, 220], [112, 252], [118, 290], [100, 322]], 16, hd, hc)}
${lock([[170, 160], [172, 216], [152, 258], [168, 302], [148, 332]], 22, hd, '#7a4c4c')}
${lock([[188, 190], [178, 238], [192, 280], [174, 318], [180, 340]], 16, hm, hl)}
${lock([[340, 176], [348, 216], [334, 256], [348, 290]], 14, hd, '#b3704a')}
${hairWisps([[[212, 44], [160, 74], [138, 130]], [[230, 44], [184, 66], [158, 112]], [[260, 42], [212, 56], [178, 92]], [[290, 50], [320, 66], [344, 106]], [[156, 170], [160, 214], [140, 256], [152, 300]], [[196, 170], [186, 204], [198, 238]]], '#b98d86', 2.2, .4)}
${hairWisps([[[128, 200], [98, 226], [84, 220]], [[122, 300], [104, 312], [84, 306]], [[344, 230], [362, 250], [374, 246]], [[214, 36], [190, 30], [170, 40]], [[300, 44], [330, 40], [352, 56]], [[214, 164], [206, 182], [212, 200]]], '#241722', 3.2, 1)}
${goggles()}`;
}
function goggles() {
  const lens = (x, y, r, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s} 1)">
<circle r="${r + 9}" fill="#3a2110"/><circle r="${r + 7.5}" fill="url(#br)" transform="translate(${-0} 0)"/><circle r="${r + 7.5}" fill="url(#brl)"/><circle r="${r + 1.5}" fill="#2c160c"/><circle r="${r}" fill="url(#gl)"/>
<path d="M${-r * .8} ${r * .1}A${r * .82} ${r * .82} 0 0 1 ${r * .35} ${-r * .74}L${r * .1} ${-r * .4}A${r * .5} ${r * .5} 0 0 0 ${-r * .46} ${r * .02}Z" fill="#fffbe8" opacity=".75"/>
<path d="M${-r * .5} ${r * .7}A${r * .86} ${r * .86} 0 0 0 ${r * .84} ${r * .1}L${r * .62} ${r * .06}A${r * .62} ${r * .62} 0 0 1 ${-r * .32} ${r * .5}Z" fill="#7ff5e6" opacity=".55"/>
${[0, 60, 120, 180, 240, 300].map(d => `<circle r="1.7" cx="${f(Math.cos(d * Math.PI / 180) * (r + 4.7))}" cy="${f(Math.sin(d * Math.PI / 180) * (r + 4.7))}" fill="#4b2c10"/>`).join('')}</g>`;
  return `<defs>${lin('brl', -30, -30, 30, 30, [0, '#fff2c4', .9], [.3, '#f2bf62', .5], [.7, '#8a5520', .5], [1, '#ffd98a', .7])}${lin('strap', 150, 100, 340, 100, [0, '#2b1a18'], [.5, '#6d4128'], [1, '#8d5a35'])}</defs>
${P(B([[140, 150], [168, 112], [214, 90], [270, 82], [322, 90], [354, 124]], 15, 17, 14), 'url(#strap)', 'filter="url(#rimS)"')}
${ST(S([[142, 144], [170, 107], [214, 85], [270, 77]], false), '#d9a05e', 1.2, 'opacity=".6" stroke-dasharray="4 4"')}
${lens(236, 88, 26, .96, -8)}${lens(309, 88, 25, .74, 8)}${P(S([[263, 82], [274, 78], [288, 82], [287, 93], [275, 89], [264, 93]]), '#d99c42')}`;
}

/* ------------------------------------------------------------------ Mira */
function braid(pts, w, c) { // plaited rope: alternating leaf-shaped strands along a path
  let o = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [x2, y2] = pts[i + 1], a = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI - 90, k = w * (1 - i / pts.length * .38), l = Math.hypot(x2 - x, y2 - y);
    o += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(k / 20 * 100) / 100} ${f(l / 26 * 100) / 100})">
<path d="M-1 -4C-20 -6 -26 12 -17 27C-6 40 6 36 9 44C12 28 4 8 -1 -4Z" fill="${c[0]}"/><path d="M-7 3C-20 5 -21 16 -15 25C-9 31 -2 33 3 36C-5 28 -13 17 -7 3Z" fill="${c[2]}" opacity=".6"/>
<path d="M3 -2C22 -4 27 13 18 28C8 41 -4 36 -8 45C-12 28 -3 10 3 -2Z" fill="${c[1]}"/><path d="M9 4C21 6 21 17 16 25C10 31 4 33 -1 36C6 27 13 18 9 4Z" fill="${c[3]}" opacity=".7"/></g>`;
  }
  return o;
}
function mira() {
  const F = face({ skin: ['#f6c9a4', '#dba581', '#a8705f', '#703f50', '#c9655c', '#5c2a38', '#ffe4c8'] });
  const hd = '#1a1220', hm = '#3a2430', hl = '#a86a4e', hc = '#57506a';
  const cN = S([[84, 430, 1], [104, 366], [160, 328], [206, 330, 1], [220, 384], [254, 452, 1], [170, 462]]);
  const cF = S([[320, 326, 1], [362, 334], [388, 368], [402, 424, 1], [330, 452], [260, 456, 1], [304, 396]]);
  return `<defs>${COMMON}
${lin('hr', 150, 60, 330, 300, [0, '#141020'], [.5, '#2c1b28'], [1, '#54333a'])}
${lin('ct', 60, 400, 430, 520, [0, '#1d4668'], [.35, '#3f86b0'], [.7, '#8cc8e2'], [1, '#6ea9c8'])}
${lin('ctd', 90, 420, 250, 350, [0, '#2a5a7c'], [.6, '#5d9fc2'], [1, '#93cbe2'])}${lin('ctl', 262, 340, 404, 420, [0, '#74b2d0'], [.4, '#b9e2f0'], [1, '#79b5d2'])}
${lin('am', 200, 320, 340, 470, [0, '#8b97a0'], [.55, '#e3dccb'], [1, '#fff6e2'])}
${lin('br', 0, -34, 0, 34, [0, '#ffe9b0'], [.3, '#d99c42'], [.65, '#8a551d'], [1, '#e0aa52'])}
${lin('nk', 200, 290, 306, 370, [0, '#54304a'], [.6, '#9a5f56'], [1, '#d99f7e'])}</defs>
<g filter="url(#rim)">
${P(S([[214, 34], [162, 56], [130, 112], [124, 180], [132, 240], [150, 300], [178, 340, 1], [240, 330], [306, 330], [336, 280, 1], [346, 220], [350, 150], [334, 80], [292, 38], [250, 28]]), 'url(#hr)')}</g>
<g filter="url(#rimS)">${P(S([[207, 268, 1], [206, 330], [190, 380], [256, 446, 1], [330, 376], [304, 342], [299, 278, 1]]), 'url(#nk)')}</g>
${P(S([[206, 392, 1], [256, 376], [326, 384, 1], [306, 440], [258, 476], [224, 440]]), '#14202e')}
${P(S([[206, 282], [240, 328], [284, 328], [303, 304], [303, 342], [268, 364], [212, 334]]), '#36182f', 'opacity=".62" filter="url(#b3)"')}
<g filter="url(#rim)">${P(S([[10, 580, 1], [22, 510], [58, 456], [112, 428], [190, 414], [256, 446, 1], [332, 412], [394, 426], [442, 456], [466, 510], [476, 580, 1]]), 'url(#ct)')}</g>
${P(S([[0, 580, 1], [22, 508], [58, 454], [112, 428], [108, 480], [134, 580, 1]]), '#0f2c4a', 'opacity=".55" filter="url(#b14)"')}
${P(S([[70, 480], [110, 464], [190, 468], [256, 482], [330, 466], [400, 444], [396, 462], [330, 488], [256, 514], [180, 492]]), '#0f2c4a', 'opacity=".5" filter="url(#b7)"')}
${P(S([[238, 456, 1], [258, 480], [284, 454, 1], [290, 500], [292, 580, 1], [242, 580, 1]]), 'url(#am)')}
<g filter="url(#rim)">${P(cN, 'url(#ctd)')}${P(cF, 'url(#ctl)')}</g>
${P(S([[206, 330, 1], [220, 384], [254, 452, 1], [226, 420], [196, 366], [194, 330, 1]]), 'url(#am)')}${P(S([[320, 326, 1], [304, 396], [260, 456, 1], [294, 420], [320, 376], [334, 328, 1]]), 'url(#am)')}
${ST(S([[96, 426], [116, 372], [164, 338], [190, 336]], false), '#d8f4ff', 1.6, 'opacity=".5"')}${ST(S([[342, 336], [358, 344], [378, 376], [390, 420]], false), '#fff', 1.6, 'opacity=".7"')}
${ST(S([[68, 466], [98, 512], [102, 580]], false), '#123a58', 2.2, 'opacity=".7"')}${ST(S([[424, 458], [404, 510], [402, 580]], false), '#3f7ea2', 2.2, 'opacity=".8"')}
${ST(S([[304, 480], [312, 520], [316, 580]], false), '#2f6c90', 2.2, 'opacity=".9"')}${ST(S([[311, 478], [319, 520], [323, 580]], false), '#e6f8ff', 1.3, 'opacity=".7"')}
${[[362, 496, .7], [376, 530, .5], [350, 548, .6], [410, 486, .4]].map(([x, y, o]) => ST(S([[x, y], [x + 12, y - 4], [x + 22, y + 2]], false), '#dff4fb', 2, `opacity="${o * .6}"`)).join('')}
${[[336, 506], [340, 552]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.3)"><circle r="33" fill="#123a58"/><circle r="29" fill="url(#br)"/><circle r="18" fill="#c98f3a"/><circle cx="6" cy="-8" r="9" fill="#fff0c0" opacity=".9"/></g>`).join('')}
<g filter="url(#rimS)">${F.svg}</g>
${eye('n', 232, 206, 43, 20, { dir: 1, look: .2, lid: 6.4, ir: .6, iris: ['#b9fff2', '#3aa3ad', '#0f3a52'] })}${eye('f', 299, 203, 30, 18.5, { dir: -1, look: .02, lid: 5.6, ir: .6, iris: ['#b9fff2', '#3aa3ad', '#0f3a52'] })}
${P(B([[203, 187], [216, 180], [236, 179], [258, 184]], 1.5, 6.4, 4), '#1f121b')}${P(B([[285, 182], [299, 177], [311, 177], [321, 182]], 3.5, 5.6, 1.2), '#1f121b')}
${mouth({ smile: .8, up: '#9a4348', lo: '#bf6660' })}
${[[206, 226, 2.2], [213, 235, 2.8], [223, 242, 2.3], [234, 246, 1.7], [199, 214, 1.7], [208, 246, 1.5], [313, 226, 1.8], [309, 236, 2.1], [302, 243, 1.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="#5ff2dc" opacity=".4" filter="url(#b3)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#d9fff6"/>`).join('')}
<g filter="url(#rimS)">
${P(S([[186, 262, 1], [160, 222], [150, 160], [160, 96], [206, 48], [264, 34], [320, 58], [346, 110], [346, 168], [338, 226, 1], [330, 178], [322, 148], [304, 126], [276, 116], [246, 134], [218, 160], [202, 196], [200, 236, 1]]), 'url(#hr)')}</g>
${lock([[278, 62], [244, 84], [206, 124], [186, 176], [182, 226], [196, 262]], 30, hm, hl)}
${lock([[270, 74], [240, 106], [212, 146], [200, 190], [198, 224]], 16, hd, '#b87a58')}
${lock([[278, 66], [308, 90], [328, 130], [336, 176], [336, 220], [326, 262]], 20, hm, '#c98a62')}
${lock([[260, 48], [206, 70], [168, 116], [154, 180], [162, 240], [184, 300]], 26, hm, hc)}
${lock([[230, 46], [176, 78], [144, 134], [138, 200], [152, 262], [180, 318]], 20, hd, hc)}
${hairWisps([[[276, 44], [226, 56], [180, 92]], [[250, 40], [196, 58], [152, 110]], [[288, 50], [324, 76], [340, 122]], [[272, 80], [232, 118], [206, 170]], [[160, 150], [156, 210], [172, 270]]], '#c4a0a0', 2, .4)}
${hairWisps([[[204, 190], [196, 230], [208, 262]], [[334, 210], [344, 250], [334, 284]], [[150, 90], [128, 110], [118, 140]], [[330, 66], [352, 84], [362, 110]]], '#241722', 3, 1)}
<g filter="url(#rimS)">${braid([[176, 308], [168, 340], [156, 374], [146, 410], [142, 446], [144, 482], [150, 516], [156, 550], [158, 584]], 27, ['#2c1b28', '#40272f', '#6a5570', '#a86a4e'])}</g>
<g transform="translate(180 296) rotate(16)"><rect x="-18" y="-6" width="36" height="13" rx="5" fill="#8a551d"/><rect x="-18" y="-6" width="36" height="6" rx="3" fill="#ffe0a0"/></g>
<g transform="translate(338 216)"><path d="M0 0V16" stroke="#e0aa52" stroke-width="1.6"/><path d="M0 14L5 23 0 34-5 23Z" fill="#7ff5e6"/><path d="M0 14L5 23 0 24Z" fill="#fff"/><circle cy="24" r="12" fill="#5ff2dc" opacity=".4" filter="url(#b3)"/></g>`;
}

/* ------------------------------------------------------------------ Nazım Kaptan */
function nazim() {
  const skin = S([[168, 170], [186, 120], [250, 100], [314, 116], [334, 156], [333, 184], [327, 200], [336, 226], [332, 262], [312, 300], [262, 330], [208, 306], [180, 262], [166, 214]]);
  const beard = S([[170, 214, 1], [184, 240], [196, 262], [222, 270], [246, 262, 1], [280, 266], [316, 258, 1], [328, 246], [338, 226, 1], [346, 262], [340, 306], [344, 330], [322, 352], [326, 380], [298, 392], [290, 424], [264, 412], [246, 436], [226, 408], [200, 408], [192, 374], [166, 362], [172, 326], [152, 300], [162, 262], [156, 232]]);
  const W1 = '#fdf5e6', W2 = '#c3c4c8', W3 = '#7d8fa3', W4 = '#4b5d78';
  return `<defs>${COMMON}${clip('fc', skin)}${clip('bc', beard)}
${lin('sk', 166, 160, 332, 230, [0, '#8a5145'], [.36, '#bd7a56'], [.75, '#edb283'], [1, '#ffd7a8'])}
${lin('bd', 160, 300, 344, 330, [0, '#8697ab'], [.35, '#cfcfcf'], [.7, '#fffaf0'], [1, '#ffe7c2'])}
${lin('ct', 50, 420, 440, 540, [0, '#0c1d33'], [.45, '#1c3a5c'], [.8, '#37608a'], [1, '#2a4a6e'])}
${lin('ctl', 262, 370, 410, 460, [0, '#2a4d74'], [.5, '#4f7da8'], [1, '#2d5078'])}
${lin('cap', 130, 60, 360, 110, [0, '#7f92a5'], [.35, '#cfd0cc'], [.72, '#fffaf0'], [1, '#f0dcb8'])}
${lin('bn', 150, 130, 340, 130, [0, '#0a1626'], [.55, '#1f3d60'], [1, '#345f89'])}
${lin('vs', 200, 140, 340, 190, [0, '#05080f'], [.6, '#1a2638'], [1, '#475a72'])}
${lin('br', 0, -34, 0, 34, [0, '#ffe9b0'], [.3, '#d99c42'], [.65, '#8a551d'], [1, '#e0aa52'])}${lin('gd', 150, 0, 350, 0, [0, '#7a4a18'], [.5, '#d99c42'], [.8, '#fff0bd'], [1, '#d99c42'])}</defs>
<g filter="url(#rim)">${P(S([[4, 580, 1], [14, 506], [50, 448], [108, 420], [180, 396], [256, 436], [336, 394], [402, 416], [450, 446], [474, 506], [484, 580, 1]]), 'url(#ct)')}</g>
${P(S([[0, 580, 1], [14, 506], [50, 448], [108, 420], [108, 480], [140, 580, 1]]), '#030a18', 'opacity=".5" filter="url(#b14)"')}
${P(S([[186, 360, 1], [330, 350, 1], [338, 400], [300, 452], [256, 470], [210, 456], [180, 404]]), '#13253c')}
${P(S([[196, 420, 1], [256, 462], [320, 416, 1], [300, 490], [262, 580, 1], [250, 580, 1], [222, 490]]), '#e3d3b4')}${P(S([[196, 390, 1], [230, 450], [252, 580, 1], [236, 540], [212, 470]]), '#7d8fa3', 'opacity=".7" filter="url(#b3)"')}
<g filter="url(#rim)">${P(S([[182, 380, 1], [120, 402], [96, 448, 1], [140, 460], [128, 490, 1], [246, 580, 1], [232, 500], [204, 440]]), 'url(#bn)')}
${P(S([[326, 376, 1], [386, 400], [408, 446, 1], [366, 458], [378, 488, 1], [262, 580, 1], [282, 500], [310, 440]]), 'url(#ctl)')}</g>
${ST(S([[104, 444], [126, 410], [178, 390]], false), '#d99c42', 2, 'opacity=".55"')}${ST(S([[334, 384], [382, 408], [400, 442]], false), '#ffe0a0', 2, 'opacity=".8"')}
${[[78, 482], [86, 494], [94, 506]].map(([x, y]) => ST(S([[x - 40, y + 26], [x - 6, y + 2], [x + 26, y - 14]], false), '#e0aa52', 4, 'opacity=".8"')).join('')}
${[[330, 520], [322, 556], [176, 520], [186, 556]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.34)"><circle r="34" fill="#081424"/><circle r="29" fill="url(#br)"/><circle r="18" fill="#c98f3a"/><circle cx="6" cy="-8" r="9" fill="#fff0c0" opacity=".9"/></g>`).join('')}
<g filter="url(#rim)">${P(S([[176, 130, 1], [160, 160], [156, 204], [150, 250], [160, 290], [180, 260], [186, 200], [184, 150]]), 'url(#bd)')}${P(skin, 'url(#sk)')}</g>
<g clip-path="url(#fc)">
${P(S([[150, 90], [340, 90], [344, 170], [300, 172], [262, 176], [220, 186], [170, 200]]), '#4a2230', 'opacity=".6" filter="url(#b7)"')}
${P(S([[150, 140], [196, 180], [206, 230], [212, 280], [180, 330], [140, 300]]), '#5c2f38', 'opacity=".6" filter="url(#b14)"')}
<ellipse cx="236" cy="203" rx="36" ry="17" fill="#6b3436" opacity=".6" filter="url(#b7)"/><ellipse cx="308" cy="200" rx="24" ry="16" fill="#8a4a3c" opacity=".5" filter="url(#b7)"/>
<ellipse cx="226" cy="240" rx="28" ry="15" fill="#d5604a" opacity=".5" filter="url(#b7)"/><ellipse cx="322" cy="238" rx="12" ry="14" fill="#e8704f" opacity=".5" filter="url(#b7)"/>
<ellipse cx="228" cy="228" rx="24" ry="7" fill="#ffd9ac" opacity=".5" filter="url(#b3)"/>
${P(S([[268, 188], [286, 194], [292, 220], [302, 246], [286, 258], [262, 254], [270, 228]]), '#7c3f38', 'opacity=".5" filter="url(#b3)"')}</g>
${P(S([[270, 184], [284, 190], [292, 216], [308, 238], [308, 252], [294, 260], [272, 260], [258, 252], [262, 238], [272, 226]]), 'url(#sk)')}
${P(S([[258, 252], [264, 238], [274, 240], [280, 256], [272, 261]]), '#7c3f38', 'opacity=".55" filter="url(#b1)"')}<ellipse cx="300" cy="241" rx="7" ry="6" fill="#ffe9cc" opacity=".85" filter="url(#b3)"/><ellipse cx="288" cy="252" rx="14" ry="8" fill="#e0684e" opacity=".35" filter="url(#b3)"/>
${ST(S([[284, 190], [293, 214], [309, 237], [309, 252], [296, 259]], false), '#6b3030', 1.8, 'opacity=".5"')}${P(B([[266, 256], [276, 260], [288, 258]], 1, 4, 1), '#4a1c22', 'opacity=".7"')}
${eye('n', 238, 208, 38, 15.5, { dir: 1, look: .2, lid: 5.4, ir: .66, iris: ['#cfe8f2', '#5b8ba6', '#1d3850'], lash: '#3a1c20', white: '#efe0d0' })}${eye('f', 309, 205, 27, 15, { dir: -1, look: .02, lid: 4.8, ir: .64, iris: ['#cfe8f2', '#5b8ba6', '#1d3850'], lash: '#3a1c20', white: '#efe0d0' })}
${[[[214, 212], [204, 210], [196, 204]], [[215, 217], [205, 219], [196, 217]], [[218, 222], [210, 228], [202, 229]], [[222, 224], [238, 229], [254, 224]], [[298, 221], [310, 224], [322, 219]]].map(p => P(B(p, .5, 2.4, .5), '#6b3030', 'opacity=".6"')).join('')}
${P(S([[200, 194, 1], [214, 178], [240, 172], [268, 184, 1], [258, 190], [262, 195], [240, 188], [222, 192], [212, 190]]), W1)}${P(S([[200, 194, 1], [214, 178], [226, 175], [222, 192], [212, 190]]), W3, 'opacity=".7"')}${P(S([[284, 184, 1], [306, 170], [324, 174], [334, 188, 1], [320, 184], [310, 186], [296, 186]]), W1)}
<g filter="url(#rim)">${P(beard, 'url(#bd)')}</g>
<g clip-path="url(#bc)">${P(S([[150, 220], [186, 240], [206, 300], [196, 360], [230, 440], [150, 440]]), W4, 'opacity=".5" filter="url(#b14)"')}
${P(S([[200, 292], [262, 300], [330, 284], [320, 320], [262, 330], [214, 324]]), W4, 'opacity=".45" filter="url(#b7)"')}
${[[[176, 250], [178, 300], [196, 350], [190, 390]], [[194, 270], [200, 320], [220, 368], [214, 410]], [[212, 300], [224, 350], [244, 390], [242, 430]], [[262, 322], [262, 360], [270, 390], [262, 412]], [[300, 310], [294, 350], [300, 380], [288, 416]], [[326, 280], [318, 330], [326, 360], [312, 390]], [[342, 260], [332, 300], [338, 326], [328, 350]]].map((p, i) => P(B(p, 2, 9, 0), i % 2 ? W3 : W2, `opacity="${i < 3 ? .6 : .5}"`) + P(B(p.map(q => [q[0] + 8, q[1] + 2]), 2, 7, 0), '#fff', 'opacity=".75"')).join('')}</g>
${P(S([[262, 288], [276, 284], [294, 286, 1], [290, 294], [276, 297], [266, 295]]), '#8f3b38')}${P(B([[258, 287], [276, 288], [298, 285]], 1, 3, 1), '#3d1218')}
<g filter="url(#rimS)">${P(S([[280, 258, 1], [262, 254], [238, 262], [212, 284], [192, 292, 1], [204, 304], [232, 304], [262, 294], [281, 280, 1]]), 'url(#bd)')}${P(S([[280, 258, 1], [298, 254], [318, 262], [332, 280], [346, 284, 1], [336, 297], [314, 298], [294, 290], [281, 280, 1]]), '#fffaf0')}</g>
${[[[272, 264], [244, 274], [216, 294]], [[276, 272], [250, 286], [224, 298]], [[288, 264], [310, 272], [328, 288]]].map(p => P(B(p, 1, 3.6, 0), W3, 'opacity=".55"')).join('')}
<g filter="url(#rim)">${P(S([[158, 146, 1], [134, 118], [122, 82], [146, 52], [200, 30], [262, 26], [322, 38], [364, 66], [366, 96], [342, 134, 1], [300, 118], [230, 122]]), 'url(#cap)')}</g>
${P(S([[122, 84], [150, 106], [210, 98], [280, 94], [366, 86], [342, 134, 1], [300, 118], [230, 122], [158, 146, 1], [134, 118]]), '#5a6c82', 'opacity=".5" filter="url(#b7)"')}
${ST(S([[126, 78], [170, 88], [250, 80], [330, 78], [366, 82]], false), '#7f92a5', 2, 'opacity=".6"')}${[[[180, 60], [176, 90], [184, 116]], [[330, 60], [334, 88], [326, 112]]].map(p => P(B(p, 1, 6, 1), '#8899ab', 'opacity=".4"')).join('')}
<g filter="url(#rimS)">${P(S([[158, 144, 1], [200, 122], [262, 114], [312, 118], [342, 132, 1], [344, 160, 1], [312, 150], [262, 147], [206, 156], [164, 178, 1]]), 'url(#bn)')}</g>
${ST(S([[160, 148], [202, 127], [262, 119], [312, 123], [342, 136]], false), 'url(#gd)', 3)}${ST(S([[164, 172], [206, 151], [262, 142], [312, 146], [343, 156]], false), 'url(#gd)', 5)}${ST(S([[164, 172], [206, 151], [262, 142], [312, 146], [343, 156]], false), '#6b3f12', 1.2, 'stroke-dasharray="3 5"')}
${P(S([[196, 160, 1], [262, 146], [342, 156, 1], [356, 176], [344, 190, 1], [304, 174], [262, 172], [222, 182], [206, 178]]), 'url(#vs)')}${ST(S([[206, 178], [222, 182], [262, 172], [304, 174], [344, 190], [355, 178]], false), 'url(#gd)', 3)}
${P(S([[262, 154], [310, 156], [342, 166], [336, 174], [304, 164], [266, 162]]), '#a9c6dd', 'opacity=".5" filter="url(#b1)"')}
<g transform="translate(282 104)"><circle r="25" fill="#ffb347" opacity=".35" filter="url(#b7)"/>
<path d="M-24 14C-30 -4 -18 -16 -10 -20C-16 -6 -12 8 0 20C12 8 16 -6 10 -20C18 -16 30 -4 24 14C16 22 8 24 0 28C-8 24 -16 22 -24 14Z" fill="url(#br)" stroke="#6b3f12" stroke-width="1.2"/>
<path d="M-6 16L-4 -8H4L6 16Z" fill="#fff6e2" stroke="#6b3f12" stroke-width="1"/><rect x="-6" y="-16" width="12" height="8" rx="1.5" fill="#ffb347" stroke="#6b3f12"/><path d="M-7 -16L0 -24 7 -16Z" fill="#c98f3a" stroke="#6b3f12"/><circle cy="-12" r="3" fill="#fffbe0"/></g>`;
}

/* ------------------------------------------------------------------ Pusula */
const ring = (cx, cy, r, fill, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${x ? ' ' + x : ''}/>`;
const radial = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, i / n * 360)).join('');
const BRASS = (id, x1, y1, x2, y2) => lin(id, x1, y1, x2, y2, [0, '#4f2f12'], [.18, '#a8702a'], [.38, '#ffe9b0'], [.5, '#d99c42'], [.68, '#8a551d'], [.86, '#e6b25c'], [1, '#6b4218']);
function pusula() {
  const cx = 246, cy = 306;
  return `<defs>${COMMON}${BRASS('b1g', 80, 140, 420, 470)}${BRASS('b2g', 400, 150, 110, 470)}
${rad('dial', cx + 20, cy + 60, 190, [0, '#1f7d86'], [.45, '#0d4257'], [1, '#04182a'])}${rad('en', cx + 40, cy + 30, 190, [0, '#fffaf0'], [.8, '#f3e4c6'], [1, '#a9977c'])}
${rad('iris', cx + 14, cy + 30, 66, [0, '#fff6cf'], [.3, '#ffc254'], [.65, '#e0701c'], [1, '#5b1d10'])}
${lin('lid', cx, cy - 80, cx, cy + 10, [0, '#ffe9b0'], [.35, '#c98f3a'], [1, '#6b4218'])}${lin('lid2', cx, cy + 90, cx, cy + 20, [0, '#6b4218'], [.6, '#c98f3a'], [1, '#ffe0a0'])}
${lin('nn', cx, cy, cx + 100, cy - 105, [0, '#8a2f12'], [.5, '#ff8f2e'], [1, '#ffe2a0'])}${lin('ns', cx, cy, cx - 100, cy + 105, [0, '#1d6a72'], [1, '#c9fff5'])}
<clipPath id="eyec"><circle cx="${cx}" cy="${cy}" r="66"/></clipPath><clipPath id="dc"><circle cx="${cx}" cy="${cy}" r="148"/></clipPath></defs>
<ellipse cx="${cx}" cy="${cy}" rx="210" ry="210" fill="#ffb347" opacity=".16" filter="url(#b28)"/>
<g filter="url(#rim)"><path d="M${cx} 96C190 96 196 24 ${cx} 24S302 96 ${cx} 96ZM${cx} 78C274 78 272 42 ${cx} 42S218 78 ${cx} 78Z" fill="url(#b1g)" fill-rule="evenodd"/>
<rect x="${cx - 22}" y="82" width="44" height="34" rx="6" fill="url(#b2g)"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${cx - 16 + i * 8} 84V114" stroke="#4f2f12" stroke-width="2" opacity=".6"/>`).join('')}</g>
<g filter="url(#rim)">${ring(cx - 9, cy + 11, 196, '#5a3512')}${ring(cx, cy, 196, 'url(#b1g)')}</g>
${ring(cx, cy, 187, 'none', 'stroke="#4f2f12" stroke-width="2" opacity=".7"')}${ring(cx, cy, 180, 'url(#b2g)')}
${radial(48, (i, a) => `<path d="M${cx} ${cy - 193}V${cy - 188}" stroke="#4f2f12" stroke-width="2.4" opacity=".7" transform="rotate(${a} ${cx} ${cy})"/>`)}
${ring(cx, cy, 170, '#3a2110')}${ring(cx, cy, 168, 'url(#en)')}
${radial(72, (i, a) => `<path d="M${cx} ${cy - 166}V${cy - (i % 6 ? (i % 3 ? 160 : 157) : 151)}" stroke="#3a2110" stroke-width="${i % 6 ? 1.2 : 2.4}" transform="rotate(${a} ${cx} ${cy})"/>`)}
${ring(cx, cy, 149, 'url(#b1g)')}${ring(cx, cy, 145, 'url(#dial)')}
<g clip-path="url(#dc)"><ellipse cx="${cx - 40}" cy="${cy - 90}" rx="150" ry="80" fill="#020c18" opacity=".6" filter="url(#b14)"/>
${radial(8, (i, a) => { const L = i % 2 ? 92 : 138, w = i % 2 ? 13 : 18; return `<g transform="rotate(${a} ${cx} ${cy})"><path d="M${cx} ${cy - L}L${cx + w} ${cy - 50}L${cx} ${cy}Z" fill="#d99c42" opacity=".85"/><path d="M${cx} ${cy - L}L${cx - w} ${cy - 50}L${cx} ${cy}Z" fill="#ffe9b0" opacity=".9"/></g>`; })}
${[122, 104].map(r => ring(cx, cy, r, 'none', 'stroke="#e6b25c" stroke-width="1.2" opacity=".6"')).join('')}
${radial(3, (i, a) => `<path d="M${cx - 90 + i * 70} ${cy + 118 - i * 6}q10 -7 20 0t20 0t20 0" fill="none" stroke="#7ff5e6" stroke-width="1.6" opacity=".6"/>`)}</g>
<g transform="rotate(8 ${cx} ${cy})"><path d="M${cx - 13} ${cy}L${cx} ${cy + 134}L${cx + 13} ${cy}Z" fill="url(#ns)" transform="rotate(44 ${cx} ${cy})"/><g transform="rotate(44 ${cx} ${cy})"><path d="M${cx - 15} ${cy}L${cx} ${cy - 140}L${cx + 15} ${cy}Z" fill="#ff8f2e"/><path d="M${cx} ${cy}L${cx} ${cy - 140}L${cx + 15} ${cy}Z" fill="#ffd98a"/><circle cx="${cx}" cy="${cy - 118}" r="16" fill="#ffb347" opacity=".6" filter="url(#b7)"/></g></g>
${ring(cx, cy + 4, 84, '#020c18', 'opacity=".55" filter="url(#b3)"')}${ring(cx, cy, 80, 'url(#b2g)')}${ring(cx, cy, 70, '#2a1509')}
<g clip-path="url(#eyec)">${ring(cx, cy, 68, '#0a2030')}${ring(cx + 8, cy + 6, 50, 'url(#iris)')}
${radial(30, (i, a) => `<path d="M${cx + 8} ${cy - 40}V${cy - 22 + (i % 3) * 4}" stroke="${i % 2 ? '#fff0b0' : '#7a2a10'}" stroke-width="2" opacity=".55" transform="rotate(${a} ${cx + 8} ${cy + 6})"/>`)}
${ring(cx + 8, cy + 6, 50, 'none', 'stroke="#3a1208" stroke-width="4"')}${ring(cx + 12, cy + 7, 20, '#12060a')}${ring(cx + 12, cy + 7, 24, 'none', 'stroke="#ffe9b0" stroke-width="1.4" opacity=".7"')}
<path d="M${cx - 80} ${cy - 90}H${cx + 80}V${cy - 34}Q${cx + 30} ${cy - 26} ${cx - 80} ${cy + 2}Z" fill="#160a08" opacity=".7" filter="url(#b3)" transform="translate(0 7)"/>
<path d="M${cx - 80} ${cy - 90}H${cx + 80}V${cy - 38}Q${cx + 24} ${cy - 30} ${cx - 80} ${cy - 6}Z" fill="url(#lid)"/>${[0, 1, 2].map(i => `<path d="M${cx - 80} ${cy - 22 - i * 16}Q${cx + 20} ${cy - 44 - i * 13} ${cx + 80} ${cy - 50 - i * 14}" fill="none" stroke="#5a3512" stroke-width="1.6" opacity=".6"/>`).join('')}<path d="M${cx - 80} ${cy - 6}Q${cx + 24} ${cy - 30} ${cx + 80} ${cy - 38}" fill="none" stroke="#fff3cf" stroke-width="2.4"/>
<path d="M${cx - 80} ${cy + 90}H${cx + 80}V${cy + 44}Q${cx + 10} ${cy + 62} ${cx - 80} ${cy + 40}Z" fill="url(#lid2)"/><path d="M${cx - 80} ${cy + 40}Q${cx + 10} ${cy + 62} ${cx + 80} ${cy + 44}" fill="none" stroke="#fff3cf" stroke-width="2"/></g>
${ring(cx + 26, cy - 12, 8, '#fffdf4')}${ring(cx - 8, cy + 26, 4, '#aefcf0', 'opacity=".8"')}
${radial(8, (i, a) => `<circle cx="${cx}" cy="${cy - 75}" r="2.6" fill="#4f2f12" transform="rotate(${a + 22} ${cx} ${cy})"/>`)}
<g clip-path="url(#dc)"><path d="M${cx - 132} ${cy + 20}A134 134 0 0 1 ${cx + 40} ${cy - 128}A170 170 0 0 0 ${cx - 132} ${cy + 20}Z" fill="#fff" opacity=".32"/><path d="M${cx + 60} ${cy + 118}A134 134 0 0 0 ${cx + 130} ${cy + 20}A150 150 0 0 1 ${cx + 60} ${cy + 118}Z" fill="#ffcf7a" opacity=".45"/></g>
${ring(cx, cy, 145, 'none', 'stroke="#fff6d8" stroke-width="1.2" opacity=".55"')}`;
}

/* ------------------------------------------------------------------ Derin Ana */
function derin() {
  const M = 'matrix(-1 0 0 1 480 0)', both = x => x + G(`transform="${M}"`, x);
  const head = S([[240, 70], [300, 78], [348, 122], [366, 190], [352, 262], [326, 326], [294, 388], [264, 430], [240, 442], [216, 430], [186, 388], [154, 326], [128, 262], [114, 190], [132, 122], [180, 78]]);
  const fin = (pts, w, a, b) => P(B(pts, w * .7, w, 0), a) + P(B(pts, w * .1, w * .22, 0), b, 'opacity=".8"') + pts.slice(1, -1).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${5.4 - i * .9}" fill="${b}" opacity=".5" filter="url(#b3)"/><circle cx="${x}" cy="${y}" r="${2.6 - i * .4}" fill="#f4fffd"/>`).join('');
  const crown = both(fin([[330, 130], [374, 96], [410, 52], [448, 34]], 40, 'url(#f1)', '#7ff5e6') + fin([[350, 180], [402, 164], [440, 126], [472, 118]], 40, 'url(#f1)', '#7ff5e6') + fin([[356, 230], [408, 232], [442, 210], [474, 216]], 38, 'url(#f2)', '#ff9be0') + fin([[346, 290], [394, 310], [430, 304], [466, 324]], 34, 'url(#f2)', '#ff9be0') + fin([[322, 344], [366, 392], [404, 410], [440, 460]], 32, 'url(#f2)', '#c9a4ff') + fin([[290, 108], [316, 66], [330, 34], [354, 8]], 34, 'url(#f1)', '#7ff5e6'));
  const eyeR = `<g transform="translate(294 258) rotate(-9) scale(.94)"><path d="M-46 4C-30 -22 18 -30 46 -4C32 26 -22 32 -46 4Z" fill="#06041a"/><path d="M-42 4C-28 -18 16 -26 42 -3C28 22 -20 27 -42 4Z" fill="url(#ey)"/>
<circle cx="-3" cy="0" r="17" fill="#2a0f4a"/><circle cx="-3" cy="0" r="17" fill="none" stroke="#ffe9a8" stroke-width="1.6" opacity=".8"/><path d="M-3 -9L-.6 -2.4 6 0 -.6 2.4 -3 9 -5.4 2.4 -12 0 -5.4 -2.4Z" fill="#fff6d8"/>
<path d="M-54 6C-42 -36 22 -46 56 -8C34 -4 -10 -9 -54 6Z" fill="url(#ld)"/><path d="M-54 6C-14 -8 26 -5 50 -6" fill="none" stroke="#d8fff8" stroke-width="2" opacity=".95"/><path d="M-46 -8C-24 -32 24 -36 48 -14" fill="none" stroke="#b9a8ff" stroke-width="1.4" opacity=".55"/><path d="M-42 13C-20 34 24 31 46 2" fill="none" stroke="#a48cf0" stroke-width="2" opacity=".7"/></g>`;
  const glyphs = both(`${[[[252, 128], [270, 152], [304, 160], [330, 190]], [[256, 160], [276, 182], [306, 188]], [[344, 214], [346, 256], [328, 300], [306, 330]], [[316, 334], [300, 366], [280, 398]], [[240, 402], [240, 414], [240, 428]]].map(p => ST(S(p, false), '#5ff2dc', 7, 'opacity=".45" filter="url(#b3)"') + ST(S(p, false), '#bffef4', 1.8, 'opacity=".95"')).join('')}
${[[272, 152, 3], [306, 160, 2.6], [332, 194, 3.4], [277, 183, 2.4], [346, 238, 3.4], [336, 284, 3], [318, 314, 2.6], [310, 346, 2.4], [292, 380, 2.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="#5ff2dc" opacity=".5" filter="url(#b3)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f2fffc"/>`).join('')}`);
  return `<defs>${COMMON}${clip('fc', head)}
${rad('hd', 262, 230, 250, [0, '#6a55c0'], [.35, '#3c3590'], [.7, '#1a1a56'], [1, '#080a28'])}${rad('ey', 0, 0, 40, [0, '#fffbe0'], [.35, '#ffd76a'], [.7, '#ff8a5c'], [1, '#a02a7a'])}
${lin('ld', -50, 0, 50, 0, [0, '#2a2470'], [.5, '#6f62c8'], [1, '#2a2470'])}
${lin('f1', 300, 160, 480, 40, [0, '#2a2a78', .95], [.5, '#2f8a9c', .75], [1, '#7ff5e6', .25])}${lin('f2', 330, 260, 500, 340, [0, '#2f2370', .95], [.5, '#7a3a98', .75], [1, '#ff9be0', .2])}
${lin('vl', 240, 380, 240, 570, [0, '#4a3fa0', .9], [.5, '#28438a', .75], [1, '#0d2a5a', .5])}
${rad('pl', -8, -10, 40, [0, '#ffffff'], [.4, '#fff0d8'], [.7, '#ffc8e6'], [1, '#9a8aff'])}</defs>
<g transform="translate(14 40) scale(.94)"><ellipse cx="240" cy="240" rx="200" ry="200" fill="#4a3fd0" opacity=".28" filter="url(#b28)"/>
<g filter="url(#rimS)">${crown}</g>
<g filter="url(#rimS)">${both(P(S([[240, 400, 1], [300, 372], [344, 380], [352, 430], [392, 470], [396, 520], [440, 580, 1], [240, 580, 1]]), 'url(#vl)'))}</g>
${both([[[250, 440], [262, 500], [256, 580]], [[282, 420], [306, 490], [304, 580]], [[314, 400], [348, 470], [356, 580]], [[336, 400], [376, 480], [404, 580]]].map((p, i) => ST(S(p, false), i % 2 ? '#ff9be0' : '#7ff5e6', 1.8, 'opacity=".6"') + `<circle cx="${p[1][0]}" cy="${p[1][1]}" r="8" fill="${i % 2 ? '#ff9be0' : '#5ff2dc'}" opacity=".5" filter="url(#b3)"/><circle cx="${p[1][0]}" cy="${p[1][1]}" r="3" fill="#fff"/>`).join(''))}
<path d="M240 408C210 420 196 420 180 392L200 470 240 500 280 470 300 392C284 420 270 420 240 408Z" fill="#070620" opacity=".6" filter="url(#b7)"/>
<g filter="url(#rim)">${P(head, 'url(#hd)')}</g>
<g clip-path="url(#fc)">${both(P(S([[262, 200], [300, 210], [350, 210], [356, 260], [320, 292], [276, 282], [258, 250]]), '#07051e', 'opacity=".62" filter="url(#b14)"') + P(S([[300, 300], [350, 270], [360, 320], [310, 400], [286, 400]]), '#0a0a30', 'opacity=".55" filter="url(#b14)"') + P(S([[276, 292], [312, 290], [338, 268], [330, 300], [298, 330], [278, 320]]), '#8f7fe8', 'opacity=".5" filter="url(#b7)"') + P(S([[250, 196], [276, 204], [316, 200], [344, 206], [320, 188], [280, 184]]), '#a99af5', 'opacity=".55" filter="url(#b7)"'))}
${P(S([[230, 90], [252, 90], [258, 180], [250, 260], [258, 322], [240, 334], [222, 322], [230, 260], [222, 180]]), '#9d8cf2', 'opacity=".5" filter="url(#b7)"')}
<path d="M150 60H0V460H200C130 380 110 200 150 60Z" fill="#04041a" opacity=".5" filter="url(#b14)"/><ellipse cx="330" cy="180" rx="60" ry="110" fill="#ffb980" opacity=".2" filter="url(#b28)"/></g>
${both(P(B([[246, 326], [251, 332], [259, 329]], 1, 4, 1), '#0a0628', 'opacity=".7"') + P(S([[240, 364, 1], [250, 359], [264, 364], [272, 368, 1], [260, 374], [240, 374, 1]]), '#5a45b8') + P(S([[240, 374, 1], [258, 374], [272, 368, 1], [260, 385], [240, 388, 1]]), '#9a82ee', 'opacity=".9"') + ST(S([[240, 374], [258, 374], [272, 368], [278, 364]], false), '#0c0630', 2.4) + `<ellipse cx="250" cy="381" rx="9" ry="3" fill="#e6dcff" opacity=".6" filter="url(#b1)"/>`)}
<g filter="url(#b7)" opacity=".7"><ellipse cx="300" cy="250" rx="40" ry="14" fill="#ffb060"/><ellipse cx="180" cy="250" rx="40" ry="14" fill="#ffb060"/></g>${both(eyeR)}
${glyphs}
${[[240, 204, 8], [262, 212, 4.6], [218, 212, 4.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#ffd76a" opacity=".5" filter="url(#b3)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c8"/><circle cx="${x}" cy="${y}" r="${r * .4}" fill="#3a1a50"/>`).join('')}
${ST(S([[240, 78], [236, 44], [246, 20]], false), '#6f62c8', 7)}${ST(S([[240, 78], [236, 44], [246, 20]], false), '#bffef4', 1.6, 'opacity=".7"')}
<g transform="translate(246 24)"><circle r="46" fill="#fff0c8" opacity=".5" filter="url(#b14)"/><circle r="19" fill="url(#pl)"/><circle cx="-6" cy="-7" r="5" fill="#fff"/></g>
${both(['M150 250Q120 380 88 470', 'M132 300Q96 400 40 480'].map(d => ST(d, '#7ff5e6', 1.4, 'opacity=".35"')).join(''))}</g>`;
}

/* ------------------------------------------------------------------ Büyük Fener */
function fener() {
  const cx = 240, cy = 292;
  const prism = (r0, r1, n, hue) => radial(n, (i, a) => { const h = 180 / n - .35, p = (r, d) => { const t = (d - 90) * Math.PI / 180; return `${f(cx + Math.cos(t) * r)} ${f(cy + Math.sin(t) * r)}`; }; const l = Math.cos((a - 40) * Math.PI / 180) * .5 + .5; return `<path d="M${p(r0, a - h)}L${p(r1, a - h)}A${r1} ${r1} 0 0 1 ${p(r1, a + h)}L${p(r0, a + h)}A${r0} ${r0} 0 0 0 ${p(r0, a - h)}Z" fill="${hue[i % hue.length]}" opacity="${f((.35 + l * .6) * 100) / 100}"/>`; });
  return `<defs>${COMMON}${BRASS('b1g', 60, 100, 420, 500)}${BRASS('b2g', 420, 120, 80, 480)}${lin('iv', 40, 0, 440, 0, [0, '#5d7086'], [.4, '#d5d2c6'], [.72, '#fffaf0'], [1, '#cdb890'])}
${rad('lens', cx, cy, 176, [0, '#ffffff'], [.16, '#fffbe6'], [.36, '#ffe3a0'], [.6, '#7fd4dc'], [.82, '#1d5a78'], [1, '#081c30'])}
${rad('core', cx, cy, 60, [0, '#fff'], [.5, '#fff6d0'], [1, '#ffc860', 0])}${lin('dome', 90, 0, 390, 0, [0, '#3a2110'], [.3, '#8a551d'], [.62, '#ffe9b0'], [.78, '#c98f3a'], [1, '#5a3512'])}
<linearGradient id="bm" x1="0" x2="1"><stop offset="0" stop-color="#fff3c8" stop-opacity="0"/><stop offset=".5" stop-color="#fff8e0" stop-opacity=".9"/><stop offset="1" stop-color="#fff3c8" stop-opacity="0"/></linearGradient></defs>
<ellipse cx="${cx}" cy="${cy}" rx="230" ry="220" fill="#ffd98a" opacity=".3" filter="url(#b28)"/>
<g filter="url(#rim)"><path d="M84 580L104 470H376L396 580Z" fill="url(#iv)"/><path d="M60 512H420V530H60Z" fill="url(#b1g)"/>
<path d="M112 142C120 70 180 44 ${cx} 40C300 44 360 70 368 142Z" fill="url(#dome)"/>
<path d="M${cx - 16} 44L${cx - 9} 12H${cx + 9}L${cx + 16} 44Z" fill="url(#dome)"/><circle cx="${cx}" cy="8" r="10" fill="url(#b1g)"/><path d="M92 136H388L400 160H80Z" fill="url(#b1g)"/>
<path d="M28 220C28 180 60 160 84 158L96 430C60 420 28 400 28 360Z" fill="url(#iv)"/><path d="M452 220C452 180 420 160 396 158L384 430C420 420 452 400 452 360Z" fill="url(#iv)"/></g>
${[-3, -2, -1, 0, 1, 2, 3].map(i => `<path d="M${cx + i * 40} 140C${cx + i * 38} 96 ${cx + i * 22} 58 ${cx + i * 4} 44" fill="none" stroke="#3a2110" stroke-width="2.4" opacity=".6"/>`).join('')}
${[70, 100, 130, 160, 190, 220, 250, 280, 310, 340, 370, 400].map(x => `<circle cx="${x + 5}" cy="521" r="3" fill="#4f2f12"/>`).join('')}${[118, 160, 202, 244, 286, 328].map((x, i) => `<path d="M${x} 580V552a17 17 0 0 1 34 0V580Z" fill="#0c2236"/><path d="M${x} 580V552a17 17 0 0 1 34 0V580" fill="none" stroke="#d99c42" stroke-width="2.4"/>${i === 3 ? `<path d="M${x + 4} 580V554a13 13 0 0 1 26 0V580Z" fill="#ffcf6e"/>` : ''}`).join('')}
${[[46, 'M44 214V366'], [434, 'M436 214V366']].map(([x, d]) => ST(d, '#b98a45', 3, 'opacity=".8"')).join('')}${[210, 290, 370].map(y => `<circle cx="58" cy="${y}" r="5" fill="url(#b1g)" stroke="#4f2f12"/><circle cx="422" cy="${y}" r="5" fill="url(#b1g)" stroke="#4f2f12"/>`).join('')}
<g filter="url(#rim)">${ring(cx, cy, 186, 'url(#b1g)')}</g>${ring(cx, cy, 178, 'none', 'stroke="#4f2f12" stroke-width="2"')}${ring(cx, cy, 170, 'url(#b2g)')}${ring(cx, cy, 162, '#1a0f08')}${ring(cx, cy, 160, 'url(#lens)')}
${radial(24, (i, a) => `<circle cx="${cx}" cy="${cy - 178}" r="4" fill="#ffe9b0" stroke="#4f2f12" stroke-width="1.2" transform="rotate(${a} ${cx} ${cy})"/>`)}
${prism(136, 158, 24, ['#0f3f5c', '#2f7f98', '#a8ecec'])}${prism(112, 132, 24, ['#c9f7f2', '#2f8a9c', '#5cbcc4'])}${prism(88, 108, 16, ['#fff3cf', '#ffcf7a', '#7fd4dc'])}${prism(66, 84, 16, ['#fff', '#ffe6a8', '#ffc864'])}
${[134, 110, 86, 64].map(r => ring(cx, cy, r, 'none', 'stroke="#3a2110" stroke-width="3" opacity=".75"') + ring(cx, cy, r - 1.6, 'none', 'stroke="#ffe9b0" stroke-width="1" opacity=".8"')).join('')}
${ring(cx, cy, 62, '#fff2c8')}${ring(cx, cy, 90, 'url(#core)', 'opacity=".9"')}
<path d="M${cx} ${cy - 54}C${cx + 20} ${cy - 20} ${cx + 20} ${cy + 20} ${cx} ${cy + 54}C${cx - 20} ${cy + 20} ${cx - 20} ${cy - 20} ${cx} ${cy - 54}Z" fill="#1a0c08"/><path d="M${cx} ${cy - 40}C${cx + 9} ${cy - 14} ${cx + 9} ${cy + 14} ${cx} ${cy + 40}C${cx - 9} ${cy + 14} ${cx - 9} ${cy - 14} ${cx} ${cy - 40}Z" fill="#ff8a2e"/><path d="M${cx} ${cy - 22}C${cx + 4} ${cy - 8} ${cx + 4} ${cy + 8} ${cx} ${cy + 22}C${cx - 4} ${cy + 8} ${cx - 4} ${cy - 8} ${cx} ${cy - 22}Z" fill="#fffbe6"/>
<path d="M${cx - 172} ${cy - 66}Q${cx} ${cy - 150} ${cx + 172} ${cy - 66}L${cx + 160} ${cy - 122}Q${cx} ${cy - 214} ${cx - 160} ${cy - 122}Z" fill="#060a14" opacity=".55" filter="url(#b3)" transform="translate(0 8)"/>
<path d="M${cx - 176} ${cy - 62}Q${cx} ${cy - 142} ${cx + 176} ${cy - 62}L${cx + 164} ${cy - 124}Q${cx} ${cy - 220} ${cx - 164} ${cy - 124}Z" fill="url(#dome)"/><path d="M${cx - 176} ${cy - 62}Q${cx} ${cy - 142} ${cx + 176} ${cy - 62}" fill="none" stroke="#fff3cf" stroke-width="2.6"/><path d="M${cx - 170} ${cy - 90}Q${cx} ${cy - 176} ${cx + 170} ${cy - 90}" fill="none" stroke="#4f2f12" stroke-width="2" opacity=".7"/>
${[-120, -72, -24, 24, 72, 120].map(d => `<circle cx="${cx + d}" cy="${f(cy - 134 + d * d * .0019 * 1.4)}" r="4.4" fill="#ffe9b0" stroke="#4f2f12" stroke-width="1.4"/>`).join('')}
<path d="M${cx - 150} ${cy + 86}Q${cx} ${cy + 150} ${cx + 150} ${cy + 86}L${cx + 128} ${cy + 122}Q${cx} ${cy + 214} ${cx - 128} ${cy + 122}Z" fill="url(#dome)"/><path d="M${cx - 150} ${cy + 86}Q${cx} ${cy + 150} ${cx + 150} ${cy + 86}" fill="none" stroke="#fff3cf" stroke-width="2"/>
<rect x="-10" y="${cy - 5}" width="500" height="10" fill="url(#bm)" filter="url(#b3)"/><rect x="40" y="${cy - 1.2}" width="400" height="2.4" fill="url(#bm)"/>
<path d="M${cx - 118} ${cy - 30}A122 122 0 0 1 ${cx - 40} ${cy - 112}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>`;
}

/* ------------------------------------------------------------------ Deniz: the best pilot of the other shore. Leather cap, goggles up, long scarf */
function deniz() {
  const F = face({ skin: ['#e2a878', '#c58657', '#8d5442', '#5a2f3a', '#b9604f', '#4a1f28', '#ffd9ae'] });
  const cN = S([[78, 440, 1], [100, 372], [152, 332], [204, 330, 1], [214, 388], [250, 456, 1], [164, 470]]), cF = S([[322, 326, 1], [368, 336], [396, 372], [410, 432, 1], [330, 458], [260, 460, 1], [306, 396]]);
  return `<defs>${COMMON}
${lin('cap', 130, 40, 350, 260, [0, '#1d1219'], [.42, '#4f2c22'], [.8, '#9a5f38'], [1, '#c58a54'])}${lin('hr', 150, 60, 330, 300, [0, '#0f0c14'], [.6, '#241820'], [1, '#4a3030'])}
${lin('ct', 60, 400, 430, 520, [0, '#20291f'], [.4, '#4d5a3e'], [.75, '#8b9566'], [1, '#6f7850'])}${lin('fur', 90, 420, 410, 340, [0, '#6f655c'], [.5, '#c9bba4'], [1, '#fff1d6'])}
${lin('sc', 180, 330, 340, 460, [0, '#4a1024'], [.5, '#b32a3a'], [1, '#f0705a'])}${lin('br', 0, -34, 0, 34, [0, '#ffe9b0'], [.3, '#d99c42'], [.65, '#8a551d'], [1, '#e0aa52'])}
${rad('gl', 4, 6, 34, [0, '#e8fbff'], [.3, '#86c8e8'], [.7, '#2f6a94'], [1, '#12283e'])}${lin('nk', 200, 290, 306, 370, [0, '#452338'], [.6, '#8a4f42'], [1, '#cf8f66'])}</defs>
<g filter="url(#rimS)">${P(S([[205, 268, 1], [204, 330], [186, 384], [256, 450, 1], [334, 380], [306, 342], [301, 278, 1]]), 'url(#nk)')}</g>
${P(S([[206, 282], [240, 328], [284, 328], [303, 304], [303, 342], [268, 364], [212, 334]]), '#2c1222', 'opacity=".62" filter="url(#b3)"')}
<g filter="url(#rim)">${P(S([[4, 580, 1], [16, 508], [52, 454], [108, 426], [190, 414], [256, 446, 1], [334, 412], [398, 424], [448, 456], [474, 510], [484, 580, 1]]), 'url(#ct)')}</g>
${P(S([[0, 580, 1], [16, 506], [52, 452], [108, 426], [106, 480], [132, 580, 1]]), '#0c1a20', 'opacity=".55" filter="url(#b14)"')}
${ST(S([[62, 466], [96, 514], [100, 580]], false), '#161d14', 2.4, 'opacity=".7"')}${ST(S([[430, 458], [408, 512], [406, 580]], false), '#39442c', 2.4, 'opacity=".8"')}
<g filter="url(#rim)">${P(cN, 'url(#fur)')}${P(cF, 'url(#fur)')}</g>
${[[96, 420, 82, 430], [104, 392, 88, 396], [118, 368, 104, 366], [138, 350, 126, 344], [120, 440, 112, 456], [150, 452, 146, 466], [176, 440, 174, 456], [372, 348, 384, 342], [390, 372, 404, 368], [400, 398, 416, 398], [404, 422, 418, 428], [366, 440, 372, 454], [336, 444, 340, 458]].map(([x, y, u, v]) => ST(`M${x} ${y}L${u} ${v}`, '#e9dcc2', 5, 'opacity=".75"')).join('')}
<g filter="url(#rim)">${P(S([[186, 344, 1], [222, 372], [262, 382], [306, 370], [336, 340, 1], [342, 376], [318, 408], [268, 424], [214, 414], [182, 384]]), 'url(#sc)')}${P(S([[286, 402, 1], [326, 392, 1], [350, 450], [344, 510], [372, 580, 1], [300, 580, 1], [306, 500], [298, 446]]), 'url(#sc)')}</g>
${ST(S([[194, 366], [232, 392], [276, 398], [328, 376]], false), '#5e1428', 3, 'opacity=".7"')}${ST(S([[196, 352], [232, 378], [276, 386], [326, 362]], false), '#ffb09a', 1.6, 'opacity=".6"')}${ST(S([[320, 404], [336, 456], [330, 516], [346, 580]], false), '#5e1428', 2.6, 'opacity=".6"')}
<g filter="url(#rimS)">${F.svg}</g>
${eye('n', 232, 206, 43, 19, { dir: 1, look: .2, lid: 6.4, ir: .6, iris: ['#d8f2b0', '#6f8f4a', '#22331f'] })}${eye('f', 299, 203, 30, 17.5, { dir: -1, look: .02, lid: 5.6, ir: .6, iris: ['#d8f2b0', '#6f8f4a', '#22331f'] })}
${P(B([[202, 190], [216, 180], [236, 180], [259, 188]], 2, 8.5, 5), '#150e14')}${P(B([[285, 187], [299, 178], [312, 176], [322, 181]], 5, 7.5, 1.6), '#150e14')}
${ST('M306 170L314 188', '#f3c9a4', 2.6, 'opacity=".85"')}${ST('M208 238L226 246', '#7d4138', 2, 'opacity=".5"')}
${mouth({ smile: 1.6, up: '#8d4340', lo: '#b5675a' })}
${lock([[196, 150], [186, 186], [190, 222]], 13, '#1a1118', '#6a4438')}${lock([[322, 140], [330, 168], [326, 196]], 9, '#1a1118', '#8a5a44')}${lock([[250, 122], [236, 136], [214, 146], [204, 160]], 14, '#241820', '#7a4e3c')}${lock([[262, 122], [276, 134], [296, 138]], 10, '#241820', '#8a5a44')}
<g filter="url(#rim)">${P(S([[186, 176, 1], [204, 140], [246, 122], [296, 122], [326, 146, 1], [338, 152, 1], [342, 104], [314, 56], [258, 34], [200, 44], [156, 84], [140, 144], [142, 214], [152, 268], [170, 306, 1], [190, 286], [194, 240], [184, 204]]), 'url(#cap)')}</g>
${ST(S([[258, 36], [262, 76], [268, 120]], false), '#23131a', 2.6, 'opacity=".7"')}${ST(S([[200, 46], [190, 96], [194, 146]], false), '#23131a', 2.2, 'opacity=".6"')}${ST(S([[192, 172], [210, 146], [248, 129], [296, 129], [324, 150]], false), '#e6ab74', 1.6, 'opacity=".7" stroke-dasharray="5 4"')}
${ST(S([[158, 214], [164, 256], [174, 288]], false), '#e6ab74', 1.4, 'opacity=".45" stroke-dasharray="5 4"')}${ST('M172 300C176 322 190 336 208 342', '#3a2018', 6)}<g transform="translate(176 296) scale(.22)"><circle r="33" fill="#3a2110"/><circle r="29" fill="url(#br)"/></g>
${goggles()}`;
}

/* ------------------------------------------------------------------ public */
const DRAW = { ada, mira, nazim, pusula, derin, fener, deniz };
export const CHARACTERS = {
  ada: { name: 'Ada', side: 'left', tone: '#ffcb7d', back: ['#7a4a1c', '#123848'] },
  mira: { name: 'Mira', side: 'right', tone: '#a5e2f7', back: ['#2b7ea3', '#0b2740'] },
  nazim: { name: 'Nazım Kaptan', side: 'right', tone: '#f2dcae', back: ['#5d5a4c', '#0f2438'] },
  pusula: { name: 'Pusula', side: 'right', tone: '#f0bd62', back: ['#1f7d86', '#06202e'] },
  derin: { name: 'Derin Ana', side: 'right', tone: '#c6b2ff', back: ['#4a3fa0', '#0a0a2c'] },
  deniz: { name: 'Deniz', side: 'right', tone: '#ff9f86', back: ['#7a3a34', '#0f2436'] },
  fener: { name: 'Büyük Fener', side: 'right', tone: '#ffe7ad', back: ['#a87a34', '#1a1238'] },
};
export function portraitSVG(who, { viewBox = `0 0 ${W} ${H}`, scale = 1 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${W * scale}" height="${H * scale}"><g filter="url(#paint)">${DRAW[who]()}</g></svg>`;
}
// Rasterised once per character at the size the screen needs, then reused everywhere as a plain bitmap.
const cache = {};
export function loadPortrait(who) {
  if (!DRAW[who]) return Promise.resolve('');
  return cache[who] ||= new Promise(done => {
    const need = Math.min(innerHeight * .62, 1300) * Math.min(devicePixelRatio || 1, 3) / H, scale = Math.max(1, Math.min(2.5, need));
    const src = 'data:image/svg+xml,' + encodeURIComponent(portraitSVG(who, { scale })), im = new Image();
    im.onerror = () => done(src);
    im.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        c.toBlob(b => { done(b ? URL.createObjectURL(b) : src); c.width = c.height = 0; });
      } catch { done(src); }
    };
    im.src = src;
  });
}
export function preloadPortraits() { // one after another, in idle time
  const q = Object.keys(DRAW), idle = window.requestIdleCallback || (cb => setTimeout(cb, 120));
  const step = () => { const w = q.shift(); if (w) loadPortrait(w).then(() => idle(step)); };
  idle(step);
}
// Small vector layer above the bitmap for the parts that live: eyelids and light.
const lid = (cx, cy, w, h, d, c, l = '#2a1218') => `<path d="${S([[cx + d * w * .54, cy + h * .24], [cx + d * w * .2, cy - h * .5], [cx - d * w * .3, cy - h * .56], [cx - d * w * .56, cy], [cx - d * w * .2, cy + h * .5], [cx + d * w * .3, cy + h * .5]])}" fill="${c}"/>${ST(S([[cx + d * w * .5, cy + h * .26], [cx, cy + h * .46], [cx - d * w * .6, cy + h * .06]], false), l, 4)}`;
const LIVE = {
  ada: () => `<g class="pt-blink">${lid(232, 206, 48, 27, 1, '#cf906c')}${lid(299, 203, 34, 25, -1, '#eab488')}</g>`,
  mira: () => `<g class="pt-blink">${lid(232, 206, 47, 24, 1, '#b97f68')}${lid(299, 203, 33, 22, -1, '#dca888')}</g>`,
  nazim: () => `<g class="pt-blink">${lid(238, 208, 42, 19, 1, '#a9694f')}${lid(309, 205, 30, 18, -1, '#d39a72')}</g>`,
  pusula: () => `<g class="pt-blink"><circle cx="246" cy="306" r="67" fill="#b57c33"/><path d="M179 318Q250 296 313 310" fill="none" stroke="#fff0c6" stroke-width="3"/><path d="M186 276Q250 256 306 272M180 296Q250 276 312 291M192 344Q250 330 302 340" fill="none" stroke="#5a3512" stroke-width="2" opacity=".7"/></g>`,
  deniz: () => `<g class="pt-blink">${lid(232, 206, 47, 23, 1, '#a86a48')}${lid(299, 203, 33, 21, -1, '#c98d62')}</g>`,
  derin: () => `<circle class="pt-pulse" cx="245" cy="62.500" r="22" fill="#fff" opacity=".6"/>`,
  fener: () => `<g class="pt-pulse"><ellipse cx="240" cy="292" rx="64" ry="64" fill="#fff6d8" opacity=".5"/></g>`,
};
export function createPortrait(who) {
  const el = document.createElement('div'); el.className = 'pt pt-' + who;
  if (!DRAW[who]) return el;
  const im = new Image(); im.alt = T(CHARACTERS[who].name); im.draggable = false; im.decoding = 'async';
  el.ready = loadPortrait(who).then(u => { im.src = u; return im.decode ? im.decode().catch(() => {}) : 0; }).then(() => el.classList.add('on'));
  el.append(im); el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${LIVE[who]()}</svg>`);
  return el;
}
