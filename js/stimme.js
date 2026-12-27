// Aufgenommene Erzählstimme statt der Computerstimme des Geräts. Hier wird nur gesucht und zerlegt, abgespielt wird in ton.js.
// Die Aufnahmen macht werkzeug/stimme/; die Liste und die Pakete unter app/stimme/ nie von Hand ändern.
import { PAKETE, SAETZE } from '../stimme/liste.js';
export const norm = t => String(t).normalize('NFC').toLowerCase().replace(/[„“”"‚‘’'´`»«()*…]/g, '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
const ENDE = /[.!?,:;]+$/;
/** Aufnahme zu einem Text: [Paket, Anfang, Länge, Millisekunden]. Satzzeichen am Ende dürfen abweichen. */
export function finde(text) {
  const k = norm(text); if (!k) return null; if (Object.hasOwn(SAETZE, k)) return SAETZE[k]; const s = k.replace(ENDE, '').trim();
  for (const e of ['', '!', '.', '?', ',', ':']) if (s && Object.hasOwn(SAETZE, s + e)) return SAETZE[s + e]; return null;
}
/** Zerlegt einen Text in Aufnahmen: ganz, sonst Satz für Satz, sonst in möglichst lange Stücke. pause = Stille danach in Sekunden. */
export function zerlege(text) {
  const ganz = finde(text); if (ganz) return { teile: [{ a: ganz, pause: 0 }], luecken: [] };
  const teile = [], luecken = [];
  for (const satz of String(text).split(/(?<=[.!?…:])\s+/)) {
    const a = finde(satz); if (a) { teile.push({ a, pause: 0.22 }); continue; } const W = satz.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w));
    for (let i = 0; i < W.length;) { let j = W.length, t = null; for (; j > i && !(t = finde(W.slice(i, j).join(' '))); j--); if (t) { teile.push({ a: t, pause: /[,.!?:]$/.test(W[j - 1]) ? 0.12 : 0.02 }); i = j; } else luecken.push(W[i++]); }
    if (teile.length) teile.at(-1).pause = 0.22;
  }
  return { teile, luecken };
}
/** Wie lange ein Text dauert, in Sekunden. Ohne Aufnahme geschätzt, damit Erklärfilme auch stumm im Takt bleiben. */
export function dauer(text) { const { teile, luecken } = zerlege(text); return teile.reduce((s, t) => s + t.a[3] / 1000 + t.pause, 0) + luecken.join(' ').length * 0.075; }
const lager = new Map();
export function paket(nr) { if (!lager.has(nr)) lager.set(nr, fetch(new URL(`../stimme/${PAKETE[nr]}`, import.meta.url)).then(r => { if (!r.ok) throw new Error(`Sprachpaket ${PAKETE[nr]} fehlt.`); return r.arrayBuffer(); }).catch(f => { lager.delete(nr); throw f; })); return lager.get(nr); }
