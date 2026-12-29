{
const $ = (q, root = document) => root.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const NS = 'http://www.w3.org/2000/svg';
const HOT = '#e8452f', BLUE = '#6775c4';
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const random = n => () => ((n = (n * 16807) % 2147483647) / 2147483647);

// ---------- Footprints, drawn heading up, about 40 units long ----------
const marks = {
  fox: '<ellipse cy="9" rx="8" ry="6.5"/><ellipse cx="-9" cy="-3" rx="3.6" ry="6" transform="rotate(-18 -9 -3)"/><ellipse cx="9" cy="-3" rx="3.6" ry="6" transform="rotate(18 9 -3)"/><ellipse cx="-3.8" cy="-11" rx="3.4" ry="6"/><ellipse cx="3.8" cy="-11" rx="3.4" ry="6"/>',
  hare: '<ellipse cx="-12" cy="-16" rx="6" ry="16" transform="rotate(-7 -12 -16)"/><ellipse cx="12" cy="-13" rx="6" ry="16" transform="rotate(7 12 -13)"/><ellipse cx="-3" cy="19" rx="4.6" ry="7"/><ellipse cx="4" cy="37" rx="4.6" ry="7"/>',
  crane: '<path d="M0 8L0-22M0 6L-17-12M0 6L17-12M0 8L3 17" fill="none" stroke-width="5" stroke-linecap="round"/>',
  deer: '<path d="M-3 15C-10 19-13 8-11-3C-9-13-6-19-3-24C-1.4-12-2 3-3 15ZM3 15C10 19 13 8 11-3C9-13 6-19 3-24C1.4-12 2 3 3 15Z"/>',
  boot: '<path d="M-7-16q7-9 14 0q2 9-1 17h-12q-3-8-1-17zM-6 5h12v9q-6 6-12 0z"/>',
};
const gait = { fox: [46, 4], hare: [112, 0], crane: [62, 7], deer: [50, 6], boot: [62, 10] }; // stride, sideways offset

// turn: 0 is up the page, clockwise. flat: 1 seen from above, less in perspective.
function print(kind, x, y, { z = 1, turn = 0, side = 0, flat = 1, ink = BLUE, rim = '#fff', deep = ink === HOT ? '#a92a18' : '#4a57ab', delay } = {}) {
  x += Math.cos(turn) * side * z; y += Math.sin(turn) * side * z * flat;
  const w = kind === 'crane' ? 5 : 0, wait = delay == null ? '' : ` class="step" style="animation-delay:${delay.toFixed(2)}s"`;
  return `<g${wait}><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(3)} ${(z * flat).toFixed(3)}) rotate(${(turn * 57.3).toFixed(1)})">`
    + `<g transform="translate(0 3.4)" fill="${rim}" stroke="${rim}" stroke-width="${w || 1}">${marks[kind]}</g>`
    + `<g transform="translate(0 -1.7)" fill="${deep}" stroke="${deep}" stroke-width="${w}">${marks[kind]}</g>`
    + `<g class="pr" fill="${ink}" stroke="${ink}" stroke-width="${w}">${marks[kind]}</g></g></g>`;
}
// Prints along an SVG path. each(i, x, y) may override kind, ink and so on.
function walk(d, kind, z, each = () => ({}), gap = gait[kind][0]) {
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
  const len = p.getTotalLength(); let out = '', i = 0;
  for (let s = gap * z / 2; s < len; s += gap * z, i++) {
    const a = p.getPointAtLength(Math.max(0, s - 2)), b = p.getPointAtLength(Math.min(len, s + 2));
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, o = each(i, x, y), k = o.kind || kind;
    out += print(k, x, y, { z, turn: Math.atan2(b.x - a.x, a.y - b.y), side: gait[k][1] * (i % 2 ? 1 : -1), ...o });
  }
  return out;
}

// ---------- The snow field, by day and by night ----------
// The sun (or moon) stands low behind the hills, so faces turned to it are lit,
// everything on the snow throws a shadow towards us, and far things are paler.
const day = {
  sky: ['#ff8f7d', '#ffb795', '#ffe6b8'], glow: '#fff3c9', pool: '#fff6ee', cloud: '#ffd9b4', orb: '#fffbe9',
  far: ['#dc8fa9', '#ffd0b8'], mid: ['#9a7cb8', '#d79fb9'], haze: '#ffd9b0', pines: ['#39457f', '#2a3468'],
  tree: ['#1d2450', '#2c3669', '#c4cdf6', '#ffc7a8'], snow: ['#fff1de', '#e9e8fb', '#dfe4fa'], drift: '#b4bff0', crest: '#fffaf0', shadow: '#8e9ce0',
  ink: BLUE, deep: '#4a57ab', rim: '#fff', horizon: .5,
};
const night = {
  sky: ['#232c5e', '#3d3d86', '#8a69ad'], glow: '#d9c9f5', pool: '#d5cdf6', cloud: '#7d68b3', orb: '#fdf6e3',
  far: ['#54509a', '#8c79bd'], mid: ['#3b3f86', '#6560a8'], haze: '#9a7cb8', pines: ['#222a60', '#1a2150'],
  tree: ['#12173a', '#1c2352', '#7580c8', '#cdbff0'], snow: ['#b5b0e6', '#868dd0', '#5c67b3'], drift: '#4b57a5', crest: '#d6d6fb', shadow: '#39448f',
  ink: '#3a4390', deep: '#262e6e', rim: '#b9bff0', horizon: .62, stars: true,
};
// Small marks on a 24 by 24 grid.
const icons = {
  scholar: '<path d="M5.2 13.8L0 9.5 12 0l12 9.5-5.2 4.300A7.5 7.5 0 0 0 12 9.500a7.5 7.5 0 0 0-6.8 4.300zM12 10.500a6.750 6.750 0 1 0 0 13.5 6.750 6.750 0 0 0 0-13.500z"/>',
  github: '<path transform="scale(1.5)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>',
  email: '<path d="M2.5 4h19A2.5 2.5 0 0 1 23.8 5.600L12 13.4.2 5.600A2.5 2.5 0 0 1 2.5 4zM0 8.200l12 7.9 12-7.900v9.300a2.5 2.5 0 0 1-2.5 2.500h-19A2.5 2.5 0 0 1 0 17.500z"/>',
};
// The three animals, and a sun, on a 40 by 40 grid.
const badges = {
  fox: '<path d="M4 4L15 11.5Q20 10 25 11.5L36 4Q38 17 33 25L20 37 7 25Q2 17 4 4Z" fill="#ee6a35"/><path d="M4.3 18.500Q13 19 17 28L20 37 7 25Q4.8 22 4.3 18.500ZM35.7 18.500Q27 19 23 28L20 37 33 25Q35.2 22 35.7 18.500Z" fill="#fff4e6"/><path d="M6.5 8.200L12 12.200Q8.5 14 7.2 17Q6.2 12.5 6.5 8.200ZM33.5 8.200L28 12.200Q31.5 14 32.8 17Q33.8 12.5 33.5 8.200ZM17 33.200Q20 31.5 23 33.200L20 37.500Z" fill="#20244f"/><circle cx="13.5" cy="20.5" r="1.9" fill="#20244f"/><circle cx="26.5" cy="20.5" r="1.9" fill="#20244f"/>',
  hare: '<path d="M16.5 20C10 14 9 5 12 1.500C17 2.5 19.5 11 19.5 18ZM23.5 20C30 14 31 5 28 1.500C23 2.5 20.5 11 20.5 18Z" fill="#b98a6a"/><path d="M16.5 17C12.8 12 12 7 13 4.500C16 7 17.5 12 17.8 17ZM23.5 17C27.2 12 28 7 27 4.500C24 7 22.5 12 22.2 17Z" fill="#ffc7b4"/><path d="M20 15.500C28 15.5 32 21 31.5 27C31 33.5 26 38 20 38S9 33.5 8.5 27C8 21 12 15.5 20 15.500Z" fill="#cfa17e"/><path d="M20 28C24.5 28 27 30.5 26.5 33.500C25.5 36.5 23 38 20 38S14.5 36.5 13.5 33.500C13 30.5 15.5 28 20 28Z" fill="#fff4e6"/><circle cx="13.8" cy="25" r="2" fill="#20244f"/><circle cx="26.2" cy="25" r="2" fill="#20244f"/><path d="M17.8 29.500Q20 28.5 22.2 29.500L20 32Z" fill="#e8452f"/>',
  crane: '<path d="M3 39C5 30 12 27.5 20 29C26 30 30 34 31 39Z" fill="#fffaf0"/><path d="M15 34C23 30 13 23 16.5 13" fill="none" stroke="#fffaf0" stroke-width="8" stroke-linecap="round"/><path d="M18.5 33C25 28 16.5 22 19 13" fill="none" stroke="#20244f" stroke-width="5.5" stroke-linecap="round"/><path d="M13 12C12.5 6 17 3.5 21 4C25.5 4.5 27.5 8 26.5 11.500C25.5 15 22 16.5 18.5 16C15.5 15.6 13.3 14.5 13 12Z" fill="#20244f"/><path d="M13 13C12.5 9 14.5 8 17 9.500C18.5 11 17 14 16.5 17L13.5 18Z" fill="#fffaf0"/><path d="M26 7.500L39 12.5 26 13Z" fill="#c58a4a"/><path d="M14.5 6.500C16.5 1.5 25 1.5 26.5 8C23 5.8 18.5 5.5 14.5 6.500Z" fill="#e8452f"/><circle cx="22.5" cy="9.5" r="1.4" fill="#fffaf0"/>',
  sun: '<circle cx="20" cy="20" r="8.5" fill="#ffc19a"/><path d="M20 2v6M20 32v6M2 20h6M32 20h6M7.3 7.300l4.2 4.200M28.5 28.500l4.2 4.200M32.7 7.300l-4.2 4.200M11.5 28.500l-4.2 4.2" stroke="#ffc19a" stroke-width="3" stroke-linecap="round"/>',
};
const mark = n => badges[n] || `<g transform="translate(4 4) scale(1.33)" fill="#fff">${icons[n]}</g>`;
let scenes = 0;
const pine = (x, y, h, fill) => `<path fill="${fill}" d="M${x.toFixed(1)} ${(y - h).toFixed(1)}l${h * .13} ${h * .34}h${-h * .05}l${h * .12} ${h * .3}h${-h * .06}l${h * .13} ${h * .36}h${-h * .54}l${h * .13} ${-h * .36}h${-h * .06}l${h * .12} ${-h * .3}h${-h * .05}z"/>`;
// A near pine, 100 units tall, standing on 0,0. sun: 1 when the light comes from the right, -1 from the left.
function bigPine(seed, [dark, body, snow, rim], sun) {
  const r = random(seed), n = 7; let out = `<path d="M-2.4 0L-1.6-20H1.6L2.4 0Z" fill="${dark}"/>`;
  for (let i = n - 1; i >= 0; i--) {
    const top = -100 + i * 12.2, w = 5 + i * 3.5 + r() * 1.6, low = top + 17 + i * 1.1, teeth = 3 + (i >> 1), edge = [];
    for (let j = 0; j <= teeth * 2; j++) edge.push([w - j * w / teeth, low + (j % 2 ? -3.2 : r() * 1.6) - Math.abs(j / teeth - 1) * 2.2]);
    const line = edge.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
    const lit = [[w * .98, low - 2.4], [w * .66, low - 5.4], [w * .5, low - 4], [w * .28, low - 8.5]].map(([x, y]) => `${(sun * x).toFixed(1)} ${y.toFixed(1)}`).join('L');
    out += `<path d="M0 ${top}Q${w * .3} ${low - 8} ${line}Q${-w * .3} ${low - 8} 0 ${top}Z" fill="${i % 2 ? dark : body}"/>`
      + `<path d="M0 ${top}Q${-sun * w * .3} ${low - 8} ${-sun * w * .86} ${low - 4}L${-sun * w * .5} ${low - 7.4}L${-sun * w * .34} ${low - 5}L0 ${low - 10}Z" fill="${snow}" opacity=".8"/>`
      + `<path d="M0 ${top}Q${sun * w * .3} ${low - 8} ${lit}Z" fill="${rim}"/>`;
  }
  return out;
}
// The fox itself, about 100 units tall, sitting on 0,0 and facing right.
const foxBody = 'M-25 0C-37-20-28-45-10-55C-5-59-5-65-6-71L-9-97L5-85L15-98L19-81C27-78 35-73 46-66C43-60 32-58 23-56C19-46 23-34 23-24L25 0H13L11-16C8-10 6-4 8 0ZM-18 0C-40 6-68 2-74-22C-62-13-48-20-34-14C-26-10-20-6-16-3Z';
const sleeper = 'M-52-6C-54-34-22-46 8-42C22-40 30-36 36-32L38-44L46-34L56-40L55-26C62-18 60-6 50-2C30 4-46 6-52-6Z';
const foxes = {
  sit: `<path d="${foxBody}" fill="#ee6a35"/><path d="M-74-22C-62-13-55-17-48-17C-50-9-52-3-54 1C-66-3-73-11-74-22ZM46-66C43-60 32-58 23-56C19-46 23-34 23-24C14-30 9-46 12-60C24-60 34-66 46-66Z" fill="#fff4e6"/>
    <path d="M23.5-14L25 0H13L11-15ZM-9-97L-7-83L-1-90ZM15-98L9-91L17-87Z" fill="#20244f"/><path d="M-25 0C-37-20-28-45-10-55C-20-36-20-14-8 0Z" fill="#c94d2a"/><circle cx="23" cy="-72" r="2.6" fill="#20244f"/><circle cx="45" cy="-66" r="2.8" fill="#20244f"/>`,
  sleep: `<path d="${sleeper}" fill="#d9603a"/><path d="M-52-6C-46 6 30 4 50-2C30-16-16-22-52-6Z" fill="#a8432c"/><path d="M50-2C40 2 26 3 14 3C20-6 32-12 44-10Z" fill="#fff4e6"/><path d="M42-23q5 3 9 0" stroke="#20244f" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M38-44L40-36L43-38Z" fill="#20244f"/>`,
};

// ---------- Cranes in flight ----------
// A wing is a bending strip. "up" is the angle of the arm, "tip" that of the hand, which follows later,
// and "fold" draws the hand in on the way up. side: 1 for the wing near us, -1 for the far one.
function wing(side, up, tip, fold) {
  const N = 12, L = 82, line = [[0, 0]];
  for (let i = 0; i < N; i++) {
    const s = (i + .5) / N, a = up + (tip - up) * s ** 1.4, d = L / N * (1 - fold * .34 * s), [x, y] = line[i];
    line.push([x + (side * .2 * Math.cos(a) - (.1 + .55 * fold) * s) * d, y + (side * .54 * Math.cos(a) - Math.sin(a)) * d]);
  }
  const at = (s, c) => { const i = Math.min(N - 1, Math.floor(s * N)), t = s * N - i, p = line[i], q = line[i + 1]; return `${(p[0] + (q[0] - p[0]) * t + c - 2).toFixed(1)} ${(p[1] + (q[1] - p[1]) * t - 5 - c * .08).toFixed(1)}`; };
  const run = (from, to, c) => Array.from({ length: 9 }, (_, i) => { const t = i / 8, s = from + (to - from) * t; return at(s, c(s)); });
  const front = s => 13 + 3 * Math.sin(s * 3.1) - 13 * s ** 2.2, back = s => -13 - 9 * Math.sin(Math.min(1, s * 1.5) * 1.57);
  const feathers = [[1, -1], [.9, -4], [.99, -8], [.84, -9], [.94, -14], [.76, -13], [.86, -19], [.67, -17], [.76, -23], [.57, -19], [.66, -26], [.46, -20]].map(p => at(...p));
  return [`M${[...run(.4, 1, front), ...feathers].join('L')}Z`, `M${[...run(0, .6, front), at(.63, 4), at(.6, -3), at(.62, -9), at(.55, -14), ...run(.5, 0, back)].join('L')}Z`];
}
const birdBody = `<path fill="#20244f"/><path fill="#f6cdbb"/><path d="M-26 1L-68 5M-26 4L-66 9" stroke="#20244f" stroke-width="2.2" stroke-linecap="round"/><g><path d="M20-8C38-11 48-14 57-16C62-17 65-14 63-11C48-5 36 0 22 5Z" fill="#20244f"/><path d="M63-15.500L79-12L63-11Z" fill="#c58a4a"/><path d="M54-15.500C57-19 63-18.5 64-14.500Z" fill="#e8452f"/></g><path d="M-38 5C-26-7-8-12 10-10C20-9 27-9 33-10C31-4 28 1 22 5C6 12-18 11-38 5Z" fill="#ffeedd"/><path fill="#20244f"/><path fill="#fffaf0"/>`;
const flock = { birds: [], clouds: [], first: 0 }, still = matchMedia('(prefers-reduced-motion:reduce)');
// Everything that moves in the sky at time t, in seconds.
function fly(t) {
  for (const { g, x, y, z, n } of flock.birds) {
    // A few strokes, then a glide. Each bird keeps its own time.
    const v = t * (1 + n * .045) + n * 2.3, go = clamp(.5 + 1.7 * Math.sin(v * .42 + .6), 0, 1), beat = go * go * (3 - 2 * go);
    const p = v * 3.9, stroke = p + .35 * Math.sin(p), lift = Math.sin(stroke);
    const up = .16 + beat * (.12 + .7 * lift), tip = .02 + beat * (.12 + 1.050 * Math.sin(stroke - .95)), fold = .16 + beat * .62 * Math.max(0, Math.cos(stroke - .2));
    const near = wing(1, up, tip, fold), far = wing(-1, up, tip, fold), k = g.children[0].children;
    [far[0], far[1]].forEach((d, i) => k[i].setAttribute('d', d)); [near[0], near[1]].forEach((d, i) => k[5 + i].setAttribute('d', d));
    k[2].setAttribute('transform', `rotate(${(beat * 3 * Math.sin(stroke - 1.2) - 2).toFixed(2)} -26 2)`); k[3].setAttribute('transform', `rotate(${(-beat * 2.6 * Math.sin(stroke + .5)).toFixed(2)} 18 -3)`);
    const come = still.matches || !flock.first ? 1 : clamp((t - n * .35) / 5.5, 0, 1), left = (1 - come) ** 3;
    const dx = Math.min(13, z * 14) * Math.sin(v * .23 + n) - left * 150, dy = 7 * Math.sin(v * .31 + n * 2) + beat * z * 4.5 * Math.sin(stroke + .35) + left * 60;
    g.setAttribute('transform', `translate(${(x + dx).toFixed(2)} ${(y + dy).toFixed(2)}) scale(${z})`); g.setAttribute('opacity', Math.min(1, come * 3).toFixed(2));
    g.children[0].setAttribute('transform', `rotate(${(-6 + beat * 1.8 * Math.cos(stroke) + 1.5 * Math.sin(v * .31)).toFixed(2)})`);
  }
  // Clouds slip back slowly, so the birds get somewhere.
  for (const { g, x, w, W } of flock.clouds) { const span = W + 2 * w; g.setAttribute('transform', `translate(${((((x + w - t * 3.5) % span) + span) % span - w - x).toFixed(1)} 0)`); }
}

function scene(host, pal, trails, animate) {
  const svg = $('svg:not(.sky)', host), W = host.clientWidth, H = host.clientHeight, phone = W <= 760, id = 's' + scenes++;
  const a = $('.words', host), hy = pal.stars ? a.offsetTop + a.offsetHeight + 190 : Math.max(H * (pal.horizon - (phone ? .03 : 0)), a.offsetTop + a.offsetHeight + (phone ? 84 : 110)), deep = H - hy, big = phone ? 1.15 : 1.75;
  // Ground: u runs across (-1 to 1 at the near edge), d runs away from us (0 near, 1 far).
  const at = (u, d) => { const k = 1 / (1 + d * 7); return [W / 2 + u * W / 2 * (.16 + .84 * k), hy + deep * (k - .125) / .875 * 1.02, k]; };
  const r = random(11), f1 = v => v.toFixed(1), sum = p => p.map(q => q.map(f1).join(' ')).join('L');
  const sx = W * (phone ? .74 : .69), sr = pal.stars ? (phone ? 34 : 50) : Math.min(W, H) * (phone ? .1 : .078), sy = hy - sr * (phone ? 1.6 : 1.9);
  const grad = (n, c, stops = [0, 1], y = '') => `<linearGradient id="${id + n}" x2="0" y2="1" ${y}>${c.map((v, i) => `<stop offset="${stops[i]}" stop-color="${v}"${v === pal.drift || v === pal.haze ? ` stop-opacity="${i ? +(n === 'haze') * .85 : n === 'haze' ? 0 : .75}"` : ''}/>`).join('')}</linearGradient>`;

  // Hills: valleys and peaks in turn, lowest in front of the sun. The side facing the sun is lit.
  const range = (amp, n, seed, [shade, lit]) => {
    const q = random(seed), base = hy + 4, pts = [], ridge = []; let faces = '';
    for (let i = 0; i <= 2 * n; i++) {
      const x = W * (i / (2 * n) * 1.24 - .12) + (q() - .5) * W / n * .35, gap = 1 - .72 * Math.exp(-(((x - sx) / (W * .1)) ** 2));
      pts.push([x, base - amp * gap * (pal.stars || phone ? 1 : .72 + .62 * x / W) * (i % 2 ? .62 + .38 * q() : .16 + .2 * q())]);
    }
    pts.forEach((p, i) => { ridge.push(p); const e = pts[i + 1]; if (e) for (const t of [.22, .4, .63, .82]) ridge.push([p[0] + (e[0] - p[0]) * t, p[1] + (e[1] - p[1]) * (t + (q() - .5) * .16)]); });
    for (let i = 1; i < pts.length - 1; i += 2) {
      const [x, y] = pts[i], s = x < sx ? 1 : -1, slope = ridge.slice(...(s > 0 ? [i * 5, i * 5 + 6] : [i * 5 - 5, i * 5 + 1])); if (s < 0) slope.reverse();
      const w = Math.abs(slope[5][0] - x), spur = [.78, .6, .44, .26, .12].map((t, j) => [x + s * w * ((j % 2 ? .02 : .3) * t + .05), y + (base - y) * t]);
      faces += `M${sum([...slope, [slope[5][0] - s * w * .3, base], [x + s * w * .2, base], ...spur])}Z`;
    }
    return `<path d="M${sum([[0 - W * .2, base], ...ridge, [W * 1.2, base]])}Z" fill="${shade}"/><path d="${faces}" fill="${lit}"/>`;
  };
  const tall = pal.stars ? deep * 1.9 : H;

  const box = host.getBoundingClientRect(), busy = [...a.children].map(e => e.getBoundingClientRect());
  let pine0 = null, foxAt = null, pines = '', stars = '', glints = '', shadows = '', near = '', clouds = '', birds = [];
  for (let i = 0; i < W / 6; i++) {
    const x = r() * W, thick = .5 + .5 * Math.sin(x / W * 21 + 1) * Math.sin(x / W * 8), h = (14 + r() * 26) * (.4 + Math.abs(x - sx) / W * 1.5) * (.6 + thick * .8) * (phone ? .8 : 1);
    pines += pine(x, hy + 4 + r() * 6, h, pal.pines[r() < .5 ? 0 : 1]);
  }
  if (pal.stars) for (let i = 0; i < W / 11; i++) { const y = r() * r(), x = r() * W, size = .6 + r() * 1.3; if (busy.some(b => x > b.left - box.left - 12 && x < b.right - box.left + 12 && y * hy > b.top - box.top - 12 && y * hy < b.bottom - box.top + 12)) continue; stars += `<circle cx="${x}" cy="${y * hy}" r="${size}" opacity="${(.9 - y).toFixed(2)}"/>`; }
  else {
    // Clouds are stacks of rounded bars: [across, up from the horizon, length] in shares of the sky.
    for (const [cx, cy, cw] of phone ? [[.98, .5, .3], [.12, .3, .26]] : [[.93, .8, .2], [.585, .5, .15], [.98, .47, .13], [.37, .36, .14], [.6, .93, .1]]) {
      const w = cw * W, q = clamp(w * .06, 8, 15), x = cx * W - w / 2, y = hy * (1 - cy); let bars = '';
      for (const [dx, len, n] of [[.3, .42, 0], [.08, .8, 1], [-.12, .7, 2], [.34, .5, 3]]) bars += `M${f1(x + dx * w)} ${f1(y + n * q)}h${f1(len * w)}a${f1(q / 2)} ${f1(q / 2)} 0 0 1 0 ${f1(q)}h${f1(-len * w)}a${f1(q / 2)} ${f1(q / 2)} 0 0 1 0 ${f1(-q)}z`;
      clouds += `<path class="cloud" d="${bars}" data-at="${f1(x)} ${f1(w)}"/>`;
    }
    // A small flock heading for the sun: [across, down, size]. Beside the name on a phone, under the text on a tall tablet.
    const few = phone || W < 1100 && H < 900, slim = W < 1100, top = few ? a.offsetTop : slim ? a.offsetTop + a.offsetHeight : 0, room = few ? 100 : hy - top;
    const from = slim ? 0 : Math.max(W * .5, a.offsetLeft + 680), span = slim ? W : Math.max(W * .8 - from, 335);
    birds = (few ? [[.73, .36, .5], [.88, .66, .28]] : slim ? [[.42, .22, 1], [.27, .16, .6], [.13, .28, .5], [.56, .1, .42]] : [[.37, .27, 1.15], [0, .2, .7], [.07, .45, .62], [.73, .15, .5], [.97, .3, .4]]).map(([x, y, z], n) => ({ n, x: from + x * span, y: top + y * room, z: z * (few ? (phone ? 1 : 1.4) : clamp(W / 1440, .8, 1.3)) }));
  }
  // Glints on the snow, thickest under the light.
  for (let i = 0; i < (phone ? 40 : 90); i++) {
    const v = r(), x = sx + (r() + r() + r() - 1.5) * W * (.12 + v * .3), y = hy + 14 + v * deep * .92, s = (.7 + r() * 1.8) * (.5 + v);
    glints += `M${f1(x)} ${f1(y - s * 1.5)}l${f1(s * .4)} ${f1(s * 1.1)} ${f1(s * 1.5)} ${f1(s * .4)} ${f1(-s * 1.5)} ${f1(s * .4)} ${f1(-s * .4)} ${f1(s * 1.1)} ${f1(-s * .4)} ${f1(-s * 1.1)} ${f1(-s * 1.5)} ${f1(-s * .4)} ${f1(s * 1.5)} ${f1(-s * .4)}z`;
  }
  // A shadow runs along the line from the foot of the sun through the thing that casts it.
  const cast = (d, x, y, h, k) => { const g = 1 / (1 - .95 * k) - 1, dx = (x - sx) * g, dy = (y - hy) * g; return `<path d="${d}" transform="matrix(${f1(h)} 0 ${f1(-dx)} ${f1(-dy)} ${f1(x)} ${f1(y)}) scale(.01)"/>`; };
  const flatPine = 'M0-100L13-66H8L20-36H14L27 0H-27L-14-36H-20L-8-66H-13Z';
  const woods = phone ? [[.9, .55], [.08, .5], [1, .3], [-.02, .28]] : [[.9, .66], [.18, .62], [.94, .5], [.115, .52], [.065, .4], [.985, .32], [.02, .24], [1.005, .12]];
  woods.forEach(([wx, d], i) => {
    const [, y, k] = at(0, d), x = wx * W, h = k * deep * (phone ? 1.05 : 1.4) * (.86 + (i * 7 % 5) * .07);
    shadows += cast(flatPine, x, y, h, k); if (!i) pine0 = [x, y, h];
    near += `<g class="tree" transform="translate(${f1(x)} ${f1(y)}) scale(${(h / 100).toFixed(3)})"><ellipse cy="1" rx="12" ry="2.6" fill="${pal.crest}"/>${bigPine(i * 97 + 13, pal.tree, x < sx ? 1 : -1)}</g>`;
  });
  // Low rolls of snow: a bright crest with a cool face turned to us.
  const roll = (n, h, lift, waves, turn) => {
    const top = []; for (let i = 0; i <= 28; i++) top.push([W * i / 28, hy + deep * (h - lift * Math.sin(i / 28 * 6.28 * waves + turn) - lift * .4 * Math.sin(i / 28 * 15 + turn * 2))]);
    const y0 = hy + deep * (h - lift * 1.4), y1 = y0 + deep * (.12 + h * .42);
    return [grad('roll' + n, [pal.drift, pal.drift], [0, 1], `gradientUnits="userSpaceOnUse" x1="0" y1="${f1(y0)}"`).replace('y2="1"', `y2="${f1(y1)}"`),
      `<path d="M${sum(top)}V${f1(y1)}H0Z" fill="url(#${id}roll${n})"/><path d="M${sum(top)}" fill="none" stroke="${pal.crest}" stroke-width="${(1 + h * 3).toFixed(1)}" opacity=".85"/>`];
  };
  const rolls = [roll(0, .09, .02, 1.3, .6), roll(1, .27, .035, 1, 2.4), roll(2, .62, .05, .8, 4.6)];

  let paths = '';
  for (const t of trails) {
    const [gap, off] = gait[t.kind], spots = []; let last = null, left = 1;
    for (let d = -.02; d < (t.fox ? .4 : 1); d += .0008) {
      const [x, y, k] = at(t.u(d, phone), d);
      if (last) {
        if (Math.hypot(x - last[0], (y - last[1]) / .56) < gap * k * big) continue;
        if (y < H - 16 * big) spots.push([x, y, { z: k * big, flat: .56, turn: Math.atan2(x - last[0], (last[1] - y) / .56), side: off * (left = -left), ink: pal.ink, rim: pal.rim, deep: pal.deep }]);
      }
      last = [x, y];
    }
    let steps = spots.map(([x, y, o], i) => print(t.kind, x, y, { ...o, delay: animate ? i * 1.8 / spots.length : null })).reverse().join('');
    if (t.fox) {
      const [x, y, k] = at(t.u(.44, phone), .44), h = phone ? 54 : 84; foxAt = [x, y, h];
      shadows += cast(t.fox === 'sit' ? foxBody : sleeper, x, y, h, k * 1.25);
      steps = `<g${animate ? ' class="step" style="animation-delay:1.8s"' : ''}><g class="fox" transform="translate(${f1(x)} ${f1(y)}) scale(${h / 100})">${foxes[t.fox]}</g></g>` + steps;
    }
    const l = phone ? t.phone : t.label, [x, y, k] = at(t.u(l.at, phone), l.at), w = t.go.length * (phone ? 9.6 : 11);
    // The mark stands left of the label, or on top of it where a phone has no room beside it.
    const m = phone ? 30 : 40, tx = (l.left ? x - (phone ? 32 : 74) * k - 14 - w : x + (phone ? 30 : 52) * k + 14 + (phone ? 0 : m + 10)), ty = y - (l.up || 0);
    const mx = phone ? tx - 2 : tx - m - 10, my = phone ? ty - 22 - m : ty - 18, x0 = Math.min(mx, tx) - 8, y0 = Math.min(my, ty - 26);
    paths += `<a class="trail" href="${esc(t.href)}">${steps}<rect x="${x0}" y="${y0}" width="${tx + w + 8 - x0}" height="${ty + 26 - y0}" fill="transparent"/><g class="mark" transform="translate(${f1(mx)} ${f1(my)}) scale(${m / 40})">${mark(t.mark)}</g><text class="go" x="${tx}" y="${ty}">${t.go}</text><text class="who" x="${tx}" y="${ty + 19}">${t.who}</text></a>`;
  }

  const glow = (n, o, c = pal.glow) => `<radialGradient id="${id + n}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset=".35" stop-color="${c}" stop-opacity="${o * .5}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const back = `<defs>${grad('sky', pal.sky, [0, .6, 1])}${grad('snow', pal.snow, [0, .3, 1])}${grad('haze', [pal.haze, pal.haze])}${glow('halo', pal.stars ? .5 : .95)}${glow('pool', pal.stars ? .5 : .85, pal.pool)}${rolls.map(v => v[0]).join('')}</defs>
    <rect width="${W}" height="${hy + 20}" fill="url(#${id}sky)"/><g fill="#fff">${stars}</g>
    <circle cx="${sx}" cy="${sy}" r="${sr * (pal.stars ? 3.6 : 5)}" fill="url(#${id}halo)"/><circle class="orb" cx="${sx}" cy="${sy}" r="${sr}" fill="${pal.orb}"/>`, air = `<g fill="${pal.cloud}" opacity=".62">${clouds}</g><g>${birds.map(() => `<g class="crane"><g>${birdBody}</g></g>`).join('')}</g>`;
  // By day the moving sky lies between two still pictures, so only it is redrawn.
  const layers = [...host.querySelectorAll('.sky')];
  layers.forEach((l, i) => { l.setAttribute('viewBox', `0 0 ${W} ${H}`); l.innerHTML = [back, air][i]; });
  svg.innerHTML = `${layers.length ? '' : back + air}${range(tall * (phone ? .17 : .22), phone ? 3 : 5, 41, pal.far)}${range(tall * .1, phone ? 5 : 9, 23, pal.mid)}
    <rect y="${hy - tall * .1}" width="${W}" height="${tall * .1 + 8}" fill="url(#${id}haze)" opacity=".75"/>
    <path d="M0 ${hy + 3}H${W}V${H}H0Z" fill="url(#${id}snow)"/>${pines}
    ${rolls.map(v => v[1]).join('')}<ellipse cx="${sx}" cy="${hy + 6}" rx="${W * (phone ? .5 : .3)}" ry="${deep * .85}" fill="url(#${id}pool)" clip-path="inset(50% 0 0 0)"/>
    <g fill="${pal.shadow}" opacity=".5">${shadows}</g><path d="${glints}" fill="#fff"/>${near}<g class="boots"></g>${paths}`;
  if (birds.length) {
    flock.birds = [...host.querySelectorAll('.crane')].map((g, i) => ({ g, ...birds[i] }));
    flock.clouds = [...host.querySelectorAll('.cloud')].map(g => { const [x, w] = g.dataset.at.split(' ').map(Number); return { g, x, w, W }; });
    fly(flock.now || 0);
  }
  host.view = { hy, deep, pal, W, H, orb: [sx, sy, sr], fox: foxAt, tree: pine0 };
  host.dispatchEvent(new Event('drawn'));
}

// The sky moves only while it is on screen, at 30 pictures a second at most.
function air(host) {
  let on = false, last = 0;
  const tick = now => {
    if (!on) return;
    requestAnimationFrame(tick);
    if (now - last < 30) return;
    flock.now = (flock.now || 0) + Math.min(.1, (now - last) / 1000); last = now; fly(flock.now);
  };
  const set = v => { const go = v && !still.matches; if (go && !on) { on = true; last = performance.now(); requestAnimationFrame(tick); } else on = go; };
  if (still.matches) return;
  flock.first = 1; new IntersectionObserver(e => set(e[e.length - 1].isIntersecting)).observe($('.words', host));
}

// Visitors leave tracks too (mouse only, so touch scrolling stays clean).
function boots(host) {
  let from = null, foot = 1;
  host.addEventListener('pointermove', e => {
    const v = host.view; if (e.pointerType !== 'mouse' || !v) return;
    const b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if (y < v.hy + 20) { from = null; return; }
    if (!from) { from = [x, y]; return; }
    const k = .125 + .875 * (y - v.hy) / v.deep, dx = x - from[0], dy = (from[1] - y) / .56;
    if (Math.hypot(dx, dy) < 62 * k) return;
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = print('boot', x, y, { z: k, flat: .56, turn: Math.atan2(dx, dy), side: 10 * (foot = -foot), ink: v.pal.ink, rim: v.pal.rim, deep: v.pal.deep });
    $('.boots', host).append(g); from = [x, y];
    setTimeout(() => { g.style.opacity = 0; setTimeout(() => g.remove(), 1700); }, 3500);
  });
}

// ---------- Papers ----------
// No picture given: a trail that depends only on the title.
function trail(p) {
  const kind = marks[p.tracks] ? p.tracks : 'fox', r = random([...p.title].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1), y = () => 90 + r() * 220;
  return `<path d="M0 ${y() + 60}Q180 ${y()} 340 ${y() + 40}T640 ${y()}V400H0Z" fill="#cdc9ff" opacity=".32"/>${walk(`M-10 ${y()}C150 ${y()} 200 ${y()} 320 ${y()}S520 ${y()} 660 ${y()}`, kind, kind === 'hare' ? 1.1 : 1.7)}`;
}
const paper = p => `<article class="paper">${p.image ? `<button class="figure" aria-label="Enlarge the figure"><img src="${esc(p.image)}" alt="${esc(p.alt || '')}" loading="lazy"></button>` : `<svg viewBox="0 0 640 400" aria-hidden="true">${trail(p)}</svg>`}<div><p class="venue">${esc(p.venue)}</p>
  <h3>${esc(p.title).replace(/-/g, '\u2060-\u2060')}</h3></div><div>${p.line ? `<p class="line">${esc(p.line)}</p>` : ''}
  <p class="by">${esc(p.authors).replace('Yufei Xia', '<b>Yufei Xia</b>')}${p.authors.includes('*') ? ' <span class="keep">(* equal contribution)</span>' : ''}</p>
  <p class="links">${Object.entries(p.links || {}).map(([n, u]) => `<a href="${esc(u)}">${esc(n)}</a>`).join('')}</p></div></article>`;
$('.list').innerHTML = PAPERS.filter(p => p.big).map(paper).join('');
$('.more').innerHTML = PAPERS.filter(p => !p.big).map(paper).join('');

// Click a figure to read it at full size.
const zoom = $('.zoom');
document.addEventListener('click', e => {
  const b = e.target.closest('.figure');
  if (b) { const i = $('img', b); zoom.innerHTML = `<button class="close">Close</button><div tabindex="0"><img src="${esc(i.src)}" alt="${esc(i.alt)}"></div>`; zoom.showModal(); }
  else if (zoom.open) zoom.close();
});

// ---------- Software ----------
$('.tools').innerHTML = SOFTWARE.map(t => `<div class="tool"><a href="${esc(t.link)}">${t.image ? `<picture>${t.still ? `<source media="(prefers-reduced-motion:reduce)" srcset="${esc(t.still)}">` : ''}<img src="${esc(t.image)}" alt="${esc(t.alt || '')}" loading="lazy"></picture>` : ''}<h3>${esc(t.name)}</h3><p>${esc(t.line)}</p></a>${t.credit ? `<a class="credit" href="${esc(t.credit.link)}">${esc(t.credit.text)}</a>` : ''}</div>`).join('');
$('#top .links').innerHTML = [['scholar', 'Google Scholar', ME.scholar], ['github', 'GitHub', ME.github], ['email', 'Email', 'mailto:' + ME.emails[0]]].map(([i, n, u]) => `<a href="${esc(u)}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[i]}</svg>${n}</a>`).join('');
$('.bio').insertAdjacentHTML('beforeend', ME.about.map(t => `<p>${esc(t)}</p>`).join('') + `<p class="links">${ME.emails.map(m => `<a href="mailto:${esc(m)}">${esc(m)}</a>`).join('')}</p>`);
$('.path ol').innerHTML = ME.path.map(p => `<li><span>${esc(p.when)}</span><b>${esc(p.where)}</b>${esc(p.what)}</li>`).join('');

// ---------- Trails that double as navigation ----------
const fox = d => -.62 + .55 * d + .1 * Math.sin(d * 9), hare = d => .1 - .15 * Math.sin(d * 5) + .35 * d;
const crane = (d, phone) => (phone ? 1.08 : .78) - (phone ? 1.4 : .9) * d + .12 * Math.sin(d * 8 + 1);
const spots = [{ label: { at: .1, left: 1 }, phone: { at: .13, left: 1 } }, { label: { at: .07 }, phone: { at: .045 } }, { label: { at: .17, up: 26 }, phone: { at: .2, up: 14 } }];
const top3 = [
  { kind: 'fox', fox: 'sit', go: 'Papers', mark: 'fox', who: 'fox', href: '#papers', u: fox, ...spots[0] },
  { kind: 'hare', go: 'Software', mark: 'hare', who: 'hare', href: '#software', u: hare, ...spots[1] },
  { kind: 'crane', go: 'About', mark: 'crane', who: 'crane', href: '#about', u: crane, ...spots[2] },
];
const end3 = [
  { kind: 'fox', fox: 'sleep', go: 'Scholar', mark: 'scholar', who: 'my papers', href: ME.scholar, u: fox, ...spots[0] },
  { kind: 'hare', go: 'GitHub', mark: 'github', who: 'my code', href: ME.github, u: hare, ...spots[1] },
  { kind: 'crane', go: 'Sunrise', mark: 'sun', who: 'to the top', href: '#top', u: crane, ...spots[2] },
];
function draw(first) {
  if (!innerWidth) return; // a window with no size yet: the resize event draws it later
  scene($('#top'), day, top3, first);
  // My own way here, in boot prints: across on a wide screen, down on a phone.
  const w = $('.path svg'), pw = w.clientWidth, ph = w.clientHeight;
  w.innerHTML = walk(pw > ph ? `M4 ${ph / 2}H${pw * .7}` : `M${pw / 2} 8V${ph - 20}`, 'boot', .6, () => ({ ink: '#ffc19a', rim: '#1b2150', deep: '#fff0dc' }), 58);
  scene($('#about'), night, end3, false);
  // The fox carries on down the margin of the paper list.
  const g = $('.gutter'), h = g.clientHeight;
  if (h) {
    let y = h - 200, s = 1, d = `M40 ${y}`;
    for (; y > 520; y -= 320, s = -s) d += `Q${40 + s * 62} ${y - 160} 40 ${y - 320}`;
    d += `C40 ${y * .6} 40 ${y * .45} ${innerWidth * .18 - g.getBoundingClientRect().left} 14`;
    g.innerHTML = walk(d, 'fox', 1.25); }
  const t = $('.trees'), W = t.clientWidth, H = t.clientHeight, r = random(31); let p = '';
  for (let i = 0; i < W / 13; i++) p += pine(r() * W, H + 4, H * (.35 + r() * .62), '#232c5e');
  t.setAttribute('viewBox', `0 0 ${W} ${H}`); t.innerHTML = p;
}
air($('#top'));
// A finished fade would still cost time on every frame, so drop it.
addEventListener('animationend', e => e.target.classList.remove('step'));
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 600))]).then(() => draw(true)); boots($('#top')); boots($('#about'));
let wait, width = innerWidth;
addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (innerWidth !== width || innerWidth > 760) { width = innerWidth; draw(false); } }, 120); });
}
