// Original diagrams for Unit 2, drawn as SVG. Same rules as figures.js: num=true replaces names with numbers.
{
const { T, N, L, svg, range } = window.FIGKIT, FIG = window.FIG;
const E = (x, y, s, o = '') => `<text x="${x}" y="${y}" class="en ${o}">${s}</text>`; // formulas and Latin labels
const arrow = (x1, y1, x2, y2, c = 'move') => { const a = Math.atan2(y2 - y1, x2 - x1), p = d => `${(x2 - 9 * Math.cos(a + d)).toFixed(1)} ${(y2 - 9 * Math.sin(a + d)).toFixed(1)}`; return `<path class="${c}" d="M${x1} ${y1}L${x2} ${y2}M${p(.6)}L${x2} ${y2}L${p(-.6)}"/>`; };
const rbc = (x, y, r = 11, a = 0) => `<g transform="rotate(${a} ${x} ${y})"><ellipse class="red" cx="${x}" cy="${y}" rx="${r}" ry="${r * .62}"/><ellipse class="red2" cx="${x}" cy="${y}" rx="${r * .45}" ry="${r * .24}"/></g>`;
const plt = (x, y, r = 8) => `<path class="plt" d="${range(8).map(i => { const a = i * Math.PI / 4 + x, b = a + Math.PI / 8; return `${i ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}L${(x + r * .55 * Math.cos(b)).toFixed(1)} ${(y + r * .55 * Math.sin(b)).toFixed(1)}`; }).join('')}z"/>`;

/* blood spun in a tube */
FIG.tube = (_, num = false) => svg(360, 250, 'أنبوب دم مفصول إلى ثلاث طبقات',
  `<clipPath id="tb"><path d="M142 20h76v176a38 38 0 0 1 -76 0z"/></clipPath><g clip-path="url(#tb)"><rect class="plasma" x="142" y="30" width="76" height="114"/><rect class="buffy" x="142" y="138" width="76" height="9"/><rect class="red" x="142" y="147" width="76" height="92"/></g><path class="glass" d="M142 20v176a38 38 0 0 0 76 0V20M134 20h92"/>`
  + (num ? N(290, 88, 1) + L(277, 88, 206, 88) + N(70, 142, 2) + L(83, 142, 152, 142) + N(290, 194, 3) + L(277, 194, 206, 194)
    : T(290, 84, 'البلازما', 'class="b"') + T(290, 104, '55%') + L(252, 88, 206, 88) + T(68, 122, 'خلايا بيضاء', 'class="b"') + T(68, 141, 'وصفائح دموية', 'class="b"') + T(68, 160, 'أقل من 3%') + L(118, 142, 152, 142) + T(290, 190, 'خلايا حمراء', 'class="b"') + T(290, 210, '42%') + L(244, 194, 206, 194)));

/* the three kinds of blood cell */
FIG.cells = (_, num = false) => svg(360, 150, 'الأنواع الثلاثة من خلايا الدم',
  '<ellipse class="red" cx="300" cy="56" rx="42" ry="30" transform="rotate(-14 300 56)"/><ellipse class="red2" cx="300" cy="56" rx="20" ry="12" transform="rotate(-14 300 56)"/>'
  + plt(180, 56, 25) + range(10).map(i => { const a = i * Math.PI / 5; return `<path class="spike" d="M${180 + 13 * Math.cos(a)} ${56 + 13 * Math.sin(a)}L${180 + 37 * Math.cos(a + .1)} ${56 + 37 * Math.sin(a + .1)}"/>`; }).join('')
  + range(14).map(i => `<circle class="wbc" cx="${62 + 39 * Math.cos(i * Math.PI / 7)}" cy="${56 + 39 * Math.sin(i * Math.PI / 7)}" r="9"/>`).join('') + '<circle class="wbc" cx="62" cy="56" r="42"/><path class="wnuc" d="M44 46q10 -14 20 0t20 6q4 16 -12 14q-8 12 -20 2q-16 -4 -8 -22z"/>'
  + (num ? N(300, 128, 1) + N(180, 128, 2) + N(62, 128, 3) : T(300, 124, 'خلية حمراء', 'class="b"') + E(300, 143, '7 µm') + T(180, 124, 'صفيحة دموية', 'class="b"') + E(180, 143, '2-3 µm') + T(62, 124, 'خلية بيضاء', 'class="b"') + E(62, 143, '8-20 µm')));

/* hemoglobin: two beta chains above, two alpha chains below */
const chain = (x, y, c) => `<path class="chain ${c}" d="M${x - 34} ${y + 8}c-4 -34 26 -40 34 -22c8 -18 40 -10 33 18c-3 26 -28 26 -34 12c-8 16 -32 14 -33 -8z"/>`;
FIG.hb = (_, num = false) => {
  const heme = (x, y) => `<rect class="heme" x="${x - 12}" y="${y - 8}" width="24" height="16" rx="5"/><circle class="fe" cx="${x}" cy="${y}" r="4.5"/>`, p = [[140, 72, 'beta'], [222, 72, 'beta'], [140, 146, 'alpha'], [222, 146, 'alpha']];
  return svg(360, 218, 'جزيء هيموجلوبين من أربع سلاسل في كل منها مجموعة هيم', p.map(a => chain(...a)).join('') + p.map(([x, y]) => heme(x, y)).join('')
    + (num ? N(180, 18, 1) + L(172, 28, 156, 48) + L(188, 28, 208, 48) + N(46, 74, 2) + L(59, 74, 128, 74) + N(318, 150, 3) + L(305, 149, 227, 146) + N(180, 202, 4) + L(172, 192, 154, 172) + L(188, 192, 208, 172)
      : T(180, 22, 'سلسلتا بيتا', 'class="b"') + L(166, 28, 154, 46) + L(194, 28, 210, 46) + T(46, 72, 'مجموعة') + T(46, 90, 'هيم') + L(76, 76, 128, 74) + T(318, 146, 'ذرّة حديد') + E(318, 166, 'Fe') + L(286, 146, 227, 146) + T(180, 210, 'سلسلتا ألفا', 'class="b"') + L(166, 194, 154, 172) + L(194, 194, 210, 172)));
};

/* dissociation curve. The numbers pass through the book's points: 40 mm Hg gives 70%, 20 gives 20%, and pH 7.2 at 40 gives 40%. */
const sat = (p, p50 = 30.7, n = 3.22) => p <= 0 ? 0 : 100 / (1 + (p50 / p) ** n), X = p => 58 + p * 2.35, Y = s => 206 - s * 1.72;
const line = (cls, p50, n) => `<path class="${cls}" d="${range(61).map(i => `${i ? 'L' : 'M'}${X(i * 2)} ${Y(sat(i * 2, p50, n)).toFixed(1)}`).join('')}"/>`;
const axes = () => range(6).map(i => `<line class="gridl" x1="${X(i * 20 + 20)}" y1="${Y(100)}" x2="${X(i * 20 + 20)}" y2="${Y(0)}"/>`).join('') + range(4).map(i => `<line class="gridl" x1="${X(0)}" y1="${Y(i * 25 + 25)}" x2="${X(120)}" y2="${Y(i * 25 + 25)}"/>`).join('')
  + `<path class="axis" d="M${X(0)} ${Y(104)}V${Y(0)}H${X(122)}"/>` + [0, 25, 50, 75, 100].map(v => `<text class="en tick" x="${X(0) - 17}" y="${Y(v) + 5}">${v}</text>`).join('') + [0, 20, 40, 60, 80, 100].map(v => `<text class="en tick" x="${X(v)}" y="224">${v}</text>`).join('')
  + E(200, 244, 'PO₂ (mm Hg)') + '<text class="ax" transform="translate(16 122) rotate(-90)">إشباع الهيموجلوبين %</text>';
const dot = (p, s = sat(p), c = '') => `<circle class="pt ${c}" cx="${X(p)}" cy="${Y(s)}" r="7"/>`;
FIG.curve = (v = 0, num = false) => svg(360, 252, 'منحنى تفكّك الهيموجلوبين',
  (v ? `<rect class="za" x="${X(0)}" y="${Y(100)}" width="${X(10) - X(0)}" height="172"/><rect class="zb" x="${X(10)}" y="${Y(100)}" width="${X(50) - X(10)}" height="172"/>` : '') + axes() + line('sat', 30.7, 3.22)
  + (v ? N(X(5), 18, 1) + N(X(30), 18, 2) + N(X(84), 18, 3)
    : dot(100) + dot(40) + dot(20) + (num ? N(X(100), 60, 1) + N(X(40) + 24, 98, 2) + N(X(20) + 26, 176, 3) : T(X(100), 62, 'الرئتان', 'class="b"') + T(X(40) + 66, 92, 'الأنسجة وقت الراحة') + T(X(20) + 78, 178, 'الأنسجة وقت التمرين'))));
FIG.bohr = (_, num = false) => svg(360, 252, 'منحنيان لتفكّك الهيموجلوبين عند رقمين هيدروجينيين', axes() + line('sat', 30.7, 3.22) + line('sat low', 44.3, 4) + `<line class="lead" x1="${X(40)}" y1="${Y(0)}" x2="${X(40)}" y2="${Y(70)}" stroke-dasharray="4 4"/>` + dot(40) + dot(40, 40, 'two')
  + (num ? N(X(26), 86, 1) + N(X(58), 122, 2) : E(X(24), 84, 'pH 7.4', 'red-t') + T(X(20), 66, 'راحة') + E(X(68), 126, 'pH 7.2', 'blue-t') + T(X(72), 144, 'تمرين')));
/* the moving point on the home page: c from 0 to 1 is PO₂ from 0 to 100 */
FIG.oxy = (c = .4) => { const p = c * 100, s = sat(p), n = Math.round(s / 25), place = p >= 85 ? 'في الرئتين' : p >= 30 && p <= 50 ? 'في الأنسجة وقت الراحة' : p >= 10 && p < 30 ? 'في الأنسجة وقت التمرين' : p < 10 ? 'نقص شديد في الأكسجين' : 'بين الرئتين والأنسجة';
  return svg(360, 252, `منحنى تفكّك الهيموجلوبين عند ضغط ${Math.round(p)}`, axes() + line('sat', 30.7, 3.22) + `<path class="lead" stroke-dasharray="4 4" d="M${X(p)} ${Y(0)}V${Y(s)}H${X(0)}"/>` + dot(p) + `<rect class="plate" x="196" y="104" width="146" height="92" rx="10"/>` + T(269, 128, `الإشباع ${Math.round(s)}%`, 'class="b"') + `<text x="269" y="149" class="place">${place}</text>` + range(4).map(i => `<circle class="${i < n ? 'red' : 'empty'}" cx="${236 + i * 22}" cy="174" r="8"/>`).join('')); };

/* carbon dioxide in a red cell, at the tissues */
FIG.cotwo = (_, num = false) => svg(360, 262, 'نقل ثاني أكسيد الكربون في خلية دم حمراء عند الأنسجة',
  '<rect class="plasma" x="4" y="34" width="352" height="224" rx="14"/><ellipse class="cellr" cx="180" cy="160" rx="168" ry="84"/>'
  + E(46, 58, 'CO₂', 'b') + arrow(46, 66, 46, 134) + E(24, 158, 'CO₂', 'b') + E(48, 158, '+') + E(76, 158, 'H₂O', 'b') + arrow(98, 153, 124, 153, 'rx') + E(152, 158, 'H₂CO₃', 'b') + arrow(180, 153, 206, 153, 'rx') + E(222, 158, 'H⁺', 'b') + E(242, 158, '+') + E(276, 158, 'HCO₃⁻', 'b')
  + arrow(286, 140, 286, 74) + arrow(330, 74, 318, 124) + E(278, 58, 'HCO₃⁻', 'b') + arrow(222, 166, 222, 196) + T(108, 24, 'من خلايا الجسم') + T(150, 58, 'البلازما', 'class="b"')
  + (num ? N(111, 130, 1) + N(334, 56, 2) + N(222, 212, 3) : E(111, 141, 'CA') + E(193, 141, 'CA') + E(334, 58, 'Cl⁻', 'b') + E(222, 214, 'HHb', 'b') + T(222, 234, 'هيموجلوبين') + T(118, 206, 'خلية دم حمراء', 'class="b"')));

/* hemoglobin takes turns with oxygen and carbon dioxide */
FIG.hald = (s = 0, num = false) => {
  const o2 = (x, y) => `<circle class="red" cx="${x - 5}" cy="${y}" r="7"/><circle class="red" cx="${x + 6}" cy="${y}" r="7"/>`, co = (x, y) => `<circle class="red" cx="${x - 11}" cy="${y}" r="6.5"/><circle class="red" cx="${x + 11}" cy="${y}" r="6.5"/><circle class="carb" cx="${x}" cy="${y}" r="7"/>`, h = (x, y) => `<circle class="hplus" cx="${x}" cy="${y}" r="11"/>` + E(x, y + 5, 'H⁺', 'hp');
  const lobes = [[128, 78], [232, 78], [128, 158], [232, 158]].map(([x, y], i) => `<ellipse class="lobe ${s && s < 3 && i === 1 ? 'chg' : ''}" cx="${x}" cy="${y}" rx="36" ry="29"/>`).join('') + '<circle class="core" cx="180" cy="118" r="26"/>';
  const b = lobes + o2(104, 62) + o2(104, 176) + o2(256, 176) + (s === 0 ? o2(256, 62) : s === 1 ? h(222, 84) + o2(316, 42) + arrow(268, 62, 298, 48) : s === 2 ? h(222, 84) + co(262, 62) + arrow(326, 38, 284, 54) : o2(256, 62) + h(300, 104) + arrow(262, 88, 286, 100) + co(318, 40) + arrow(274, 54, 300, 44));
  return svg(360, 216, 'جزيء هيموجلوبين يتبادل الأكسجين وثاني أكسيد الكربون', b + (num ? '' : T(180, 210, s === 0 || s === 3 ? 'في الرئتين' : 'في الأنسجة', 'class="b"')));
};

/* hemostasis: 0 spasm, 1 platelet plug, 2 clot */
FIG.clot = (s = 0, num = false) => {
  const n = s === 0 ? 16 : 6, top = 74, bot = 176, wall = (y, d) => `<path class="wall" d="M0 ${y}H${d > 0 ? 138 : 360}${d > 0 ? '' : ''}"/>`;
  const curveT = `M0 ${top}C60 ${top} 90 ${top + n} 140 ${top + n}`, curveT2 = `M220 ${top + n}C270 ${top + n} 300 ${top} 360 ${top}`, curveB = `M0 ${bot}C70 ${bot} 100 ${bot - n} 180 ${bot - n}S290 ${bot} 360 ${bot}`;
  let b = `<path class="lumen" d="M0 ${top}C60 ${top} 90 ${top + n} 140 ${top + n}H220C270 ${top + n} 300 ${top} 360 ${top}V${bot}C290 ${bot} 260 ${bot - n} 180 ${bot - n}S70 ${bot} 0 ${bot}z"/><path class="wall" d="${curveT}"/><path class="wall" d="${curveT2}"/><path class="wall" d="${curveB}"/>`;
  for (const [x, y, a] of [[34, 104, 20], [70, 140, -30], [112, 118, 50], [150, 142, 10], [196, 130, -20], [240, 142, 30], [282, 112, -40], [322, 144, 15], [30, 150, 5], [330, 100, 40]]) b += rbc(x, y, 12, a);
  if (s === 0) { b += rbc(166, 60, 12, 30) + rbc(192, 40, 12, -20) + rbc(178, 86, 12, 60) + [[92, 98], [210, 104], [258, 100], [130, 156]].map(p => plt(...p, 7)).join('') + arrow(60, 40, 60, 62) + arrow(300, 40, 300, 62) + arrow(60, 212, 60, 190) + arrow(300, 212, 300, 190); }
  if (s === 1) { b += range(4).map(i => `<path class="fibrin" d="M134 ${72 + i * 9}Q180 ${58 + i * 12} 226 ${74 + i * 8}"/>`).join('') + [[146, 78], [162, 70], [178, 80], [194, 68], [212, 78], [156, 92], [188, 94], [204, 92], [172, 98]].map(p => plt(...p, 10)).join(''); }
  if (s === 2) b += `<path class="scab" d="M128 70Q150 48 180 54T234 72Q228 104 180 110T128 70z"/>` + range(4).map(i => `<path class="fibrin" d="M140 ${70 + i * 9}Q180 ${60 + i * 11} 222 ${72 + i * 8}"/>`).join('');
  return svg(360, 224, ['وعاء دموي مجروح ضيّق', 'صفائح دموية متجمّعة فوق جرح في وعاء', 'جلطة صلبة تسدّ جرح الوعاء'][s], b + (num ? '' : T(180, 214, ['يضيق الوعاء فيقلّ التدفّق', 'صفائح منشّطة وألياف فايبرين', 'جلطة ثم جلبة (قشرة الجرح)'][s], 'class="b"')));
};

/* the clotting cascade */
FIG.casc = (_, num = false) => {
  const box = (x, y, w, t, sub, n, c = '') => `<rect class="node ${c}" x="${x - w / 2}" y="${y - 25}" width="${w}" height="50" rx="10"/>` + (num && n ? N(x, y, n) : T(x, y - 1, t, 'class="b"') + (sub ? T(x, y + 17, sub, 'class="sub"') : ''));
  return svg(360, 284, 'مخطط الأحداث المتعاقبة في التخثّر', box(180, 30, 190, 'صفائح منشّطة', 'بعد جرح وعوامل نسيجية', 0) + arrow(180, 57, 180, 104)
    + box(270, 112, 150, 'بروثرومبين', 'غير نشط (II)', 1) + arrow(193, 112, 168, 112) + box(90, 112, 150, 'ثرومبين', 'نشط (IIa)', 2, 'act')
    + arrow(100, 139, 178, 192) + box(270, 200, 150, 'فايبرينوجين', 'ذائب في البلازما (I)', 3) + arrow(193, 200, 168, 200) + box(90, 200, 150, 'فايبرين', 'غير ذائب (Ia)', 4, 'act') + T(180, 260, 'ثم يثبّت العامل XIII شبكة الجلطة'));
};

/* exchange across a capillary: arterial end on the right, as in the book */
FIG.isf = (_, num = false) => svg(360, 262, 'شعيرة دموية بين جانب شرياني وجانب وريدي',
  '<defs><linearGradient id="cg"><stop offset="0" class="g-blue"/><stop offset="1" class="g-red"/></linearGradient></defs><rect class="isfbg" x="0" y="0" width="360" height="190" rx="12"/>' + [[40, 24], [100, 18], [170, 22], [240, 18], [312, 24]].map(([x, y]) => `<ellipse class="tcell" cx="${x}" cy="${y}" rx="28" ry="15"/><circle class="tnuc" cx="${x}" cy="${y}" r="5"/>`).join('')
  + '<rect fill="url(#cg)" x="0" y="118" width="360" height="66"/><path class="wall thin" stroke-dasharray="26 8" d="M0 118H360"/><path class="wall thin" d="M0 184H360"/>' + arrow(212, 151, 160, 151, 'flow')
  + arrow(318, 148, 318, 58, 'press') + arrow(268, 62, 268, 142, 'osmo') + arrow(92, 62, 92, 142, 'osmo') + arrow(42, 148, 42, 92, 'press')
  + (num ? N(318, 218, 1) + N(42, 218, 2) + E(180, 84, 'X', 'b') : T(180, 72, 'السائل النسيجي', 'class="b"') + E(180, 92, 'ISF') + T(318, 172, '35', 'class="on-c b"') + T(268, 172, '24', 'class="on-c b"') + T(92, 172, '24', 'class="on-c b"') + T(42, 172, '16', 'class="on-c b"')
    + T(300, 208, 'الجانب الشرياني', 'class="b"') + T(300, 228, 'المحصّلة 11 خارجًا') + T(66, 208, 'الجانب الوريدي', 'class="b"') + T(66, 228, 'المحصّلة 8 داخلًا'))
  + (num ? T(180, 252, 'السهم الأحمر ضغط الدم، والأزرق الضغط الأسموزي', 'class="sub"') : T(180, 254, 'الأحمر ضغط الدم، والأزرق الضغط الأسموزي (mm Hg)', 'class="sub"')));

/* the two pressures along a capillary */
FIG.press = (_, num = false) => svg(360, 224, 'ضغط الدم والضغط الأسموزي على طول الشعيرة',
  '<path class="axis" d="M34 14V176H346"/><path class="c1" d="M36 134L340 28"/><path class="c4" d="M36 88H340"/>' + [60, 90, 120].map(x => arrow(x, 88, x, 134 - (x - 36) * .349, 'thinar')).join('') + [230, 262, 294, 324].map(x => arrow(x, 88, x, 134 - (x - 36) * .349, 'thinar')).join('')
  + '<circle class="pt" cx="168" cy="88" r="6"/>' + T(244, 34, 'ضغط الدم', 'class="t1 ar"') + T(262, 110, 'الضغط الأسموزي', 'class="t4"')
  + (num ? N(296, 200, 1) + N(168, 200, 2) + N(74, 200, 3) : T(296, 200, 'الجانب الشرياني', 'class="b"') + T(74, 200, 'الجانب الوريدي', 'class="b"')) + '<text class="ax" transform="translate(20 96) rotate(-90)">الضغط</text>');

/* two loops of blood */
FIG.loops = (_, num = false) => svg(360, 330, 'الدورتان الرئوية والجهازية',
  '<path class="lung" d="M118 26q-40 0 -44 46q0 22 40 18q30 -4 30 -30q0 -34 -26 -34z"/><path class="lung" d="M242 26q40 0 44 46q0 22 -40 18q-30 -4 -30 -30q0 -34 26 -34z"/>'
  + '<path class="pipe blue" d="M150 204Q179 204 179 178V100Q179 64 122 64"/><path class="pipe red-s" d="M250 64Q228 64 228 88V140"/><path class="pipe red-s" d="M236 206H300Q318 206 318 224V262Q318 288 240 288"/><path class="pipe blue" d="M120 288Q42 288 42 262V172Q42 154 60 154H112"/><rect class="tissue" x="112" y="268" width="136" height="40" rx="18"/>'
  + '<rect class="blue-f" x="104" y="134" width="62" height="42" rx="12"/><rect class="red" x="194" y="134" width="62" height="42" rx="12"/><path class="blue-f" d="M108 180h58v50q-54 -6 -58 -50z"/><path class="red" d="M194 180h58q-4 46 -58 54z"/>'
  + arrow(179, 126, 179, 104, 'flow') + arrow(228, 94, 228, 116, 'flow') + arrow(318, 232, 318, 256, 'flow') + arrow(42, 226, 42, 200, 'flow')
  + T(135, 160, 'أذين', 'class="on-c"') + T(225, 160, 'أذين', 'class="on-c"') + T(139, 203, 'بطين', 'class="on-c"') + T(220, 203, 'بطين', 'class="on-c"') + T(180, 20, 'الرئتان', 'class="b"') + T(180, 293, 'أنسجة الجسم', 'class="b"')
  + (num ? N(134, 116, 1) + L(147, 116, 172, 116) + N(280, 112, 2) + L(267, 112, 236, 112) + N(288, 240, 3) + L(300, 240, 311, 240) + N(72, 240, 4) + L(60, 240, 49, 240) : T(122, 116, 'شريان رئوي') + T(284, 118, 'أوردة رئوية') + T(284, 240, 'الأبهر', 'class="b"') + T(78, 224, 'أوردة') + T(78, 242, 'الجسم')) + T(180, 326, 'الجهة اليمنى من القلب على يسار الرسم', 'class="sub"'));

/* the heart. s: 0 all relaxed, 1 atria contract, 2 ventricles contract */
const chambers = (s, plain) => {
  const at = s === 1 ? 6 : 0, ve = s === 2 ? 9 : 0, c = plain ? ['pale-b', 'pale-r'] : ['blue-f', 'red'];
  return `<path class="muscle" d="M58 84Q58 60 92 60H268Q302 60 302 84V150Q302 262 196 288Q58 250 58 150z"/><path class="${c[0]}" d="M146 140V22h28V140z"/><path class="${c[1]}" d="M186 140V22h28V140z"/>`
    + `<rect class="${c[0]}" x="${72 + at}" y="${72 + at}" width="${66 - at * 2}" height="${62 - at}" rx="14"/><rect class="${c[1]}" x="${222 + at}" y="${72 + at}" width="${66 - at * 2}" height="${62 - at}" rx="14"/>`
    + `<path class="${c[0]}" d="M${74 + ve} 142H174V${262 - ve * 1.6}Q${78 + ve} ${232 - ve} ${74 + ve} 142z"/><path class="${c[1]}" d="M186 142H${286 - ve}Q${282 - ve} ${238 - ve} 190 ${270 - ve * 1.6}L186 ${268 - ve * 1.6}z"/>`;
};
const valve = (x1, x2, open, down) => { const y = 138, m = (x1 + x2) / 2, d = down ? 15 : -15; return open ? `<path class="valve" d="M${x1} ${y}L${x1 + (m - x1) * .45} ${y + d}M${x2} ${y}L${x2 - (x2 - m) * .45} ${y + d}"/>` : `<path class="valve" d="M${x1} ${y}Q${m} ${y + (down ? 7 : -7)} ${x2} ${y}"/>`; };
FIG.heart = (s = 0, num = false) => {
  const av = s < 2, ar = (a, b, c, d) => arrow(a, b, c, d, 'flow'), sq = (a, b, c, d) => arrow(a, b, c, d, 'push');
  let b = chambers(s) + valve(76, 134, av, true) + valve(226, 284, av, true) + valve(146, 174, !av, false) + valve(186, 214, !av, false);
  b += s === 0 ? ar(105, 84, 105, 104) + ar(255, 84, 255, 104) + ar(105, 150, 112, 186) + ar(255, 150, 246, 186) : s === 1 ? ar(105, 104, 105, 182) + ar(255, 104, 255, 182) + sq(56, 90, 74, 96) + sq(304, 90, 286, 96) + sq(105, 52, 105, 72) + sq(255, 52, 255, 72) : ar(152, 212, 160, 60) + ar(208, 212, 200, 60) + sq(50, 196, 80, 192) + sq(310, 196, 280, 192) + sq(118, 276, 128, 244) + sq(258, 276, 242, 244);
  const lab = num ? N(30, 138, 1) + L(43, 138, 80, 140) + N(330, 138, 2) + L(317, 138, 280, 140) + N(122, 30, 3) + L(132, 38, 150, 132) + N(238, 30, 4) + L(228, 38, 210, 132)
    : T(28, 112, 'أذين') + T(28, 130, 'أيمن') + T(332, 112, 'أذين') + T(332, 130, 'أيسر') + T(28, 184, 'بطين') + T(28, 202, 'أيمن') + T(332, 184, 'بطين') + T(332, 202, 'أيسر') + T(102, 26, 'شريان رئوي') + T(248, 26, 'الأبهر');
  return svg(360, 300, ['الأذينان والبطينان منبسطان', 'الأذينان ينقبضان', 'البطينان ينقبضان'][s], b + lab);
};

/* how the beat spreads. s: 0 SA node, 1 AV node, 2 bundle of His, 3 Purkinje fibres. s=4 shows all */
FIG.elec = (s = 4, num = false) => {
  const on = i => s === 4 || s >= i ? 'live' : 'idle';
  const b = chambers(0, true) + `<path class="wire ${on(0)}" d="M84 82Q130 96 126 122M84 82Q180 44 262 92"/>` + (s >= 1 ? `<path class="wire ${on(1)}" d="M84 82Q150 90 180 136"/>` : '')
    + `<path class="wire his ${on(2)}" d="M180 138V252"/><path class="wire his ${on(3)}" d="M180 252Q120 250 88 172M180 252Q246 252 276 172M126 236L136 216M104 210L118 198M236 238L226 218M260 210L246 198"/><circle class="nd ${on(0)}" cx="84" cy="82" r="11"/><circle class="nd av ${on(1)}" cx="180" cy="138" r="10"/>`;
  const lab = num ? N(26, 60, 1) + L(38, 66, 74, 78) + N(334, 112, 2) + L(321, 115, 191, 137) + N(26, 216, 3) + L(39, 215, 176, 200) + N(334, 236, 4) + L(321, 233, 264, 204)
    : T(28, 38, 'العقدة') + T(28, 56, 'الجيبية') + E(28, 76, 'SA') + L(40, 72, 72, 80) + T(332, 98, 'العقدة') + T(332, 116, 'الأذينية') + T(332, 134, 'البطينية') + L(304, 122, 191, 137) + T(26, 206, 'حزمة') + T(26, 224, 'هيس') + L(44, 212, 176, 200) + T(332, 226, 'ألياف') + T(332, 244, 'بيركنجي') + L(306, 226, 264, 206);
  return svg(360, 300, 'مسار الإشارة الكهربائية في القلب', b + lab);
};

/* ECG trace: v=0 healthy, v=1 fibrillation */
FIG.ecg = (v = 0, num = false) => {
  const grid = range(15).map(i => `<line class="gridl" x1="${40 + i * 22}" y1="24" x2="${40 + i * 22}" y2="178"/>`).join('') + range(8).map(i => `<line class="gridl" x1="40" y1="${24 + i * 22}" x2="348" y2="${24 + i * 22}"/>`).join('');
  const ax = `<path class="axis" d="M40 18V178H350"/>` + T(196, 200, 'الزمن (ثانية)', 'class="sub"') + '<text class="ax" transform="translate(20 100) rotate(-90)">الجهد</text>';
  if (v) return svg(360, 212, 'تخطيط قلب غير منتظم', grid + ax + '<path class="trace" d="M40 136q10 -8 20 0t20 0l6 6l7 -96l8 104q8 -14 20 -10t22 -2q10 8 20 0t20 2l5 -60l8 78q8 -16 18 -12t22 2q12 -8 24 0t18 -2l7 -84l9 98q8 -18 16 -12l10 -6"/>');
  const zones = num ? '' : '<rect class="za" x="62" y="24" width="66" height="154"/><rect class="zb" x="128" y="24" width="56" height="154"/><rect class="zc" x="206" y="24" width="88" height="154"/>';
  return svg(360, 212, 'تخطيط كهربائي لقلب سليم', zones + grid + ax + '<path class="trace" d="M40 142H72Q95 104 118 142H134L142 154L154 40L166 168L172 142H214Q250 96 284 142H348"/>'
    + (num ? N(95, 98, 1) + N(182, 52, 2) + N(250, 92, 3) : E(95, 112, 'P', 'b') + E(180, 60, 'QRS', 'b') + E(250, 108, 'T', 'b') + T(95, 40, 'انقباض', 'class="sub"') + T(95, 56, 'الأذينين', 'class="sub"') + T(250, 48, 'الانبساط', 'class="sub"') + T(226, 86, '', '') ));
};

/* healthy artery and one with fatty deposits */
FIG.artery = (_, num = false) => svg(360, 186, 'مقطعان عرضيّان في شريانين',
  [[266, 1], [94, 2]].map(([x, n]) => `<circle class="wallf" cx="${x}" cy="78" r="66"/><circle class="red" cx="${x}" cy="78" r="50"/>` + (n === 2 ? `<path class="fat" fill-rule="evenodd" d="M${x - 50} 78a50 50 0 1 0 100 0a50 50 0 1 0 -100 0zM${x - 18} 70q4 -20 24 -14q16 8 6 26q-14 14 -26 4q-8 -6 -4 -16z"/>` : '')).join('') + rbc(252, 64, 12, 20) + rbc(280, 88, 12, -30) + rbc(256, 100, 12, 50) + rbc(94, 72, 10, 20)
  + (num ? N(266, 168, 1) + N(94, 168, 2) + N(180, 30, 3) + L(168, 36, 126, 58) : T(266, 168, 'شريان سليم', 'class="b"') + T(94, 168, 'شريان متصلّب', 'class="b"') + T(180, 22, 'رواسب') + T(180, 40, 'دهنية') + L(162, 36, 126, 58)));

/* lymph node */
FIG.node = (_, num = false) => svg(360, 224, 'عقدة لمفاوية وأوعية تدخلها وتخرج منها',
  '<path class="lv" d="M196 20L188 66M282 40L240 80M300 116L250 116"/><path class="capsule" d="M176 52C240 44 272 96 252 150C236 196 176 200 150 172C134 154 160 140 158 118C156 96 126 92 134 72C140 58 158 54 176 52z"/>' + [[180, 78], [214, 82], [232, 112], [230, 146], [204, 168], [172, 164]].map(([x, y]) => `<circle class="foll" cx="${x}" cy="${y}" r="13"/>${range(4).map(i => `<circle class="wdot" cx="${x - 4 + (i % 2) * 8}" cy="${y - 4 + (i >> 1) * 8}" r="2.6"/>`).join('')}`).join('') + '<path class="lv" d="M160 118H78"/>' + arrow(196, 22, 191, 52, 'flow2') + arrow(134, 118, 94, 118, 'flow2') + arrow(280, 42, 254, 68, 'flow2')
  + (num ? N(196, 14, 1) + N(312, 178, 2) + L(299, 174, 240, 150) + N(60, 118, 3) : T(120, 26, 'وعاء لمفاوي وارد') + T(308, 192, 'خلايا دم بيضاء') + L(290, 176, 240, 150) + T(60, 98, 'وعاء لمفاوي') + T(44, 124, 'صادر')));

Object.assign(FIG.STEPS, {
  clot: [['التشنّج الوعائي', 'تتقلّص العضلات الملساء في جدار الوعاء فورًا، فيضيق الوعاء ويقلّ تدفّق الدم. {Vascular spasm}'],
    ['سدّادة الصفائح الدموية', 'تصبح الصفائح المنشّطة لزجة فتتجمّع مع ألياف {Fibrin}، فيبطؤ تسرّب الدم. {Platelet plug}'],
    ['التجلّط', 'تتصلّب الشبكة وتصبح السدّادة مادة جيلاتينية ثابتة، ثم تتحوّل عند تعرّضها للهواء إلى جلبة {Scab} واقية.']],
  heart: [['1. الانبساط الأذيني والبطيني', 'نحو 0.4 ثانية. الصمّامان ثلاثي الشرفات وثنائي الشرفات مفتوحان، والرئوي والأبهري مغلقان. تمتلئ الحجرات بالدم.'],
    ['2. الانقباض الأذيني', 'نحو 0.1 ثانية. ينقبض الأذينان فيندفع الدم إلى البطينين عبر الصمّامين ثلاثي الشرفات وثنائي الشرفات.'],
    ['3. الانقباض البطيني', 'نحو 0.3 ثانية. ينغلق ثلاثي الشرفات وثنائي الشرفات، وينفتح الرئوي والأبهري، فيخرج الدم من القلب.']],
  elec: [['العقدة الجيبية الأذينية', 'تبدأ الدقّة من {SA node} في جدار الأذين الأيمن، فتنتشر موجة كهربائية وينقبض الأذينان.'],
    ['العقدة الأذينية البطينية', 'تلتقط {AV node} التيّار وتؤخّره قليلًا، لينقبض البطينان بعد الأذينين.'],
    ['حزمة هيس', 'تنقل {Bundle of His} التيّار نزولًا في الجدار الفاصل بين البطينين.'],
    ['ألياف بيركنجي', 'تتفرّع {Purkinje fibers} في جدر البطينين، فينقبضان من الأسفل نحو الأعلى.']],
  hald: [['هيموجلوبين مؤكسج', 'في الرئتين يحمل كل جزيء هيموجلوبين أربعة جزيئات {O₂}.'],
    ['يرتبط {H⁺} فيتحرّر الأكسجين', 'في الأنسجة يغيّر {H⁺} شكل الهيموجلوبين، فيقلّ انجذابه للأكسجين. هذا هو تأثير بور.'],
    ['يرتبط {CO₂}', 'بعد فقد الأكسجين يرتبط الهيموجلوبين بـ{CO₂} ويتكوّن الكاربامينو هيموجلوبين. هذا هو تأثير هالدين.'],
    ['العودة إلى الرئتين', 'ينفصل {CO₂} و{H⁺}، ويستعيد الهيموجلوبين قدرته على حمل الأكسجين.']]
});
}
