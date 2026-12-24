// The page has two faces: what the app is, and, for an address with a note in it, the note.
import { make, open, plain, WORLDS } from './link.js';
import { card, shut, planet, eclipse, well, el, paint, toggle, WORLD } from './note.js';
import { LANGS } from './langs.js';
const STORE = 'https://apps.apple.com/app/id6851611914', $ = q => document.querySelector(q), wait = ms => new Promise(r => setTimeout(r, ms)), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ua = navigator.userAgent, android = /Android/.test(ua), ios = !android && (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

// ---- language
function language() {
  const has = x => LANGS.find(k => k.toLowerCase() === x);
  for (const l of [new URLSearchParams(location.search).get('lang'), ...(navigator.languages ?? [navigator.language])]) {
    if (!l) continue; const x = l.toLowerCase().replace('_', '-'), [base, region = ''] = x.split('-'); if (has(x)) return has(x);
    const near = { zh: /hant|tw|hk|mo/.test(x) ? 'zh-hant' : 'zh-hans', es: region && region !== 'es' ? 'es-419' : 'es', pt: region === 'br' || !region ? 'pt-br' : 'pt-pt', no: 'nb', nn: 'nb', iw: 'he', in: 'id' }[base]; if (near && has(near)) return has(near); if (has(base)) return has(base);
  }
  return 'en';
}
const lang = language(), read = async l => (await fetch(`words/${l}.json`)).json(); let text = {}; const w = (k, ...a) => (text[k] ?? '').replace(/%@/g, () => a.shift() ?? '');
const stored = { get seen() { try { return JSON.parse(localStorage.getItem('seen') ?? '[]'); } catch { return []; } }, add(id) { try { localStorage.setItem('seen', JSON.stringify([...stored.seen, id].slice(-500))); } catch { } } };

// ---- small parts
const button = (label, act, kind = 'main') => { const b = el('button', { type: 'button', class: 'button ' + kind }, label); b.addEventListener('click', act); return b; };
const link = (label, href, kind) => el('a', { class: 'button ' + kind, href }, label), get = kind => android ? null : link(w('web.get'), STORE, kind);
function say(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 3600); }
const stage = $('#signal'), show = (...parts) => { stage.replaceChildren(...parts.filter(Boolean)); stage.classList.remove('in'); void stage.offsetWidth; stage.classList.add('in'); };

// ---- the note inside the address
async function signal() {
  const here = location.hash; document.body.classList.add('note'); show(el('div', { class: 'scan' }, el('i'), el('i'), el('i'), planet(3)), el('p', { class: 'soft' }, w('signal.scan'))); await wait(calm ? 300 : 1500); if (here !== location.hash) return;
  try { const got = open(here); got.open ? locked(got) : arrived(got); } catch (e) { lost('signal.lost', e.kind === 'newer' ? 'signal.newer' : 'signal.broken'); }
}
const sender = n => { const e = el('h1', { class: 'from' }, n.from ? w('beam.message.from', n.from) : w('beam.message')); e.style.color = (WORLD[n.world] ?? WORLD.void)[2]; return e; };
const lost = (a, b) => show(well(), el('h1', {}, w(a)), el('p', { class: 'soft' }, w(b)), el('div', { class: 'row' }, b === 'signal.newer' ? get('main') : link('astroNOT', './', 'main')));
function locked(got) {
  const f = el('input', { class: 'field', type: 'text', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'go', placeholder: w('beam.answer'), 'aria-label': w('beam.answer') }), bad = el('p', { class: 'bad', role: 'alert' }), form = el('form', { class: 'stack' }, f, bad, el('button', { class: 'button main' }, w('signal.unlock')));
  form.addEventListener('submit', async e => { e.preventDefault(); if (!plain(f.value) || form.busy) return; form.busy = true; try { arrived(await got.open(f.value)); } catch { bad.textContent = w('signal.wrong'); form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); f.select(); } form.busy = false; });
  show(eclipse(), el('p', { class: 'soft' }, w('signal.locked')), el('h1', { dir: 'auto' }, got.question), form); if (!ios) f.focus();
}
function arrived({ note: n, id }) {
  if (n.once && stored.seen.includes(id)) return lost('signal.gone', 'signal.gone.text');
  if (n.sealed && n.sealed > Date.now()) {
    const d = new Date(n.sealed); show(eclipse(), sender(n), el('p', { class: 'soft' }, w('signal.sealed')), el('p', { class: 'when' }, d.toLocaleString(lang, { dateStyle: 'long', timeStyle: 'short' })), actions(n));
    const left = n.sealed - Date.now(); if (left < 2e9) setTimeout(() => arrived({ note: n, id }), left + 500); return;
  }
  const c = card(n); c.classList.add('reveal'); if (n.once) { stored.add(id); show(sender(n), c, el('p', { class: 'soft small' }, w('signal.once')), el('div', { class: 'row' }, button(w('signal.burn'), async () => { c.classList.add('fall'); await wait(calm ? 50 : 900); lost('signal.gone', 'signal.gone.text'); }))); return; }
  show(sender(n), c, actions(n), el('p', { class: 'soft small' }, w('web.private')));
}
const actions = n => el('div', { class: 'row' }, get('main'), button(w('signal.answer'), () => write(n), android ? 'main' : 'thin'), ios ? link(w('web.open'), 'astronot://note' + location.hash, 'bare') : null);

// ---- write back, right here
function write(n) {
  const mine = { text: '', world: n?.world ?? 'andromeda', voice: 'clean', size: 0, body: 1 + Math.floor(Math.random() * 8) }, area = el('textarea', { rows: 4, maxlength: 4000, dir: 'auto', placeholder: w('web.hint'), 'aria-label': w('web.hint') }), page = el('div', { class: 'page' }), c = el('div', { class: 'card edit' }, page), skies = el('div', { class: 'skies' }), name = el('input', { class: 'field', type: 'text', maxlength: 40, autocomplete: 'given-name', placeholder: w('settings.name'), 'aria-label': w('settings.name') });
  const look = world => { mine.world = world; const col = paint(c, world); page.querySelector('.planet')?.remove(); page.prepend(planet(mine.body, null, col[2])); for (const b of skies.children) b.setAttribute('aria-pressed', b.dataset.world === world); }; page.append(area);
  for (const k of WORLDS) { const b = el('button', { type: 'button', 'data-world': k, 'aria-label': k }); paint(b, k); b.addEventListener('click', () => look(k)); skies.append(b); } look(mine.world);
  const url = async () => { mine.text = area.value.trim(); if (!mine.text) { area.focus(); return null; } return make({ ...mine, created: Date.now() }, { from: name.value.trim() }); }, copy = async u => { try { await navigator.clipboard.writeText(u); say(w('web.copied')); } catch { prompt(w('web.copy'), u); } };
  const send = button(w(navigator.share ? 'beam.send' : 'web.copy'), async () => { const u = await url(); if (!u) return; if (!navigator.share) return copy(u); try { await navigator.share({ title: name.value.trim() ? w('beam.message.from', name.value.trim()) : w('beam.message'), url: u }); } catch (e) { if (e.name !== 'AbortError') copy(u); } });
  show(c, skies, name, el('div', { class: 'row' }, send, navigator.share ? button(w('web.copy'), async () => { const u = await url(); if (u) copy(u); }, 'thin') : null), el('p', { class: 'soft small' }, w('web.private'))); area.focus();
}

// ---- the front page
function front() {
  document.body.classList.remove('note'); const slot = $('#live'); let list = w('start.list'), old;
  const draw = () => { const c = card({ text: list, world: 'neptune', voice: 'clean', size: 1, body: 1 }, i => { list = toggle(list, i); draw(); slot.querySelectorAll('.tick')[[...list.split('\n').slice(0, i)].filter(x => /^[☐☑] /.test(x)).length]?.focus(); }); old ? old.replaceWith(c) : slot.replaceChildren(c); old = c; }; draw();
  const hello = el('a', { href: '#write' }, card({ text: w('start.hello'), world: 'andromeda', voice: 'wide', size: 0, body: 2 }));
  $('#shelf').replaceChildren(hello, card({ text: w('start.beam'), world: 'nova', voice: 'clean', size: 0, body: 4 }), shut('void'), card({ text: w('start.look'), world: 'emerald', voice: 'mono', size: 0, body: 3 }));
  const now = new Date(), clock = () => { const d = new Date(); $('#date').textContent = d.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long' }); $('#time').textContent = new Intl.DateTimeFormat(lang, { hour: 'numeric', minute: '2-digit' }).formatToParts(d).filter(p => p.type === 'hour' || p.type === 'minute').map(p => p.value).join(':'); setTimeout(clock, 60000 - Date.now() % 60000); }; if (!front.on) { front.on = true; clock(); }
}
const route = () => { if (location.hash === '#write') { document.body.classList.add('note'); write(); } else if (location.hash.length > 9) signal(); else front(); };

try { text = await read(lang); } catch { text = await read('en'); }
const base = lang.split('-')[0]; document.documentElement.lang = lang; document.documentElement.dir = ['ar', 'he', 'ur'].includes(base) ? 'rtl' : 'ltr'; if (base === 'tr') for (const a of document.querySelectorAll('a[data-tr]')) a.href = a.dataset.tr;
for (const e of document.querySelectorAll('[data-w]')) e.textContent = w(e.dataset.w); document.title = 'astroNOT: ' + w('web.lead'); if (android) for (const e of document.querySelectorAll('.get')) e.hidden = true;
route(); addEventListener('hashchange', route); document.documentElement.classList.remove('wait');
