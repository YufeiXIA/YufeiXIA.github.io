(() => {
'use strict';
// ---------- A visitor in the snow field ----------
// Nothing here runs until it is called. Without this file the page works as before.
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v)), ease = v => (v = clamp(v)) * v * (3 - 2 * v);
const n1 = v => (+v).toFixed(1), at = p => `${n1(p[0])} ${n1(p[1])}`;
const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(k => [k, mix(a[k], b[k], t)])) : a + (b - a) * t;
const coat = {
  night: { body: '#f8f7ff', side: '#c6caf0', far: '#a9b0e0', edge: '#a4a8dc', wing: '#c9b4ee', wingFar: '#a591d6', boneFar: '#c6c4ec', horn: '#f3dda9', ring: '#cfa866', hornFar: '#e0c48c', ringFar: '#b9935a', scarf: '#82cafa', knit: '#5aa3dc', wool: '#b9e4ff', eye: '#453858', iris: '#8463c8', glint: '#fff', pink: '#f4b3c4', blush: '#f7a8bb', nose: '#ee9fb0', mouth: '#7b6a94' },
  day: { body: '#fffefc', side: '#cdccf0', far: '#b3b2e2', edge: '#a3a2d8', wing: '#c9b1ea', wingFar: '#a994d6', boneFar: '#d3cdee', horn: '#f2d698', ring: '#c99a52', hornFar: '#dfbb7c', ringFar: '#b2874a', scarf: '#82cafa', knit: '#4f9bd8', wool: '#bfe6ff', eye: '#453858', iris: '#8463c8', glint: '#fff', pink: '#f6aebd', blush: '#f99fb0', nose: '#ec96a8', mouth: '#7b6a94' },
};

// Every pose is a set of numbers, so any two can be blended. Facing right, feet on 0, up is negative.
// s: spine from the tip of the tail to the neck. h: head [x, y, turn]. w: wing [wrist, three tips, end] from its root.
// f: feet [near front, far front, near back, far back]. b: thigh [x, y, size]. c: end of the scarf from the neck. eye: 1 open. tuft: 0 up, 1 down.
const fold = [[-15, -22], [-48, -10], [-43, 3], [-28, 8], [-8, 8]], half = [[-14, -20], [-50, -34], [-52, -15], [-40, 0], [-17, 5]];
const high = [[-8, -30], [-30, -68], [-50, -48], [-50, -22], [-20, 4]], low = [[-2, 24], [-20, 60], [-42, 48], [-48, 28], [-22, 6]];
const poses = {
  stand: { s: [[-49, -41], [-49, -30], [-42, -20], [-28, -19], [-14, -23], [-3, -25], [6, -29], [10, -37], [13, -43]], h: [16, -62, 0], w: fold, f: [[9, 0], [15, -1], [-14, 0], [-7, -1]], b: [-14, -19, 13], c: [[4, 12], [5, 22]], eye: 1, tuft: 0, ear: 0 },
  // The two ends of a hop: gathered on the snow, and stretched out in the air.
  tuck: { s: [[-46, -34], [-47, -24], [-40, -15], [-26, -16], [-13, -20], [-3, -22], [6, -26], [10, -33], [13, -39]], h: [17, -57, 3], w: half, f: [[13, 0], [19, -1], [-9, 0], [-3, -1]], b: [-13, -16, 13.5], c: [[-9, 10], [-20, 16]], eye: 1, tuft: .1, ear: 0 },
  leap: { s: [[-57, -38], [-55, -28], [-46, -21], [-32, -21], [-17, -24], [-4, -26], [7, -31], [12, -39], [15, -45]], h: [19, -65, -5], w: high, f: [[24, -13], [28, -15], [-28, -10], [-23, -12]], b: [-17, -21, 12.5], c: [[-16, 4], [-30, 7]], eye: 1, tuft: .1, ear: 0 },
  look: { s: [[-61, -16], [-54, -11], [-43, -11], [-30, -16], [-16, -23], [-4, -24], [7, -25], [14, -29], [18, -32]], h: [26, -40, 22], w: fold, f: [[9, 0], [15, -1], [-16, 0], [-9, -1]], b: [-16, -20, 13], c: [[0, 10], [-2, 20]], eye: .85, tuft: .12, ear: -.35 },
  sleep: { s: [[8, -2.500], [-10, -4.500], [-32, -7], [-41, -15], [-26, -20], [-12, -24], [1, -21], [8, -20], [13, -19]], h: [20, -25, 8], w: [[-15, -19], [-45, -3], [-35, -8], [-23, -7], [-6, 4]], f: [[31, -.5], [40, -1], [-14, -1], [-10, -2]], b: [-25, -17, 15], c: [[-8, 7], [-13, 14]], eye: 0, tuft: 1, ear: -.9 },
  sit: { s: [[4, -2.500], [-15, -4.500], [-35, -7], [-35, -16], [-14, -18], [-5, -27], [3, -36], [5, -42], [7, -46]], h: [11, -65, -9], w: [[-15, -22], [-49, 0], [-42, 10], [-27, 11], [-6, 9]], f: [[9, 0], [16, -1], [1, 0], [6, -1]], b: [-12, -15, 15.500], c: [[4, 13], [4, 23]], eye: 1, tuft: 0, ear: 0 },
  // Half way down, with the tail coming round low, and awake but still lying.
  down: { s: [[-62, -4], [-54, -5], [-43, -8], [-34, -14], [-23, -21], [-9, -24], [5, -22], [12, -22], [17, -22]], h: [24, -31, 14], w: fold, f: [[16, 0], [22, -1], [-17, -1], [-12, -2]], b: [-22, -18, 14], c: [[-2, 9], [-3, 18]], eye: .5, tuft: .4, ear: -.6 },
  wake: { s: [[8, -2.500], [-10, -4.500], [-32, -7], [-41, -15], [-27, -19], [-13, -22], [2, -22], [9, -31], [13, -37]], h: [18, -55, -4], w: fold, f: [[16, 0], [22, -1], [-14, -1], [-10, -2]], b: [-25, -17, 15], c: [[4, 10], [4, 20]], eye: 1, tuft: .1, ear: 0 },
  bow: { s: [[-54, -60], [-51, -47], [-43, -37], [-32, -32], [-18, -31], [-4, -25], [8, -17], [15, -17], [20, -19]], h: [27, -34, -12], w: high, f: [[29, 0], [35, -1], [-17, 0], [-10, -1]], b: [-17, -25, 13], c: [[0, 9], [-2, 16]], eye: 0, tuft: -.3, ear: -.2 },
  fly: { s: [[-76, -27], [-62, -24], [-48, -25], [-34, -27], [-18, -28], [-4, -28], [9, -30], [19, -34], [25, -37]], h: [35, -45, 4], w: high, f: [[2, -12], [7, -14], [-30, -14], [-25, -16]], b: [-17, -26, 11], c: [[-16, 1], [-30, 6]], eye: 1, tuft: .4, ear: .3 },
};
for (const k in poses) poses[k].joy = k === 'leap' ? 1 : k === 'tuck' ? .6 : 0; // an open smile
const thick = [1.5, 5.4, 7.8, 9.4, 13, 14, 12.5, 10.5, 9];

// The spine with its thickness: a smooth strip from point a to point b, or only its lower side.
function strip(s, a, b, lo = -1, line) {
  const up = [], q = i => s[clamp(i, 0, 8)];
  for (let i = a; i <= b + .001; i += .125) {
    const j = Math.min(7, Math.floor(i)), t = i - j, c = k => { const [p0, p1, p2, p3] = [-1, 0, 1, 2].map(d => q(j + d)[k]); return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3); };
    const r = thick[j] + (thick[j + 1] - thick[j]) * t; up.push([c(0), c(1), r]);
  }
  const edge = (i, m) => { const p = up[Math.max(0, i - 1)], e = up[Math.min(up.length - 1, i + 1)], dx = e[0] - p[0], dy = e[1] - p[1], l = Math.hypot(dx, dy) || 1, [x, y, r] = up[i]; return [x - dy / l * r * m, y + dx / l * r * m]; };
  const top = up.map((_, i) => at(edge(i, lo))).join('L'), low = up.map((_, i) => at(edge(i, 1)));
  return line ? `M${top}M${low.join('L')}` : `M${top}L${low.reverse().join('L')}Z`;
}
function wing(root, w, skin, bone, edge) {
  const p = w.map(([x, y]) => [root[0] + x, root[1] + y]), [wrist, ...tips] = p, dip = (a, b) => at([(a[0] + b[0]) / 2 * .78 + wrist[0] * .22, (a[1] + b[1]) / 2 * .78 + wrist[1] * .22]);
  const rays = (w1, w2, k) => `<path d="M${at(wrist)}L${at(tips[1])}M${at(wrist)}L${at(tips[2])}" stroke="${k}" stroke-width="${w2}"/><path d="M${at(root)}L${at(wrist)}L${at(tips[0])}" stroke="${k}" stroke-width="${w1}"/>`;
  return `<path d="M${at(root)}L${at(wrist)}L${at(tips[0])}${tips.slice(1).map((t, i) => `Q${dip(tips[i], t)} ${at(t)}`).join('')}Z" fill="${skin}"/><g fill="none">${rays(4.2, 2.6, edge)}${rays(2.800, 1.500, bone)}</g>`;
}
// One picture of the visitor. flat: a single colour, for a shadow in the sky.
function draw(p, c, flat) {
  if (flat) c = Object.fromEntries(Object.keys(c).map(k => [k, flat]));
  const { s, h, f, b, eye, tuft } = p, root = [(s[5][0] + s[6][0]) / 2 - 1, (s[5][1] + s[6][1]) / 2 - 6], neck = s[8], chest = s[6];
  const line = (d, w, fill, more = '') => `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}"${more}/>`;
  const leg = (from, to, w, fill, back) => { const [x, y] = to; return line(`M${at(from)}Q${at([(from[0] + x) / 2 + (back ? -3 : 1.5), (from[1] + y) / 2])} ${at([x, y - 5.5])}`, w, fill) + `<path d="M${at([x - 6.5, y])}q-1.500-9.500 7-9.500q8.500 0 9.500 6.500q0 3-3 3z" fill="${fill}"/>` + (flat || fill === c.far ? '' : line(`M${at([x + 2.2, y - .8])}q-1-1.800-.2-3.400M${at([x + 6, y - .8])}q-.8-1.600-.1-3`, .9, c.edge)); };
  const shoulder = [chest[0] - 1, chest[1] + 4], rim = (i, j) => line(strip(s, i, j, -1, 1), 2.2, c.edge) + `<path d="${strip(s, i, j)}" fill="${c.body}"/>`;
  // The scarf: two thick rounds of knitting and one long end with a fringe.
  const ny = s[7][0] - s[8][0], nx = s[8][1] - s[7][1], nl = Math.hypot(nx, ny) || 1, vx = Math.abs(nx) / nl, vy = ny / nl * Math.sign(nx || 1) * (1 - .85 * vx * vx);
  const round = (d, r, w) => { const o = [neck[0] - vy * d, neck[1] + vx * d + 1], q = [[-r, 0], [0, 4], [r, 0]].map(([k, m]) => [o[0] + vx * k - vy * m, o[1] + vy * k + vx * m]), way = `M${at(q[0])}Q${at(q[1])} ${at(q[2])}`; return line(way, w + 1.6, c.knit) + line(way, w, c.scarf) + line(way, w * .5, c.wool, ' stroke-dasharray="1.200 3.400" stroke-linecap="butt" opacity=".7"'); };
  const e = p.c.map(([x, y]) => [neck[0] + x, neck[1] + 4 + y]), a = [neck[0] + 2, neck[1] + 8], dx = e[1][0] - e[0][0], dy = e[1][1] - e[0][1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], hang = `M${at(a)}Q${at(e[0])} ${at(e[1])}`;
  const end = line([-4.2, -1.4, 1.4, 4.2].map(k => `M${at([e[1][0] - u[1] * k, e[1][1] + u[0] * k])}l${at([u[0] * 5, u[1] * 5])}`).join(''), 2, c.scarf) + line(hang, 12, c.knit, ' stroke-linecap="butt"') + line(hang, 10.500, c.scarf, ' stroke-linecap="butt"') + line(hang, 4.500, c.wool, ' stroke-dasharray="1.200 3.400" stroke-linecap="butt" opacity=".7"');
  const horn = (move, fill, ring) => `<g transform="${move}"><path d="M-13-10.500C-21-15.500-29-19.500-39-24.500C-29-26-14-25.500-5.500-19.500Z" fill="${fill}"/>${line('M-16-12.800Q-15.500-18.500-11.500-22.800M-21-15.800Q-20.500-20.300-17.500-24M-26.500-18.500Q-26-21.800-24-24.900', 1.2, ring)}</g>`;
  // An eye: the lid follows how far it is open. k: size, the far one is narrower.
  const look = (x, y, kx, ky, far) => { const m = far ? -1 : 1, X = v => n1(x + v * kx * m), o = Math.max(.65, eye), Y = v => n1(y + v * ky * o), Z = v => n1(y + v * ky); return eye > .42
    ? `<g transform="translate(${x} ${y}) scale(${kx} ${(ky * o).toFixed(3)})"><ellipse rx="5.200" ry="6.800" fill="${c.eye}"/><ellipse cx=".3" cy="1.900" rx="4.200" ry="4.500" fill="${c.iris}"/><ellipse cx=".5" cy="-.6" rx="2.200" ry="2.900" fill="${c.eye}"/><circle cx="2" cy="-3" r="2" fill="${c.glint}"/><circle cx="-1.900" cy="3.200" r="1.100" fill="${c.glint}"/></g>${line(`M${X(-5.6)} ${Y(-1.6)}C${X(-5)} ${Y(-9)} ${X(4)} ${Y(-9.6)} ${X(5.6)} ${Y(-3)}`, 1.4, c.eye)}${line(`M${X(-4.8)} ${Y(-4.8)}Q${X(-6.6)} ${n1(+Y(-5.4))} ${X(-7.4)} ${n1(Y(-5.4) - 1.6)}M${X(-5.5)} ${Y(-2.4)}Q${X(-7.4)} ${Y(-2.4)} ${X(-8.6)} ${n1(Y(-2.4) - 1.2)}`, 1.1, c.eye)}`
    : line(`M${X(-5.4)} ${Z(-.8)}Q${X(0)} ${Z(5.4)} ${X(5.4)} ${Z(-.2)}`, 1.6, c.eye) + line(`M${X(-4.6)} ${Z(.4)}L${X(-7.2)} ${Z(1.6)}M${X(-2.6)} ${Z(2)}L${X(-4.4)} ${Z(4.4)}`, 1.1, c.eye); };
  return `<g stroke-linecap="round" stroke-linejoin="round">${wing([root[0] + 7, root[1] - 1], p.w.map(([x, y]) => [x + 3, y - 3]), c.wingFar, c.boneFar, c.boneFar)}
    ${leg([shoulder[0] + 6, shoulder[1]], f[1], 10, c.far)}${leg([b[0] + 6, b[1] + 4], f[3], 10, c.far, 1)}
    ${rim(3.5, 8)}<path d="${strip(s, 4, 7.5, .3)}" fill="${c.side}"/>
    ${leg(shoulder, f[0], 11.500, c.body)}${leg([b[0] - 1, b[1] + 5], f[2], 11, c.body, 1)}
    <circle cx="${n1(b[0])}" cy="${n1(b[1])}" r="${n1(b[2])}" fill="${c.body}"/>${line(`M${at([b[0] - b[2] * .1, b[1] - b[2] * .95])}Q${at([b[0] + b[2] * 1.3, b[1] - b[2] * .5])} ${at([b[0] + b[2] * .7, b[1] + b[2] * .75])}`, 1.4, c.side)}
    ${rim(0, 3.5)}<path d="${strip(s, 3.25, 4)}" fill="${c.body}"/><path d="${s[0][0] > s[2][0] ? strip(s, .5, 2.1, .3) : strip(s, .8, 3.500, .35)}" fill="${c.side}"/>
    ${wing(root, p.w, c.wing, c.body, c.edge)}
    ${end}${round(10, 12, 9.5)}${round(3, 12.5, 9.5)}
    <g transform="translate(${at(h)}) rotate(${n1(h[2])}) scale(1.1)">${horn('translate(12 -10) rotate(20 -9 -15)', c.hornFar, c.ringFar)}
      <path d="M-14-12C-9-24 4-29 15-24.500C22.500-21 26.500-15 27.500-8.500C32-7.500 33.500-1.500 31.500 3C29.500 8.500 24.500 13 17.500 15C11 17 4 17 0 15.500L-5 21L-6 15.500L-13 18.500L-11.500 12L-19 12.500L-15.500 6L-21 3.500L-16.500-1C-17.500-5-16.500-9-14-12Z" fill="${c.body}" stroke="${c.edge}" stroke-width="1.1"/>
      <path d="M32 1.500C30.500 7.500 24.500 13 17.500 15C11 17 4 17 0 15.500L-5 21L-6 15.500L-13 18.500L-11.500 12C-4 14.500 6 13.500 14 11.500C21 10 28 7.500 32 1.500Z" fill="${c.side}" opacity=".75"/>
      ${horn('', c.horn, c.ring)}
      <g transform="translate(-9 -3) rotate(${n1(-26 * p.ear)})"><path d="M2-8C-9-14-24-12-35-3.500C-28-1.500-22 6.500-8 7.500C-3 8 2 5 3 1Z" fill="${c.body}" stroke="${c.edge}" stroke-width="1.1"/><path d="M-4-5.500C-12-8.500-22-7.500-30-3.500C-23-1.500-18 3.500-8 4C-6.500 1-7.500-2-4-5.500Z" fill="${c.pink}"/><path d="M4-9L-5-4.500L-1-3.500L-7 1L-1.500 1.500L-4 7L5 6Z" fill="${c.body}"/></g>
      <ellipse cx="5" cy="7.500" rx="5.200" ry="3" fill="${c.blush}" opacity=".6"/>
      ${look(11, -3, 1, 1)}${look(24.3, -5.6, .56, .8, 1)}${flat ? '' : line('M6.500-14Q10-16.500 13.500-14.800', 1.3, c.side)}
      <path d="M28-3.400Q30.300-5 32.200-3Q32-.7 30.300-.6Q28.500-1.200 28-3.400Z" fill="${c.nose}"/>${p.joy > .1 ? `<path d="M20.5 7Q25.5 9.200 28.800 4.600Q${n1(29.5 - p.joy)} ${n1(8 + 5.5 * p.joy)} ${n1(25 - p.joy)} ${n1(9 + 3.5 * p.joy)}Q21.5 ${n1(9 + 2 * p.joy)} 20.5 7Z" fill="${c.nose}" stroke="${c.mouth}" stroke-width="1.1"/>` : line('M20.5 7.2Q25.5 9.6 28.8 4.6', 1.2, c.mouth)}
      <g transform="translate(9 -24) rotate(${n1(tuft * 42)}) scale(1 ${(1 - .16 * tuft).toFixed(3)})">${[[3.8, c.edge], [2.5, c.body]].map(([w, k]) => line('M0 1C7-7 8-20-2.500-22.500C-11-24-15-15.500-10-12.500C-6.500-10.800-4.500-14.500-7-16', w, k)).join('')}</g>
    </g></g>`;
}

// ---------- Where things are ----------
const $ = (q, root = document) => root.querySelector(q), still = matchMedia('(prefers-reduced-motion:reduce)');
const field = { top: { host: $('#top'), coat: coat.day }, about: { host: $('#about'), coat: coat.night, dark: true } };
const wave = Math.sin, bell = v => wave(clamp(v) * Math.PI);

// Measure one scene: the way from the edge of the wood to the fox, and the trails it must not step on.
function survey(st) {
  const v = st.host.view, [fx, fy, fh] = v.fox, [tx, ty, th] = v.tree, f = fh * (st.dark ? .0089 : .0095), box = st.host.getBoundingClientRect();
  const near = y => .125 + .875 * (y - v.hy) / (1.02 * v.deep), size = y => f * near(y) / near(fy);
  const prints = [...st.host.querySelectorAll('.trail .pr')].map(e => { const b = e.getBoundingClientRect(); return { x: b.left - box.left + b.width / 2, y: b.top - box.top + b.height / 2, w: b.width / 2, h: b.height / 2 }; });
  // At night there is room nose to nose on a wide screen. Elsewhere she lies at the fox's back.
  const edge = fx + .6 * fh + 5, wall = Math.min(...prints.filter(p => p.x > edge && p.y - p.h < fy + 2 && p.y + p.h > fy - 52 * f).map(p => p.x - p.w));
  const face = st.dark && wall - edge > 108 * f, dir = face ? -1 : 1;
  const end = [face ? edge + 57 * f : st.dark ? fx - .54 * fh - 5 - 57 * f : fx - .8 * fh, fy + (st.dark ? 1 : -1)];
  const turn = [end[0] + (face ? 26 : -24) * f, end[1]], z0 = size(ty), start = [tx + 14 * z0 - .2 * th, ty + 1], D = start[0] - turn[0];
  const P = [start, [start[0] - .34 * D, start[1] + 1], face ? [turn[0] + .24 * D, turn[1] + 9 * f] : [fx + .5 * fh, fy - .2 * fh], turn], way = [];
  let s = 0; for (let i = 0; i <= 160; i++) { const t = i / 160, u = 1 - t, q = [0, 1].map(k => u ** 3 * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t ** 3 * P[3][k]); if (i) s += Math.hypot(q[0] - way[i - 1][0], q[1] - way[i - 1][1]); way.push([...q, s]); }
  const go = d => { let i = way.findIndex(p => p[2] >= d); if (i < 1) i = i < 0 ? 160 : 1; const a = way[i - 1], b = way[i], t = clamp((d - a[2]) / (b[2] - a[2])); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  // One leap over each place where the way crosses a trail.
  const leaps = []; for (const [x, y, d] of way) if (prints.some(p => Math.hypot(x - p.x, (y - p.y) / .56) < p.w + 9 * size(y))) { const l = leaps[leaps.length - 1]; l && d - l[1] < 45 * f ? l[1] = d : leaps.push([d, d]); }
  leaps.forEach(l => { l[0] -= 3; l[1] += 3; });
  const mine = []; let side = 1;
  const step = (x, y, a, d) => { const z = size(y) * .52; side = -side; mine.push({ d, m: `<g transform="translate(${n1(x - wave(a) * side * 4 * z)} ${n1(y + Math.cos(a) * side * 6 * z * .56)}) scale(${z.toFixed(3)} ${(z * .56).toFixed(3)}) rotate(${n1(a * 57.3 + 90)})"><ellipse cy="6" rx="7" ry="6"/><path d="M-3-1L-1-18L4-1ZM-9 2L-14-12L-4-1ZM9 2L14-12L4-1Z"/></g>` }); };
  // She hops: the places where she lands, never on a trail. Each landing leaves two pairs of prints.
  const n = clamp(Math.round(s / (150 * f)), 4, 6), land = [];
  for (let k = 0; k <= n; k++) { let d = s * (k / n) * (1.14 - .14 * k / n); if (k && k < n) for (const [a, b] of leaps) if (d > a - 12 * f && d < b + 12 * f) d = d - a < b - d && a > 40 * f ? a - 12 * f : Math.min(s, b + 12 * f); land.push(d); }
  for (const l of land) for (const k of [-15, -7, 7, 15]) { const d = l + k * size(go(l)[1]); if (d < 20 * z0 || d > s || leaps.some(q => d > q[0] && d < q[1])) continue; const a = go(d - 2), b = go(d + 2); step(...go(d), Math.atan2((b[1] - a[1]) / .56, b[0] - a[0]), d); }
  for (const k of [.45, .95]) step(turn[0] + (end[0] - turn[0]) * k, end[1], dir < 0 ? Math.PI : 0, s + k);
  Object.assign(st, { f, size, dir, end, turn, go, len: s, leaps, land, mine, z0, face });
  const [ox, oy, or] = v.orb, r = Math.max(22, or), left = Math.min(ox - or, end[0] - 60 * f), right = Math.max(ox + or, fx + .6 * fh);
  if (st.box) st.box.style.cssText = `left:${left}px;top:${oy - or}px;width:${right - left}px;height:${fy - oy + or}px`;
}

// ---------- What happens, second by second ----------
// Each act gives the figure at time t: pose, place, size, lift, facing. walked: how far, for the prints.
// One hop, q from landing to landing. gone(q): how far along it she is. high: how high. reach: its length in her own size.
const gone = q => q - .1 * wave(q * 2 * Math.PI);
function hop(q, high, reach) {
  const turn = q * 2 * Math.PI, sway = lag => wave(turn - lag), k = .5 - .5 * Math.cos(turn), p = mix(poses.tuck, poses.leap, k ** .8);
  const air = clamp((q - .1) / .8), lift = high * 4 * air * (1 - air) - 3 * (1 - ease(Math.min(q, 1 - q) / .12)), lean = -13 * wave(clamp((q - .02) / .96) * 2 * Math.PI) * Math.min(1, high / 16);
  // A foot stays where it stands on the snow from phase a (before the landing) to phase b, then swings forward.
  const foot = ([x, y], [, up], a, b) => {
    const on = v => x - (gone(v) - Math.round(v)) * reach, flat = v => [on(v), y + lift - on(v) * Math.tan(lean / 57.3)];
    if (q <= b || q >= 1 + a) return flat(q);
    const t = (q - b) / (1 + a - b), e = ease(t), near = Math.max(1 - t / .25, (t - .75) / .25, 0), fly = [on(b) * (1 - e) + (x - (gone(1 + a) - 1) * reach) * e, y + up * bell(t)];
    return [clamp(fly[0], -33, 33), fly[1] + (flat(q)[1] - y) * near * near];
  };
  const [t, l] = [poses.tuck.f, poses.leap.f]; p.f = [foot(t[0], l[0], -.13, .08), foot(t[1], l[1], -.1, .1), foot(t[2], l[2], -.04, .16), foot(t[3], l[3], -.02, .18)];
  p.s = p.s.map(([x, y], i) => [x, i < 4 ? y + (4 - i) * 2.7 * sway(.5 + (4 - i) * .28) : y]); // the tail follows
  p.h = [p.h[0], p.h[1] + 1.8 * sway(.3), p.h[2] - .55 * lean];
  p.w = mix(half, poses.leap.w, .5 + .5 * Math.cos(turn - .4)); p.c = [[p.c[0][0], p.c[0][1] + 4 * sway(.5)], [p.c[1][0], p.c[1][1] + 10 * sway(.9)]];
  p.ear = .75 * sway(.35); p.tuft += .4 * sway(.8);
  return { pose: p, lift, lean, squash: .07 * (1 - ease(Math.min(q, 1 - q) / .16)) };
}
// From behind the tree to the fox's side. t runs from the first glimpse; she stands still at 3.3.
function come(st, t) {
  const { size, f } = st, out = { flip: -1, lift: 0, walked: 0 }; let p = { ...poses.stand };
  if (t < .55) { // Horns and scarf show first.
    const [x, y] = st.go(0), hide = 46 * st.z0 + .2 * st.host.view.tree[2]; p.h = [p.h[0], p.h[1], -5 * bell(t / .5)]; p.c = mix(p.c, [[-14, 5], [-25, 12]], bell(t / .5));
    return { ...out, pose: p, x: x + hide * (1 - ease(t / .34)), y, z: size(y), clip: true };
  }
  const u = (t - .55) / 1.65, hops = st.land.length - 1;
  if (u < 1) {
    const i = Math.min(hops - 1, Math.floor(u * hops)), q = u * hops - i, a = st.land[i], b = st.land[i + 1], d = a + (b - a) * gone(q), [x, y] = st.go(d), z = size(y);
    const over = st.leaps.some(l => l[0] >= a - 1 && l[1] <= b + 1), h = hop(q, over ? 25 : i === hops - 1 ? 11 : 16, (b - a) / z); if (!i) h.pose = mix(p, h.pose, ease(q / .2));
    const puff = i && q < .5 ? [...st.go(a), size(st.go(a)[1]), q * 2] : 0;
    return { ...out, ...h, puff, x, y, z, walked: d - 8 * z, clip: x > st.host.view.tree[0] - 75 * z };
  }
  // Two soft steps, the second one softer.
  const [a, b] = [ease((t - 2.32) / .48), ease((t - 2.82) / .48)], k = (a + b) / 2, up = [bell((t - 2.32) / .48), .7 * bell((t - 2.82) / .48)], w = up[0] + up[1];
  const calm = ease((t - 2.2) / .3), still = hop(0, 11, 0); p = mix(still.pose, mix(p, poses.look, .22 * ease((t - 2.3) / .5)), calm);
  p.f = p.f.map(([fx2, fy2], i) => [fx2 + (i % 3 ? 5 * up[1] : 5 * up[0]), fy2 - 5 * (i % 3 ? up[1] : up[0])]);
  const flip = st.dir < 0 ? -1 : -Math.cos(Math.PI * ease((t - 2.2) / .24));
  return { ...out, pose: p, x: st.turn[0] + (st.end[0] - st.turn[0]) * k, y: st.end[1], z: size(st.end[1]), lift: 1.2 * w + still.lift * (1 - calm), squash: still.squash * (1 - calm), flip: Math.abs(flip) < .35 ? .35 * (flip < 0 ? -1 : 1) : flip, walked: st.len + k + (b > .9 ? 1 : 0) };
}
// Blend two poses, with the tail going round behind on its way to the front (or back).
const swing = (from, to, k, t) => { const p = mix(from, to, k); p.s = p.s.map((q, i) => i < 4 ? mix(mix(from.s[i], poses.down.s[i], ease(t * 2)), to.s[i], ease(t * 2 - 1)) : q); return p; };
const home = (st, pose, more) => ({ pose, x: st.end[0], y: st.end[1], z: st.size(st.end[1]), lift: 0, flip: st.dir, walked: 1e9, ...more });
// Lie down. The tail comes round last but one, and the tuft last of all.
function rest(from, t) {
  const a = ease(t / .6), b = ease((t - .45) / .75), c = ease((t - .55) / .85), p = mix(mix(from, poses.down, a), poses.sleep, b);
  p.s = p.s.map((q, i) => i < 4 ? mix(mix(from.s[i], poses.down.s[i], ease(t / .7)), poses.sleep.s[i], c) : q);
  p.eye = mix(from.eye, 0, ease((t - .55) / .4)); const w = clamp((t - .95) / .9); p.tuft = mix(from.tuft, 1, ease(w * 1.25)) + .12 * wave(w * 9) * (1 - w);
  return p;
}
const acts = {
  night: { end: 7, at(st, t) { return t < 1.4 ? { fly: t / 1.4 } : (t -= 1.4) < 3.3 ? come(st, t) : t < 3.9 ? home(st, mix(mix(poses.stand, poses.look, .22), poses.look, ease((t - 3.3) / .4))) : home(st, rest(poses.look, t - 3.75)); } },
  day: { end: 4.5, at(st, t) { if (t < 3.35) return come(st, t); const k = ease((t - 3.35) / .7), p = swing(mix(poses.stand, poses.look, .22), poses.sit, k, (t - 3.3) / 1.05); p.eye = 1 - .95 * bell((t - 4.05) / .22); return home(st, p); } },
  dusk: { end: 2.6, at(st, t) { return home(st, rest(poses.sit, t - .5)); } },
  dawn: { end: 3.7, at(st, t) {
    const back = -46 * st.z1, a = ease((t - .25) / .6), b = ease((t - .9) / .35), c = ease((t - 1.95) / .5), k = ease((t - 2.15) / .9);
    let p = t < .75 ? mix(poses.sleep, poses.wake, a) : swing(poses.wake, poses.bow, b, (t - .75) / .55); if (b) p.w = mix(p.w, [[-9, -31], [-24, -72], [-52, -50], [-54, -20], [-20, 4]], .5 * wave((t - .9) * 9) * bell((t - .9) / 1.1) ** 2);
    p = mix(p, swing(poses.stand, poses.sit, k, (t - 2.3) / .95), c); if (c) { const w = bell(k); p.f = p.f.map(([x, y], i) => [x + (i % 3 ? -6 : 6) * wave(k * 12.6) * w, y - 5 * w * Math.abs(wave(k * 6.3 + (i % 3 ? 1.6 : 0)))]); }
    if (t < .75) p.eye = ease((t - .45) / .3); return home(st, p, { x: st.end[0] + back * (1 - k) });
  } },
};
const rested = st => home(st, st.dark ? poses.sleep : poses.sit);

// ---------- Drawing it ----------
const figure = (st, a) => `<g transform="translate(${n1(a.x)} ${n1(a.y - a.lift * a.z)}) scale(${(a.flip * a.z * (1 + (a.squash || 0))).toFixed(4)} ${(a.z * (1 - (a.squash || 0))).toFixed(4)}) rotate(${n1(a.lean || 0)})">${draw(a.pose, st.coat)}</g>`;
// A little snow thrown up where she lands.
const puff = (x, y, z, t) => `<g fill="#fff" opacity="${(.85 * (1 - t)).toFixed(2)}">${[[-19, 7, 1.7], [-11, 13, 2.2], [-3, 9, 1.4], [8, 12, 1.9], [17, 6, 1.5]].map(([a, b, r]) => `<circle cx="${n1(x + a * z * (.6 + .8 * t))}" cy="${n1(y + (2 - b * 4 * t * (1 - t)) * z)}" r="${n1(r * z)}"/>`).join('')}</g>`;
function show(st, a) {
  const v = st.host.view, [ox, oy, or] = v.orb;
  if (a.fly !== undefined) { // A small shadow passes before the moon, with two strokes of its wings.
    const u = a.fly, [tx, ty] = v.tree, x0 = ox - 2.4 * or, x = x0 + (tx - x0) * (u * .8 + .2 * u * u), k = (x - x0) / (tx - x0), m = (ox - x0) / (tx - x0), top = oy - .12 * or;
    const y = k < m ? top + .5 * or * (1 - k / m) ** 2 : top + (ty - 4 - top) * ((k - m) / (1 - m)) ** 2, s = or / 50 * .46 * (1 - .45 * Math.max(0, k - m)), beat = clamp((u - .08) / .72), w = Math.cos(beat * 4 * Math.PI), p = { ...poses.fly };
    p.w = beat < 1 && beat > 0 ? mix(low, high, .5 + .5 * w) : half; p.w = p.w.map(q => q.map(n => n * 1.25)); p.s = p.s.map(([a2, b2], i) => [a2, b2 + (i < 4 ? (4 - i) * 1.8 * wave(beat * 12.6 - 1) : 0)]);
    st.sky.innerHTML = `<g opacity="${clamp(Math.min(u * 9, (1 - u) * 9)).toFixed(2)}" transform="translate(${n1(x)} ${n1(y + 3 * w * s)}) scale(${s.toFixed(3)}) rotate(${n1(k < m ? -10 + 10 * k / m : 26 * (k - m) / (1 - m))}) translate(0 30)">${draw(p, st.coat, '#3d3576')}</g>`;
    st.body.innerHTML = ''; return;
  }
  if (st.sky.firstChild) st.sky.innerHTML = '';
  const seen = st.mine.filter(m => m.d <= a.walked); if (seen.length !== st.seen) { st.seen = seen.length; st.prints.innerHTML = seen.map(m => m.m).join(''); }
  const flat = Math.max(.4, 1 - a.lift / 60), g = (a.x - ox) * .05;
  st.body.innerHTML = `<g${a.clip ? ` clip-path="url(#wood-${st.host.id})"` : ''}><ellipse cx="${n1(a.x + g)}" cy="${n1(a.y + 2 * a.z)}" rx="${n1(42 * a.z * flat)}" ry="${n1(6 * a.z * flat)}" fill="${v.pal.shadow}" opacity=".5"/>${figure(st, a)}${a.puff ? puff(...a.puff) : ''}</g>`;
}
function mount(st) {
  const v = st.host.view, svg = $('svg:not(.sky)', st.host);
  if (!st.over) {
    st.over = document.createElementNS(svg.namespaceURI, 'svg'); st.over.setAttribute('class', 'guest'); st.over.setAttribute('aria-hidden', 'true'); svg.after(st.over);
    st.box = document.createElement('div'); st.box.className = 'stage'; st.host.append(st.box);
  }
  survey(st); st.z1 = st.size(st.end[1]); st.seen = -1;
  st.over.setAttribute('viewBox', `0 0 ${v.W} ${v.H}`);
  st.over.innerHTML = `<clipPath id="wood-${st.host.id}"><rect width="${v.tree[0]}" height="${v.H}"/></clipPath><g fill="${v.pal.ink}" opacity=".42"></g><g></g>`;
  [, st.prints, st.body] = st.over.children; st.over.append($('.tree', svg).cloneNode(true), $('.fox', svg).cloneNode(true));
  st.sky = document.createElementNS(svg.namespaceURI, 'g'); if (st.dark) $('.orb', svg).after(st.sky);
}

// ---------- One visitor, for as long as the page is open ----------
const all = Object.values(field), now = { wanted: false, here: false, cut: false }; let watch, frame = 0, last = 0;
const say = document.createElement('p'); say.className = 'unseen'; say.setAttribute('role', 'status'); document.body.append(say);
const settle = st => { st.act = null; st.done = true; show(st, rested(st)); if (!say.textContent) say.textContent = st.dark ? 'A small dragon has fallen asleep beside the fox.' : 'A small dragon has sat down beside the fox.'; };
function look(st) { // called whenever a scene comes into or goes out of view
  if (!st.on) { if (st.act && st.t > 0) { now.cut = true; settle(st); } return; }
  if (now.wanted && (st.full || still.matches)) { now.wanted = false; now.here = true; st.act = acts[st.dark ? 'night' : 'day']; st.t = 0; }
  else if (now.here && !st.done && !st.act) { if (now.cut) settle(st); else { st.act = acts[st.dark ? 'dusk' : 'dawn']; st.t = 0; show(st, st.act.at(st, 0)); } }
  if (st.act && still.matches) settle(st);
  if (!frame && now.here && !still.matches) { last = performance.now(); frame = requestAnimationFrame(tick); }
}
function tick(time) {
  frame = 0; const st = all.find(s => s.on && s.act) || all.find(s => s.on && s.done); if (!st || still.matches) return;
  frame = requestAnimationFrame(tick);
  if (st.act) {
    const dt = Math.min(.05, (time - last) / 1000); last = time; if (!st.full && !st.t) return;
    st.t += dt; if (st.t >= st.act.end) settle(st); else show(st, st.act.at(st, st.t));
  } else if (time - last > (st.poke ? 15 : 90)) { // asleep or sitting: only a slow breath
    last = time; const a = rested(st), p = { ...a.pose }, b = wave(time / 1000 * (st.dark ? 1.5 : 1.9)), e = st.poke ? (time - st.poke) / 700 : 1;
    p.s = p.s.map(([x, y], i) => [x, y - (i > 3 && i < 7 ? .7 * b : 0)]); if (!st.dark) p.h = [p.h[0], p.h[1] - .5 * b, p.h[2]];
    if (e < 1) { const w = wave(e * 15) * (1 - e); st.dark ? p.tuft -= .45 * bell(e) + .2 * w : p.ear = w; } else st.poke = 0;
    show(st, { ...a, pose: p });
  }
}
function call() {
  if (now.here) { const st = all.find(s => s.on && s.done); if (st && !still.matches && !st.poke) st.poke = performance.now(); return; }
  if (now.wanted || !all.every(st => st.host.view)) return;
  now.wanted = true; all.forEach(mount);
  watch = new IntersectionObserver(list => { for (const e of list) { const st = all.find(s => s.box === e.target); st.on = e.isIntersecting; st.full = e.intersectionRatio > .9; look(st); } }, { threshold: [0, .5, .92] });
  all.forEach(st => watch.observe(st.box));
}

// ---------- Two ways to call ----------
const word = 'lumi'; let hit = 0, when = 0;
const forget = () => { hit = 0; };
addEventListener('keydown', e => {
  if (e.key === 'Shift') return;
  const t = e.target;
  if (e.defaultPrevented || e.repeat || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.altKey || e.metaKey || t.isContentEditable || (t.matches && t.matches('input,textarea,select')) || $('dialog[open]')) return forget();
  const k = e.key.toLowerCase(); if (e.timeStamp - when > 1500) hit = 0;
  hit = k === word[hit] ? hit + 1 : +(k === word[0]); when = e.timeStamp;
  if (hit === word.length) { hit = 0; call(); }
});
addEventListener('blur', forget);

// Hold the moon for three seconds, or press it with the keyboard or a screen reader.
const night = field.about, moon = document.createElement('button'); let hold = null, real = false;
moon.className = 'moon'; moon.type = 'button'; moon.setAttribute('aria-label', 'Invite a visitor to the snowfield'); night.host.append(moon);
function drop() { if (!hold) return; clearTimeout(hold.timer); const r = hold.rim; hold = null; r.style.opacity = 0; setTimeout(() => r.remove(), 500); }
moon.addEventListener('pointerdown', e => {
  const machine = !e.width && !e.height || e.width === 1 && e.height === 1 && !e.pressure && e.pointerType === 'mouse'; // a screen reader's press
  real = !machine; if (machine || !e.isPrimary || e.button) return;
  drop();
  const [x, y, r] = night.host.view.orb, svg = $('svg:not(.sky)', night.host), rim = document.createElementNS(svg.namespaceURI, 'circle');
  for (const [k, v] of Object.entries({ class: 'rim', cx: x, cy: y, r: r + 2.5, pathLength: 1, transform: `rotate(-90 ${x} ${y})` })) rim.setAttribute(k, v);
  $('.orb', svg).after(rim); rim.getBoundingClientRect(); rim.style.strokeDashoffset = 0;
  hold = { id: e.pointerId, x: e.clientX, y: e.clientY, rim, timer: setTimeout(() => { drop(); call(); }, 3000) };
});
moon.addEventListener('click', e => { if (!e.detail || !real) call(); });
moon.addEventListener('contextmenu', e => { if (hold) e.preventDefault(); });
addEventListener('pointerdown', e => { if (hold && e.pointerId !== hold.id) drop(); }, true);
addEventListener('pointermove', e => {
  if (!hold || e.pointerId !== hold.id) return;
  const b = moon.getBoundingClientRect(); if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12 || Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) > b.width / 2 + 1) drop();
});
for (const n of ['pointerup', 'pointercancel', 'blur', 'pagehide']) addEventListener(n, drop);
addEventListener('scroll', drop, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { drop(); forget(); } });

const place = () => { const [x, y, r] = night.host.view.orb, w = Math.max(22, r); moon.style.cssText = `left:${x - w}px;top:${y - w}px;width:${2 * w}px;height:${2 * w}px`; };
night.host.addEventListener('drawn', () => { drop(); place(); }); if (night.host.view) place();
// The scenes are drawn again when the window changes size: put her back, at rest.
all.forEach(st => st.host.addEventListener('drawn', () => { if (!st.over) return; mount(st); if (st.act || st.done) settle(st); }));
})();
