// Original diagrams for Unit 1 and shared drawing helpers, drawn as SVG. Each takes a value and returns markup.
// Pass num=true to replace names with numbers for questions about the diagram.
{
const T = (x, y, s, o = '') => `<text x="${x}" y="${y}" ${o}>${s}</text>`;
const N = (x, y, n) => `<g class="num"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 5}">${n}</text></g>`;
const L = (x1, y1, x2, y2) => `<line class="lead" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const svg = (w, h, alt, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${body}</svg>`;
const range = n => [...Array(n).keys()];
const FIG = window.FIG = {};
window.FIGKIT = { T, N, L, svg, range }; // shared with the other figure files

/* sarcomere: c from 0 (relaxed) to 1 (contracted) */
FIG.sarc = (c = 0, num = false, bare = false) => {
  const cx = 180, half = 160 - 42 * c, m = 80, act = 100, z1 = cx - half, z2 = cx + half;
  let b = `<rect class="iband" x="${z1}" y="52" width="${half * 2}" height="126" rx="4"/><rect class="aband" x="${cx - m}" y="52" width="${m * 2}" height="126"/>`;
  for (const y of [66, 98, 132, 164]) b += `<line class="actin" x1="${z1}" y1="${y}" x2="${z1 + act}" y2="${y}"/><line class="actin" x1="${z2}" y1="${y}" x2="${z2 - act}" y2="${y}"/>`;
  for (const y of [82, 115, 148]) {
    b += `<line class="myosin" x1="${cx - m}" y1="${y}" x2="${cx + m}" y2="${y}"/>`;
    for (const i of range(5)) for (const s of [-1, 1]) { const x = cx + s * (22 + i * 13), k = s * (4 - 8 * c); b += `<path class="head" d="M${x} ${y}l${k} -9M${x} ${y}l${k} 9"/>`; }
  }
  b += `<line class="mline" x1="${cx}" y1="56" x2="${cx}" y2="174"/><rect class="zline" x="${z1 - 4}" y="50" width="8" height="130" rx="3"/><rect class="zline" x="${z2 - 4}" y="50" width="8" height="130" rx="3"/>`;
  if (bare) return svg(360, 190, 'قطعة عضلية', b);
  if (num) b += N(z1, 30, 1) + N(cx, 30, 2) + L(z2 - 28, 40, z2 - 28, 64) + N(z2 - 28, 30, 3) + L(cx + 45, 198, cx + 45, 152) + N(cx + 45, 208, 4);
  else b += T(z1, 40, 'خط Z') + T(z2, 40, 'خط Z') + T(cx, 40, 'خط M')
    + `<path class="brace" d="M${cx - m} 190v7h${m * 2}v-7"/>` + T(cx, 214, 'القطعة A')
    + `<path class="brace" d="M${z1} 190v7h${cx - m - z1}v-7M${z2} 190v7h${-(z2 - cx - m)}v-7"/>` + T((z1 + cx - m) / 2, 214, 'I') + T((z2 + cx + m) / 2, 214, 'I');
  return svg(360, 226, 'قطعة عضلية بين خطّي Z', b);
};

/* two sarcomeres to compare: 1 relaxed, 2 contracted */
FIG.sheet = () => FIG.sarc(0);
FIG.sarc2 = () => `<div class="ab"><div><b>الشكل 1</b>${FIG.sarc(0, false, true)}</div><div><b>الشكل 2</b>${FIG.sarc(1, false, true)}</div></div>`;

/* skeletal muscle, from bone to myofibril */
FIG.muscle = (v = 0, num = false) => {
  let b = `<path class="bone" d="M12 40q14 -14 28 0v132q-14 14 -28 0z"/>
  <path class="tendon" d="M38 96L98 66V146L38 116z"/>
  <path class="meat" d="M92 70Q140 34 186 46V166Q140 178 92 142z"/>
  <ellipse class="cut" cx="186" cy="106" rx="27" ry="60"/>`;
  for (const [x, y] of [[186, 62], [176, 84], [197, 84], [174, 110], [176, 134], [197, 134], [187, 154]]) b += `<ellipse class="fas" cx="${x}" cy="${y}" rx="8.5" ry="10.5"/>`;
  b += `<path class="fas" d="M196 88H250V126H196z"/><ellipse class="cut" cx="250" cy="107" rx="9" ry="19"/>`;
  for (const [x, y] of [[250, 96], [247, 106], [253, 107], [250, 118]]) b += `<circle class="fib" cx="${x}" cy="${y}" r="3.4"/>`;
  b += `<rect class="fib" x="252" y="99" width="50" height="16" rx="4"/>` + range(6).map(i => `<line class="strip" x1="${262 + i * 7}" y1="100" x2="${262 + i * 7}" y2="114"/>`).join('')
    + `<rect class="myo" x="300" y="103" width="46" height="8" rx="3"/>` + range(5).map(i => `<line class="strip" x1="${308 + i * 8}" y1="103" x2="${308 + i * 8}" y2="111"/>`).join('');
  const pts = [[26, 24, 26, 40, 'عظم'], [68, 196, 68, 124, 'وتر'], [130, 24, 130, 60, 'عضلة'], [226, 196, 226, 118, 'حزمة عضلية'], [276, 60, 276, 100, 'ليف عضلي'], [324, 160, 324, 110, 'لُيَيْفة']];
  pts.forEach(([x, y, a, c, s], i) => { const up = y < c; b += L(x, up ? y + 6 : y - 13, a, c) + (num ? N(x, up ? y - 4 : y - 4, i + 1) : T(x, y, s)); });
  return svg(360, 214, 'تركيب العضلة الهيكلية من العظم إلى اللييفة', b);
};

/* arm: f from 0 (extended) to 1 (flexed) */
FIG.arm = (f = 1, num = false) => {
  const S = [128, 34], E = [138, 176], a = (28 - 72 * f) * Math.PI / 180, H = [E[0] + 128 * Math.cos(a), E[1] + 128 * Math.sin(a)];
  const lens = (P, Q, w1, w2, cls) => { const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, d = Math.hypot(Q[0] - P[0], Q[1] - P[1]), nx = -(Q[1] - P[1]) / d, ny = (Q[0] - P[0]) / d; return `<path class="${cls}" d="M${P}Q${mx + nx * w1} ${my + ny * w1} ${Q}Q${mx + nx * w2} ${my + ny * w2} ${P}z"/>`; };
  const ins = [E[0] + 24 * Math.cos(a), E[1] + 24 * Math.sin(a)], up = f > .5;
  const b = `<path class="skin" d="M${S}L${E}L${H}"/><path class="limb" d="M${S}L${E}"/><path class="limb" d="M${E}L${H}"/><circle class="joint" cx="${E[0]}" cy="${E[1]}" r="9"/>`
    + lens([S[0] + 6, S[1] + 2], ins, -4, -(34 + 30 * f), num ? 'meat' : up ? 'on' : 'off') + lens([S[0] - 6, S[1] + 2], [E[0] - 9, E[1] + 5], 4, 58 - 26 * f, num ? 'meat' : up ? 'off' : 'on')
    + `<g transform="translate(${H[0]} ${H[1]}) rotate(${a * 180 / Math.PI})"><rect class="iron" x="-5" y="-30" width="10" height="60" rx="4"/><rect class="iron" x="-13" y="-38" width="26" height="17" rx="5"/><rect class="iron" x="-13" y="21" width="26" height="17" rx="5"/></g>`
    + (num ? T(196, 28, 'X', 'class="b"') + L(188, 30, 158, 72) + T(48, 96, 'Y', 'class="b"') + L(58, 94, 102, 104) + (up ? '<path class="move" d="M296 196Q304 150 282 112m-6 12l6 -12 11 8"/>' : '<path class="move" d="M286 118Q312 146 312 186m-10 -9l10 9 8 -11"/>')
    : T(280, 34, 'ذات الرأسين', 'class="b"') + T(280, 52, up ? 'تنقبض (ناهضة)' : 'تنبسط (مناهضة)') + T(52, 84, 'ثلاثية', 'class="b"') + T(52, 101, 'الرؤوس', 'class="b"') + T(52, 120, up ? 'تنبسط' : 'تنقبض') + T(52, 137, up ? '(مناهضة)' : '(ناهضة)'));
  return svg(360, 284, up ? 'ذراع مثنية ترفع ثقلًا' : 'ذراع ممدودة', b);
};

/* the three tissue types */
FIG.types = (_, num = false) => {
  const bar = (x, y, w, h, r = 0) => `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})"><rect class="fib" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>${range(Math.floor(w / 8)).map(i => `<line class="strip" x1="${x + 5 + i * 8}" y1="${y + 1}" x2="${x + 5 + i * 8}" y2="${y + h - 1}"/>`).join('')}</g>`;
  const sp = (x, y) => `<path class="fib" d="M${x - 42} ${y}Q${x} ${y - 17} ${x + 42} ${y}Q${x} ${y + 17} ${x - 42} ${y}z"/><ellipse class="nuc" cx="${x}" cy="${y}" rx="8" ry="4"/>`;
  return svg(360, 132, 'أشكال الأنسجة العضلية الثلاثة',
    [12, 33, 54, 75].map(y => bar(248, y, 104, 17)).join('')
    + bar(128, 14, 104, 15) + bar(128, 77, 104, 15) + bar(128, 45, 104, 15) + bar(140, 30, 36, 13, 58) + bar(188, 61, 36, 13, 58)
    + sp(50, 20) + sp(68, 42) + sp(44, 62) + sp(66, 84) + T(300, 122, num ? '1' : 'هيكلية', 'class="b"') + T(180, 122, num ? '2' : 'قلبية', 'class="b"') + T(56, 122, num ? '3' : 'ملساء', 'class="b"'));
};

/* contraction cycle, s = step 0..4 */
FIG.cycle = (s = 0, num = false) => {
  const ca = s === 2 || s === 3, sh = s === 3 ? -14 : 0;
  let b = `<rect class="sr" x="8" y="12" width="150" height="34" rx="15"/><rect class="sr" x="202" y="12" width="150" height="34" rx="15"/><circle class="tt ${ca ? 'live' : ''}" cx="180" cy="29" r="15"/>`;
  for (const i of range(6)) for (const x of [26, 220]) b += `<circle class="ca" cx="${x + i * 22}" cy="${ca && i % 2 ? 62 + (i % 3) * 7 : 24 + (i % 2) * 9}" r="4"/>`;
  b += range(15).map(i => `<circle class="bead" cx="${32 + sh + i * 21}" cy="${102 + (i % 2) * 7}" r="10.5"/>`).join('');
  const ty = ca ? 94 : 112;
  b += `<path class="tropo" d="M${22 + sh} ${ty}${range(7).map(() => 'q11 -9 22 0t22 0').join('')}"/>`;
  for (const x of [74, 158, 242]) b += `<ellipse class="tn" cx="${x + sh}" cy="${ty - 2}" rx="9" ry="6"/>` + (ca ? `<circle class="ca" cx="${x + sh}" cy="${ty - 8}" r="4"/>` : '');
  b += `<rect class="thick" x="16" y="206" width="328" height="17" rx="8"/>`;
  const [hx, hy, r] = [[150, 158, -20], [208, 154, 28], [206, 132, 22], [150, 134, -26], [150, 160, -20]][s];
  b += `<path class="neck" d="M180 208L${hx} ${hy + 8}"/><ellipse class="mhead" cx="${hx}" cy="${hy}" rx="14" ry="19" transform="rotate(${r} ${hx} ${hy})"/>`;
  const pill = (x, y, t, c) => `<g class="${c}"><rect x="${x - 21}" y="${y - 12}" width="42" height="24" rx="12"/><text x="${x}" y="${y + 5}">${t}</text></g>`;
  if (!num) b += s === 0 ? pill(112, 166, 'ATP', 'atp') : s === 1 || s === 2 ? pill(250, 154, 'ADP', 'adp') + pill(297, 154, 'Pi', 'adp') : s === 3 ? pill(232, 176, 'ADP', 'adp') + pill(284, 166, 'Pi', 'adp') : '';
  if (s === 3 && !num) b += `<path class="move" d="M92 134H46m9 -8l-9 8 9 8"/>`;
  if (num) b += N(110, 29, 1) + N(180, 29, 2) + L(286, 64, 268, 64) + N(299, 64, 3) + L(336, 128, 320, 114) + N(340, 138, 4) + N(60, 214, 5) + L(26, 140, 36, 98) + N(24, 150, 6);
  else b += T(84, 66, 'الشبكة البلازمية', ca ? 'visibility="hidden"' : '') + T(330, 138, 'أكتين') + T(306, 200, 'ميوسين');
  return svg(360, 230, 'خطوة من دورة الانقباض', b);
};

/* energy sources over time */
FIG.energy = (_, num = false) => svg(360, 214, 'مصادر طاقة العضلة مع الزمن',
  `<path class="axis" d="M30 14V174H350"/><path class="axis" d="M126 170v8M250 170v8"/>
  <path class="c1" d="M32 24C38 110 50 160 84 173"/><path class="c2" d="M32 173C52 150 50 40 66 38S90 160 122 173"/>
  <path class="c3" d="M44 173C130 160 180 72 330 78"/><path class="c4" d="M134 173C200 150 250 60 342 28"/>`
  + T(78, 196, 'ثوانٍ') + T(188, 196, 'دقائق') + T(300, 196, 'ساعات') + (num ? N(46, 18, 1) + N(84, 34, 2) + N(306, 104, 3) + N(300, 28, 4) : T(62, 18, 'ATP', 'class="t1"') + T(130, 48, 'فوسفات الكرياتين', 'class="t2"') + T(306, 100, 'لاهوائي', 'class="t3"') + T(286, 32, 'هوائي', 'class="t4"')) + `<text class="ax" transform="translate(18 96) rotate(-90)">الطاقة</text>`);

/* isotonic and isometric */
FIG.iso = (_, num = false) => {
  const m = (x, len, w, wy) => `<rect class="tendon" x="${x - 3}" y="18" width="6" height="${wy - 18}"/><ellipse class="meat" cx="${x}" cy="${34 + len / 2}" rx="${w}" ry="${len / 2}"/><path class="iron" d="M${x - 15} ${wy}h30l9 34h-48z"/><text class="kg" x="${x}" y="${wy + 23}">10 kg</text>`;
  return svg(360, 214, 'مقارنة الانقباض متساوي الجهد ومتساوي القياس',
    `<line class="lead" x1="180" y1="10" x2="180" y2="204"/><line class="bar" x1="14" y1="16" x2="166" y2="16"/><line class="bar" x1="194" y1="16" x2="346" y2="16"/>`
    + m(312, 86, 13, 128) + m(228, 56, 21, 96) + `<path class="move" d="M270 146V108m-8 9l8 -9 8 9"/>` + m(132, 86, 13, 128) + m(48, 86, 17, 128)
    + (num ? T(270, 190, 'الشكل 1', 'class="b"') + T(90, 190, 'الشكل 2', 'class="b"') : T(270, 184, 'متساوي الجهد', 'class="b"') + T(270, 203, 'العضلة تقصر، حركة') + T(90, 184, 'متساوي القياس', 'class="b"') + T(90, 203, 'الطول ثابت، لا حركة')));
};

/* knee: f from 0 (kick) to 1 (bent) */
FIG.knee = (f = 1, num = false) => {
  const up = f > .5, H = [236, 34], K = [150, 132], F = up ? [214, 246] : [42, 222], u = [(F[0] - K[0]) / 130, (F[1] - K[1]) / 130];
  const P = (a, b) => [K[0] + u[0] * a - u[1] * b, K[1] + u[1] * a + u[0] * b], cap = [K[0] - 20, K[1] - 3], tq = P(24, 9), th = P(26, -9), qc = up ? 34 : 50, hc = up ? 50 : 32;
  const ls = (A, B, w, cls) => { const d = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [(B[1] - A[1]) / d, -(B[0] - A[0]) / d], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; return `<path class="${cls}" d="M${A}Q${m[0] - n[0] * w} ${m[1] - n[1] * w} ${B}Q${m[0] - n[0] * 3} ${m[1] - n[1] * 3} ${A}z"/>`; };
  const qe = [K[0] - 6, K[1] - 22], he = [K[0] + 17, K[1] - 2], foot = [F[0] - 26 * u[1], F[1] + 26 * u[0]];
  const b = `<path class="skin" d="M${H}L${K}L${F}"/><path class="skin foot" d="M${F}L${foot}"/><path class="limb" d="M${H}L${K}"/><path class="limb" d="M${K}L${F}L${foot}"/>`
    + ls([H[0] - 10, H[1] - 8], qe, qc, num ? 'meat' : up ? 'off' : 'on') + ls([H[0] + 10, H[1] + 6], he, -hc, num ? 'meat' : up ? 'on' : 'off')
    + `<path class="cord" d="M${qe}L${cap}L${tq}"/><path class="cord" d="M${he}L${th}"/><circle class="joint" cx="${K[0]}" cy="${K[1]}" r="11"/><path class="liga" d="M${P(-15, -2)}L${P(16, -2)}"/>`
    + (up ? '<path class="move" d="M92 236Q128 262 168 262m-11 -9l11 9 -11 8"/>' : '<path class="move" d="M150 250Q104 262 62 256m10 -10l-10 10 11 8"/>');
  const mid = P(16, -2), names = num
    ? N(146, 34, 1) + L(158, 40, 176, 56) + N(262, 130, 2) + L(250, 124, 208, 98) + N(74, 118, 3) + L(87, 119, up ? 126 : 122, up ? 134 : 138) + N(250, 178, 4) + L(237, 174, mid[0] + 4, mid[1])
    : T(104, 26, 'رباعية الرؤوس', 'class="b"') + T(104, 44, up ? 'تنبسط (مناهضة)' : 'تنقبض (ناهضة)') + T(298, 118, 'المأبضيّة', 'class="b"') + T(298, 136, up ? 'تنقبض' : 'تنبسط') + T(298, 153, up ? '(ناهضة)' : '(مناهضة)') + T(62, 112, 'وتر') + L(76, 114, up ? 126 : 122, up ? 134 : 138) + T(262, 186, 'رباط') + L(246, 180, mid[0] + 4, mid[1]);
  return svg(360, 284, up ? 'ثني الركبة' : 'مدّ الركبة لركل الكرة', b + names);
};

/* inside one muscle fibre */
FIG.fiber = (_, num = false) => {
  const xs = [150, 222, 294], ys = [72, 104, 136, 168];
  let b = `<rect class="cell" x="14" y="50" width="332" height="142" rx="26"/>`;
  for (const y of ys) b += `<rect class="fib" x="96" y="${y - 12}" width="236" height="22" rx="8"/>` + range(16).map(i => `<line class="strip" x1="${106 + i * 14.4}" y1="${y - 11}" x2="${106 + i * 14.4}" y2="${y + 9}"/>`).join('');
  for (const y of ys) for (const x of [114, 186, 258]) b += `<path class="net" d="M${x - 10} ${y - 9}q14 10 28 0t28 0M${x - 10} ${y + 7}q14 -10 28 0t28 0M${x + 4} ${y - 5}v8M${x + 32} ${y - 5}v8"/>`;
  for (const x of xs) b += `<rect class="tube" x="${x - 5}" y="44" width="10" height="150" rx="5"/>`;
  b += `<path class="mem" d="M14 76Q14 50 40 50H78Q96 121 78 192H40Q14 192 14 166z"/><ellipse class="nuc" cx="48" cy="88" rx="15" ry="9"/>`;
  b += num ? N(330, 226, 1) + L(330, 213, 322, 172) + N(240, 226, 2) + L(240, 213, 252, 174) + N(222, 18, 3) + L(222, 31, 222, 46) + N(48, 18, 4) + L(48, 31, 48, 80)
    : T(312, 226, 'لُيَيْفة عضلية') + L(326, 211, 322, 172) + T(196, 226, 'شبكة بلازمية عضلية') + L(236, 211, 252, 174) + T(222, 26, 'أنيبيب مستعرض') + L(222, 32, 222, 46) + T(48, 26, 'نواة') + L(48, 32, 48, 80);
  return svg(360, 242, 'التركيب الداخلي لليف العضلي', b);
};

/* what the three muscle types share */
FIG.venn = () => svg(360, 330, 'مخطط يبيّن المشترك والمختلف بين أنواع العضلات الثلاثة',
  '<circle class="v1" cx="180" cy="112" r="102"/><circle class="v2" cx="118" cy="214" r="102"/><circle class="v3" cx="242" cy="214" r="102"/>'
  + T(180, 34, 'هيكلية', 'class="b"') + T(180, 58, 'ترتبط بالعظام') + T(180, 78, 'إرادية')
  + T(74, 246, 'قلبية', 'class="b"') + T(74, 268, 'تضخّ الدم') + T(286, 246, 'ملساء', 'class="b"') + T(286, 268, 'خلايا مغزلية')
  + T(112, 150, 'مخطّطة') + T(247, 144, 'في أكثر') + T(247, 161, 'من مكان') + T(180, 262, 'لاإرادية') + T(180, 172, 'أكتين') + T(180, 190, 'وميوسين'));

/* two bookcases pulled together: a model of the sarcomere */
FIG.pull = () => {
  const c = x => `<rect class="case" x="${x}" y="62" width="70" height="104" rx="5"/>${[88, 114, 140].map(y => `<line class="strip" x1="${x + 5}" y1="${y}" x2="${x + 65}" y2="${y}"/>`).join('')}<circle class="nuc" cx="${x + 14}" cy="173" r="7"/><circle class="nuc" cx="${x + 56}" cy="173" r="7"/>`;
  return svg(360, 236, 'شخص في الوسط يسحب خزانتي كتب بحبلين', c(12) + c(278)
    + '<line class="actin" x1="82" y1="106" x2="170" y2="106"/><line class="actin" x1="278" y1="106" x2="190" y2="106"/><circle class="joint" cx="180" cy="66" r="15"/><path class="body" d="M180 84V136M180 136L166 178M180 136L194 178"/><path class="arms" d="M180 92L142 106M180 92L218 106"/><path class="move" d="M96 52H132m-9 -8l9 8 -9 8M264 52H228m9 -8l-9 8 9 8"/>'
    + T(47, 204, 'الخزانة', 'class="b"') + T(47, 222, 'خطّ Z') + T(313, 204, 'الخزانة', 'class="b"') + T(313, 222, 'خطّ Z') + T(180, 204, 'أنت في الوسط', 'class="b"') + T(180, 222, 'خطّ M') + T(118, 128, 'حبل: أكتين') + T(238, 128, 'ذراع: ميوسين'));
};
// Figures shown one step at a time: [title, text] for each step.
FIG.STEPS = { cycle: [
  ['ارتباط ATP', 'يرتبط {ATP} بموقع خاص على رأس الميوسين.'],
  ['تحلّل ATP', 'يتحلّل {ATP} إلى {ADP} و{Pi}، وتثني الطاقة الناتجة رأس الميوسين إلى الخلف.'],
  ['تكوّن الجسر المستعرض', 'تفتح الإشارة العصبية قنوات {Ca²⁺}. يرتبط الكالسيوم بالتروبونين، فتنكشف مواقع الارتباط ويلتصق رأس الميوسين بالأكتين.'],
  ['قوة التجديف', 'يُطلَق {ADP} و{Pi}، فيتغيّر شكل الرأس ويدفع الأكتين نحو خطّ {M}.'],
  ['الانبساط', 'تنتهي الإشارة، ويُضخّ {Ca²⁺} إلى مخازنه بالنقل النشط، فتنبسط العضلة.']
] };
}
