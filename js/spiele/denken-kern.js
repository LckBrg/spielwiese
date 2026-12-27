// Aufgaben für die Knobelspiele. Reine Logik ohne Oberfläche, damit jede Aufgabe prüfbar genau eine Lösung hat.
// [Zeichnung, Name, Artikel, Mehrzahl]
import { SORTEN, REIHEN } from './profi-kern.js';
export const DINGE = {
  tiere: [['dog', 'Hund', 'der', 'Hunde'], ['cat', 'Katze', 'die', 'Katzen'], ['rabbit', 'Hase', 'der', 'Hasen'], ['cow', 'Kuh', 'die', 'Kühe'], ['pig', 'Schwein', 'das', 'Schweine'], ['horse', 'Pferd', 'das', 'Pferde'], ['snail', 'Schnecke', 'die', 'Schnecken'], ['hedgehog', 'Igel', 'der', 'Igel'], ['elephant', 'Elefant', 'der', 'Elefanten'], ['lion', 'Löwe', 'der', 'Löwen'], ['octopus', 'Oktopus', 'der', 'Oktopusse'], ['squirrel', 'Eichhörnchen', 'das', 'Eichhörnchen']],
  essen: [['strawberry', 'Erdbeere', 'die', 'Erdbeeren'], ['pineapple', 'Ananas', 'die', 'Ananas'], ['watermelon', 'Melone', 'die', 'Melonen'], ['hamburger', 'Burger', 'der', 'Burger'], ['cupcake', 'Muffin', 'der', 'Muffins'], ['ice-cream', 'Eisbecher', 'der', 'Eisbecher'], ['candy', 'Zuckerl', 'das', 'Zuckerln'], ['lollipop', 'Lutscher', 'der', 'Lutscher'], ['birthday-cake', 'Torte', 'die', 'Torten']],
  fahrzeuge: [['tractor', 'Traktor', 'der', 'Traktoren'], ['bus', 'Bus', 'der', 'Busse'], ['fire-engine', 'Feuerwehrauto', 'das', 'Feuerwehrautos'], ['police-car', 'Polizeiauto', 'das', 'Polizeiautos'], ['helicopter', 'Hubschrauber', 'der', 'Hubschrauber'], ['airplane', 'Flugzeug', 'das', 'Flugzeuge'], ['rocket', 'Rakete', 'die', 'Raketen'], ['sailboat', 'Segelboot', 'das', 'Segelboote'], ['racing-car', 'Rennauto', 'das', 'Rennautos'], ['locomotive', 'Lokomotive', 'die', 'Lokomotiven']],
};
export const GRUPPE = { tiere: 'Tiere', essen: 'Essen', fahrzeuge: 'Fahrzeuge' };
export const MUSTER = ['streifen', 'punkte', 'zacken', 'herzen', 'ring'], FARBEN = ['#ff5f7e', '#ffb52e', '#4fb35a', '#3f9bea', '#9159c9'];
export const misch = (L, r = Math.random) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const alle = Object.entries(DINGE).flatMap(([gruppe, L]) => L.map(([form, name, artikel, viele]) => ({ form, name, artikel, viele, gruppe })));
const ausGruppe = g => alle.filter(d => d.gruppe === g);

const LEICHT = {
  versteck(stufe, r) { const L = misch(ausGruppe('tiere'), r).slice(0, 3 + Math.floor(stufe / 2)); return { L, ziel: Math.floor((r || Math.random)() * L.length) }; },
  paare(stufe, r) { const L = misch(stufe % 2 ? ausGruppe('essen') : alle, r).slice(0, 3 + stufe); return { ziel: L[0], L: misch([L[0], ...L], r) }; },
  groesse(stufe, r) { const n = stufe < 2 ? 3 : stufe < 4 ? 4 : 5; return { ding: misch(alle, r)[0], L: misch(Array.from({ length: n }, (_, i) => i), r) }; },
  sortieren(stufe, r) { const g = misch(Object.keys(DINGE), r).slice(0, stufe < 2 ? 2 : 3), proGruppe = stufe < 1 ? 2 : g.length === 2 ? 3 : 2, w = g.map(id => { const D = misch(ausGruppe(id), r); return { id, schild: D[0], L: D.slice(1, 1 + proGruppe) }; }); return { wagen: w.map(({ id, schild }) => ({ id, schild })), L: misch(w.flatMap(x => x.L), r) }; },
  band(stufe, r) { const L = misch(stufe % 2 ? ausGruppe('fahrzeuge') : ausGruppe('essen'), r); return { ziel: L[0], andere: L.slice(1, 5), anzahl: 3 + stufe }; },
  suchen(stufe, r) { const D = misch(alle, r), n = 2 + stufe; return { ziel: D[0], n, L: misch([...Array(n).fill(D[0]), ...Array.from({ length: 6 + stufe }, (_, i) => D[1 + i % 6])], r) }; },
  /** Kleines Feld mit Hindernissen; weg ist ein kürzester Lösungsweg aus l, r, o, u. */
  befehle(stufe, r = Math.random) {
    const b = stufe < 2 ? 4 : 5, h = stufe < 2 ? 3 : 4, n = b * h, NACH = { r: [1, 0], l: [-1, 0], u: [0, 1], o: [0, -1] };
    for (;;) { const F = misch(Array.from({ length: n }, (_, i) => i), r), [start, ziel] = F, steine = F.slice(2, 4 + stufe), sperre = new Set(steine), von = new Map([[start, '']]), Q = [start]; while (Q.length) { const i = Q.shift(); for (const [k, [dx, dy]] of Object.entries(NACH)) { const x = i % b + dx, y = Math.floor(i / b) + dy, j = y * b + x; if (x < 0 || y < 0 || x >= b || y >= h || sperre.has(j) || von.has(j)) continue; von.set(j, von.get(i) + k); Q.push(j); } } const weg = von.get(ziel); if (weg && weg.length >= 2 + Math.floor(stufe / 2) && weg.length <= 3 + stufe) return { b, h, start, ziel, steine, weg }; }
  },
  eier(stufe, r) { const E = misch(MUSTER.flatMap(m => FARBEN.flatMap(a => FARBEN.filter(b => b !== a).map(b => ({ m, a, b })))), r), z = E[0], nah = E.filter(e => e !== z && (stufe < 2 ? e.m !== z.m && e.a !== z.a : e.m === z.m || (e.a === z.a && e.b === z.b))).slice(0, 2 + Math.min(3, stufe)); return { ziel: z, L: misch([z, ...nah], r) }; },
};
/** Kürzester Weg als l, r, o, u; mit Karotte muss sie vor dem Ziel geholt werden. */
export function kuerzester({ b, h, start, ziel, steine, karotte = -1 }) {
  const NACH = { r: [1, 0], l: [-1, 0], u: [0, 1], o: [0, -1] }, n = b * h, sperre = new Set(steine), erst = karotte < 0 ? start + n : start, von = new Map([[erst, '']]), Q = [erst];
  while (Q.length) { const q = Q.shift(), i = q % n, hat = q >= n; if (hat && i === ziel) return von.get(q); for (const [k, [dx, dy]] of Object.entries(NACH)) { const x = i % b + dx, y = Math.floor(i / b) + dy, j = y * b + x; if (x < 0 || y < 0 || x >= b || y >= h || sperre.has(j)) continue; const z = j + (hat || j === karotte ? n : 0); if (!von.has(z)) { von.set(z, von.get(q) + k); Q.push(z); } } }
  return '';
}
/** Stufe 5 bis 7: nicht einfach mehr, sondern eine neue Denkaufgabe. */
const SCHWER = {
  /** Die Töpfe tauschen nach dem Zudecken die Plätze. tausch nennt je zwei Töpfe. */
  versteck(stufe, r = Math.random) { const L = misch(ausGruppe('tiere'), r).slice(0, stufe < 7 ? 6 : 8), ziel = Math.floor(r() * L.length), anzahl = [1, 3, 4][stufe - 5], mit = Math.floor(r() * anzahl); return { L, ziel, tausch: Array.from({ length: anzahl }, (_, k) => { const P = misch(L.map((_, i) => i).filter(i => i !== ziel), r); return k === mit ? [ziel, P[0]] : r() < 0.4 ? [P[1], ziel] : [P[0], P[1]]; }) }; },
  /** Jede Karte trägt zwei oder drei Dinge. Nur ein Paar trägt genau dieselben, auf Stufe 7 anders gereiht. */
  paare(stufe, r = Math.random) {
    const n = stufe < 6 ? 2 : 3, anzahl = stufe < 7 ? 7 : 8, D = misch(alle, r).slice(0, n + 4), key = T => T.map(d => d.form).sort().join('+'), gut = D.slice(0, n), da = new Map([[key(gut), gut]]);
    while (da.size < anzahl) { const T = misch(D, r).slice(0, n); if (T.filter(d => gut.includes(d)).length >= n - 1 || da.size > anzahl - 3) da.set(key(T), T); }
    let zwei = gut.slice(); if (stufe > 6) while (zwei.every((d, i) => d === gut[i])) zwei = misch(zwei, r); return { karten: misch([...[...da].map(([k, teile]) => ({ k, teile })), { k: key(gut), teile: zwei }], r), k: key(gut) };
  },
  groesse(stufe, r = Math.random) { const R = misch(REIHEN[stufe < 7 ? 'groesse' : 'tempo'], r)[0], n = stufe < 6 ? 4 : 5, reihe = misch(R.L, r).slice(0, n).sort((a, b) => a.wert - b.wert); return { reihe, R, L: misch(reihe.map((_, i) => i), r) }; },
  sortieren(stufe, r = Math.random) { const S = misch(SORTEN[stufe], r)[0], pro = stufe < 6 ? 2 : 3; return { wagen: misch(S, r).map(g => ({ id: g.id, satz: g.satz, schild: g.L[0] })), L: misch(S.flatMap(g => misch(g.L.slice(1), r).slice(0, pro)), r) }; },
  /** Stufe 5: zwei Dinge zugleich. Stufe 6: eine ganze Gruppe außer einem. Stufe 7: Die Regel wechselt in der Mitte. */
  band(stufe, r = Math.random) {
    const G = misch(['essen', 'fahrzeuge'], r), L = misch(ausGruppe(G[0]), r), andere = misch(ausGruppe(G[1]), r); if (stufe === 5) return { regel: 'zwei', ziele: L.slice(0, 2), andere: L.slice(2, 7), anzahl: 7 };
    if (stufe === 6) return { regel: 'ausser', gruppe: G[0], ausser: L[0], ziele: L.slice(1), andere: [L[0], L[0], ...andere.slice(0, 2)], anzahl: 8 }; return { regel: 'wechsel', ziele: [L[0]], danach: [L[1]], andere: L.slice(2, 6), anzahl: 8 };
  },
  suchen(stufe, r = Math.random) { const g = misch(Object.keys(DINGE), r)[0], D = misch(ausGruppe(g), r), arten = [1, 2, 3][stufe - 5], n = [7, 4, 3][stufe - 5], ziele = D.slice(0, arten).map(ziel => ({ ziel, n })), rest = D.slice(arten); return { ziele, L: misch([...ziele.flatMap(z => Array(z.n).fill(z.ziel)), ...Array.from({ length: 24 - arten * n }, (_, i) => rest[i % rest.length])], r) }; },
  befehle(stufe, r = Math.random) {
    const [b, h, stein, min, max] = { 5: [6, 4, 8, 6, 9], 6: [6, 4, 6, 7, 10], 7: [7, 5, 11, 9, 12] }[stufe];
    for (;;) { const F = misch(Array.from({ length: b * h }, (_, i) => i), r), A = { b, h, start: F[0], ziel: F[1], karotte: stufe > 5 ? F[2] : -1, steine: F.slice(3, 3 + stein) }, weg = kuerzester(A); if (weg.length < min || weg.length > max || new Set(weg).size < 3) continue; return { ...A, weg, platz: stufe > 6 ? weg.length : 12 }; }
  },
  /** Jedes falsche Ei weicht nur in einer Einzelheit ab. Auf Stufe 7 verschwindet das Vorbild nach dem Anschauen. */
  eier(stufe, r = Math.random) { const [a, b, c] = misch(FARBEN, r), z = { m: misch(MUSTER.filter(m => m !== 'ring'), r)[0], a, b, c }, anders = [...MUSTER.filter(m => m !== z.m && m !== 'ring').map(m => ({ ...z, m })), ...FARBEN.filter(f => ![a, b, c].includes(f)).flatMap(f => [{ ...z, a: f }, { ...z, b: f }, { ...z, c: f }])]; return { ziel: z, L: misch([z, ...misch(anders, r).slice(0, stufe < 6 ? 5 : 7)], r), merken: stufe > 6 }; },
};
/** stufe 0 (leicht) bis 4 aus LEICHT, 5 bis 7 aus SCHWER */
export const AUFGABE = Object.fromEntries(Object.keys(LEICHT).map(art => [art, (stufe, r) => (stufe > 4 ? SCHWER : LEICHT)[art](stufe, r)]));
