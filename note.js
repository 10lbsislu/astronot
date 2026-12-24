// Draws notes the way the app does (Shared/Painter.swift, Shared/Body.swift, Shared/Ink.swift). A card is 340 units wide; --u is one of them.
import { BODIES } from './link.js';
export const WORLD = {   // two calm tones, and one for small things
  void: ['#1B1E27', '#101218', '#C3CBDD'], andromeda: ['#2E2456', '#181130', '#B9A5FF'], aurora: ['#0E3F3C', '#062321', '#72E2C3'], nova: ['#511A36', '#2A0C1C', '#FF95B4'], solar: ['#4F2F0F', '#291707', '#FFC27A'],
  neptune: ['#163A78', '#0A1D43', '#94C4FF'], mars: ['#5A2517', '#2E120A', '#FFA17E'], ice: ['#24455A', '#112530', '#BCE6F8'], saturn: ['#463A1C', '#251D0C', '#EFD292'], orchid: ['#45205E', '#250F35', '#DFA9FF'],
  emerald: ['#14472F', '#092618', '#93E4AF'], horizon: ['#2A2A58', '#55292B', '#FFB494'], cosmos: ['#1F2F73', '#47205C', '#F1B7E8'], mono: ['#2C2D32', '#18191C', '#E9EAEE'],
};
const VOICE = { clean: [1, 1.30], round: [1, 1.30], serif: [1.04, 1.30], wide: [0.80, 1.36], light: [0.92, 1.38], grotesk: [1, 1.30], mono: [0.86, 1.36], sci: [0.80, 1.42], pixel: [1.04, 1.30], hand: [1.24, 1.24] };   // size, line height
const PENS = ['#FFFFFF', '#7FD6F2', '#7C97FF', '#B596FF', '#FF8AC4', '#FF6F61', '#FFA94D', '#FFDD66', '#86E3A1'], PAPER = '#F3F4F6', NIGHT = '#0B0C10', SPARK = '#FF5B2E';

export function el(tag, attrs = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...kids.filter(k => k != null)); return e; }
function s(tag, attrs = {}, ...kids) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...kids); return e; }
const mix = (hex, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');
const r2 = v => Math.round(v * 1000) / 1000, circle = (x, y, r, fill, more = {}) => s('circle', { cx: x, cy: y, r, fill, ...more });

// ---- planets: the radius is 1 inside, 28 of 100 outside
let count = 0;
function ball(a, b, night, alpha, ...on) {
  const id = 'b' + (++count), g = s('g', {}, s('defs', {}, s('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: -0.7, y1: -0.7, x2: 0.7, y2: 0.7 }, s('stop', { offset: 0, 'stop-color': a }), s('stop', { offset: 1, 'stop-color': b })), s('clipPath', { id: id + 'c' }, circle(0, 0, 1))));
  const face = s('g', { 'clip-path': `url(#${id}c)` }, circle(0, 0, 1, `url(#${id}g)`), ...on); if (night) face.append(s('path', { d: 'M-2-2H2V2H-2ZM.78-.32A1.1 1.1 0 1 0-1.42-.32A1.1 1.1 0 1 0 .78-.32Z', 'fill-rule': 'evenodd', fill: night, 'fill-opacity': alpha })); g.append(face); return g;
}
const half = (a, b, front) => front ? `M${a} 0A${a} ${b} 0 0 1 ${-a} 0` : `M${-a} 0A${a} ${b} 0 0 1 ${a} 0`, hoop = (b, w, color, front) => s('path', { d: half(1.66, b, front), transform: 'rotate(20)', fill: 'none', stroke: color, 'stroke-width': w });
function ringed(b, gap, width, back, front, body) {   // the ring passes in front with a little air around it
  const id = 'r' + (++count); return s('g', {}, s('defs', {}, s('mask', { id, maskUnits: 'userSpaceOnUse', x: -2, y: -2, width: 4, height: 4 }, s('rect', { x: -2, y: -2, width: 4, height: 4, fill: '#fff' }), hoop(b, gap, '#000', true))), s('g', { mask: `url(#${id})` }, hoop(b, width, back, false), body), hoop(b, width, front, true));
}
function blob(q, fill) { const n = q.length / 2, at = i => { const k = (i + n) % n; return [q[2 * k], q[2 * k + 1]]; }; let d = 'M' + at(0); for (let i = 0; i < n; i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map(r2)}`; } return s('path', { d: d + 'Z', fill }); }
const bands = (deg, list) => { const g = s('g', { transform: `rotate(${deg})` }); for (const [y, h, c] of list) g.append(s('rect', { x: -1.2, y, width: 2.4, height: h, fill: c })); return g; };
export function tonight(now = Date.now()) { const p = ((now / 1000 - 947182440) / 86400 / 29.530588853) % 1; return [(1 - Math.cos(p * 2 * Math.PI)) / 2, p < 0.5]; }
function moon(lit, grows) {
  const spots = [[-0.34, -0.30, 0.24], [0.30, 0.38, 0.19], [0.38, -0.38, 0.13], [-0.26, 0.42, 0.11], [0.02, -0.72, 0.08]].map(([x, y, r]) => circle(x, y, r, '#CDD1DA')); if (lit >= 0.995) return ball('#FFFFFF', '#DDE0E7', null, 0, ...spots);
  const w = 2 * Math.max(0, lit) - 1; let d = 'M0 1.03A1.03 1.03 0 0 1 0-1.03'; for (let j = 0; j <= 40; j++) { const a = -Math.PI / 2 + j / 40 * Math.PI; d += `L${r2(-w * Math.cos(a))} ${r2(1.03 * Math.sin(a))}`; }
  return ball('#FFFFFF', '#DDE0E7', null, 0, ...spots, s('path', { d: d + 'Z', fill: '#2A2D37', transform: `rotate(-18.33)${grows ? '' : 'scale(-1 1)'}` }));
}
const BODY = {
  saturn: () => ringed(0.50, 0.40, 0.17, '#CFAE74', '#EBD3A2', ball('#F0D9AB', '#D4AF72', '#8D6C3D', 0.7)),
  earth: () => ball('#5B93FF', '#2F63DB', '#1C3C93', 0.62, ...[[-0.98, -0.42, -0.62, -0.84, -0.12, -0.80, -0.02, -0.54, -0.28, -0.36, -0.34, -0.10, -0.58, 0.02, -0.86, -0.12], [-0.34, 0.10, 0.02, 0.14, 0.20, 0.40, 0.04, 0.74, -0.10, 1.04, -0.24, 0.70, -0.40, 0.40], [0.46, -0.72, 0.90, -0.60, 1.10, -0.10, 0.88, 0.34, 0.62, 0.30, 0.58, -0.02, 0.32, -0.22, 0.30, -0.52]].map(q => blob(q, '#9BE3BE'))),
  mars: () => ball('#FF9068', '#E0603A', '#8A2F17', 0.7, ...[[-0.38, -0.02, 0.27], [0.26, 0.46, 0.18], [0.22, -0.42, 0.13], [-0.22, 0.60, 0.10]].map(([x, y, r]) => circle(x, y, r, '#C9502D')), blob([-0.52, -1.10, 0.52, -1.10, 0.34, -0.80, 0.02, -0.72, -0.30, -0.82], '#FBEDE6')),
  jupiter: () => { const g = bands(-11.46, [[-0.78, 0.16, '#D9A878'], [-0.42, 0.24, '#C57F52'], [0.04, 0.10, '#DDB085'], [0.30, 0.28, '#C57F52'], [0.76, 0.12, '#D9A878']]); g.append(s('ellipse', { cx: 0.21, cy: 0.44, rx: 0.33, ry: 0.22, fill: '#F6E6CF' }), s('ellipse', { cx: 0.21, cy: 0.44, rx: 0.24, ry: 0.15, fill: SPARK })); return ball('#F6E6CF', '#E3C49E', '#8B5835', 0.75, g); },
  neptune: () => ball('#7BA4FF', '#4672EA', '#213C96', 0.8, bands(18.33, [[-0.62, 0.13, '#9DBDFF'], [-0.24, 0.22, '#3A61D3'], [0.30, 0.08, '#9DBDFF'], [0.56, 0.16, '#3A61D3']])),
  sun: () => s('g', {}, s('g', { transform: 'scale(.8)' }, ball('#FFCF66', '#FF9F33')), circle(0, 0, 1, 'none', { stroke: '#FFB64A', 'stroke-width': 0.055 })),
  hole: () => ringed(0.36, 0.34, 0.13, PAPER, PAPER, s('g', {}, circle(0, 0, 0.855, PAPER), circle(0, 0, 0.715, '#000'))),
};

// One satellite for each planet, all on the same clock: once around in twenty seconds.
const TILT = 20 * Math.PI / 180, spot = a => { const x = 45.5 * Math.cos(a), y = 15 * Math.sin(a); return [x * Math.cos(TILT) - y * Math.sin(TILT), x * Math.sin(TILT) + y * Math.cos(TILT)]; };
const flying = new Set(), calm = matchMedia('(prefers-reduced-motion: reduce)'); let running = false;
function place(m, t) { const a = 0.35 * Math.PI + t / 20000 * 2 * Math.PI, [x, y] = spot(a), front = Math.sin(a) >= 0; m.front.setAttribute('cx', r2(x)); m.front.setAttribute('cy', r2(y)); m.back.setAttribute('cx', r2(x)); m.back.setAttribute('cy', r2(y)); m.front.setAttribute('opacity', front ? 1 : 0); m.back.setAttribute('opacity', front ? 0 : 1); }
function fly() { for (const m of flying) if (m.svg.isConnected) { m.seen = true; place(m, Date.now()); } else if (m.seen) flying.delete(m); if (flying.size && !calm.matches) requestAnimationFrame(fly); else running = false; }
export function planet(id, lit = null, accent = PAPER) {
  const k = BODIES[id - 1]; if (!k) return null; const orbit = k !== 'saturn' && k !== 'hole', svg = s('svg', { viewBox: '-50 -50 100 100', class: 'planet', 'aria-hidden': 'true', focusable: 'false' });
  const arc = front => s('path', { d: half(45.5, 15, front), transform: 'rotate(20)', fill: 'none', stroke: accent, 'stroke-width': 1.1, 'stroke-opacity': front ? 0.62 : 0.30 }), m = { svg, back: circle(0, 0, 3.3, mix(accent, 0.35)), front: circle(0, 0, 3.3, mix(accent, 0.75)) }, [now, grows] = tonight();
  if (orbit) svg.append(arc(false)); svg.append(m.back, s('g', { transform: 'scale(28)' }, k === 'moon' ? moon(lit ?? Math.max(0.10, now), lit != null || grows) : BODY[k]()));
  if (k !== 'moon' && lit != null) { const ring = more => circle(0, 0, 33.8, 'none', { stroke: accent, 'stroke-width': 2.5, ...more }); svg.append(ring({ 'stroke-opacity': 0.22 })); if (lit > 0) svg.append(ring({ pathLength: 1, 'stroke-dasharray': `${lit} 1`, 'stroke-linecap': 'round', transform: 'rotate(-90)' })); }
  if (orbit) svg.append(arc(true)); svg.append(m.front); place(m, Date.now()); flying.add(m); if (!running && !calm.matches) { running = true; requestAnimationFrame(fly); } return svg;
}
export function eclipse() { const id = 'e' + (++count); return s('svg', { viewBox: '-1 -1 2 2', class: 'eclipse', 'aria-hidden': 'true' }, s('defs', {}, s('clipPath', { id }, circle(0, 0, 0.995))), circle(0, 0, 0.995, PAPER), circle(0.05, 0.05, 0.985, '#000', { 'clip-path': `url(#${id})` })); }
// Space around a black hole, as physicists draw it.
export function well() {
  const at = (f, a) => { const r = 0.045 + 0.455 * (1 - f) ** 1.9; return [r2(280 * (0.5 + r * Math.cos(a))), r2(210 * (0.20 + 0.72 * f ** 2.3 + r * 0.42 * Math.sin(a)))]; }, svg = s('svg', { viewBox: '0 0 280 210', class: 'well', 'aria-hidden': 'true' });
  const line = (n, f, o) => svg.append(s('path', { d: 'M' + Array.from({ length: n + 1 }, (_, j) => f(j / n).join(' ')).join('L'), fill: 'none', stroke: '#fff', 'stroke-opacity': r2(o) }));
  for (let i = 0; i < 17; i++) { const f = (i + 0.4) / 17; line(72, t => at(f, t * 2 * Math.PI), 0.42 * Math.min(1, f * 9) * Math.min(1, (1 - f) * 7)); } for (let k = 0; k < 24; k++) line(40, t => at(t, k / 24 * 2 * Math.PI), 0.13); const [x, y] = at(0.22, 2.6); svg.append(circle(x, y, 4, SPARK)); return svg;
}

// ---- words
const RTL = /^[^\p{Alphabetic}]*[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/u; export const rtl = t => RTL.test(t);
function points(t, size) { if (size > 0) return [18, 23, 30, 41][Math.min(size, 4) - 1]; const n = t.length, lines = t.split('\n').length, long = Math.max(0, ...t.split(/\s+/).map(x => [...x].length)); return n <= 26 && lines <= 3 && long <= 8 ? 41 : n <= 90 && lines <= 5 && long <= 13 ? 30 : n <= 420 ? 23 : 18; }
export function progress(t) { const l = t.split('\n'), d = l.filter(x => x.startsWith('☑ ')).length, n = d + l.filter(x => x.startsWith('☐ ')).length; return n ? d / n : null; }
export function toggle(t, i) { const l = t.split('\n'); l[i] = l[i].startsWith('☐ ') ? '☑ ' + l[i].slice(2) : l[i].startsWith('☑ ') ? '☐ ' + l[i].slice(2) : l[i]; return l.join('\n'); }
function box(on, accent) { return on ? s('svg', { viewBox: '0 0 1 1', class: 'box', 'aria-hidden': 'true' }, circle(0.5, 0.5, 0.41, accent), s('path', { d: 'M.31 .52L.45 .66L.70 .37', fill: 'none', stroke: NIGHT, 'stroke-width': 0.115, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) : s('svg', { viewBox: '0 0 1 1', class: 'box', 'aria-hidden': 'true' }, circle(0.5, 0.5, 0.38, 'none', { stroke: accent, 'stroke-width': 0.085 })); }
function words(n, from, to, plain) {   // coloured words and tags. Places are counted like in the app, in UTF-16
  const cut = []; if (!plain) { const t = n.text.slice(from, to); for (const m of t.matchAll(/#[\p{L}\p{N}_]{2,30}/gu)) if (!/[\p{L}\p{N}&/]$/u.test(t.slice(0, m.index))) cut.push([from + m.index, from + m.index + m[0].length, 'var(--c)']); for (const m of n.marks ?? []) if (m.at < to && m.at + m.length > from) cut.push([Math.max(from, m.at), Math.min(to, m.at + m.length), PENS[m.color % PENS.length]]); }
  const edge = [...new Set([from, to, ...cut.flatMap(c => [c[0], c[1]])])].sort((a, b) => a - b), out = []; for (let i = 0; i + 1 < edge.length; i++) { const t = n.text.slice(edge[i], edge[i + 1]), c = cut.filter(q => q[0] <= edge[i] && q[1] >= edge[i + 1]).pop(); if (!c) out.push(t); else { const e = el('span', {}, t); e.style.color = c[2]; out.push(e); } } return out;
}
function drawing(strokes) {
  const svg = s('svg', { viewBox: '0 0 340 1000', class: 'ink', 'aria-hidden': 'true' });
  for (const k of strokes) {
    const p = k.points, n = p.length / 2, c = PENS[Math.max(0, k.color) % PENS.length]; if (!n) continue; let d = `M${p[0]} ${p[1]}`; if (n === 1) d += 'h.01';
    else if (k.kind === 1) for (let i = 1; i < n; i++) d += `L${p[2 * i]} ${p[2 * i + 1]}`; else { for (let i = 1; i < n; i++) d += `Q${p[2 * i - 2]} ${p[2 * i - 1]} ${(p[2 * i - 2] + p[2 * i]) / 2} ${(p[2 * i - 1] + p[2 * i + 1]) / 2}`; d += `L${p[2 * n - 2]} ${p[2 * n - 1]}`; }
    svg.append(s('path', { d, fill: 'none', stroke: c, 'stroke-width': k.kind === 1 ? 1.2 : k.width, 'stroke-opacity': k.kind === 1 ? 0.55 : 1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); if (k.kind === 1) for (let i = 0; i < n; i++) svg.append(circle(p[2 * i], p[2 * i + 1], r2(k.width * (0.42 + 0.26 * ((i * 7 + 3) % 5) / 4)), c));
  }
  return svg;
}
export function paint(e, world) { const w = WORLD[world] ?? WORLD.void; e.style.setProperty('--a', w[0]); e.style.setProperty('--b', w[1]); e.style.setProperty('--c', w[2]); return w; }
export const shut = world => { const c = el('div', { class: 'card shut' }, el('div', { class: 'page' }, eclipse())); paint(c, world); return c; };
/// tick: called with the number of a line when its box is tapped.
export function card(n, tick = null) {
  const c = el('div', { class: 'card voice-' + n.voice }), page = el('div', { class: 'page' }), w = paint(c, n.world), [fit, line] = VOICE[n.voice] ?? VOICE.clean, right = rtl(n.text); page.style.setProperty('--fit', fit); page.style.setProperty('--line', line); page.style.setProperty('--pt', points(n.text, n.size));
  const body = planet(n.body, progress(n.text), w[2]); if (body) { page.append(body, el('i', { class: 'air' })); if (right) c.classList.add('right'); } let at = 0;
  n.text.split('\n').forEach((t, i) => {
    const on = t.startsWith('☑ '), todo = on || t.startsWith('☐ '), p = el('p', { dir: rtl(t) ? 'rtl' : 'ltr', class: todo ? (on ? 'do done' : 'do') : null });
    if (!todo) p.append(...words(n, at, at + t.length)); else { const mark = tick ? el('button', { type: 'button', role: 'checkbox', 'aria-checked': on, 'aria-label': t.slice(2), class: 'tick' }, box(on, w[2])) : box(on, w[2]); if (tick) { mark.addEventListener('click', () => tick(i)); } p.append(mark, el('span', {}, ...words(n, at + 2, at + t.length, on))); }
    if (!p.childNodes.length || !t) p.append('\u200B'); page.append(p); at += t.length + 1;
  });
  if (n.strokes?.length) { page.append(drawing(n.strokes)); page.style.setProperty('--low', Math.max(...n.strokes.flatMap(k => k.points.filter((_, i) => i % 2)))); } c.append(page); return c;
}
