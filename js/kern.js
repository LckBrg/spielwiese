import { pruefeStand } from './stand.js';
const HEX = /^#[0-9a-f]{6}$/i;
/** Farbnummer eines Rasterzeichens: 1 bis 9, dann a = 10 bis z = 35; Punkt = leer. */
export const farbNr = z => z === '.' ? 0 : parseInt(z, 36);

export function motivPruefen(motiv) {
  if (!motiv || typeof motiv.id !== 'string' || typeof motiv.name !== 'string' || !Array.isArray(motiv.rows) || !Array.isArray(motiv.pal)) throw new TypeError('Ungültige Malvorlage.');
  const n = motiv.rows.length;
  if (![8, 12, 16, 20, 24, 32, 48, 64, 96, 128].includes(n) || motiv.rows.some(row => typeof row !== 'string' || row.length !== n || /[^.1-9a-z]/.test(row))) throw new TypeError('Das Raster muss quadratisch und gültig sein.');
  if (motiv.pal.length < 1 || motiv.pal.length > 20 || motiv.pal.some(f => !f || !HEX.test(f.hex) || typeof f.name !== 'string')) throw new TypeError('Ungültige Farbpalette.');
  if (motiv.rows.some(row => [...row].some(c => farbNr(c) > motiv.pal.length))) throw new TypeError('Ein Rasterfeld verweist auf eine fehlende Farbe.');
  if (!['schwimmt', 'faehrt', 'fährt', 'fliegt', 'huepft', 'hüpft'].includes(motiv.art)) throw new TypeError('Ungültige Bewegung.');
  return motiv;
}

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const rgbToLab = (r, g, b) => {
  const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const R = f(r), G = f(g), B = f(b);
  const x = (R * .4124564 + G * .3575761 + B * .1804375) / .95047;
  const y = R * .2126729 + G * .7151522 + B * .072175;
  const z = (R * .0193339 + G * .119192 + B * .9503041) / 1.08883;
  const q = t => t > .0088564517 ? Math.cbrt(t) : 7.787037 * t + 16 / 116;
  const X = q(x), Y = q(y), Z = q(z);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
};
const labToHex = ([L, a, b]) => {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const inv = t => t ** 3 > .0088564517 ? t ** 3 : (t - 16 / 116) / 7.787037;
  const x = inv(fx) * .95047, y = inv(fy), z = inv(fz) * 1.08883;
  const vals = [3.2404542 * x - 1.5371385 * y - .4985314 * z, -.969266 * x + 1.8760108 * y + .041556 * z, .0556434 * x - .2040259 * y + 1.0572252 * z].map(v => {
    const s = v <= .0031308 ? 12.92 * v : 1.055 * Math.cbrt(v) - .055;
    return clamp(Math.round(s * 255), 0, 255).toString(16).padStart(2, '0');
  });
  return `#${vals.join('')}`;
};
const dist2 = (p, c) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;

function components(labels, n) {
  const seen = new Uint8Array(labels.length), out = [];
  for (let first = 0; first < labels.length; first++) {
    if (seen[first]) continue;
    const value = labels[first], queue = [first], cells = [];
    seen[first] = 1;
    for (let q = 0; q < queue.length; q++) {
      const at = queue[q]; cells.push(at);
      const x = at % n, y = (at / n) | 0;
      for (const next of [x ? at - 1 : -1, x + 1 < n ? at + 1 : -1, y ? at - n : -1, y + 1 < n ? at + n : -1]) {
        if (next >= 0 && !seen[next] && labels[next] === value) { seen[next] = 1; queue.push(next); }
      }
    }
    out.push({ value, cells });
  }
  return out;
}

const FARBNAMEN = [['Rot', '#e0302c'], ['Dunkelrot', '#8a1c1c'], ['Orange', '#f58220'], ['Gelb', '#ffd520'], ['Hellgelb', '#fdf0a0'], ['Hellgrün', '#a4d65e'], ['Grün', '#3f9e45'], ['Dunkelgrün', '#1d5230'], ['Olivgrün', '#7c7b32'], ['Türkis', '#35b8b4'], ['Hellblau', '#8fcdf0'], ['Blau', '#2c6fd2'], ['Dunkelblau', '#1b2c66'], ['Lila', '#8047b8'], ['Rosa', '#f7a3bd'], ['Pink', '#e33d8b'], ['Braun', '#8a5630'], ['Hellbraun', '#bd8a58'], ['Dunkelbraun', '#472a18'], ['Beige', '#e6c9a4'], ['Weiß', '#ffffff'], ['Hellgrau', '#c6c6c6'], ['Grau', '#878787'], ['Dunkelgrau', '#4b4b4d'], ['Schwarz', '#17171a']]
  .map(([name, h]) => ({ name, lab: rgbToLab(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))) }));
export const nameVonHex = h => farbname(rgbToLab(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))));
export const farbname = lab => FARBNAMEN.reduce((a, b) => dist2(lab, b.lab) < dist2(lab, a.lab) ? b : a).name;

/** Verkleinert auf n × n. Dunkle Einzelheiten (Augen, Mund, Konturen) werden nicht weggemittelt, sondern bleiben als Feld stehen. */
export function verkleinern(rgba, n, f) {
  const aus = new Uint8ClampedArray(n * n * 4), hell = i => 0.3 * rgba[i] + 0.59 * rgba[i + 1] + 0.11 * rgba[i + 2];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const p = []; for (let b = 0; b < f; b++) for (let a = 0; a < f; a++) p.push(((y * f + b) * n * f + x * f + a) * 4);
    p.sort((a, b) => hell(a) - hell(b)); const mitte = L => [0, 1, 2, 3].map(k => L.reduce((s, i) => s + rgba[i + k], 0) / L.length), m = mitte(p), d = mitte(p.slice(0, Math.ceil(p.length * 0.35)));
    const tief = 0.3 * (m[0] - d[0]) + 0.59 * (m[1] - d[1]) + 0.11 * (m[2] - d[2]), t = clamp((tief - 14) / 40, 0, 0.85); aus.set(m.map((v, k) => k === 3 ? v : v + (d[k] - v) * t), (y * n + x) * 4);
  }
  return aus;
}

export const FOTOSTILE = ['natur', 'bunt', 'zauber', 'meer'];
const RAMPEN = { zauber: ['#2b1b5a', '#6a2fa0', '#c13a9b', '#f2577a', '#ff8f5a', '#ffc04a', '#ffe88a', '#fffbe6'], meer: ['#10264f', '#1b4b8f', '#1f7fc0', '#2fb0c8', '#66d0b4', '#b4e6a0', '#f2f0a8', '#fffdf0'] };
/** Kontrast spreizen, Kanten schärfen und Farben kräftigen, sonst werden Fotos beim Verkleinern matschig. */
function auffrischen(rgba, n, stil) {
  const m = n * n, w = [0, 1, 2].map(k => Float64Array.from({ length: m }, (_, i) => { const a = rgba[i * 4 + 3] / 255; return rgba[i * 4 + k] * a + 255 * (1 - a); }));
  // Gemeinsame Spreizung aller Kanäle, sonst bekommt Haut einen Farbstich.
  const licht = Float64Array.from({ length: m }, (_, i) => 0.3 * w[0][i] + 0.59 * w[1][i] + 0.11 * w[2][i]).sort(), a = licht[Math.floor(m * 0.02)], b = licht[Math.ceil(m * 0.98) - 1];
  if (b - a > 30) for (const c of w) for (let i = 0; i < m; i++) c[i] = clamp((c[i] - a) / (b - a) * 255, 0, 255);
  const scharf = w.map(c => c.map((v, i) => { const x = i % n, y = (i / n) | 0; let s = 0, z = 0; for (let b = Math.max(0, y - 1); b <= Math.min(n - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(n - 1, x + 1); a++) { s += c[b * n + a]; z++; } return clamp(v + (v - s / z) * 0.35, 0, 255); }));
  const satt = stil === 'bunt' ? 2.3 : 1.2;
  return Array.from({ length: m }, (_, i) => { const p = scharf.map(c => c[i]), g = 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]; if (RAMPEN[stil]) return [rgbToLab(g, g, g)[0], 0, 0]; return rgbToLab(...p.map(v => clamp(128 + (g + (v - g) * satt - 128) * 1.15, 0, 255))); });
}
/** Farbstile: Helligkeitsstufen auf eine feste, bunte Farbleiter legen. Gesichter bleiben so am besten erkennbar. */
function rampe(stil, stelle) { const r = RAMPEN[stil], q = clamp(stelle, 0, 1) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(q)), t = q - i, z = (h, k) => parseInt(h.slice(k, k + 2), 16); return rgbToLab(...[1, 3, 5].map(k => z(r[i], k) + (z(r[i + 1], k) - z(r[i], k)) * t)); }

/** Färbt ein Foto im gewählten Stil ein, ohne es zu verpixeln (Puzzle). Ändert die Daten direkt. */
export function faerben(rgba, stil) {
  if (!FOTOSTILE.includes(stil)) throw new RangeError('Unbekannter Farbstil.'); if (stil === 'natur') return rgba;
  const r = RAMPEN[stil]?.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  for (let i = 0; i < rgba.length; i += 4) { const g = 0.3 * rgba[i] + 0.59 * rgba[i + 1] + 0.11 * rgba[i + 2]; if (r) { const q = clamp((g - 12) / 225, 0, 1) * (r.length - 1), n = Math.min(r.length - 2, Math.floor(q)), t = q - n; for (let k = 0; k < 3; k++) rgba[i + k] = r[n][k] + (r[n + 1][k] - r[n][k]) * t; } else for (let k = 0; k < 3; k++) rgba[i + k] = clamp(128 + (g + (rgba[i + k] - g) * 1.8 - 128) * 1.15, 0, 255); }
  return rgba;
}

export function fotoZuZahlenbild(rgba, n, k, stil = 'natur') {
  if (!Number.isInteger(n) || n < 8 || n > 64 || !Number.isInteger(k) || k < 2 || k > 9) throw new RangeError('Raster oder Farbzahl liegt außerhalb des sicheren Bereichs.');
  if (!rgba || rgba.length !== n * n * 4) throw new TypeError('Das Foto muss als quadratisches RGBA-Raster vorliegen.');
  if (!FOTOSTILE.includes(stil)) throw new RangeError('Unbekannter Farbstil.');
  const samples = auffrischen(rgba, n, stil);
  const centers = [samples[0].slice()];
  while (centers.length < k) {
    let best = -1, bestDistance = -1;
    for (let i = 0; i < samples.length; i++) {
      let d = Infinity;
      for (const center of centers) d = Math.min(d, dist2(samples[i], center));
      if (d > bestDistance) { bestDistance = d; best = i; }
    }
    centers.push(samples[best].slice());
  }
  const labels = new Uint8Array(samples.length);
  for (let iteration = 0; iteration < 32; iteration++) {
    const sums = centers.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < samples.length; i++) {
      let pick = 0, score = Infinity;
      for (let c = 0; c < centers.length; c++) { const d = dist2(samples[i], centers[c]); if (d < score) { score = d; pick = c; } }
      labels[i] = pick;
      const s = sums[pick]; s[0] += samples[i][0]; s[1] += samples[i][1]; s[2] += samples[i][2]; s[3]++;
    }
    for (let c = 0; c < centers.length; c++) if (sums[c][3]) centers[c] = sums[c].slice(0, 3).map(v => v / sums[c][3]);
  }
  // Kleine Flächen verschmelzen, aber nur wenn sie sich kaum abheben: Augen und Nasen bleiben stehen.
  const grenze = n * 2.2;
  for (let pass = 0; pass < n * n; pass++) {
    let bester = null;
    for (const region of components(labels, n)) {
      if (region.cells.length > n) continue;
      const nachbarn = new Map();
      for (const at of region.cells) { const x = at % n, y = (at / n) | 0; for (const q of [x ? at - 1 : -1, x + 1 < n ? at + 1 : -1, y ? at - n : -1, y + 1 < n ? at + n : -1]) if (q >= 0 && labels[q] !== region.value) nachbarn.set(labels[q], (nachbarn.get(labels[q]) || 0) + 1); }
      if (!nachbarn.size) continue;
      const ziel = [...nachbarn].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0], abstand = Math.sqrt(dist2(centers[region.value], centers[ziel])), dunkler = centers[ziel][0] - centers[region.value][0], wert = region.cells.length * abstand * abstand / 28 * (dunkler > 14 && region.cells.length > n * n * 0.0012 ? 2.5 : 1); // Augen und Mund sind dunkle Inseln
      if ((wert < grenze || (region.cells.length < 2 && abstand < 45)) && (!bester || wert < bester.wert)) bester = { wert, ziel, cells: region.cells };
    }
    if (!bester) break;
    for (const at of bester.cells) labels[at] = bester.ziel;
  }
  if (RAMPEN[stil]) { const ordnung = [...new Set(labels)].sort((a, b) => centers[a][0] - centers[b][0]); ordnung.forEach((c, i) => { centers[c] = rampe(stil, ordnung.length > 1 ? i / (ordnung.length - 1) : 0.5); }); }
  const used = [...new Set(labels)].sort((a, b) => a - b), remap = new Map(used.map((v, i) => [v, i + 1]));
  const pal = used.map((old, i) => ({ hex: labToHex(centers[old]), name: farbname(centers[old]) }));
  const rows = [];
  for (let y = 0; y < n; y++) {
    let row = '';
    for (let x = 0; x < n; x++) row += remap.get(labels[y * n + x]);
    rows.push(row);
  }
  return { pal, rows };
}

export function malzustand(motiv, { frei = false, fortschritt } = {}) {
  motivPruefen(motiv);
  const n = motiv.rows.length, ziel = new Uint8Array(n * n), farben = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) ziel[y * n + x] = farbNr(motiv.rows[y][x]);
  if (fortschritt) {
    if (!Array.isArray(fortschritt) || fortschritt.length !== farben.length || fortschritt.some(v => !Number.isInteger(v) || v < 0 || v > motiv.pal.length)) throw new TypeError('Ungültiger Malfortschritt.');
    farben.set(fortschritt);
  }
  let strich = null;
  const undoStack = [];
  const state = {
    n, ziel, farben,
    beginneStrich() { strich = new Map(); },
    reiben(x, y, radius, farbe) {
      if (![x, y, radius, farbe].every(Number.isFinite) || radius < 0 || !Number.isInteger(farbe) || farbe < 1 || farbe > motiv.pal.length) throw new RangeError('Ungültiger Pinselstrich.');
      if (!strich) strich = new Map();
      const geaendert = [], falsch = [];
      for (let cy = Math.max(0, Math.floor(y - radius)); cy < Math.min(n, Math.ceil(y + radius + 1)); cy++) for (let cx = Math.max(0, Math.floor(x - radius)); cx < Math.min(n, Math.ceil(x + radius + 1)); cx++) {
        if ((cx - x) ** 2 + (cy - y) ** 2 > (radius + .5) ** 2) continue;
        const at = cy * n + cx;
        if (!ziel[at]) continue;
        if (!frei && ziel[at] !== farbe) { falsch.push(at); continue; }
        if (farben[at] === farbe) continue;
        if (!strich.has(at)) strich.set(at, farben[at]);
        farben[at] = farbe; geaendert.push(at);
      }
      return { geaendert, falsch };
    },
    /** Helfer: malt die genannten Felder in ihrer richtigen Farbe. */
    zaubern(felder) { if (!strich) strich = new Map(); for (const at of felder) if (ziel[at] && farben[at] !== ziel[at]) { if (!strich.has(at)) strich.set(at, farben[at]); farben[at] = ziel[at]; } },
    endeStrich() { if (strich?.size) undoStack.push([...strich]); strich = null; },
    rueckgaengig() { strich = null; const last = undoStack.pop(); if (!last) return false; for (const [at, before] of last) farben[at] = before; return true; },
    tipp(farbe = null) { for (let i = 0; i < ziel.length; i++) if (ziel[i] && !farben[i] && (frei || farbe === null || ziel[i] === farbe)) { farben[i] = ziel[i]; return i; } return -1; },
    restzahl(farbe = null) { let total = 0; for (let i = 0; i < ziel.length; i++) if (ziel[i] && !farben[i] && (farbe === null || ziel[i] === farbe)) total++; return total; },
    fertig() { return this.restzahl() === 0; },
    freiSchalten(value) { frei = Boolean(value); },
    exportieren() { return Array.from(farben); },
  };
  return state;
}

const MISCH = new Map([['1:3', '#5a9b45'], ['2:3', '#db823e'], ['1:2', '#76519a']]);
export function farbeMischen(a, b) {
  if (!HEX.test(a) || !HEX.test(b)) throw new TypeError('Ungültige Mischfarbe.');
  const key = [a.toLowerCase(), b.toLowerCase()].sort().join(':');
  const named = new Map([['#305bd1', '1'], ['#ffd23e', '3'], ['#d83d42', '2']]);
  const mix = MISCH.get(`${named.get(a.toLowerCase())}:${named.get(b.toLowerCase())}`) || MISCH.get(`${named.get(b.toLowerCase())}:${named.get(a.toLowerCase())}`);
  if (mix) return mix;
  const parse = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = parse(a), y = parse(b);
  return `#${x.map((v, i) => Math.round((v + y[i]) / 2).toString(16).padStart(2, '0')).join('')}`;
}

/** Fortschritt auf einer Spur: rückt nur zu nahen Punkten kurz voraus vor, springt also nie über Kreuzungen. */
export function spurWeiter(spur, index, [x, y], toleranz, fenster = 14) {
  let best = index, nah = toleranz;
  for (let i = index + 1; i <= Math.min(spur.length - 1, index + fenster); i++) { const d = Math.hypot(x - spur[i][0], y - spur[i][1]); if (d < nah) { nah = d; best = i; } }
  return best;
}

export function memoryMischung(bilder, motive = [], paare = 3) {
  if (!Number.isInteger(paare) || paare < 1 || paare > 12) throw new RangeError('Ungültige Paarzahl.');
  const source = [...bilder, ...motive].filter(x => x && typeof x.id === 'string').slice(0, paare);
  return source.flatMap((bild, i) => [{ id: `${bild.id}-${i}-a`, paar: i, bild }, { id: `${bild.id}-${i}-b`, paar: i, bild }]);
}

export function pruefeSicherung(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.version !== 1 || !Array.isArray(value.bilder) || value.bilder.length > 5000 || !Array.isArray(value.fortschritt) || value.fortschritt.length > 5000 || !Array.isArray(value.frisuren) || value.frisuren.length > 200) throw new TypeError('Diese Sicherungsdatei hat ein unbekanntes Format.');
  const ids = new Set();
  const bilder = value.bilder.map(item => {
    if (!item || typeof item.id !== 'string' || item.id.length > 100 || ids.has(item.id) || typeof item.name !== 'string' || item.name.length > 120 || typeof item.data !== 'string' || !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(item.data) || item.data.length > 8_000_000) throw new TypeError('Die Sicherung enthält ein ungültiges Bild.');
    ids.add(item.id); return { id: item.id, name: item.name, data: item.data, art: ['schwimmt', 'faehrt', 'fährt', 'fliegt', 'huepft', 'hüpft'].includes(item.art) ? item.art : 'hüpft', ...(Number.isFinite(item.createdAt) && { createdAt: item.createdAt }) };
  });
  const fortschritt = value.fortschritt.map(item => {
    if (!item || typeof item.id !== 'string' || item.id.length > 100 || !Array.isArray(item.farben) || item.farben.length > 16384 || item.farben.some(n => !Number.isInteger(n) || n < 0 || n > 20)) throw new TypeError('Die Sicherung enthält ungültigen Malfortschritt.');
    return { id: item.id, farben: item.farben.slice(), updatedAt: Number.isFinite(item.updatedAt) ? item.updatedAt : 0, reihe: Array.isArray(item.reihe) ? item.reihe.filter(n => Number.isInteger(n) && n >= 0 && n < 16384).slice(-32768) : [] };
  });
  const vorlagen = (Array.isArray(value.vorlagen) ? value.vorlagen.slice(0, 5000) : []).map(item => { const m = motivPruefen(item); if (m.id.length > 100 || m.name.length > 120) throw new TypeError('Die Sicherung enthält eine ungültige Vorlage.'); return { id: m.id, name: m.name, art: m.art, frage: String(m.frage || '').slice(0, 200), pal: m.pal.map(f => ({ hex: f.hex, name: f.name.slice(0, 40) })), rows: m.rows.slice(), zeit: Number.isFinite(m.zeit) ? m.zeit : 0 }; });
  const frisuren = value.frisuren.map(item => {
    if (!item || typeof item.id !== 'string' || typeof item.data !== 'string' || !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(item.data) || item.data.length > 8_000_000) throw new TypeError('Die Sicherung enthält eine ungültige Frisur.');
    return { id: item.id, name: typeof item.name === 'string' ? item.name.slice(0, 120) : 'Frisur', data: item.data };
  });
  const istBild = d => typeof d === 'string' && d.length < 8_000_000 && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(d);
  const werke = (Array.isArray(value.werke) ? value.werke.slice(0, 5000) : []).map(w => {
    if (!w || typeof w.id !== 'string' || w.id.length > 160 || typeof w.daten !== 'string' || !(istBild(w.daten) || (w.daten.length < 200_000 && /^[[{]/.test(w.daten))) || (w.klein && !istBild(w.klein))) throw new TypeError('Die Sicherung enthält ein ungültiges Werk.');
    if (!istBild(w.daten)) JSON.parse(w.daten); return { id: w.id, name: String(w.name || '').slice(0, 120), daten: w.daten, ...(w.klein && { klein: w.klein }), zeit: Number.isFinite(w.zeit) ? w.zeit : 0 };
  });
  // Ältere Dateien haben keinen Lernstand; dann bleibt der vorhandene unberührt.
  return { version: 1, bilder, fortschritt, frisuren, vorlagen, werke, ...(value.stand !== undefined && { stand: pruefeStand(value.stand) }) };
}
