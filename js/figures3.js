// Original diagrams for Unit 3, drawn as SVG. Same rules as figures.js: num=true replaces names with numbers.
{
const { T, N, L, svg, range } = window.FIGKIT, FIG = window.FIG;
const E = (x, y, s, o = '') => `<text x="${x}" y="${y}" class="en ${o}">${s}</text>`;
const B = 'class="b"';
const arrow = (x1, y1, x2, y2, c = 'move') => { const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${(x2 - 9 * Math.cos(a + d)).toFixed(1)} ${(y2 - 9 * Math.sin(a + d)).toFixed(1)}`; return `<path class="${c}" d="M${x1} ${y1}L${x2} ${y2}M${p(.6)}L${x2} ${y2}L${p(-.6)}"/>`; };
const leaf = (x, y, r, s = 1) => `<path class="leafg" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0C10 -16 34 -18 50 0C34 18 10 16 0 0z"/>`;
const ion = (x, y, c, t) => `<circle class="${c}" cx="${x}" cy="${y}" r="11"/>` + E(x, y + 4, t, 'ion');

/* whole plant: water goes up in xylem, sugar goes both ways in phloem */
FIG.plant = (_, num = false) => svg(360, 300, 'نبات تظهر فيه حركة الماء في الخشب وحركة السكّر في اللحاء',
  '<rect class="soil" x="0" y="206" width="360" height="94"/><path class="stem" d="M180 60V210"/><path class="rootl" d="M180 206V284M180 222Q150 236 120 280M180 222Q212 236 244 280M180 240Q160 256 152 288M180 240Q204 256 210 288"/>'
  + [[180, 150, -24], [180, 110, -32], [180, 74, -48]].map(([x, y, r]) => leaf(x, y, r, 1.5) + leaf(x, y, 180 - r, 1.5)).join('')
  + '<ellipse class="tuber" cx="246" cy="276" rx="24" ry="14"/><circle class="flower" cx="180" cy="48" r="13"/>'
  + arrow(172, 274, 172, 92, 'w-ar') + arrow(188, 96, 188, 196, 's-ar') + arrow(190, 222, 226, 264, 's-ar') + arrow(188, 90, 184, 64, 's-ar')
  + (num ? L(60, 200, 168, 180) + N(48, 200, 1) + L(300, 170, 194, 170) + N(313, 170, 2) : T(62, 182, 'الماء والمعادن', B) + T(62, 201, 'في الخشب') + L(104, 190, 168, 184) + T(302, 166, 'السكّر', B) + T(302, 185, 'في اللحاء') + L(272, 170, 194, 170)));

/* cross sections: leaf, stem, root of a dicot */
const vb = (x, y, a = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path class="phl" d="M-11 0A11 13 0 0 1 11 0z"/><path class="xyl" d="M-11 0A11 13 0 0 0 11 0z"/></g>`;
const rstar = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle class="endo" r="27"/><circle class="pith" r="23"/>${[45, 135, 225, 315].map(a => `<circle class="phl" cx="${14.5 * Math.cos(a * Math.PI / 180)}" cy="${14.5 * Math.sin(a * Math.PI / 180)}" r="5.5"/>`).join('')}<path class="xyl" d="M0 -21L5 -5L21 0L5 5L0 21L-5 5L-21 0L-5 -5z"/></g>`;
FIG.bundle = (v = 0, num = false) => {
  const lf = `<path class="epi" d="M8 62Q60 40 112 62V122Q86 128 60 140Q34 128 8 122z"/><path class="meso" d="M13 66Q60 46 107 66V118Q84 124 60 134Q36 124 13 118z"/>${range(9).map(i => `<rect class="pali" x="${16 + i * 10}" y="${62 - Math.sin((i + .5) / 9 * Math.PI) * 8}" width="7" height="20" rx="3"/>`).join('')}${[[24, 100], [36, 110], [22, 114], [92, 102], [98, 114], [84, 114]].map(([x, y]) => `<circle class="pali" cx="${x}" cy="${y}" r="5"/>`).join('')}<g transform="translate(60 102)"><circle class="endo" r="17"/><path class="xyl" d="M-13 0A13 13 0 0 1 13 0z"/><path class="phl" d="M-13 0A13 13 0 0 0 13 0z"/></g>`;
  const st = '<circle class="epi" cx="180" cy="96" r="54"/><circle class="pith" cx="180" cy="96" r="48"/>' + range(8).map(i => { const a = i * 45; return vb(180 + 34 * Math.sin(a * Math.PI / 180), 96 - 34 * Math.cos(a * Math.PI / 180), a, .78); }).join('');
  const rt = '<circle class="epi" cx="300" cy="96" r="54"/><circle class="pith" cx="300" cy="96" r="48"/>' + rstar(300, 96);
  const key = num ? '' : `<rect class="xyl" x="300" y="196" width="16" height="16" rx="3"/>` + T(274, 209, 'خشب') + '<rect class="phl" x="214" y="196" width="16" height="16" rx="3"/>' + T(190, 209, 'لحاء') + '<rect class="endo" x="128" y="196" width="16" height="16" rx="3"/>' + T(76, 209, 'البشرة الداخلية');
  const names = num ? ['A', 'B', 'C'].map((c, i) => E(60 + i * 120, 176, c, 'b')).join('') : T(60, 176, 'الورقة', B) + T(180, 176, 'الساق', B) + T(300, 176, 'الجذر', B);
  const pt = v === 2 ? L(300, 32, 300, 88) + N(300, 20, 1) + L(344, 42, 311, 86) + N(346, 30, 2) + L(254, 42, 281, 78) + N(252, 30, 3) : '';
  return svg(360, num ? 190 : 222, 'ثلاثة مقاطع عرضية في نبات ذي فلقتين', lf + st + rt + names + key + pt);
};

/* vessel and tracheid */
FIG.xyl = (_, num = false) => {
  const pits = (x, ys) => ys.map(y => `<ellipse class="pit" cx="${x}" cy="${y}" rx="4" ry="6"/>`).join('');
  const rings = (x1, x2, ys) => ys.map(y => `<path class="ligr" d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 9} ${x2} ${y}"/>`).join('');
  const b = '<path class="xwall" d="M222 20H278V196H222z"/><path class="xin" d="M229 20H271V196H229z"/><path class="xwall" d="M222 104h10v8h-10zM268 104h10v8h-10z"/>' + rings(229, 271, [34, 62, 90, 126, 154, 182]) + pits(225.5, [48, 78, 140, 168]) + pits(274.5, [48, 78, 140, 168])
    + '<path class="xwall" d="M90 12L108 44V170L90 204L72 170V44z"/><path class="xin" d="M90 26L102 48V166L90 190L78 166V48z"/><path class="xwall" d="M126 70L144 102V212H108V102z"/><path class="xin" d="M126 84L138 106V212H114V106z"/>' + pits(75, [60, 84, 108, 132, 156]) + pits(105, [60, 84]) + pits(111, [126, 148, 170]) + pits(141, [120, 146, 172, 198])
    + arrow(250, 176, 250, 34, 'w-ar') + arrow(90, 160, 90, 62, 'w-ar');
  return svg(360, 244, 'وعاء خشبي وقصيبات', b + (num ? N(326, 78, 1) + L(313, 78, 278, 78) + N(326, 154, 2) + L(313, 154, 268, 158) + N(326, 20, 3) + L(313, 20, 262, 24) + N(28, 22, 4) + L(41, 22, 86, 20) + E(250, 226, 'A', 'b') + E(106, 236, 'B', 'b')
    : T(326, 82, 'نُقَر') + L(308, 78, 278, 78) + T(326, 158, 'لجنين') + L(304, 154, 268, 158) + T(322, 20, 'نهاية') + T(322, 38, 'مفتوحة') + L(296, 22, 262, 24) + T(30, 22, 'نهاية') + T(30, 40, 'مدبّبة') + L(54, 24, 86, 20) + T(250, 220, 'وعاء خشبي', B) + T(106, 234, 'قصيبات', B)));
};

/* water from the soil to the xylem by two routes. v: 1 shows only the closed wall route, 2 only the other */
FIG.paths = (v = 0, num = false) => {
  const cell = (x, y, w, h, c = '') => `<rect class="cw ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><rect class="cyt" x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="6"/>`;
  const pd = (x, y) => `<rect class="pdm" x="${x - 8}" y="${y - 5}" width="16" height="10"/>`;
  let b = '<rect class="soil2" x="0" y="20" width="74" height="196"/>' + [[16, 40, 9], [44, 62, 7], [20, 86, 8], [18, 186, 9], [48, 200, 8], [40, 178, 6]].map(([x, y, r]) => `<circle class="grain" cx="${x}" cy="${y}" r="${r}"/>`).join('')
    + cell(74, 20, 56, 64) + '<path class="cw" d="M14 110H66Q74 110 74 92Q74 86 83 86H121Q130 86 130 95V141Q130 150 121 150H83Q74 150 74 144Q74 130 66 130H14Q4 130 4 120T14 110z"/><path class="cyt" d="M15 115H70Q80 113 80 98Q80 92 86 92H118Q124 92 124 98V138Q124 144 118 144H86Q80 144 80 138Q80 127 70 125H15Q9 125 9 120T15 115z"/>' + cell(74, 152, 56, 64)
    + cell(132, 20, 64, 64) + cell(132, 86, 64, 64) + cell(132, 152, 64, 64) + cell(198, 20, 54, 64, 'en-c') + cell(198, 86, 54, 64, 'en-c') + cell(198, 152, 54, 64, 'en-c')
    + '<rect class="casp" x="217" y="78" width="16" height="14"/><rect class="casp" x="217" y="144" width="16" height="14"/><rect class="xwall" x="272" y="20" width="62" height="196" rx="4"/><rect class="xin" x="280" y="20" width="46" height="196"/>' + [131, 197].map(x => pd(x, 118)).join('') + arrow(303, 190, 303, 40, 'w-ar');
  if (v !== 2) b += '<path class="apo" d="M4 104H66Q70 88 74 85H212"/>' + `<path class="apo" d="M204 78l14 14M218 78l-14 14"/>`;
  if (v !== 1) b += '<path class="sym" d="M10 120H290m-10 -7l10 7l-10 7"/>';
  if (num) b += (v !== 2 ? N(34, 87, 1) : '') + (v !== 1 ? N(34, 146, 2) : '') + L(225, 232, 225, 152) + N(225, 244, 3) + L(303, 232, 303, 200) + N(303, 244, 4) + L(131, 232, 131, 126) + N(131, 244, 5);
  else b += T(38, 14, 'التربة') + T(103, 14, 'البشرة') + T(164, 14, 'القشرة') + T(225, 14, 'الداخلية') + T(303, 14, 'الخشب', B) + L(225, 226, 225, 152) + T(238, 240, 'شريط كاسبر', B) + '<path class="apo" d="M338 262h-22"/>' + T(252, 267, 'الممرّ الخارج خلوي') + '<path class="sym" d="M166 262h-22"/>' + T(74, 267, 'الممرّ الخلوي جماعي') + L(131, 226, 131, 126) + T(112, 240, 'روابط بلازمية');
  return svg(360, num ? 260 : 276, 'خلايا الجذر من الشعيرة الجذرية إلى الخشب ومساران للماء', b);
};

/* a stoma: o from 0 (closed) to 1 (open) */
const guard = (cx, cy, o, s = 1) => { const g = 15 * o, w = 24 + 3 * o; return `<g transform="translate(${cx} ${cy}) scale(${s})"><path class="guard" d="M0 -50C${-w - g - 12} -50 ${-w - g - 12} 50 0 50C${-g * 1.35} 24 ${-g * 1.35} -24 0 -50z"/><path class="guard" d="M0 -50C${w + g + 12} -50 ${w + g + 12} 50 0 50C${g * 1.35} 24 ${g * 1.35} -24 0 -50z"/>${[-1, 1].map(k => `<ellipse class="vac" cx="${k * (g + 11 + o * 1)}" cy="0" rx="${4.5 + 3 * o}" ry="${15 + 9 * o}"/><circle class="gnuc" cx="${k * (g * .75 + 9)}" cy="-31" r="4"/>`).join('')}</g>`; };
FIG.stoma = (_, num = false) => svg(360, 184, 'ثغر مفتوح وثغر مغلق', '<rect class="epis" x="186" y="10" width="166" height="126" rx="14"/><rect class="epis" x="8" y="10" width="166" height="126" rx="14"/>' + guard(269, 73, 1) + guard(91, 73, 0)
  + (num ? L(222, 30, 240, 52) + N(212, 24, 1) + L(330, 112, 272, 76) + N(338, 122, 2) + E(269, 162, 'A', 'b') + E(91, 162, 'B', 'b') : T(269, 157, 'الثغر مفتوح (نهارًا)', B) + T(91, 157, 'الثغر مغلق (ليلًا)', B) + T(269, 178, 'خلايا ممتلئة') + T(91, 178, 'خلايا مترهّلة')));

/* how a guard cell opens: steps 0 pump, 1 ions enter, 2 water enters, 3 night */
FIG.guard = (s = 0, num = false) => {
  const pump = (x, on) => `<path class="pumpc ${on ? '' : 'idle'}" d="M${x - 14} 88q14 9 28 0v44q-14 -9 -28 0z"/>`;
  let b = '<rect class="outs" x="0" y="0" width="224" height="102"/><rect class="ins" x="0" y="118" width="224" height="102"/><rect class="memb" x="0" y="100" width="224" height="20"/>' + pump(46, s < 3) + '<rect class="chan" x="102" y="92" width="26" height="36" rx="7"/><rect class="chan" x="168" y="92" width="26" height="36" rx="7"/>';
  const H = [[22, 46], [54, 44], [78, 66]];
  if (s < 3) b += H.slice(0, s === 0 ? 3 : 3).map(p => ion(...p, 'hplus', 'H⁺')).join('');
  if (s === 0) b += arrow(46, 156, 46, 62, 'push') + ion(46, 178, 'hplus', 'H⁺') + (num ? '' : `<g class="atp"><rect x="70" y="146" width="42" height="24" rx="12"/><text x="91" y="163">ATP</text></g>`) + ion(115, 40, 'kpl', 'K⁺') + ion(181, 40, 'clm', 'Cl⁻') + ion(150, 62, 'kpl', 'K⁺');
  if (s === 1) b += arrow(115, 56, 115, 156, 'push') + arrow(181, 56, 181, 156, 'push') + ion(115, 36, 'kpl', 'K⁺') + ion(181, 36, 'clm', 'Cl⁻') + ion(115, 180, 'kpl', 'K⁺') + ion(181, 180, 'clm', 'Cl⁻') + ion(148, 196, 'kpl', 'K⁺');
  if (s === 2) b += [[96, 190, 'kpl', 'K⁺'], [130, 168, 'kpl', 'K⁺'], [160, 192, 'clm', 'Cl⁻'], [196, 172, 'clm', 'Cl⁻'], [30, 190, 'kpl', 'K⁺']].map(a => ion(...a)).join('') + arrow(148, 48, 148, 148, 'w-ar') + E(150, 38, 'H₂O', 'b');
  if (s === 3) b += arrow(115, 158, 115, 56, 'push') + arrow(181, 158, 181, 56, 'push') + arrow(148, 158, 148, 62, 'w-ar') + ion(115, 178, 'kpl', 'K⁺') + ion(181, 178, 'clm', 'Cl⁻') + ion(115, 36, 'kpl', 'K⁺') + ion(181, 36, 'clm', 'Cl⁻') + E(148, 48, 'H₂O', 'b') + ion(30, 170, 'hplus', 'H⁺') + ion(30, 40, 'hplus', 'H⁺');
  const o = [.25, .5, 1, 0][s];
  return svg(360, 224, 'غشاء خلية حارسة وشكل الثغر', b + `<rect class="epis" x="236" y="30" width="118" height="136" rx="14"/>` + guard(295, 98, o, .95) + (num ? N(46, 110, 1) : T(112, 16, 'خارج الخلية الحارسة') + T(64, 214, 'داخل الخلية') + T(295, 190, s === 3 ? 'ليلًا: يُغلق' : s === 2 ? 'الثغر مفتوح' : 'نهارًا: يبدأ الفتح', B)));
};

/* water potential from soil to air */
FIG.psi = (_, num = false) => {
  const rows = [['الهواء الجاف', '−100', 24], ['الأوراق', '−1.1', 82], ['الساق', '−0.6', 140], ['الجذور', '−0.2', 198]];
  return svg(360, 236, 'جهد الماء من الجذور إلى الهواء', '<rect class="soil" x="0" y="206" width="150" height="30"/><path class="stem" d="M74 74V208"/><path class="rootl" d="M74 206v24M74 210q-16 6 -26 20M74 210q16 6 26 20"/>' + leaf(74, 128, -26, 1.1) + leaf(74, 128, 206, 1.1) + leaf(74, 92, -40, 1.1) + leaf(74, 92, 220, 1.1) + leaf(74, 78, -90, .8)
    + rows.map(([t, v, y], i) => `<rect class="psi p${i}" x="168" y="${y - 20}" width="186" height="40" rx="10"/>` + (num ? N(330, y, 4 - i) : T(302, y + 5, t, B)) + (num ? '' : E(216, y + 5, v + ' MPa', 'b'))).join('') + arrow(159, 214, 159, 10, 'w-ar'));
};

/* three contributions to water potential; v picks one: 1 pressure, 2 osmosis, 3 capillary */
FIG.tubes = (v = 0, num = false) => {
  const cap = x => `<path class="wat" d="M${x} 92H${x + 96}V134Q${x + 96} 142 ${x + 88} 142H${x + 8}Q${x} 142 ${x} 134z"/><rect class="wat" x="${x + 42}" y="48" width="12" height="60"/><path class="glass" d="M${x} 74V134Q${x} 142 ${x + 8} 142H${x + 88}Q${x + 96} 142 ${x + 96} 134V74M${x + 42} 24V112M${x + 54} 24V112"/>` + arrow(x + 48, 104, x + 48, 56, 'flow3');
  const ut = x => `<path class="wat" d="M${x + 6} 50V92A42 42 0 0 0 ${x + 90} 92V50H${x + 62}V92A14 14 0 0 1 ${x + 34} 92V50z"/><path class="glass" d="M${x + 6} 24V92A42 42 0 0 0 ${x + 90} 92V24M${x + 34} 24V92A14 14 0 0 0 ${x + 62} 92V24"/><line class="memd" x1="${x + 48}" y1="106" x2="${x + 48}" y2="134"/>` + [[70, 62], [82, 70], [72, 80], [84, 90], [70, 100], [80, 108], [62, 112], [74, 92], [66, 74], [84, 56], [58, 122], [68, 120]].map(([a, c]) => `<circle class="solu" cx="${x + a}" cy="${c}" r="3"/>`).join('') + [[18, 66], [26, 88], [22, 108]].map(([a, c]) => `<circle class="solu" cx="${x + a}" cy="${c}" r="3"/>`).join('') + arrow(x + 26, 122, x + 68, 122, 'flow3');
  const hy = x => `<path class="wat" d="M${x} 56H${x + 34}V120H${x + 62}V90H${x + 96}V142H${x}z"/><path class="glass" d="M${x} 30V142H${x + 96}V30M${x + 34} 30V120H${x + 62}V30"/>` + arrow(x + 32, 131, x + 66, 131, 'flow3') + [[x + 17, 20, -50], [x + 79, 20, 50]].map(([a, c, r]) => `<circle class="dial" cx="${a}" cy="${c}" r="13"/><line class="needle" x1="${a}" y1="${c}" x2="${a + 9 * Math.sin(-r * Math.PI / 180)}" y2="${c - 9 * Math.cos(r * Math.PI / 180)}"/>`).join('');
  if (v) return svg(200, 160, 'حركة الماء بين وعاءين', [hy, ut, cap][v - 1](52));
  return svg(360, 190, 'ثلاثة عوامل تؤثّر في جهد الماء', cap(252) + ut(132) + hy(12) + (num ? N(300, 170, 3) + N(180, 170, 2) + N(60, 170, 1) : T(300, 166, 'الخاصية', B) + T(300, 184, 'الشعرية', B) + T(180, 166, 'الخاصية', B) + T(180, 184, 'الأسموزية', B) + T(60, 166, 'الضغط', B) + T(60, 184, 'الهيدروستاتيكي', B)));
};

/* drops on two surfaces */
FIG.drop = (_, num = false) => svg(360, 128, 'قطرة ماء على سطح قطبي وأخرى على سطح غير قطبي',
  '<path class="wat" d="M206 78Q222 50 266 50T326 78z"/><path class="ground" d="M192 78H340"/><path class="lead" d="M206 78L238 50M232 78A26 26 0 0 0 225 61"/><path class="wat" d="M68 78C36 54 58 18 92 18S148 54 116 78z"/><path class="ground" d="M20 78H168"/><path class="lead" d="M68 78L46 48M92 78A24 24 0 0 0 52 58"/>'
  + (num ? E(266, 112, 'A', 'b') + E(92, 112, 'B', 'b') : T(266, 102, 'سطح قطبي محبّ للماء', B) + T(266, 121, 'زاوية أصغر من 90°') + T(92, 102, 'سطح غير قطبي (شمع)', B) + T(92, 121, 'زاوية أكبر من 90°')));

/* cohesion and tension, four steps from leaf to soil */
FIG.rise = (s = 0, num = false) => {
  const on = (i, c) => num || s === i ? c : c + ' dim', drops = [[232, 30], [248, 18], [262, 36], [276, 22], [290, 40]];
  return svg(360, 300, 'عمود الماء من الجذور إلى الأوراق', '<rect class="soil" x="0" y="234" width="360" height="66"/><path class="trunk" d="M166 250V92Q166 70 140 60L146 50Q170 58 180 74Q190 58 214 50L220 60Q194 70 194 92V250z"/><path class="rootl big" d="M180 246v46M176 246Q150 256 130 288M184 246Q210 256 232 288"/>'
    + leaf(146, 56, 200, 1.5) + leaf(142, 60, 168, 1.3) + leaf(214, 56, -20, 1.5) + leaf(218, 60, 12, 1.3) + leaf(180, 74, -90, 1.3)
    + range(9).map(i => `<circle class="${on(2, 'mol')}" cx="180" cy="${104 + i * 16}" r="6.5"/>`).join('') + range(8).map(i => `<line class="${on(2, 'hb')}" x1="180" y1="${110.5 + i * 16}" x2="180" y2="${113.5 + i * 16}"/>`).join('')
    + drops.map(([x, y]) => `<circle class="${on(0, 'mol')}" cx="${x + 18}" cy="${y}" r="4"/>`).join('') + `<g class="${on(0, '')}">${arrow(272, 52, 296, 14, 'w-ar')}</g><g class="${on(1, '')}">${arrow(180, 96, 212, 62, 'w-ar')}</g><g class="${on(3, '')}">${arrow(96, 270, 140, 270, 'w-ar') + arrow(262, 270, 220, 270, 'w-ar')}</g>`
    + (num ? N(326, 30, 1) + N(216, 150, 2) + L(203, 150, 188, 150) + N(72, 270, 3) : [[40, 38, '−15 atm'], [40, 92, '−10 atm'], [40, 166, '−5 atm'], [40, 262, '+1 atm']].map(([x, y, t]) => `<rect class="plate" x="${x - 34}" y="${y - 17}" width="68" height="26" rx="8"/>` + E(x, y + 1, t, 'b')).join('') + T(284, 148, ['تبخّر', 'شدّ', 'تماسك وتلاصق', 'أسموزية'][s], 'class="b big-t"')));
};

/* environment graphs: v 1 temperature, 2 wind, 3 humidity; 0 all */
const G = { 1: 'M0 76C14 26 34 20 52 20H92', 2: 'M4 76C12 56 24 50 34 44L92 8', 3: 'M0 12C34 18 46 74 84 76H92' };
const gr = (x, y, k, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="axis" d="M0 0V76H96"/><path class="gline" d="${G[k]}"/></g>`;
FIG.graphs = (v = 0, num = false) => v
  ? svg(360, 200, 'رسم بياني لمعدّل النتح', gr(92, 16, v, 1.9) + '<text class="ax" transform="translate(74 90) rotate(-90)">معدّل النتح</text>' + T(184, 188, num ? 'العامل س' : ['', 'درجة الحرارة', 'سرعة الرياح', 'الرطوبة'][v], B))
  : svg(360, 138, 'ثلاثة رسوم بيانية لمعدّل النتح', gr(256, 14, 1) + gr(140, 14, 2) + gr(24, 14, 3) + [[304, 1, 'الحرارة'], [188, 2, 'الرياح'], [72, 3, 'الرطوبة']].map(([x, n, t]) => num ? N(x, 114, n) : T(x, 112, t, B)).join('') + '<text class="ax" transform="translate(14 54) rotate(-90)">النتح</text>');

/* home page: humidity from 0 to 1 changes the rate */
FIG.humid = (c = .3) => { const r = 1 / (1 + Math.exp((c - .5) * 9)), lo = 1 / (1 + Math.exp(4.5)), hi = 1 / (1 + Math.exp(-4.5)), k = (r - lo) / (hi - lo), X = x => 50 + x * 170, Y = y => 196 - y * 150;
  const f = x => (1 / (1 + Math.exp((x - .5) * 9)) - lo) / (hi - lo), out = Math.round(k * 9);
  return svg(360, 240, `معدّل النتح عند رطوبة ${Math.round(c * 100)}%`, `<path class="axis" d="M50 34V196H228"/><path class="gline" d="${range(41).map(i => `${i ? 'L' : 'M'}${X(i / 40).toFixed(1)} ${Y(f(i / 40)).toFixed(1)}`).join('')}"/><path class="lead" stroke-dasharray="4 4" d="M${X(c)} 196V${Y(k)}H50"/><circle class="pt" cx="${X(c)}" cy="${Y(k)}" r="7"/><text class="ax" transform="translate(34 116) rotate(-90)">معدّل النتح</text>` + T(138, 220, 'رطوبة الهواء')
    + '<rect class="epis" x="244" y="104" width="108" height="116" rx="14"/>' + guard(298, 162, 1, .9) + range(out).map(i => `<circle class="mol" cx="${264 + (i * 29) % 72}" cy="${88 - (i * 17) % 66}" r="5"/>`).join('') + (out ? arrow(298, 148, 298, 98, 'w-ar') : '')); };

/* phloem */
FIG.phl = (_, num = false) => svg(360, 268, 'أنبوب غربالي وخلية مرافقة',
  '<rect class="swall" x="176" y="10" width="76" height="248" rx="6"/><rect class="sieve" x="183" y="10" width="62" height="248"/>' + [88, 180].map(y => `<rect class="plate2" x="176" y="${y - 6}" width="76" height="12"/>` + range(6).map(i => `<rect class="hole" x="${185 + i * 10}" y="${y - 6}" width="5" height="12"/>`).join('')).join('')
  + '<rect class="swall" x="118" y="92" width="54" height="86" rx="10"/><rect class="comp" x="124" y="98" width="42" height="74" rx="7"/><circle class="gnuc" cx="145" cy="118" r="10"/>' + [[138, 142, 20], [152, 156, -20], [136, 162, 10]].map(([x, y, r]) => `<ellipse class="mito" cx="${x}" cy="${y}" rx="9" ry="5" transform="rotate(${r} ${x} ${y})"/>`).join('')
  + '<rect class="swall" x="118" y="6" width="54" height="80" rx="10"/><rect class="comp" x="124" y="12" width="42" height="68" rx="7"/><circle class="gnuc" cx="145" cy="30" r="10"/>' + [[138, 54, 20], [152, 66, -20]].map(([x, y, r]) => `<ellipse class="mito" cx="${x}" cy="${y}" rx="9" ry="5" transform="rotate(${r} ${x} ${y})"/>`).join('') + [112, 134, 156].map(y => `<rect class="pdm" x="164" y="${y}" width="22" height="5"/>`).join('')
  + [[200, 30], [222, 46], [206, 62], [228, 20], [198, 110], [224, 126], [208, 150], [230, 158], [200, 210], [220, 226], [232, 204]].map(([x, y]) => `<circle class="sug" cx="${x}" cy="${y}" r="3.6"/>`).join('') + arrow(214, 102, 214, 168, 's-ar')
  + (num ? N(318, 88, 1) + L(305, 88, 246, 88) + N(318, 220, 2) + L(305, 220, 240, 220) + N(52, 150, 3) + L(65, 150, 126, 150) + N(52, 210, 4) + L(63, 203, 172, 160) + N(52, 96, 5) + L(64, 99, 136, 116)
    : T(310, 84, 'صفيحة', B) + T(310, 102, 'غربالية', B) + L(280, 88, 246, 88) + T(310, 216, 'أنبوب', B) + T(310, 234, 'غربالي', B) + L(284, 220, 240, 220) + T(50, 146, 'خلية', B) + T(50, 164, 'مرافقة', B) + L(76, 150, 126, 150) + T(54, 216, 'روابط بلازمية') + L(100, 206, 172, 160) + T(50, 84, 'نواة') + L(68, 84, 136, 112)));

/* active loading */
FIG.pump = (_, num = false) => {
  const s = (x, y) => `<path class="sug" d="M${x} ${y - 8}l8 6l-3 9h-10l-3 -9z"/>`;
  return svg(360, 262, 'مضخّة بروتونات وناقل مرافق في غشاء خلية لحاء', '<rect class="outs" x="0" y="0" width="360" height="118"/><rect class="comp2" x="0" y="140" width="360" height="122"/><rect class="memb" x="0" y="116" width="360" height="26"/><path class="pumpc" d="M70 100q24 12 48 0v58q-24 -12 -48 0z"/><path class="cotr" d="M218 100h26v58h-26zM252 100h26v58h-26z"/>'
    + [[30, 30], [62, 54], [120, 34], [160, 62], [196, 30], [150, 24]].map(p => ion(...p, 'hplus', 'H⁺')).join('') + arrow(94, 196, 94, 76, 'push') + ion(94, 214, 'hplus', 'H⁺') + arrow(231, 62, 231, 196, 'push') + ion(231, 46, 'hplus', 'H⁺') + ion(231, 214, 'hplus', 'H⁺')
    + [[300, 50], [330, 32], [278, 34], [300, 190], [326, 208], [270, 216], [340, 182], [300, 226], [320, 234]].map(p => s(...p)).join('') + arrow(266, 62, 266, 190, 's-ar')
    + (num ? N(94, 129, 1) + N(298, 129, 2) + L(326, 84, 302, 58) + N(334, 94, 3) + E(150, 206, 'X', 'b') : T(150, 134, 'ATPase', 'class="en b"') + `<g class="atp"><rect x="18" y="186" width="42" height="24" rx="12"/><text x="39" y="203">ATP</text></g>` + T(316, 134, 'ناقل مرافق', B) + T(324, 76, 'سكروز') + T(168, 92, 'الممرّ الخارج خلوي', 'class="sub"') + T(150, 250, 'داخل خلية اللحاء', B)));
};

/* pressure flow, five steps */
FIG.flow = (s = 0, num = false) => {
  const c = (i, x) => num || s === i ? x : `<g class="dim">${x}</g>`;
  const sug = [...range(13).map(i => [176 + (i * 17) % 44, 24 + i * 9]), ...range(6).map(i => [178 + (i * 19) % 42, 156 + i * 19])];
  return svg(360, 300, 'حركة العصارة من المصدر إلى المصبّ وعودة الماء في الخشب', '<rect class="xwall" x="56" y="8" width="56" height="268" rx="5"/><rect class="xin" x="63" y="8" width="42" height="268"/><rect class="swall" x="166" y="8" width="62" height="268" rx="5"/><rect class="sieve" x="173" y="8" width="48" height="268"/>' + [98, 188].map(y => `<rect class="plate2" x="166" y="${y - 4}" width="62" height="8"/>` + range(5).map(i => `<rect class="hole" x="${175 + i * 10}" y="${y - 4}" width="5" height="8"/>`).join('')).join('')
    + sug.map(([x, y]) => `<circle class="sug" cx="${x}" cy="${y}" r="3.4"/>`).join('') + '<rect class="srcc" x="258" y="20" width="76" height="62" rx="16"/><rect class="snkc" x="258" y="206" width="76" height="62" rx="16"/>' + [[276, 40], [300, 34], [318, 50], [288, 62], [310, 68], [276, 226], [302, 246]].map(([x, y]) => `<circle class="sug" cx="${x}" cy="${y}" r="3.4"/>`).join('')
    + c(0, arrow(262, 52, 212, 52, 's-ar')) + c(1, arrow(92, 40, 186, 40, 'w-ar')) + c(2, arrow(197, 74, 197, 226, 's-ar')) + c(3, arrow(212, 238, 264, 238, 's-ar')) + c(4, arrow(186, 252, 92, 252, 'w-ar')) + '<g>' + arrow(84, 232, 84, 66, 'w-ar') + '</g>'
    + (num ? N(296, 104, 1) + N(139, 24, 2) + N(139, 144, 3) + L(152, 144, 192, 144) + N(296, 188, 4) + N(30, 144, 5) + L(43, 144, 78, 144) : T(296, 102, 'المصدر', B) + T(296, 196, 'المصبّ', B) + T(84, 294, 'الخشب', B) + T(197, 294, 'اللحاء', B)));
};

/* potometer */
FIG.poto = (_, num = false) => svg(360, 212, 'مقياس النتح', '<path class="wat" d="M258 92h28v62H286V168H52V154H150V60h28v94H258z"/><path class="glass" d="M258 84v70H178V34M286 84v84H52M52 154H150V34"/><rect class="bung" x="254" y="78" width="36" height="14" rx="3"/><path class="stem" d="M272 124V26"/>' + leaf(272, 66, -24, .9) + leaf(272, 66, 204, .9) + leaf(272, 44, -36, .9) + leaf(272, 44, 216, .9)
  + '<ellipse class="bub" cx="104" cy="161" rx="10" ry="5.5"/><rect class="ruler" x="52" y="176" width="100" height="20" rx="3"/>' + range(10).map(i => `<line class="lead" x1="${60 + i * 9}" y1="176" x2="${60 + i * 9}" y2="${i % 5 ? 182 : 187}"/>`).join('') + arrow(66, 132, 104, 132, 'w-ar')
  + (num ? N(104, 110, 1) + L(104, 123, 104, 154) + N(194, 24, 2) + L(184, 32, 166, 52) + N(198, 188, 3) + L(185, 188, 152, 187) : T(84, 112, 'فقاعة هواء', B) + T(198, 28, 'خزّان ماء') + T(196, 192, 'مسطرة') + T(330, 46, 'ساق') + T(330, 64, 'مورقة')));

Object.assign(FIG.STEPS, {
  guard: [['الضوء يشغّل المضخّة', 'تحفز مستقبلات الضوء **الفوتوتروبين** ضخّ أيونات {H⁺} إلى خارج الخلية الحارسة بالنقل النشط ({ATP})، فيصبح السيتوسول أكثر سالبية.'],
    ['تدخل الأيونات', 'تدخل أيونات {K⁺} لإعادة الاتزان الكهروكيميائي، وتجذب معها أيونات {Cl⁻}. يزيد تركيز الملح في السيتوسول.'],
    ['يدخل الماء فيُفتح الثغر', 'يتدفّق الماء إلى السيتوسول بالخاصية الأسموزية، فتمتلئ الخليتان الحارستان ويُفتح الثغر.'],
    ['في الليل يُغلق', 'يتوقّف الضخّ النشط، وتعود الأيونات إلى التوازن، ويخرج الماء. تصبح الخلايا مترهّلة ويُغلق الثغر.']],
  rise: [['يتبخّر الماء من الورقة', 'تسخّن الشمس الطبقة الرقيقة من الماء على خلايا النسيج المتوسّط، فيتبخّر الماء ويخرج البخار من الثغور المفتوحة.'],
    ['يتولّد الشدّ', 'يتقعّر سطح الماء المتبقّي، فيُحدث التوتّر السطحي ضغطًا سلبيًّا (شدًّا) يسحب الماء من الخشب إلى الورقة.'],
    ['يصعد العمود كله', 'ينتقل الشدّ إلى الأسفل لأنّ عمود الماء متصل: **التماسك** يربط جزيئات الماء معًا، و**التلاصق** يربطها بجدار الوعاء.'],
    ['يدخل ماء جديد', 'يدخل ماء التربة إلى الشعيرات الجذرية بالخاصية الأسموزية، لأنّ جهد الماء فيها أقل.']],
  flow: [['التحميل', 'يُحمَّل السكّر بالنقل النشط في الأنبوب الغربالي عند المصدر، فيقلّ جهد الماء فيه. {Loading}'],
    ['يدخل الماء', 'يتدفّق الماء من الخشب إلى الأنبوب الغربالي بالخاصية الأسموزية.'],
    ['نقل الغذاء', 'يرتفع الضغط الهيدروستاتيكي قرب المصدر، فيدفع العصارة نحو الضغط الأقل، نزولًا أو صعودًا. {Translocation}'],
    ['التفريغ', 'ينقل النقل النشط السكّر إلى خلايا المصبّ، فيقلّ تركيزه في العصارة ويرتفع جهد الماء فيها. {Unloading}'],
    ['يعود الماء', 'يعود الماء إلى الخشب المجاور بالخاصية الأسموزية، فينخفض الضغط في اللحاء.']]
});
}
