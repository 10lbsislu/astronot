// A whole note inside a link, the same bytes as Core/Link.swift in the app. Change both together.
export const HOME = 'https://10lbsislu.github.io/astronot/';
export const WORLDS = ['void', 'andromeda', 'aurora', 'nova', 'solar', 'neptune', 'mars', 'ice', 'saturn', 'orchid', 'emerald', 'horizon', 'cosmos', 'mono'];
export const VOICES = ['clean', 'round', 'serif', 'wide', 'light', 'grotesk', 'mono', 'sci', 'pixel', 'hand'];
export const BODIES = ['moon', 'saturn', 'earth', 'mars', 'jupiter', 'neptune', 'sun', 'hole'];
export class Fault extends Error { constructor(kind) { super(kind); this.kind = kind; } }
const te = new TextEncoder(), td = new TextDecoder(), cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };

class Out { constructor() { this.b = []; } byte(v) { this.b.push(v & 255); } varint(v) { while (v >= 128) { this.b.push((v % 128) | 128); v = Math.floor(v / 128); } this.b.push(v); } put(a) { for (const x of a) this.b.push(x); } get data() { return Uint8Array.from(this.b); } }
class Reader {
  constructor(d) { this.d = d; this.i = 0; } get done() { return this.i >= this.d.length; } get rest() { return this.d.slice(this.i); }
  byte() { if (this.i >= this.d.length) throw new Fault('broken'); return this.d[this.i++]; }
  varint() { let v = 0, m = 1; for (let k = 0; k < 9; k++) { const c = this.byte(); v += (c & 127) * m; if (c < 128) return v; m *= 128; } throw new Fault('broken'); }
  count() { const v = this.varint(); if (v >= 1e7) throw new Fault('broken'); return v; }
  zigzag() { const v = this.varint(); return v % 2 ? -(v - 1) / 2 - 1 : v / 2; }
  take(n) { if (this.i + n > this.d.length) throw new Fault('broken'); const s = this.d.slice(this.i, this.i + n); this.i += n; return s; }
}
const b64 = d => { let s = ''; for (const x of d) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''); };
const unb64 = t => { try { return Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); } catch { throw new Fault('broken'); } };

// Small spelling differences in the answer do not matter: case, accents, spaces, dots, hiragana or katakana.
const SAME = { 'ı': 'i', 'ς': 'σ', 'ß': 'ss', 'æ': 'ae', 'œ': 'oe', 'ø': 'o', 'đ': 'd', 'ð': 'd', 'ł': 'l', 'þ': 'th' };
const moves = c => c === '\u0345' || ('a\u0345' + c).normalize('NFD') !== 'a\u0345' + c;   // a mark that sits on another letter
export const plain = s => [...s.normalize('NFKD').toLowerCase().normalize('NFKD')].filter(c => /[\p{Alphabetic}\p{N}]/u.test(c) && !moves(c)).map(c => { const v = c.codePointAt(0); return SAME[c] ?? (v >= 0x30A1 && v <= 0x30F6 ? String.fromCodePoint(v - 0x60) : c); }).join('');
async function key(answer, salt, use) {
  const k = await crypto.subtle.importKey('raw', te.encode(plain(answer)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 210000 }, k, { name: 'AES-GCM', length: 256 }, false, [use]);
}

export async function make(n, { from = '', question = '', answer = '', notBefore = null, once = false } = {}) {
  const b = new Out(), field = (t, d) => { if (d.length) { b.byte(t); b.varint(d.length); b.put(d); } }, num = v => { const o = new Out(); o.varint(Math.max(0, Math.floor(v))); return o.data; };
  field(1, te.encode(n.text)); field(2, [Math.max(0, WORLDS.indexOf(n.world)), Math.max(0, VOICES.indexOf(n.voice)), n.size || 0, n.body ?? 1]); field(3, te.encode([...from].slice(0, 40).join('')));
  if (notBefore) field(7, num(notBefore / 60000)); if (once) field(8, [1]); field(9, crypto.getRandomValues(new Uint8Array(8))); field(10, num((n.created ?? Date.now()) / 60000));
  let flags = 1, body = b.data;
  if (typeof CompressionStream !== 'undefined') { try { const z = new Uint8Array(await new Response(new Blob([body]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); if (z.length < body.length) { body = z; flags |= 8; } } catch { } }
  if (question && plain(answer)) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), q = te.encode([...question].slice(0, 120).join('')), box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: salt.slice(0, 12) }, await key(answer, salt, 'encrypt'), body)), o = new Out();
    o.byte(flags | 16); o.varint(q.length); return HOME + '#' + b64(cat(o.data, q, salt, box));
  }
  return HOME + '#' + b64(cat([flags], body));
}

// Gives { note, id } or, for a locked one, { question, open(answer) }.
export function open(hash) {
  const m = /#([A-Za-z0-9_-]{9,200000})/.exec(hash); if (!m) throw new Fault('broken'); const d = unb64(m[1]), f = d[0]; if ((f & 7) !== 1) throw new Fault('newer'); const zipped = !!(f & 8);
  if (!(f & 16)) return letter(d.slice(1), zipped);
  const r = new Reader(d.slice(1)), question = td.decode(r.take(r.count())), salt = r.take(16), rest = r.rest; if (rest.length <= 16) throw new Fault('broken');
  return { question, async open(answer) { let body; if (!plain(answer)) throw new Fault('wrong'); try { body = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: salt.slice(0, 12) }, await key(answer, salt, 'decrypt'), rest)); } catch { throw new Fault('wrong'); } return letter(body, zipped); } };
}
function letter(d, zipped) {
  const body = zipped ? inflate(d) : d, r = new Reader(body), n = { text: '', world: 'void', voice: 'clean', size: 0, body: 1, from: '', strokes: [], marks: [], sealed: null, once: false, created: Date.now() }; let id = '', whole = false;
  while (!r.done) {
    const t = r.byte(), v = r.take(r.count()), s = new Reader(v);
    if (t === 1) n.text = td.decode(v);
    else if (t === 2) { if (v.length < 4) throw new Fault('broken'); n.world = WORLDS[Math.min(v[0], WORLDS.length - 1)]; n.voice = VOICES[Math.min(v[1], VOICES.length - 1)]; n.size = Math.min(4, v[2]); n.body = v[3] <= BODIES.length ? v[3] : 1; }
    else if (t === 3) n.from = td.decode(v);
    else if (t === 5) { for (let c = Math.min(2000, s.count()); c > 0; c--) { const kind = Math.min(1, s.count()), color = s.count(), width = Math.max(1, Math.min(60, s.count() / 4)), m = s.count(), p = []; if (m > 20000) throw new Fault('broken'); let x = 0, y = 0; for (let i = 0; i < m; i++) { x += s.zigzag(); y += s.zigzag(); p.push(Math.max(-100, Math.min(500, x / 2)), Math.max(-100, Math.min(6000, y / 2))); } n.strokes.push({ kind, color, width, points: p }); } }
    else if (t === 6) { for (let c = Math.min(500, s.count()); c > 0; c--) n.marks.push({ at: s.count(), length: s.count(), color: s.count() }); }
    else if (t === 7) n.sealed = s.varint() * 60000; else if (t === 8) n.once = v[0] === 1; else if (t === 9) id = [...v].map(x => x.toString(16).padStart(2, '0')).join(''); else if (t === 10) { n.created = s.varint() * 60000; whole = true; }   // always the last one, so a link that was cut off is noticed
  }
  if (!whole) throw new Fault('broken'); n.marks = n.marks.filter(m => m.length > 0 && m.at + m.length <= n.text.length); return { note: n, id };
}

// Raw DEFLATE for every browser, also the ones without DecompressionStream.
export function inflate(d, limit = 600000) {
  let o = new Uint8Array(Math.min(limit, Math.max(1024, d.length * 4))), n = 0, i = 0, hold = 0, have = 0; const bad = () => { throw new Fault('broken'); };
  const room = k => { if (n + k > limit) bad(); if (n + k > o.length) { const p = new Uint8Array(Math.min(limit, Math.max(o.length * 2, n + k))); p.set(o); o = p; } };
  const bits = k => { while (have < k) { if (i >= d.length) bad(); hold |= d[i++] << have; have += 8; } const v = hold & ((1 << k) - 1); hold >>>= k; have -= k; return v; };
  const tree = l => { const c = new Uint16Array(16), at = new Uint16Array(16), s = new Uint16Array(l.length); for (const x of l) c[x]++; c[0] = 0; for (let k = 1; k < 16; k++) at[k] = at[k - 1] + c[k - 1]; l.forEach((x, k) => { if (x) s[at[x]++] = k; }); return { c, s }; };
  const sym = t => { let code = 0, first = 0, at = 0; for (let k = 1; k < 16; k++) { code |= bits(1); const c = t.c[k]; if (code - c < first) return t.s[at + code - first]; at += c; first = (first + c) << 1; code <<= 1; } return bad(); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  let last;
  do {
    last = bits(1); const type = bits(2);
    if (type === 0) { hold = have = 0; if (i + 4 > d.length) bad(); const len = d[i] | d[i + 1] << 8; i += 4; if (i + len > d.length) bad(); room(len); o.set(d.subarray(i, i + len), n); n += len; i += len; continue; }
    if (type === 3) bad(); let L, D;
    if (type === 1) { const l = []; for (let k = 0; k < 288; k++) l.push(k < 144 ? 8 : k < 256 ? 9 : k < 280 ? 7 : 8); L = tree(l); D = tree(Array(30).fill(5)); }
    else {
      const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, l = Array(19).fill(0); [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15].slice(0, nc).forEach(k => { l[k] = bits(3); }); const t = tree(l), a = [];
      while (a.length < nl + nd) { const s = sym(t); if (s < 16) a.push(s); else { if (s === 16 && !a.length) bad(); const v = s === 16 ? a[a.length - 1] : 0, k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); for (let q = 0; q < k; q++) a.push(v); } } if (a.length > nl + nd) bad(); L = tree(a.slice(0, nl)); D = tree(a.slice(nl));
    }
    for (;;) { const s = sym(L); if (s < 256) { room(1); o[n++] = s; } else if (s === 256) break; else { const k = s - 257; if (k > 28) bad(); const len = LB[k] + bits(LX[k]), q = sym(D); if (q > 29) bad(); const far = DB[q] + bits(DX[q]); if (far > n) bad(); room(len); for (let z = 0; z < len; z++) { o[n] = o[n - far]; n++; } } }
  } while (!last);
  return o.slice(0, n);
}
