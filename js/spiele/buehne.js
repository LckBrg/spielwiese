// Gemeinsame Bühne für bildschirmfüllende Spiele: Canvas, Bildknöpfe, Zeichenhilfen.
import { klecksSachen } from '../belohnung.js';
import { FIGUR, augenSvg } from '../welt.js';
export function stil() {
  const href = new URL('./spiele.css', import.meta.url).href;
  if ([...document.querySelectorAll('link[rel="stylesheet"]')].some(l => l.href === href)) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.append(l);
}
export function el(tag, klasse, eltern, text) {
  const e = document.createElement(tag); if (klasse) e.className = klasse; if (text) e.textContent = text; eltern?.append(e); return e;
}
// svg ist immer fester Text aus diesem Programm, nie Nutzereingabe.
export function bildknopf(eltern, name, svg, klasse = '') {
  const b = el('button', `sb-knopf ${klasse}`, eltern); b.type = 'button'; b.setAttribute('aria-label', name); b.title = name;
  b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${svg}</svg>`; return b;
}
export const ICON = {
  zurueck: '<path d="M28 10L13 24l15 14M14 24h24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  rueck: '<path d="M16 10L7 19l9 9M8 19h20a11 11 0 0 1 0 22h-8" fill="none" stroke="#7a4b2a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  neu: '<path d="M38 24a14 14 0 1 1-5-11M34 4v10H24" fill="none" stroke="#7a4b2a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  kamera: '<path d="M6 15h9l4-6h10l4 6h9v25H6z" fill="#fff"/><circle cx="24" cy="27" r="9" fill="#ff6b52"/><circle cx="24" cy="27" r="4" fill="#fff"/>',
  foto: '<path d="M5 15h9l4-6h12l4 6h9v26H5z" fill="#fff" stroke="#1c4e80" stroke-width="2"/><circle cx="24" cy="27" r="9" fill="#26323a"/><circle cx="24" cy="27" r="5" fill="#86d0f2"/><circle cx="38" cy="20" r="2.5" fill="#ff6b52"/>',
  los: '<path d="M14 7l26 17-26 17z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>',
  karte: '<g fill="#7a4b2a"><rect x="7" y="7" width="14" height="14" rx="4"/><rect x="27" y="7" width="14" height="14" rx="4"/><rect x="7" y="27" width="14" height="14" rx="4"/><rect x="27" y="27" width="14" height="14" rx="4"/></g>',
  hammer: '<path d="M10 12l12-7 8 8-5 5 16 18-6 6-17-17-5 5z" fill="#8f5a34" stroke="#5b3620" stroke-width="2"/>',
};
export function leinwand(eltern) {
  const c = el('canvas', 'sb-canvas', eltern), g = c.getContext('2d'), m = { c, g, w: 0, h: 0 };
  m.passe = () => { const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); m.w = r.width; m.h = r.height; c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d)); g.setTransform(d, 0, 0, d, 0, 0); };
  m.punkt = e => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const ro = new ResizeObserver(() => { m.passe(); m.neu?.(); }); ro.observe(c); m.passe();
  const signal = eltern.closest('[data-route-root]')?.routeSignal;
  const ende = () => { ro.disconnect(); signal?.removeEventListener('abort', ende); };
  signal?.addEventListener('abort', ende, { once: true }); m.ende = ende; return m;
}
/** Dunkle Schrift auf hellen Flächen, sonst weiß. */
export function hellFlaeche(hex) { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.33; }
export function schrift(knopf, hex) { knopf.classList.toggle('sb-schwarz', hellFlaeche(hex)); }
/** Klecks schaut auf ruhigen Seiten zu: Die Augen folgen dem Finger, bei „jubel“ hüpft er. */
export function begleiter(eltern, api) {
  const P = Array.from({ length: 41 }, (_, i) => { const a = i / 40 * 6.283, r = 40 + Math.sin(a * 5) * 4.5; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L');
  const b = el('button', 'sb-klecks', eltern); b.type = 'button'; b.setAttribute('aria-label', 'Klecks'); b.innerHTML = `<svg viewBox="-50 -50 100 104" aria-hidden="true"><ellipse cy="46" rx="34" ry="6" fill="#0002"/><path d="M${P}z" fill="#ff5f7e"/><ellipse cx="-16" cy="-22" rx="9" ry="6" fill="#fff6" transform="rotate(-34 -16 -22)"/><circle cx="-14" cy="-6" r="12" fill="#fff"/><circle cx="14" cy="-6" r="12" fill="#fff"/><g class="sb-pupille"><circle cx="-14" cy="-6" r="6.500" fill="#26323a"/><circle cx="14" cy="-6" r="6.500" fill="#26323a"/><circle cx="-16" cy="-8" r="2" fill="#fff"/><circle cx="12" cy="-8" r="2" fill="#fff"/></g><path d="M-9 11h18a9 9 0 0 1-18 0z" fill="#8c2f38"/>${klecksSachen(api.settings?.traegt)}</svg>`;
  const w = document.documentElement.dataset.look, F = FIGUR[w]; if (F) { const [weiss, pupille] = augenSvg(w); b.setAttribute('aria-label', F.name); b.innerHTML = `<svg viewBox="-50 -58 100 112" aria-hidden="true">${F.koerper}${weiss}<g class="sb-pupille">${pupille}</g>${F.vorne}${klecksSachen(api.settings?.traegt)}</svg>`; }
  const auge = b.querySelector('.sb-pupille'), O = { signal: api.signal, passive: true }, freu = () => { b.classList.remove('sb-freut'); void b.offsetWidth; b.classList.add('sb-freut'); };
  const schau = e => { const r = b.getBoundingClientRect(), k = v => Math.max(-1, Math.min(1, v / 260)) * 4.5; auge.setAttribute('transform', `translate(${k(e.clientX - r.left - r.width / 2)} ${k(e.clientY - r.top - r.height / 2)})`); };
  addEventListener('pointermove', schau, O); addEventListener('pointerdown', schau, O); addEventListener('klecks-jubel', freu, O); b.addEventListener('click', () => { freu(); api.note(76, 0.15); }); return b;
}
/** Gemeinsame Zeichenschleife: ruht im Hintergrund und läuft höchstens mit 60 Bildern je Sekunde, damit 120-Hz-iPads nicht doppelt so schnell spielen. */
export function animieren(zeichne, signal) {
  let raf = 0, tot = false, zuletzt = 0;
  const bild = t => { raf = 0; if (tot || document.hidden) return; if (t - zuletzt >= 12) { zuletzt = t; zeichne(t); } if (!tot && !document.hidden) raf = requestAnimationFrame(bild); };
  const sichtbar = () => {
    if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; }
    else if (!tot && !raf) raf = requestAnimationFrame(bild);
  };
  const stopp = () => { if (tot) return; tot = true; if (raf) cancelAnimationFrame(raf); raf = 0; document.removeEventListener('visibilitychange', sichtbar); signal?.removeEventListener('abort', stopp); };
  if (signal?.aborted) { tot = true; return stopp; }
  signal?.addEventListener('abort', stopp, { once: true });
  document.addEventListener('visibilitychange', sichtbar);
  sichtbar();
  return stopp;
}
export function statisch(g, w, h, cache, zeichne) {
  if (!w || !h) return;
  const d = Math.min(2, devicePixelRatio || 1);
  if (!cache.canvas || cache.w !== w || cache.h !== h || cache.d !== d) {
    cache.canvas = document.createElement('canvas'); cache.w = w; cache.h = h; cache.d = d;
    cache.canvas.width = Math.max(1, Math.round(w * d)); cache.canvas.height = Math.max(1, Math.round(h * d));
    const q = cache.canvas.getContext('2d'); q.setTransform(d, 0, 0, d, 0, 0); zeichne(q, w, h);
  }
  g.drawImage(cache.canvas, 0, 0, w, h);
}
export function lebenszeit(api) {
  const ab = new AbortController(), signal = api?.signal;
  if (!signal) return ab;
  const abbrechen = () => ab.abort();
  if (signal.aborted) abbrechen(); else {
    signal.addEventListener('abort', abbrechen, { once: true });
    ab.signal.addEventListener('abort', () => signal.removeEventListener('abort', abbrechen), { once: true });
  }
  return ab;
}
export function ton(hex, f) { // f<0 dunkler, f>0 heller
  const z = i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, '0'); };
  return `#${z(1)}${z(3)}${z(5)}`;
}
export function kreis(g, x, y, r, f) { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
export function oval(g, x, y, a, b, f, w = 0) { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, w, 0, 7); g.fill(); }
export function kasten(g, x, y, w, h, r, f) { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
export function linie(g, pts, f, b) { g.strokeStyle = f; g.lineWidth = b; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
