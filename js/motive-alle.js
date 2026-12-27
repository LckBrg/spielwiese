// Entpackt die große Motivsammlung erst bei Bedarf.
import { ROH as ALLE } from './motive-gross.js';
import { MEISTER } from './motive-meister.js';
import { MEISTERBILDER } from './motive-meisterbilder.js';
import { SZENEN } from './motive-szenen.js';
// Knallkörper gehören nicht in eine App für Drei- bis Siebenjährige.
const ROH = ALLE.filter(r => r[0] !== 'firecracker');
export { ROH };
import { nameVonHex } from './kern.js';
export const THEMEN = [['tiere', 'Tiere'], ['fantasie', 'Zauberwelt'], ['fahrzeuge', 'Fahrzeuge'], ['essen', 'Essen'], ['natur', 'Natur'], ['sachen', 'Sachen'], ['feste', 'Feste']];
const RASTER = [16, 24, 32, 48], FRAGEN = { schwimmt: 'Wohin schwimmt dein Bild?', faehrt: 'Wohin fährt es?', fliegt: 'Wohin fliegt dein Bild?', huepft: 'Was erlebt dein Bild heute?' }, speicher = new Map();

function entpacke(roh, stufe) {
  const n = RASTER[stufe], id = `g-${roh[0]}-${n}`; if (speicher.has(id)) return speicher.get(id);
  const [farben, felder] = stufe > 2 ? MEISTER[roh[0]] : roh[4 + stufe], m = { id, name: roh[1], art: roh[3], frage: FRAGEN[roh[3]], pal: farben.split(' ').map(h => ({ hex: `#${h}`, name: nameVonHex(`#${h}`) })), rows: Array.from({ length: n }, (_, y) => felder.slice(y * n, y * n + n)) }; speicher.set(id, m); return m;
}
const SRASTER = [48, 64, 96];
function szene(roh, i) {
  const n = SRASTER[i], id = `s-${roh[0]}-${n}`; if (speicher.has(id)) return speicher.get(id); const [farben, felder] = roh[4 + i], m = { id, name: roh[1], art: roh[2], frage: roh[3], pal: farben.split(' ').map(h => ({ hex: `#${h}`, name: nameVonHex(`#${h}`) })), rows: Array.from({ length: n }, (_, y) => felder.slice(y * n, y * n + n)) }; speicher.set(id, m); return m;
}
/** Ganze Szenen mit Hintergrund: leicht und mittel 48, schwer 64, Meister 96 Felder je Seite. */
export const szenen = stufe => SZENEN.map(r => szene(r, Math.max(0, stufe - 1)));
const MRASTER = [64, 96, 128];
function meister(roh, i) {
  const n = MRASTER[i], id = `m-${roh[0]}-${n}`; if (speicher.has(id)) return speicher.get(id); const [farben, felder] = roh[4 + i], lang = felder.split(',').map(t => t[0].repeat(Number(t.slice(1)) || 1)).join(''), m = { id, name: roh[1], art: roh[2], frage: FRAGEN[roh[2]], pal: farben.split(' ').map(h => ({ hex: `#${h}`, name: nameVonHex(`#${h}`) })), rows: Array.from({ length: n }, (_, y) => lang.slice(y * n, y * n + n)) }; speicher.set(id, m); return m;
}
/** Ein großes Motiv mit Kontur und Schattierung: leicht und mittel 64, schwer 96, Meister 128 Felder je Seite. */
export const meisterbilder = stufe => MEISTERBILDER.map(r => meister(r, Math.max(0, stufe - 1)));
export const themenbilder = (thema, stufe) => ROH.filter(r => r[2] === thema).map(r => entpacke(r, stufe));
export function motivNachId(id) { const e = /^m-(.+)-(64|96|128)$/.exec(id), d = e && MEISTERBILDER.find(r => r[0] === e[1]); if (d) return meister(d, MRASTER.indexOf(Number(e[2]))); const s = /^s-(.+)-(48|64|96)$/.exec(id), q = s && SZENEN.find(r => r[0] === s[1]); if (q) return szene(q, SRASTER.indexOf(Number(s[2]))); const t = /^g-(.+)-(16|24|32|48)$/.exec(id), r = t && ROH.find(r => r[0] === t[1]); return r ? entpacke(r, RASTER.indexOf(Number(t[2]))) : null; }
/** Jeden Tag eine andere, aber den ganzen Tag gleiche Mischung. */
export function tagesmix(anzahl, stufe, tag = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5)) {
  let s = tag * 7919 + 13; const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }, L = ROH.slice();
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L.slice(0, anzahl).map(r => entpacke(r, stufe));
}
