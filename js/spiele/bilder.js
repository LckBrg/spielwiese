// Zeichnungen aus der Sammlung als Bild für Canvas-Spiele, einmal geladen und wiederverwendet.
import { FORMEN } from '../formen.js';
import { FORM } from '../ausmal-bilder.js';
const lager = new Map();
export const svgBild = (key, viewBox, inhalt) => { if (!lager.has(key)) { const i = new Image(); i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="${viewBox}">${inhalt}</svg>`)}`; lager.set(key, i); } return lager.get(key); };
export const form = f => svgBild(f, '0 0 32 32', FORM[f]);
export const formSvg = f => `<svg viewBox="0 0 32 32" aria-hidden="true">${FORM[f]}</svg>`;
/** Wörter, deren erster Laut wirklich zum ersten Buchstaben passt (kein Pf, Sch, St, Eu, Au …, kein „Schi“ und „Schiraffe“). */
export const lautrein = name => /^[A-ZÄÖÜ][^-_ ]{2,9}$/.test(name) && !/^(Pf|Ph|Th|St|Sp|Sc|Sk|Ch|Eu|Äu|Ei|Ai|Au|C|Y|X|Q|V|J[eo]|Gi)/.test(name);
/** Glatte Zeichnung zu einem Motiv als Leinwand; färbe = einfarbiger Schatten. */
export function glatt(m, seite = 240, faerbe = '') {
  const c = document.createElement('canvas'), id = m.id.slice(2, -3); c.width = c.height = seite; if (!FORMEN[id]) return null; const i = svgBild(`m-${id}`, '0 0 32 32', FORMEN[id]);
  const mal = () => { const g = c.getContext('2d'); g.drawImage(i, 0, 0, seite, seite); if (faerbe) { g.globalCompositeOperation = 'source-in'; g.fillStyle = faerbe; g.fillRect(0, 0, seite, seite); } }; if (i.complete && i.naturalWidth) mal(); else i.decode().then(mal, f => console.error('Zeichnung fehlt.', id, f)); return c;
}
/** Sucht das Stück mit den meisten Farben, damit nie eine leere oder einfarbige Fläche gefragt wird. */
function reicheStelle(i, zoom) {
  const n = 96, k = document.createElement('canvas'), w = Math.floor(n / zoom * 0.8); k.width = k.height = n; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data; let best = null;
  for (let v = 0; v < 16; v++) { const x = zw(-0.2, 0.2), y = zw(-0.2, 0.2), F = new Map(), X = Math.floor((0.5 + x) * n - w / 2), Y = Math.floor((0.5 + y) * n - w / 2); let voll = 0; for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) { const j = ((Y + b) * n + X + a) * 4; if (d[j + 3] < 128) continue; voll++; const f = `${d[j] >> 5},${d[j + 1] >> 5},${d[j + 2] >> 5}`; F.set(f, (F.get(f) || 0) + 1); } const teil = voll / (w * w), wert = [...F.values()].reduce((s, z) => s + Math.sqrt(z / (w * w)), 0) * Math.min(1, teil * 1.6); if (!best || wert > best.wert) best = { x, y, wert }; }
  return best;
}
/** Ein vergrößertes Stück aus der Mitte der Zeichnung, auf Wunsch gedreht. */
export function ausschnitt(m, seite, zoom, dreh = 0) {
  const c = document.createElement('canvas'), i = svgBild(`m-${m.id.slice(2, -3)}`, '0 0 32 32', FORMEN[m.id.slice(2, -3)]); c.width = c.height = seite;
  const mal = () => { const g = c.getContext('2d'), b = seite * zoom, { x, y } = reicheStelle(i, zoom); g.translate(seite / 2, seite / 2); g.rotate(dreh * Math.PI / 180); g.drawImage(i, -b / 2 - x * b, -b / 2 - y * b, b, b); }; if (i.complete && i.naturalWidth) mal(); else i.decode().then(mal, f => console.error('Zeichnung fehlt.', m.id, f)); return c;
}
export function male(g, i, x, y, b, dreh = 0) { if (i instanceof HTMLImageElement && !(i.complete && i.naturalWidth)) return; g.save(); g.translate(x, y); if (dreh) g.rotate(dreh); g.drawImage(i, -b / 2, -b / 2, b, b); g.restore(); }
export const eins = L => L[Math.floor(Math.random() * L.length)], zw = (a, b) => a + Math.random() * (b - a);
export const misch = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
