import { folgeKnopf } from './folge.js';
import { KUNDEN, KOPF as K, neuesHaar, kopie, werkzeug, schritt } from './friseur-kern.js';
import { stil, el, bildknopf, ICON, leinwand, ton, kreis, oval, kasten, linie, animieren } from './buehne.js';

const FARBEN = [['Rot', '#f0463c'], ['Orange', '#ff932e'], ['Gelb', '#ffd84a'], ['Grün', '#4fbf67'], ['Türkis', '#35c5cf'], ['Blau', '#3f7ff0'], ['Lila', '#9a5fe0'], ['Rosa', '#ff86bd'], ['Braun', '#7a4a2c'], ['Schwarz', '#2c2426']];
const W = {
  shampoo: ['Shampoo', '<path d="M15 20h18v20a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4z" fill="#ff86bd"/><path d="M20 20v-6h8v6M24 14V8h9" fill="none" stroke="#c2497f" stroke-width="5"/><circle cx="24" cy="32" r="5" fill="#fff"/><g fill="#9fe3f5"><circle cx="8" cy="14" r="4"/><circle cx="12" cy="6" r="3"/></g>'],
  brause: ['Brause', '<path d="M30 6a14 14 0 0 1 12 14v24" fill="none" stroke="#8fa3b3" stroke-width="6"/><path d="M8 20a13 13 0 0 1 26 0z" fill="#5f7d95"/><path d="M12 27v5M21 27v9M30 27v5M16 38v4M26 40v4" stroke="#2fa9e8" stroke-width="4" stroke-linecap="round"/>'],
  foen: ['Föhn', '<path d="M6 10h22a10 10 0 0 1 0 20H6z" fill="#8e6fd0"/><path d="M22 28h11l3 16H25z" fill="#6b4db3"/><circle cx="28" cy="20" r="5" fill="#fff"/><path d="M6 10v20" stroke="#4d3490" stroke-width="5"/>'],
  schere: ['Schere', '<path d="M14 5l14 26M34 5L20 31" stroke="#8fa3b3" stroke-width="6" stroke-linecap="round"/><g fill="none" stroke="#f0463c" stroke-width="5"><circle cx="14" cy="37" r="6"/><circle cx="34" cy="37" r="6"/></g>'],
  tonikum: ['Wachsen lassen', '<path d="M19 5h10v10l9 20a6 6 0 0 1-6 9H16a6 6 0 0 1-6-9l9-20z" fill="#d6f5d0" stroke="#3f9a56" stroke-width="3"/><path d="M13 31h22l3 6a5 5 0 0 1-5 6H15a5 5 0 0 1-5-6z" fill="#4fbf67"/><path d="M24 40V26M18 31l6-6 6 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'],
  kamm: ['Kamm', '<path d="M5 12h38v9H5z" fill="#ff932e"/><path d="M8 20v18M15 20v18M22 20v18M29 20v18M36 20v18M41 20v18" stroke="#ff932e" stroke-width="4" stroke-linecap="round"/>'],
  lockenstab: ['Locken', '<path d="M25 5c14 0 14 13 1 13S11 31 25 31s15 13 1 13" fill="none" stroke="#a35f30" stroke-width="7" stroke-linecap="round"/>'],
  farbe: ['Farbe', '<path d="M12 18h18v22a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#3f7ff0"/><path d="M15 9h12v9H15z" fill="#5c6670"/><g><circle cx="35" cy="8" r="4" fill="#f0463c"/><circle cx="42" cy="14" r="4" fill="#ffd84a"/><circle cx="35" cy="20" r="4" fill="#4fbf67"/></g>'],
  schmuck: ['Schmuck', '<path d="M5 38L8 13l10 10 6-15 6 15 10-10 3 25z" fill="#ffc53d" stroke="#d18f12" stroke-width="2"/><circle cx="24" cy="31" r="4" fill="#f0463c"/>'],
};
const SCHMUCK = ['Schleife', 'Blume', 'Krone', 'Spange', 'Brille', 'Stern'];
function schmuck(g, art, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (art === 'Schleife') { g.fillStyle = '#f0463c'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, -26, -40, -6, -36, 10); g.bezierCurveTo(-30, 22, -12, 12, 0, 0); g.bezierCurveTo(30, -26, 40, -6, 36, 10); g.bezierCurveTo(30, 22, 12, 12, 0, 0); g.fill(); kreis(g, 0, 0, 8, '#b72c26'); }
  if (art === 'Blume') { for (let i = 0; i < 6; i++) kreis(g, Math.cos(i * 1.047) * 15, Math.sin(i * 1.047) * 15, 11, '#ff86bd'); kreis(g, 0, 0, 10, '#ffd84a'); }
  if (art === 'Krone') { g.fillStyle = '#ffc53d'; g.beginPath(); [[-42, 18], [-46, -20], [-22, 0], [0, -34], [22, 0], [46, -20], [42, 18]].forEach(p => g.lineTo(...p)); g.fill(); kasten(g, -42, 12, 84, 12, 4, '#e8a51c'); kreis(g, 0, -34, 6, '#f0463c'); kreis(g, -46, -20, 5, '#3f7ff0'); kreis(g, 46, -20, 5, '#3f7ff0'); }
  if (art === 'Spange') { g.rotate(-0.4); kasten(g, -26, -7, 52, 14, 7, '#35c5cf'); for (const i of [-14, 0, 14]) kreis(g, i, 0, 4, '#fff'); }
  if (art === 'Brille') { g.strokeStyle = '#e5527a'; g.lineWidth = 7; g.fillStyle = '#bdeaff88'; for (const i of [-1, 1]) { g.beginPath(); g.arc(i * 28, 0, 21, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-7, 0); g.lineTo(7, 0); g.stroke(); }
  if (art === 'Stern') { g.fillStyle = '#ffd84a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 10 : 24, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
  g.restore();
}

function haarebene(g, haar, ebene, t) {
  for (const s of haar.straehnen) {
    if (s.ebene !== ebene) continue; const q = s.pts, wuschel = s.locke > 0.85, br = (haar.typ === 'scheitel' ? 0.021 : 0.03) * (1 - s.nass * 0.25);
    const f = p => ton(p.c, s.ton - s.nass * 0.28 - (ebene === 'hinten' ? 0.14 : 0));
    if (wuschel) { for (let i = 0; i < q.length; i++) if (i % 2 === 0 || i >= s.fest) kreis(g, q[i].x + Math.sin(i * 2.3 + s.id) * 0.008, q[i].y + Math.cos(i * 1.9 + s.id) * 0.008, 0.021, f(q[i])); continue; }
    const o = []; for (let i = 0; i < q.length; i++) { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, amp = i < s.fest ? 0 : Math.sin(i * 1.55 + (s.id % 5) * 0.35) * s.locke * 0.021; o.push([q[i].x - (b.y - a.y) / l * amp, q[i].y + (b.x - a.x) / l * amp]); }
    g.lineCap = g.lineJoin = 'round'; let i = 0;
    while (i < q.length - 1) { const c = q[i + 1].c; g.strokeStyle = f(q[i + 1]); g.lineWidth = br; g.beginPath(); g.moveTo(...o[i]); while (i < q.length - 1 && q[i + 1].c === c) { const m = i + 2 < q.length ? [(o[i + 1][0] + o[i + 2][0]) / 2, (o[i + 1][1] + o[i + 2][1]) / 2] : o[i + 1]; g.quadraticCurveTo(...o[i + 1], ...m); i++; } g.stroke(); }
    if (s.id % 4 === 0 && q.length > 4) { g.strokeStyle = s.nass > 0.3 ? '#ffffff70' : '#ffffff38'; g.lineWidth = 0.004; g.beginPath(); const n = Math.min(o.length, s.fest + 3); for (let k = Math.max(0, s.fest - 3); k < n; k++) k ? g.lineTo(...o[k]) : g.moveTo(...o[k]); g.stroke(); }
  }
  for (const s of haar.straehnen) if (s.ebene === ebene) {
    for (let i = 0; i < s.pts.length; i++) { const p = s.pts[i], h = (s.id * 7 + i * 13) % 11 / 11; if (!(p.s > 0.05) || h > 0.62) continue; const r = (0.009 + h * 0.022) * p.s, x = p.x + Math.sin(s.id * 5 + i) * 0.014, y = p.y + Math.cos(s.id * 3 + i * 2) * 0.014; kreis(g, x, y, r, '#cfeaf7'); kreis(g, x - r * 0.08, y - r * 0.1, r * 0.88, '#ffffff'); if (h > 0.4) kreis(g, x - r * 0.35, y - r * 0.35, r * 0.2, '#ffd3ea'); }
    if (s.nass > 0.5 && s.id % 6 === 0) { const p = s.pts.at(-1), k = (t / 900 + s.id * 0.37) % 1; oval(g, p.x, p.y + k * 0.12, 0.004, 0.007, '#4ab8f0'); }
  }
}
function gesicht(g, k, z) {
  const { x, y, rx, ry } = K, tier = k.typ === 'maehne' || k.typ === 'pudel', d = ton(k.haut, -0.14);
  if (!tier) for (const s of [-1, 1]) { oval(g, x + s * rx, y + 0.02, 0.026, 0.036, k.haut); oval(g, x + s * rx, y + 0.02, 0.013, 0.02, d); }
  if (k.typ === 'maehne') for (const s of [-1, 1]) { kreis(g, x + s * rx * 0.8, y - ry * 0.78, 0.045, k.haut); kreis(g, x + s * rx * 0.8, y - ry * 0.78, 0.024, '#d9803a'); }
  oval(g, x, y, rx, ry, k.haut); g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); oval(g, x + 0.05, y + 0.05, rx * 1.1, ry * 1.1, '#ffffff14'); g.restore();
  if (tier) { oval(g, x, y + 0.075, 0.075, 0.056, k.typ === 'maehne' ? '#fff0d2' : '#ffffff'); }
  const zu = z.blink > 0 || z.freude > 0.75;
  for (const s of [-1, 1]) { const ex = x + s * 0.058, ey = y + 0.005;
    if (zu) { g.strokeStyle = '#3a2a26'; g.lineWidth = 0.008; g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey + 0.008, 0.021, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else { oval(g, ex, ey, 0.026, 0.031, '#fff'); const lx = z.lx * 0.008, ly = z.ly * 0.009; kreis(g, ex + lx, ey + ly, 0.019, k.id === 'flora' ? '#8e6fd0' : '#5d3b28'); kreis(g, ex + lx, ey + ly, 0.011, '#231815'); kreis(g, ex + lx - 0.006, ey + ly - 0.007, 0.0055, '#fff'); linie(g, [[ex + s * 0.022, ey - 0.02], [ex + s * 0.032, ey - 0.029]], '#3a2a26', 0.005); }
    linie(g, [[ex - 0.02, ey - 0.047 - z.freude * 0.008], [ex, ey - 0.054 - z.freude * 0.01], [ex + 0.02, ey - 0.047 - z.freude * 0.008]], ton(k.haar, -0.25), 0.007);
    oval(g, x + s * 0.092, y + 0.062, 0.025, 0.016, '#ff6f6f55'); }
  if (k.brille) { g.strokeStyle = k.brille; g.lineWidth = 0.009; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 0.058, y + 0.006, 0.043, 0, 7); g.stroke(); linie(g, [[x + s * 0.101, y], [x + s * rx, y - 0.004]], k.brille, 0.008); } linie(g, [[x - 0.015, y + 0.002], [x + 0.015, y + 0.002]], k.brille, 0.009); }
  if (k.hoergeraet) { const ox = x + rx; g.strokeStyle = k.hoergeraet; g.lineWidth = 0.011; g.lineCap = 'round'; g.beginPath(); g.arc(ox + 0.004, y + 0.012, 0.026, -2.2, 1.1); g.stroke(); kreis(g, ox, y + 0.024, 0.009, k.hoergeraet); }
  if (tier) { oval(g, x, y + 0.048, 0.022, 0.015, '#3a2a26'); linie(g, [[x, y + 0.06], [x, y + 0.078]], '#3a2a26', 0.005); } else { g.strokeStyle = d; g.lineWidth = 0.007; g.beginPath(); g.arc(x, y + 0.04, 0.011, 0.3, 2.84); g.stroke(); }
  const my = y + (tier ? 0.082 : 0.082), o = 0.008 + z.freude * 0.034; g.fillStyle = '#8c2f38'; g.beginPath(); g.moveTo(x - 0.04, my); g.quadraticCurveTo(x, my + 0.012, x + 0.04, my); g.quadraticCurveTo(x, my + o * 2 + 0.018, x - 0.04, my); g.fill(); if (z.freude > 0.3) oval(g, x, my + o * 0.95 + 0.004, 0.016, 0.008 * z.freude, '#ff8d8d');
}
function mensch(g, k, haar, extra, z, t) {
  const { x, y, ry } = K; haarebene(g, haar, 'hinten', t);
  kasten(g, x - 0.042, y + ry * 0.75, 0.084, 0.13, 0.03, ton(k.haut, -0.12));
  g.fillStyle = k.umhang; g.beginPath(); g.moveTo(x - 0.07, 0.675); g.bezierCurveTo(x - 0.3, 0.71, x - 0.34, 0.88, x - 0.36, 1.05); g.lineTo(x + 0.36, 1.05); g.bezierCurveTo(x + 0.34, 0.88, x + 0.3, 0.71, x + 0.07, 0.675); g.quadraticCurveTo(x, 0.72, x - 0.07, 0.675); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 26; i++) kreis(g, x - 0.36 + (i % 7) * 0.12 + (Math.floor(i / 7) % 2) * 0.06, 0.74 + Math.floor(i / 7) * 0.085, 0.011, '#ffffff55'); g.restore();
  linie(g, [[x - 0.07, 0.677], [x - 0.03, 0.697], [x + 0.03, 0.697], [x + 0.07, 0.677]], ton(k.umhang, -0.2), 0.016);
  gesicht(g, k, z);
  if (haar.typ === 'scheitel') { g.save(); g.beginPath(); g.ellipse(x, y, K.rx, ry, 0, Math.PI, 0); g.ellipse(x, y - 0.01, K.rx * 0.82, ry * 0.76, 0, 0, Math.PI, true); g.fillStyle = ton(k.haar, -0.25); g.fill(); g.restore(); }
  haarebene(g, haar, 'vorn', t);
  for (const e of extra) schmuck(g, e.art, e.x, e.y, 0.0021);
}
function salon(g, w, h) {
  g.fillStyle = '#ffd1dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc2d2'; for (let i = 0; i < w; i += 96) g.fillRect(i, 0, 48, h * 0.8); g.fillStyle = '#f59b6c'; g.fillRect(0, h * 0.8, w, h * 0.2); g.fillStyle = '#e5865a'; g.fillRect(0, h * 0.8, w, 10);
}

export function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); const ab = new AbortController(), O = { signal: ab.signal };
  const spiel = el('section', 'sb-spiel', wurzel); spiel.setAttribute('aria-label', 'Friseursalon');
  const wahl = el('div', 'sb-wahl sb-salon', spiel), raum = el('div', 'sb-raum', spiel); raum.hidden = true;
  let kunde = KUNDEN[0], haar = neuesHaar(kunde), extra = [], art = 'shampoo', farbe = FARBEN[0][1], zier = SCHMUCK[0], alt = [], finger = new Map(), letzterTon = 0, tot = false;
  const z = { blink: 0, freude: 0.2, lx: 0, ly: 0 }, teile = [];
  const kopfzeile = el('div', 'sb-oben', spiel), zur = bildknopf(kopfzeile, 'Zurück', ICON.zurueck, 'sb-rot'); el('span', 'sb-luecke', kopfzeile);
  const undo = bildknopf(kopfzeile, 'Rückgängig', ICON.rueck), neu = bildknopf(kopfzeile, 'Neu anfangen', ICON.neu), foto = bildknopf(kopfzeile, 'Foto ins Album', ICON.kamera, 'sb-blau');
  const reihe = el('div', 'sb-karten', wahl);
  for (const k of KUNDEN) { const b = el('button', 'sb-karte', reihe); b.type = 'button'; b.setAttribute('aria-label', k.name); b.dataset.kunde = k.id; const c = el('canvas', '', b); c.width = c.height = 360; const g = c.getContext('2d'); g.scale(470, 470); g.translate(-0.117, -0.13); const h = neuesHaar(k); for (let i = 0; i < 50; i++) schritt(h); mensch(g, k, h, k.id === 'flora' ? [{ art: 'Blume', x: 0.42, y: 0.29 }] : [], z, 0); el('span', '', b, k.name); b.addEventListener('click', () => oeffne(k), O); }
  const lw = leinwand(raum), g = lw.g, leiste = el('div', 'sb-leiste', raum), unter = el('div', 'sb-unter', leiste), werk = el('div', 'sb-werk', leiste);
  const knoepfe = {}; for (const [id, [name, svg]] of Object.entries(W)) { const b = bildknopf(werk, name, svg, 'sb-werkzeug'); b.dataset.werkzeug = id; knoepfe[id] = b; b.addEventListener('click', () => { waehle(id); api.ton('tipp'); api.sprich(name); }, O); }
  function waehle(id) {
    art = id; for (const k in knoepfe) knoepfe[k].setAttribute('aria-pressed', k === id); unter.replaceChildren(); unter.hidden = id !== 'farbe' && id !== 'schmuck';
    if (id === 'farbe') for (const [n, f] of FARBEN) { const b = el('button', 'sb-topf', unter); b.type = 'button'; b.style.background = f; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', f === farbe); b.addEventListener('click', () => { farbe = f; api.sprich(n); waehle('farbe'); }, O); }
    if (id === 'schmuck') for (const n of SCHMUCK) { const b = el('button', 'sb-topf sb-zier', unter); b.type = 'button'; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', n === zier); const c = el('canvas', '', b); c.width = c.height = 110; schmuck(c.getContext('2d'), n, 55, 58, 0.95); b.addEventListener('click', () => { zier = n; api.sprich(n); waehle('schmuck'); }, O); }
  }
  function zeige(auswahl) { raum.querySelector('.sb-folge')?.remove(); wahl.hidden = !auswahl; raum.hidden = auswahl; for (const b of [undo, neu, foto]) b.hidden = auswahl; }
  function oeffne(k) { kunde = k; haar = neuesHaar(k); extra = []; alt = []; for (let i = 0; i < 40; i++) schritt(haar); zeige(false); lw.passe(); waehle('shampoo'); api.sprich(`${k.name} ist da. Was machen wir heute?`); }
  const mass = () => { const s = Math.min(lw.w * 1.15, lw.h * 1.12); return { s, x: lw.w / 2 - s / 2, y: lw.h * 0.5 - s * 0.51 }; };
  const welt = p => { const m = mass(); return { x: (p.x - m.x) / m.s, y: (p.y - m.y) / m.s }; };
  function merke() { alt.push({ haar: kopie(haar), extra: extra.map(e => ({ ...e })) }); if (alt.length > 12) alt.shift(); }
  const TON = { shampoo: 'wasser', brause: 'wasser', foen: 'foen', schere: 'schere' };
  function wende(f) {
    if (art === 'schmuck') return; const n = werkzeug(haar, art, f, { farbe, dx: f.dx, dy: f.dy, r: art === 'schere' ? 0.03 : 0.055 }); f.dx *= 0.8; f.dy *= 0.8;
    if (n) { z.freude = Math.min(1, z.freude + 0.03); const jetzt = performance.now(); if (jetzt - letzterTon > (art === 'schere' ? 230 : 420)) { letzterTon = jetzt; api.ton(TON[art] || 'tipp'); } }
    if (!api.reduziert && ['shampoo', 'brause', 'tonikum', 'farbe', 'foen'].includes(art) && teile.length < 90) for (let i = 0; i < 2; i++) teile.push({ x: f.x + (Math.random() - 0.5) * 0.06, y: f.y + (Math.random() - 0.5) * 0.03, vx: (Math.random() - 0.5) * 0.004, vy: art === 'brause' ? 0.012 : -0.003, l: 1, c: art === 'farbe' ? farbe : { shampoo: '#ffffff', brause: '#4ab8f0', tonikum: '#8be36f', foen: '#ffffffaa' }[art] });
  }
  lw.c.addEventListener('pointerdown', e => {
    e.preventDefault(); lw.c.setPointerCapture(e.pointerId); const p = welt(lw.punkt(e)), f = { ...p, dx: 0, dy: 0 }; if (!finger.size) merke();
    if (art === 'schmuck') { let i = extra.findLastIndex(o => Math.hypot(o.x - p.x, o.y - p.y) < 0.06); if (i < 0) { extra.push({ art: zier, x: p.x, y: p.y }); i = extra.length - 1; api.ton('klack'); z.freude = 1; } f.zier = extra[i]; }
    finger.set(e.pointerId, f);
  }, O);
  lw.c.addEventListener('pointermove', e => { const p = welt(lw.punkt(e)); z.lx = Math.max(-1, Math.min(1, (p.x - K.x) * 4)); z.ly = Math.max(-1, Math.min(1, (p.y - K.y) * 4)); const f = finger.get(e.pointerId); if (!f) return; f.dx = Math.max(-0.1, Math.min(0.1, p.x - f.x)); f.dy = Math.max(-0.1, Math.min(0.1, p.y - f.y)); f.x = p.x; f.y = p.y; if (f.zier) { f.zier.x = p.x; f.zier.y = p.y; } }, O);
  for (const n of ['pointerup', 'pointercancel']) lw.c.addEventListener(n, e => { const f = finger.get(e.pointerId); if (f?.zier && (f.y > 0.97 || f.y < 0.0)) extra = extra.filter(o => o !== f.zier); finger.delete(e.pointerId); }, O);
  function halt(f, t) { // Werkzeug am Finger
    g.save(); g.translate(f.x, f.y); g.scale(0.0032, 0.0032);
    if (art === 'schere') { const a = 0.28 + Math.sin(t / 70) * 0.24; for (const s of [-1, 1]) { g.save(); g.rotate(s * a); linie(g, [[0, 6], [0, -30]], '#8fa3b3', 7); g.strokeStyle = '#f0463c'; g.lineWidth = 6; g.beginPath(); g.arc(-s * 5, 24, 9, 0, 7); g.stroke(); g.restore(); } }
    else if (art === 'brause') { g.translate(0, -34); linie(g, [[0, 0], [30, -26]], '#8fa3b3', 9); g.fillStyle = '#5f7d95'; g.beginPath(); g.arc(0, 8, 24, Math.PI, 0); g.fill(); }
    else if (art === 'foen') { g.translate(f.x > K.x ? 34 : -34, 0); if (f.x > K.x) g.scale(-1, 1); kasten(g, -34, -15, 58, 30, 14, '#8e6fd0'); kasten(g, 20, -12, 9, 24, 3, '#4d3490'); kasten(g, -26, 8, 15, 36, 6, '#6b4db3'); }
    else if (art === 'kamm') { kasten(g, -30, -32, 60, 13, 5, '#ff932e'); for (let i = -26; i <= 26; i += 8) linie(g, [[i, -20], [i, 0]], '#ff932e', 4); }
    else if (art === 'lockenstab') { linie(g, [[0, 0], [34, 34]], '#d8a0b8', 11); linie(g, [[30, 30], [52, 52]], '#7a3d5c', 15); }
    else if (art === 'farbe') { kasten(g, 6, 2, 22, 40, 5, farbe); kasten(g, 9, -8, 16, 11, 3, '#5c6670'); }
    else if (art === 'tonikum') { kasten(g, 6, 0, 26, 36, 10, '#4fbf67'); kasten(g, 13, -12, 12, 14, 3, '#2b7d49'); }
    else if (art === 'shampoo') { kasten(g, 8, 4, 26, 38, 7, '#ff86bd'); linie(g, [[20, 4], [20, -8], [6, -8]], '#c2497f', 6); }
    g.restore();
  }
  let schnapp = 0;
  function bild(t) {
    if (tot || raum.hidden || !lw.w) return;
    for (const f of finger.values()) wende(f); schritt(haar); if (z.blink > 0) z.blink--; else if (Math.random() < 0.006) z.blink = 8; z.freude = Math.max(0.2, z.freude - 0.006);
    salon(g, lw.w, lw.h); const m = mass(); g.save(); g.translate(m.x, m.y); g.scale(m.s, m.s);
    oval(g, K.x, 0.45, 0.36, 0.41, '#c98a5e'); oval(g, K.x, 0.45, 0.335, 0.385, '#d9f3fb'); g.save(); g.beginPath(); g.ellipse(K.x, 0.45, 0.335, 0.385, 0, 0, 7); g.clip(); g.fillStyle = '#ffffff70'; g.beginPath(); g.moveTo(0.2, 0.6); g.lineTo(0.5, 0.0); g.lineTo(0.62, 0.0); g.lineTo(0.24, 0.75); g.fill(); g.restore();
    mensch(g, kunde, haar, extra, z, t);
    for (const f of haar.fallend) linie(g, f.pts.map(p => [p.x, p.y]), f.pts.at(-1).c, 0.016);
    for (const p of teile) { p.x += p.vx; p.y += p.vy; p.l -= 0.04; g.globalAlpha = Math.max(0, p.l); kreis(g, p.x, p.y, 0.008, p.c); } g.globalAlpha = 1; for (let i = teile.length - 1; i >= 0; i--) if (teile[i].l <= 0) teile.splice(i, 1);
    for (const f of finger.values()) if (!f.zier) halt(f, t); g.restore();
    if (schnapp > 0) { g.fillStyle = `rgba(255,255,255,${schnapp})`; g.fillRect(0, 0, lw.w, lw.h); schnapp -= 0.06; }
  }
  zur.addEventListener('click', () => { if (raum.hidden) api.zurueck(); else { finger.clear(); zeige(true); api.sprich('Wer kommt als Nächstes?'); } }, O);
  undo.addEventListener('click', () => { const a = alt.pop(); if (a) { haar = a.haar; extra = a.extra; api.ton('tipp'); } }, O);
  neu.addEventListener('click', () => { merke(); haar = neuesHaar(kunde); extra = []; api.ton('tipp'); }, O);
  foto.addEventListener('click', async () => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const q = c.getContext('2d'); salon(q, 512, 512); q.scale(560, 560); q.translate(-0.043, -0.06); z.freude = 1; z.blink = 0; mensch(q, kunde, haar, extra, { ...z, freude: 0.7 }, 0); schnapp = api.reduziert ? 0 : 0.9; foto.disabled = true;
    try { await api.speichereFrisur({ name: `Frisur von ${kunde.name}`, data: c.toDataURL('image/png'), kunde: kunde.id }); if (!tot) { api.ton('jubel'); api.sprich('Das hast du dir ausgedacht! Das Foto ist im Album.'); void api.aufgabeFertig(); if (!raum.querySelector('.sb-folge')) folgeKnopf(raum, api, 'friseur').classList.add('sb-salonfolge'); } }
    catch (f) { console.error(f); if (!tot) api.sprich('Das Foto konnte nicht gespeichert werden.'); } finally { foto.disabled = false; }
  }, O);
  zeige(true); api.sprich('Willkommen im Friseursalon! Wer kommt dran?'); const stopp = animieren(bild, api.signal);
  return () => { tot = true; ab.abort(); stopp(); lw.ende(); spiel.remove(); };
}
