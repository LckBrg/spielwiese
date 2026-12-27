// Kern der Roboteraufgaben: Karten, Programme und Ausführung ohne Oberfläche, damit jede Aufgabe prüfbar lösbar ist.
// Karte: S Start, Z Ladestation, * Stern, # Stein, . frei. Blickrichtung: 0 rechts, 1 unten, 2 links, 3 oben.
// Befehle: r l o u (Pfeile), v vor, L/R drehen, B geh bis etwas im Weg ist, 3(…) wiederholen.
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], PFEIL = { r: 0, u: 1, l: 2, o: 3 };
export const WELTEN = [
  { id: 'pfeile', name: 'Schritt für Schritt', farbe: '#ff6b52', befehle: ['l', 'o', 'u', 'r'], hilfe: 'Der Roboter will zur Ladestation. Leg Pfeile in eine Reihe. Dann drück auf Grün!' },
  { id: 'drehen', name: 'Drehen', farbe: '#3f9bea', befehle: ['L', 'v', 'R'], hilfe: 'Jetzt schaut der Roboter in eine Richtung. Er kann vorwärts gehen und sich drehen.' },
  { id: 'schleife', name: 'Wiederholen', farbe: '#9159c9', befehle: ['L', 'v', 'R', 'W'], hilfe: 'Der lila Kasten wiederholt alles, was darin liegt. Die Zahl sagt, wie oft. Tipp auf die Zahl, dann ändert sie sich!' },
  { id: 'augen', name: 'Roboteraugen', farbe: '#2f9e6e', befehle: ['L', 'v', 'B', 'R', 'W'], hilfe: 'Dein Roboter kann sehen! Mit dem Auge geht er, bis etwas im Weg ist.' },
  { id: 'fehler', name: 'Fehler finden', farbe: '#e0861a', befehle: [], hilfe: 'In diesem Programm steckt ein Fehler. Drück auf Grün und schau, was passiert. Dann ändere eine Sache.' },
];
const A = (welt, karte, loesung, platz, dazu = {}) => ({ welt, karte: karte.split('/'), loesung, platz, dir: 0, ...dazu });
export const AUFGABEN = [
  A('pfeile', 'S.Z', 'rr', 4), A('pfeile', 'S../..Z', 'rru', 5), A('pfeile', 'S#Z/...', 'urro', 6), A('pfeile', '..*/S../..Z', 'rrouu', 7), A('pfeile', 'S#../.#.Z/....', 'uurror', 8), A('pfeile', 'S.#Z/.#../...*', 'uurrroo', 9),
  A('drehen', 'S.Z', 'vv', 4), A('drehen', 'S./#Z', 'vRv', 5), A('drehen', '#.Z/S.#', 'vLvRv', 6), A('drehen', 'S.*/##./Z..', 'vvRvvRvv', 9), A('drehen', 'S#Z/.#./...', 'RvvLvvLvv', 10), A('drehen', '..*./.#.#/S#.Z', 'vvRvvRvvLv', 11, { dir: 3 }),
  A('schleife', 'S....Z', '5(v)', 3), A('schleife', 'S.../###./###./###Z', '3(v)R3(v)', 5), A('schleife', 'S.##/#..#/##../###Z', '3(vRvL)', 5), A('schleife', 'S.*/.#./Z.*', '3(vvR)', 5), A('schleife', 'S.*##/##.##/##..*/####./####Z', '2(vvRvvL)', 7), A('schleife', 'S..*/.##./.##./Z..*', '3(vvvR)', 5),
  A('augen', 'S.....Z', 'B', 2), A('augen', 'S.../###./###Z', 'BRB', 3), A('augen', 'S.../###./Z...', 'BRBRB', 5), A('augen', 'S..../####./*..../.####/....Z', 'BRBRBLBLB', 9), A('augen', 'S..../####./Z.##./.###./.....', '4(BR)', 3), A('augen', 'S..####/##.####/##...##/####.##/####.../######./######Z', '3(BRBL)', 5),
  A('fehler', 'S../..Z', 'rru', 3, { falsch: 'rlu', befehle: ['l', 'o', 'u', 'r'] }), A('fehler', 'S#Z/...', 'urro', 4, { falsch: 'urlo', befehle: ['l', 'o', 'u', 'r'] }), A('fehler', '#.Z/S.#', 'vLvRv', 5, { falsch: 'vRvRv', befehle: ['L', 'v', 'R'] }), A('fehler', 'S.*/##./Z..', 'vvRvvRvv', 8, { falsch: 'vvRvvLvv', befehle: ['L', 'v', 'R'] }), A('fehler', 'S....Z', '5(v)', 2, { falsch: '3(v)', befehle: ['L', 'v', 'R', 'W'] }), A('fehler', 'S.##/#..#/##../###Z', '3(vRvL)', 5, { falsch: '3(vRvR)', befehle: ['L', 'v', 'R', 'W'] }),
];
export const lies = t => { const aus = []; for (const m of t.matchAll(/(\d)\(([^)]*)\)|([a-zA-Z])/g)) aus.push(m[3] || { n: Number(m[1]), b: [...m[2]] }); return aus; };
export const groesse = P => P.reduce((s, x) => s + (typeof x === 'string' ? 1 : 1 + x.b.length), 0);
export const kopiere = P => P.map(x => typeof x === 'string' ? x : { n: x.n, b: x.b.slice() });
export function feld(karte, dir = 0) {
  const F = { b: karte[0].length, h: karte.length, steine: new Set(), sterne: new Set(), start: 0, ziel: -1, dir };
  karte.forEach((z, y) => [...z].forEach((c, x) => { const i = y * F.b + x; if (c === '#') F.steine.add(i); if (c === '*') F.sterne.add(i); if (c === 'S') F.start = i; if (c === 'Z') F.ziel = i; })); return F;
}
/** Führt ein Programm aus. Jeder Schritt nennt den Baustein, der ihn auslöst, damit die Oberfläche ihn hervorheben kann. */
export function laufe(F, P, hoechstens = 160) {
  let i = F.start, dir = F.dir; const offen = new Set(F.sterne), S = [];
  const da = () => i === F.ziel && !offen.size, vorn = d => { const x = i % F.b + DX[d], y = Math.floor(i / F.b) + DY[d], j = y * F.b + x; return x < 0 || y < 0 || x >= F.b || y >= F.h || F.steine.has(j) ? -1 : j; };
  const melde = (pfad, art) => { const stern = art === 'schritt' && offen.delete(i); S.push({ pfad, art, i, dir, stern }); };
  const eins = (c, pfad) => {
    if (c === 'L' || c === 'R') { dir = (dir + (c === 'R' ? 1 : 3)) % 4; melde(pfad, 'dreh'); return ''; }
    if (c in PFEIL) dir = PFEIL[c];
    if (c === 'B') { let n = 0; for (let j; (j = vorn(dir)) >= 0 && S.length < hoechstens; n++) { i = j; melde(pfad, 'schritt'); if (da()) return 'ziel'; } if (!n) melde(pfad, 'schau'); return ''; }
    const j = vorn(dir); if (j < 0) { melde(pfad, 'stoss'); return 'stoss'; } i = j; melde(pfad, 'schritt'); return da() ? 'ziel' : '';
  };
  for (let a = 0; a < P.length; a++) {
    const x = P[a];
    if (typeof x === 'string') { const e = eins(x, `${a}`); if (e) return { S, ende: e }; }
    else for (let k = 0; k < x.n; k++) for (let c = 0; c < x.b.length; c++) { const e = eins(x.b[c], `${a}.${c}`); if (e) return { S, ende: e }; if (S.length >= hoechstens) return { S, ende: 'lang' }; }
  }
  return { S, ende: i === F.ziel ? 'stern' : 'kurz' };
}
/** Kürzeste Befehlsfolge ohne Wiederholung (Breitensuche); null, wenn das Ziel nicht erreichbar ist. */
export function kuerzeste(F, befehle) {
  const L = [...F.sterne], schluessel = (i, d, s) => `${i},${d},${s}`, voll = (1 << L.length) - 1, Q = [[F.start, F.dir, 0, '']], da = new Set([schluessel(F.start, F.dir, 0)]);
  while (Q.length) { const [i, d, s, p] = Q.shift(); for (const c of befehle) { if (c === 'W') continue; const r = laufe({ ...F, start: i, dir: d, sterne: new Set(L.filter((_, k) => !(s >> k & 1))) }, [c]); if (r.ende === 'stoss') continue; if (r.ende === 'ziel') return p + c; const z = r.S.at(-1); let n = s; for (const q of r.S) { const k = L.indexOf(q.i); if (k >= 0) n |= 1 << k; } const key = schluessel(z.i, z.dir, n); if (n <= voll && !da.has(key)) { da.add(key); Q.push([z.i, z.dir, n, p + c]); } } } return null;
}
/** Lampenbilder: Der Computer kennt nur an und aus. [Name mit Artikel, Farbe, Zeilen] */
export const LAMPEN = [
  ['ein Fenster', '#ffd23e', '###/#.#/###', 0], ['ein Kreuz', '#4fd38a', '.#./###/.#.', 0], ['ein Tisch', '#ff9a4d', '###/#.#/#.#', 0], ['ein Dach', '#ff6b52', '.#./###/#.#', 0],
  ['ein Herz', '#ff5f7e', '.#.#./#####/#####/.###./..#..', 1], ['ein Haus', '#ffb52e', '..#../.###./#####/.#.#./.###.', 1], ['ein Smiley', '#ffd23e', '.#.#./.#.#./...../#...#/.###.', 1], ['ein Baum', '#4fd38a', '..#../.###./#####/..#../..#..', 1], ['ein Pfeil', '#5cc8ff', '..#../...#./#####/...#./..#..', 1], ['ein Schiff', '#5cc8ff', '..#../..##./..#../#####/.###.', 1],
  ['ein Pilz', '#ff6b52', '.####./######/######/..##../..##../..##..', 2], ['ein Roboter', '#5cc8ff', '#....#/.####./.#..#./.####./.####./.#..#.', 2], ['ein Gespenst', '#c9b6ff', '.####./#.##.#/######/######/######/#.##.#', 2], ['eine Katze', '#ff9a4d', '#....#/##..##/######/#.##.#/######/.####.', 2],
];
/** Gespiegelte oder gedrehte Fassung derselben Aufgabe: gleich schwer, aber nicht auswendig lösbar. 0 bleibt gleich, 1 waagrecht, 2 gedreht, 3 senkrecht. */
export function wandle(a, v) {
  if (!v) return a; const x = v < 3, y = v > 1, um = t => [...t].map(c => x && y ? { r: 'l', l: 'r', o: 'u', u: 'o' }[c] || c : { L: 'R', R: 'L', ...(x ? { r: 'l', l: 'r' } : { o: 'u', u: 'o' }) }[c] || c).join('');
  let karte = a.karte.slice(); if (x) karte = karte.map(z => [...z].reverse().join('')); if (y) karte.reverse(); const dir = x && y ? (a.dir + 2) % 4 : x ? [2, 1, 0, 3][a.dir] : [0, 3, 2, 1][a.dir];
  return { ...a, karte, dir, loesung: um(a.loesung), ...(a.falsch ? { falsch: um(a.falsch) } : {}) };
}
/** Hilfe der Lampe: behält den richtigen Anfang des Programms und ergänzt genau den nächsten Baustein. */
export function helfe(P, L) {
  const flach = Q => Q.flatMap((x, i) => typeof x === 'string' ? [{ c: x }] : [{ n: x.n }, ...x.b.map(c => ({ c, in: i }))]), p = flach(P), l = flach(L); let k = 0;
  while (k < l.length && k < p.length && p[k].c === l[k].c && p[k].n === l[k].n && (p[k].in === undefined) === (l[k].in === undefined)) k++;
  const aus = []; for (const t of l.slice(0, k + 1)) if (t.n) aus.push({ n: t.n, b: [] }); else if (t.in !== undefined) aus.at(-1).b.push(t.c); else aus.push(t.c); return aus;
}
/** Für „Fehler finden“: ändert nur die erste falsche Stelle und lässt alles andere stehen. */
export function bessere(P, L) {
  const Q = kopiere(P), gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b), i = L.findIndex((x, k) => !gleich(Q[k], x)); if (i < 0) { Q.length = L.length; return Q; }
  const a = Q[i], b = L[i]; if (Q.length < L.length) Q.splice(i, 0, kopiere([b])[0]); else if (Q.length > L.length) Q.splice(i, 1); else if (typeof a === 'object' && typeof b === 'object') { if (a.n !== b.n) a.n = b.n; else a.b = bessere(a.b, b.b); } else Q[i] = kopiere([b])[0]; return Q;
}
