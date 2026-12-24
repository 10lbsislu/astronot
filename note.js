// Draws notes the way the app does (Shared/Painter.swift, Shared/Moon.swift, Shared/Ink.swift). A card is 340 units wide; --u is one of them.
export const WORLD = {   // two calm tones, and one for small things
  void: ['#1B1E27', '#101218', '#C3CBDD'], andromeda: ['#2E2456', '#181130', '#B9A5FF'], aurora: ['#0E3F3C', '#062321', '#72E2C3'], nova: ['#511A36', '#2A0C1C', '#FF95B4'], solar: ['#4F2F0F', '#291707', '#FFC27A'],
  neptune: ['#163A78', '#0A1D43', '#94C4FF'], mars: ['#5A2517', '#2E120A', '#FFA17E'], ice: ['#24455A', '#112530', '#BCE6F8'], saturn: ['#463A1C', '#251D0C', '#EFD292'], orchid: ['#45205E', '#250F35', '#DFA9FF'],
  emerald: ['#14472F', '#092618', '#93E4AF'], horizon: ['#2A2A58', '#55292B', '#FFB494'], cosmos: ['#1F2F73', '#47205C', '#F1B7E8'], mono: ['#2C2D32', '#18191C', '#E9EAEE'],
};
const VOICE = { clean: [1, 1.30], round: [1, 1.30], serif: [1.04, 1.30], wide: [0.80, 1.36], light: [0.92, 1.38], grotesk: [1, 1.30], mono: [0.86, 1.36], sci: [0.80, 1.42], pixel: [1.04, 1.30], hand: [1.24, 1.24] };   // size, line height
const PENS = ['#FFFFFF', '#7FD6F2', '#7C97FF', '#B596FF', '#FF8AC4', '#FF6F61', '#FFA94D', '#FFDD66', '#86E3A1'], PAPER = '#F3F4F6', NIGHT = '#0B0C10', SPARK = '#FF5B2E';

export function el(tag, attrs = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v); e.append(...kids.filter(k => k != null)); return e; }
function s(tag, attrs = {}, ...kids) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...kids); return e; }
const r2 = v => Math.round(v * 1000) / 1000, circle = (x, y, r, fill, more = {}) => s('circle', { cx: x, cy: y, r, fill, ...more });

// ---- the moon of a list: as full as the list is done
let count = 0;
function moon(lit) {
  const id = 'm' + (++count), part = lit < 0.995, w = 2 * Math.max(0, lit) - 1; let d = 'M0 1.03A1.03 1.03 0 0 1 0-1.03'; for (let j = 0; j <= 40; j++) { const a = -Math.PI / 2 + j / 40 * Math.PI; d += `L${r2(-w * Math.cos(a))} ${r2(1.03 * Math.sin(a))}`; }
  return s('svg', { viewBox: '-1 -1 2 2', class: 'moon', 'aria-hidden': 'true', focusable: 'false' }, s('defs', {}, s('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: -0.7, y1: -0.7, x2: 0.7, y2: 0.7 }, s('stop', { offset: 0, 'stop-color': '#FFFFFF' }), s('stop', { offset: 1, 'stop-color': '#DDE0E7' })), s('clipPath', { id }, circle(0, 0, 0.99))),
    s('g', { 'clip-path': `url(#${id})` }, circle(0, 0, 1, `url(#${id}g)`), ...[[-0.34, -0.30, 0.24], [0.30, 0.38, 0.19], [0.38, -0.38, 0.13], [-0.26, 0.42, 0.11], [0.02, -0.72, 0.08]].map(([x, y, r]) => circle(x, y, r, '#CDD1DA')), ...(part ? [s('path', { d: d + 'Z', fill: '#2A2D37', transform: 'rotate(-18.33)' })] : [])), ...(part ? [circle(0, 0, 0.965, 'none', { stroke: '#fff', 'stroke-opacity': 0.26, 'stroke-width': 0.05 })] : []));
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
const WIDE = /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\u{1F300}-\u{1FAFF}\u{20000}-\u{3FFFD}]/u, BREAKS = /[\u0E00-\u0EFF\u1000-\u109F\u1780-\u17FF\u2E80-\uA4CF\uF900-\uFAFF\uFF00-\uFFEF]/;
/// How much room words take: accents none, the letters of East Asia and emoji twice as much. The app counts the same way.
const bulk = t => { let n = 0; for (const x of t) n += x < '\u0300' ? 1 : /[\p{M}\p{Cf}]/u.test(x) ? 0 : WIDE.test(x) ? 2 : 1; return n; };
function points(t, size) { if (size > 0) return [18, 23, 30, 41][Math.min(size, 4) - 1]; if (t.length > 4000) return 18; const n = bulk(t), lines = t.split('\n').length, long = Math.max(0, ...t.split(/\s+/).filter(x => !BREAKS.test(x)).map(bulk)); return n <= 26 && lines <= 3 && long <= 8 ? 41 : n <= 90 && lines <= 5 && long <= 13 ? 30 : n <= 420 ? 23 : 18; }
export function progress(t) { const l = t.split('\n'), d = l.filter(x => x.startsWith('☑ ')).length, n = d + l.filter(x => x.startsWith('☐ ')).length; return n ? d / n : null; }
export function toggle(t, i) { const l = t.split('\n'); l[i] = l[i].startsWith('☐ ') ? '☑ ' + l[i].slice(2) : l[i].startsWith('☑ ') ? '☐ ' + l[i].slice(2) : l[i]; return l.join('\n'); }
function box(on, accent) { return on ? s('svg', { viewBox: '0 0 1 1', class: 'box', 'aria-hidden': 'true' }, circle(0.5, 0.5, 0.41, accent), s('path', { d: 'M.31 .52L.45 .66L.70 .37', fill: 'none', stroke: NIGHT, 'stroke-width': 0.115, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) : s('svg', { viewBox: '0 0 1 1', class: 'box', 'aria-hidden': 'true' }, circle(0.5, 0.5, 0.38, 'none', { stroke: accent, 'stroke-width': 0.085 })); }
function words(n, from, to, plain) {   // coloured words and tags. Places are counted like in the app, in UTF-16
  const cut = []; if (!plain) { const t = n.text.slice(from, to); for (const m of t.matchAll(/#[\p{L}\p{M}\p{N}_\u200C\u200D]{2,30}/gu)) if (!/[\p{L}\p{M}\p{N}&/]$/u.test(t.slice(0, m.index))) cut.push([from + m.index, from + m.index + m[0].length, 'var(--c)']); for (const m of n.marks ?? []) if (m.at < to && m.at + m.length > from) cut.push([Math.max(from, m.at), Math.min(to, m.at + m.length), PENS[m.color % PENS.length]]); }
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
const keyhole = () => s('svg', { viewBox: '5.5 1 13 22', class: 'key', 'aria-hidden': 'true' }, s('path', { d: 'M12 1.5a5.6 5.6 0 0 0-2.3 10.7v7.6l2.3 2.7 3-3-1.7-1.8 1.7-1.7-1.6-1.7 1-2.1A5.6 5.6 0 0 0 12 1.5Zm0 2.7a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Z', fill: 'currentColor', 'fill-rule': 'evenodd' }));
/// A closed note. With a name on the outside it is one with its own password.
export const shut = (world, name = null) => { const c = el('div', { class: 'card shut' }, el('div', { class: 'page' }, el('div', {}, eclipse(), name == null ? null : el('p', { dir: 'auto' }, keyhole(), name)))); paint(c, world); return c; };
/// Few words are big, but the longest one still has to fit on its line.
function snug(page, pt) {
  if (!page.isConnected) return; page.classList.add('whole'); let k = pt; page.style.setProperty('--pt', k);
  const wrap = (p, v) => { p.style.whiteSpace = v; }, short = [...page.querySelectorAll('p')].filter(p => { if (p.textContent.length > 16 || !BREAKS.test(p.textContent)) return false; wrap(p, 'nowrap'); if (p.scrollWidth < p.clientWidth * 1.2) return true; wrap(p, ''); return false; });   // a short line without spaces does not leave a letter or two alone on the next one
  for (let i = 0; i < 4; i++) { const over = Math.max(...[...page.querySelectorAll('p')].map(p => p.clientWidth ? p.scrollWidth / p.clientWidth : 1)); if (over <= 1.004 || k <= 16) break; k = Math.max(16, Math.floor(2 * k / over) / 2 - (i ? 0.5 : 0)); page.style.setProperty('--pt', k); } page.classList.remove('whole'); short.forEach(p => wrap(p, ''));
}
const TALL = [[0x900, 0xD7F, 1.46], [0xD80, 0xDFF, 1.40], [0xE00, 0xEFF, 1.32], [0xF00, 0xFFF, 1.60], [0x1000, 0x109F, 2], [0x1780, 0x17FF, 1.85]], between = (c, a, b) => c >= a && c <= b;
/// Letters that a typeface does not have keep their normal size, and scripts with tall letters get more room between the lines. The app does the same in World.swift.
function suited(voice, t) {
  let [fit, line] = VOICE[voice] ?? VOICE.clean, all = 0, strange = 0, tall = 0; const own = /^(wide|grotesk|mono|sci|pixel|hand)$/.test(voice), cyrillic = /^(wide|pixel|hand)$/.test(voice), urdu = voice !== 'mono' && document.documentElement.lang.startsWith('ur');
  for (const x of t.slice(0, 4000)) {
    const c = x.codePointAt(0); if (c <= 64 || !/\p{Alphabetic}/u.test(x)) continue; all++; if (c < 0x250 || between(c, 0x1E00, 0x1EFF)) continue;
    if (!(cyrillic && between(c, 0x400, 0x52F))) strange++; for (const [a, b, h] of TALL) if (between(c, a, b)) tall = Math.max(tall, h); if (urdu && (between(c, 0x600, 0x77F) || between(c, 0xFB50, 0xFDFF) || between(c, 0xFE70, 0xFEFF))) tall = Math.max(tall, 1.8);
  }
  if (own && strange * 2 > all) { fit = 1; line = 1.3; } return [fit, Math.max(line, tall * fit)];
}
/// tick: called with the number of a line when its box is tapped.
export function card(n, tick = null) {
  const c = el('div', { class: 'card voice-' + n.voice }), page = el('div', { class: 'page' }), w = paint(c, n.world), [fit, line] = suited(n.voice, n.text), pt = points(n.text, n.size), done = progress(n.text); page.style.setProperty('--fit', fit); page.style.setProperty('--line', line); page.style.setProperty('--pt', pt); if (/[\uAC00-\uD7A3]/.test(n.text)) page.style.wordBreak = 'keep-all';   // Korean keeps its words whole
  if (done != null) { page.append(moon(done), el('i', { class: 'air' })); if (rtl(n.text)) c.classList.add('right'); } if (!n.size && pt > 18) { requestAnimationFrame(() => snug(page, pt)); document.fonts?.ready.then(() => snug(page, pt)); } let at = 0;
  n.text.split('\n').forEach((t, i) => {
    const on = t.startsWith('☑ '), todo = on || t.startsWith('☐ '), p = el('p', { dir: rtl(t) ? 'rtl' : 'ltr', class: todo ? (on ? 'do done' : 'do') : null });
    if (!todo) p.append(...words(n, at, at + t.length)); else { const mark = tick ? el('button', { type: 'button', role: 'checkbox', 'aria-checked': on, 'aria-label': t.slice(2), class: 'tick' }, box(on, w[2])) : box(on, w[2]); if (tick) { mark.addEventListener('click', () => tick(i)); } p.append(mark, el('span', {}, ...words(n, at + 2, at + t.length, on))); }
    if (!p.childNodes.length || !t) p.append('\u200B'); page.append(p); at += t.length + 1;
  });
  if (n.strokes?.length) { page.append(drawing(n.strokes)); page.style.setProperty('--low', Math.max(...n.strokes.flatMap(k => k.points.filter((_, i) => i % 2)))); } c.append(page); return c;
}
