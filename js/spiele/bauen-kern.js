// Regeln der Bauklötze ohne Browser: Raster, Fallen, Vorlagen. y zählt von unten (Boden = 0).
export const BREITE = 20, HOEHE = 13;
export const KLOTZ = { wuerfel: [2, 2], stein: [4, 2], balken: [6, 1], platte: [4, 1], saeule: [1, 3], dach: [4, 2], spitz: [2, 2], bogen: [4, 2], tuer: [2, 3], fenster: [2, 2], rad: [2, 2], baum: [2, 3], figur: [2, 2] };
/** Belegte Felder; der Bogen ist unten in der Mitte offen. */
export function felder({ t, x, y }) { const [b, h] = KLOTZ[t], L = []; for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) if (t !== 'bogen' || j === 1 || i === 0 || i === 3) L.push((y + j) * 100 + x + i); return L; }
export function frei(klotz, andere) { const [b, h] = KLOTZ[klotz.t]; if (klotz.x < 0 || klotz.y < 0 || klotz.x + b > BREITE || klotz.y + h > HOEHE) return false; const voll = new Set(andere.filter(k => k !== klotz).flatMap(felder)); return felder(klotz).every(f => !voll.has(f)); }
/** Lässt einen losgelassenen Klotz fallen. Ist die Stelle besetzt, rutscht er nach oben auf den Stapel. */
export function lege(klotz, andere) { const [b, h] = KLOTZ[klotz.t], k = { ...klotz, x: Math.max(0, Math.min(BREITE - b, klotz.x)), y: Math.max(0, Math.min(HOEHE - h, klotz.y)) }; while (!frei(k, andere)) if (++k.y + h > HOEHE) return null; while (frei({ ...k, y: k.y - 1 }, andere)) k.y--; return k; }
/** Zieht man unten etwas weg, rutscht alles nach. Ändert die Klötze direkt. */
export function setze(alle) { const L = alle.slice().sort((a, b) => a.y - b.y); let los = true; while (los) { los = false; for (const k of L) while (frei({ ...k, y: k.y - 1 }, L.filter(o => o !== k))) { k.y--; los = true; } } return alle; }
const V = (id, name, ...teile) => ({ id, name, teile: teile.map(([t, x, y]) => ({ t, x, y })) });
export const VORLAGEN = [
  V('haus', 'Haus', ['wuerfel', 7, 0], ['tuer', 9, 0], ['wuerfel', 11, 0], ['fenster', 7, 2], ['fenster', 11, 2], ['platte', 6, 4], ['platte', 10, 4], ['dach', 8, 5]),
  V('turm', 'Turm', ['stein', 8, 0], ['fenster', 8, 2], ['fenster', 10, 2], ['stein', 8, 4], ['stein', 8, 6], ['dach', 8, 8]),
  V('bruecke', 'Brücke', ['wuerfel', 3, 0], ['bogen', 6, 0], ['bogen', 10, 0], ['wuerfel', 15, 0], ['balken', 4, 2], ['balken', 10, 2]),
  V('schloss', 'Schloss', ['saeule', 4, 0], ['saeule', 5, 0], ['bogen', 8, 0], ['saeule', 14, 0], ['saeule', 15, 0], ['stein', 8, 2], ['spitz', 4, 3], ['spitz', 14, 3], ['fenster', 9, 4], ['spitz', 9, 6]),
  V('auto', 'Auto', ['rad', 6, 0], ['rad', 12, 0], ['balken', 6, 2], ['wuerfel', 12, 2], ['fenster', 7, 3], ['fenster', 9, 3], ['platte', 7, 5]),
  V('rakete', 'Rakete', ['saeule', 7, 0], ['wuerfel', 9, 0], ['saeule', 12, 0], ['fenster', 9, 2], ['wuerfel', 9, 4], ['spitz', 9, 6]),
];
export const passt = (vorlage, alle) => vorlage.teile.map(v => alle.some(k => k.t === v.t && k.x === v.x && k.y === v.y));
