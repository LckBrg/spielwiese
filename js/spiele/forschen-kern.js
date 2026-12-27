// Rechenkerne der Forscherspiele. Jede Aufgabe wird erzeugt und durchgerechnet, damit sie sicher lösbar und immer neu ist.
export const zufall = keim => { let s = keim >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const ganz = (z, n) => Math.floor(z() * n), mischen = (z, L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = ganz(z, i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; };

/* ---------- Kugelbahn: Feld 1000 × 620, Bretter kippen um ihre Mitte ---------- */
export const KUGEL = { b: 1000, h: 620, r: 17, eimer: 5 }, BRETT = 176;
/** art: r (rollt nach rechts), l (nach links), t (Trampolin), '' (leer) */
export function brettEnden({ x, y, art }) { const k = BRETT / 2, n = art === 'r' ? 34 : art === 'l' ? -34 : 0; return [[x - k, y - n], [x + k, y + n]]; }
export function kugelStart(x) { return { x, y: 30, vx: 0, vy: 0, zeit: 0, wo: null }; }
/** Ein Schritt von 1/120 s. wo wird zur Nummer des Eimers oder zu -1, wenn die Kugel liegen bleibt. */
export function kugelSchritt(k, bretter) {
  const dt = 1 / 120; if (k.wo !== null) return k; k.vy += 1150 * dt; k.vx *= 0.9994; k.x += k.vx * dt; k.y += k.vy * dt; k.zeit += dt; k.stoss = 0;
  if (k.x < KUGEL.r) { k.x = KUGEL.r; k.vx = Math.abs(k.vx) * 0.5; } if (k.x > KUGEL.b - KUGEL.r) { k.x = KUGEL.b - KUGEL.r; k.vx = -Math.abs(k.vx) * 0.5; }
  for (const b of bretter) { if (!b.art) continue; const [[x1, y1], [x2, y2]] = brettEnden(b), dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((k.x - x1) * dx + (k.y - y1) * dy) / l)), nx = k.x - x1 - t * dx, ny = k.y - y1 - t * dy, d = Math.hypot(nx, ny), r = KUGEL.r + 8; if (d >= r || !d) continue;
    const ex = nx / d, ey = ny / d, v = k.vx * ex + k.vy * ey; k.x += ex * (r - d); k.y += ey * (r - d); if (v < 0) { const f = b.art === 't' ? Math.min(1.85, 1 + 640 / -v) : v < -160 ? 1.25 : 1; k.vx -= f * v * ex; k.vy -= f * v * ey; if (v < -120) k.stoss = Math.min(1, -v / 700); } }
  if (k.y > KUGEL.h - 30) k.wo = Math.min(KUGEL.eimer - 1, Math.floor(k.x / (KUGEL.b / KUGEL.eimer))); else if (k.zeit > 14) k.wo = -1; return k;
}
export function kugelLauf(x, bretter) { const k = kugelStart(x); while (k.wo === null) kugelSchritt(k, bretter); return k.wo; }
/** Stufe 0–6: zwei bis sechs kippbare Bretter. Ziel ist ein Eimer, den nur ein Teil der Stellungen trifft. */
export function kugelAufgabe(stufe, keim) {
  const z = zufall(keim), n = [1, 2, 2, 3, 4, 5, 6][stufe];
  for (let v = 0; v < 400; v++) {
    const start = 260 + ganz(z, 5) * 120, bretter = []; let x = start; for (let i = 0; i < n; i++) { const y = 135 + i * Math.min(105, 380 / Math.max(1, n - 1)); bretter.push({ x: Math.max(110, Math.min(890, x)), y: Math.round(y), art: z() < 0.5 ? 'r' : 'l' }); x += (z() < 0.5 ? -1 : 1) * (130 + ganz(z, 3) * 20); }
    const treffer = new Map(); for (let m = 0; m < 1 << n; m++) { const wo = kugelLauf(start, bretter.map((b, i) => ({ ...b, art: m >> i & 1 ? 'r' : 'l' }))); if (wo >= 0) treffer.set(wo, [...(treffer.get(wo) || []), m]); }
    const jetzt = kugelLauf(start, bretter), wahl = [...treffer].filter(([wo, L]) => wo !== jetzt && L.length <= Math.max(1, (1 << n) * (stufe < 3 ? 0.5 : 0.34))); if (!wahl.length) continue;
    const [ziel, L] = wahl[ganz(z, wahl.length)]; return { start, bretter, ziel, loesung: [...Array(n)].map((_, i) => L[0] >> i & 1 ? 'r' : 'l') };
  }
  throw new Error('Keine Kugelbahn gefunden.');
}

/* ---------- Brücke: n Felder breit, Pfeiler zwischen den Feldern, Dreiecke machen Felder steif ---------- */
export const FAHRZEUGE = [['rabbit', 'der Hase', 3], ['racing-car', 'das Rennauto', 2], ['fire-engine', 'das Feuerwehrauto', 1]];
/** Liefert null, wenn die Brücke hält, sonst das erste zu schwache Stück [von, bis]. */
export function schwach(n, pfeiler, dreiecke, traegt) { const P = [0, ...[...pfeiler].sort((a, b) => a - b), n]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], steif = Array.from({ length: b - a }, (_, k) => a + k).every(k => dreiecke.has(k)); if (b - a > traegt + (steif ? 2 : 0)) return [a, b]; } return null; }
const teilmengen = (L, k) => k ? L.flatMap((x, i) => teilmengen(L.slice(i + 1), k - 1).map(T => [x, ...T])) : [[]];
export function brueckeLoesung({ n, tief, pfeiler, dreiecke, traegt }) { const orte = Array.from({ length: n - 1 }, (_, i) => i + 1).filter(i => !tief.includes(i)); for (let p = 0; p <= Math.min(pfeiler, orte.length); p++) for (const P of teilmengen(orte, p)) for (let d = 0; d <= dreiecke; d++) for (const D of teilmengen(Array.from({ length: n }, (_, i) => i), d)) if (!schwach(n, P, new Set(D), traegt)) return { P, D }; return null; }
export function brueckeAufgabe(stufe, keim) {
  const z = zufall(keim); for (let v = 0; v < 800; v++) {
    const n = [3, 4, 5, 5, 6, 7, 8][stufe] + ganz(z, 2), f = stufe < 2 ? 1 : ganz(z, 3), traegt = FAHRZEUGE[f][2], orte = Array.from({ length: n - 1 }, (_, i) => i + 1), tief = stufe < 2 ? [] : mischen(z, orte).slice(0, 1 + ganz(z, stufe)).sort((a, b) => a - b), a = { n, f, traegt, tief, pfeiler: 9, dreiecke: 0 }; let best = null;
    for (let d = 0; d <= (stufe > 2 ? 3 : 0) && !best; d++) for (let p = 1; p < 6 && !best; p++) { const b = { ...a, pfeiler: p, dreiecke: d }; if (brueckeLoesung(b)) best = b; }
    if (!best || (stufe > 2 && !best.dreiecke) || !schwach(n, [], new Set(), traegt)) continue; best.pfeiler += stufe < 1 ? 1 : 0; return best;
  }
  throw new Error('Keine Brücke gefunden.');
}

/* ---------- Stromkreis: geschlossene Schleife im Raster, Teile drehen ---------- */
export const RICHTUNG = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export function stromAufgabe(stufe, keim) {
  const z = zufall(keim), [b, h, f] = [[2, 2, 1], [3, 2, 2], [3, 3, 3], [4, 3, 4], [4, 4, 6], [5, 4, 8], [6, 4, 10]][stufe];
  for (let v = 0; v < 500; v++) {
    const F = new Set([ganz(z, (b - 1) * (h - 1))]), rand = () => { const K = new Map(), kante = (a, c) => { const k = a < c ? `${a}-${c}` : `${c}-${a}`; K.set(k, (K.get(k) || 0) + 1); }; for (const q of F) { const x = q % (b - 1), y = Math.floor(q / (b - 1)), e = [y * b + x, y * b + x + 1, (y + 1) * b + x + 1, (y + 1) * b + x]; e.forEach((c, i) => kante(c, e[(i + 1) % 4])); } const N = new Map(); for (const [k, m] of K) if (m === 1) { const [a, c] = k.split('-').map(Number); N.set(a, [...(N.get(a) || []), c]); N.set(c, [...(N.get(c) || []), a]); } if ([...N.values()].some(L => L.length !== 2)) return null; const s = [...N.keys()][0], W = [s]; let vor = null, jetzt = s; do { const w = N.get(jetzt).find(c => c !== vor); vor = jetzt; jetzt = w; if (jetzt !== s) W.push(jetzt); } while (jetzt !== s && W.length < 99); return W.length === N.size ? W : null; };
    for (let k = 0; k < 60 && F.size < f; k++) { const q = ganz(z, (b - 1) * (h - 1)); if (F.has(q)) continue; F.add(q); if (!rand()) F.delete(q); }
    const W = rand(); if (!W || F.size < Math.min(f, (b - 1) * (h - 1))) continue;
    const teile = Array(b * h).fill(null); W.forEach((c, i) => { const d = q => RICHTUNG.findIndex(([x, y]) => c % b + x === q % b && Math.floor(c / b) + y === Math.floor(q / b)); teile[c] = { soll: [d(W[(i + W.length - 1) % W.length]), d(W[(i + 1) % W.length])], dreh: 0, was: '' }; });
    const gut = W.filter(c => teile[c]); teile[gut[0]].was = 'batterie'; teile[gut[Math.floor(gut.length / 2)]].was = 'lampe'; if (stufe > 2) teile[gut[Math.floor(gut.length / 4)]].was = 'propeller'; if (stufe > 4) teile[gut[Math.floor(gut.length * 0.75)]].was = 'lampe';
    let offen = 0; for (const t of teile) if (t && !t.was) { t.dreh = ganz(z, 4); if (!passt(t)) offen++; } if (!offen) { const t = teile.find(t => t && !t.was); t.dreh = 1; } return { b, h, teile, W };
  }
  throw new Error('Kein Stromkreis gefunden.');
}
export const anschluss = t => t.soll.map(d => (d + t.dreh) % 4);
const passt = t => { const a = anschluss(t).sort().join(), s = [...t.soll].sort().join(); return a === s; };
/** Alle Felder, die von der Batterie aus verbunden sind, und ob der Kreis geschlossen ist. */
export function stromLauf({ b, h, teile }) {
  const s = teile.findIndex(t => t?.was === 'batterie'), an = new Set([s]), nb = (c, d) => { const x = c % b + RICHTUNG[d][0], y = Math.floor(c / b) + RICHTUNG[d][1]; if (x < 0 || y < 0 || x >= b || y >= h) return -1; const q = y * b + x, t = teile[q]; return t && anschluss(t).includes((d + 2) % 4) ? q : -1; };
  let zu = false; for (const erst of anschluss(teile[s])) { let c = nb(s, erst), von = (erst + 2) % 4; for (let k = 0; c >= 0 && k < 99; k++) { if (c === s) { zu = true; break; } an.add(c); const d = anschluss(teile[c]).find(d => d !== von) ?? von; c = nb(c, d); von = (d + 2) % 4; } } return { an, zu: zu && teile.every((t, i) => !t?.was || an.has(i)) };
}

/* ---------- Zahnräder: Achsen mit festem Abstand, nur die passende Größe greift ---------- */
export const RAD = { klein: 46, mittel: 68, gross: 92 };
export function radAufgabe(stufe, keim) {
  const z = zufall(keim), n = [1, 1, 2, 2, 3, 3, 4][stufe], G = Object.keys(RAD);
  for (let v = 0; v < 900; v++) {
    const folge = ['mittel', ...Array.from({ length: n }, () => G[ganz(z, 3)]), 'mittel'], A = [{ x: 110, y: 300, art: folge[0], fest: true }]; let gut = true;
    for (let i = 1; i < folge.length; i++) { const l = RAD[folge[i - 1]] + RAD[folge[i]], w = (z() - 0.5) * 1.9, p = A[i - 1], x = p.x + Math.cos(w) * l, y = p.y + Math.sin(w) * l; A.push({ x, y, art: folge[i], fest: i === folge.length - 1 }); }
    for (const a of A) if (a.y < 100 || a.y > 500 || a.x > 890) gut = false; for (let i = 0; i < A.length && gut; i++) for (let j = i + 2; j < A.length; j++) if (Math.hypot(A[i].x - A[j].x, A[i].y - A[j].y) < RAD[A[i].art] + RAD[A[j].art] + 26) gut = false;
    if (!gut) continue; const links = (1000 - A.at(-1).x - A[0].x) / 2; for (const a of A) a.x += links; return { achsen: A };
  }
  throw new Error('Kein Getriebe gefunden.');
}
/** Vergleicht das gesteckte Rad mit dem Platz: klein (greift nicht), gross (stößt an) oder passt. */
export const radPasst = (a, art) => RAD[art] === RAD[a.art] ? 'passt' : RAD[art] < RAD[a.art] ? 'klein' : 'gross';

/* ---------- Licht: Spiegel / und \ im Raster ---------- */
const UM = { '/': [1, 0, 3, 2], '\\': [3, 2, 1, 0] };
export function lichtLauf({ b, h, start, dir, spiegel, steine = [], ziel }) { let x = -1, y = start, d = dir; const pfad = [[x, y]]; for (let k = 0; k < 120; k++) { x += RICHTUNG[d][0]; y += RICHTUNG[d][1]; pfad.push([x, y]); if (x < 0 || y < 0 || x >= b || y >= h) return { pfad, da: false }; const c = y * b + x; if (c === ziel) return { pfad, da: true }; if (steine.includes(c)) return { pfad, da: false }; if (spiegel[c]) d = UM[spiegel[c]][d]; } return { pfad, da: false }; }
export function lichtAufgabe(stufe, keim) {
  const z = zufall(keim), [b, h, n] = [[4, 3, 1], [5, 3, 2], [5, 4, 2], [6, 4, 3], [6, 4, 4], [7, 5, 5], [7, 5, 6]][stufe];
  for (let v = 0; v < 6000; v++) {
    const start = ganz(z, h), spiegel = {}, frei = new Set(); let x = -1, y = start, d = 1, gut = true; for (let i = 0; i < n && gut; i++) { const l = 1 + ganz(z, 3); for (let k = 0; k < l; k++) { x += RICHTUNG[d][0]; y += RICHTUNG[d][1]; if (x < 0 || y < 0 || x >= b || y >= h || spiegel[y * b + x] || (frei.has(y * b + x) && k === l - 1)) { gut = false; break; } frei.add(y * b + x); } if (!gut) break; const s = z() < 0.5 ? '/' : '\\'; spiegel[y * b + x] = s; d = UM[s][d]; }
    if (!gut) continue; const l = 1 + ganz(z, 3); for (let k = 0; k < l; k++) { x += RICHTUNG[d][0]; y += RICHTUNG[d][1]; } if (x < 0 || y < 0 || x >= b || y >= h || spiegel[y * b + x]) continue; const ziel = y * b + x, A = { b, h, start, dir: 1, ziel, spiegel, steine: [] }; if (!lichtLauf(A).da) continue;
    const loesung = { ...spiegel }, weg = new Set(lichtLauf(A).pfad.map(([a, c]) => c * b + a)), orte = Object.keys(spiegel); if (stufe > 2) A.steine = mischen(z, Array.from({ length: b * h }, (_, i) => i).filter(c => !weg.has(c) && !spiegel[c])).slice(0, stufe - 1); for (const c of orte) if (z() < 0.6) spiegel[c] = spiegel[c] === '/' ? '\\' : '/'; if (lichtLauf(A).da) { const c = orte[ganz(z, orte.length)]; spiegel[c] = spiegel[c] === '/' ? '\\' : '/'; if (lichtLauf(A).da) continue; } return { ...A, loesung };
  }
  throw new Error('Kein Lichtweg gefunden.');
}
