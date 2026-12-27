// Lieder und Tonhöhe für „Singen“. Alle Weisen sind alt und frei; „Kleiner Stern“ hat einen eigenen Text zur alten Melodie.
const TON = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 70, H: 71 };
/** Zeile: [Text mit Silbentrennung, Noten]. Note: Name, ' = Oktave höher, , = tiefer, dann die Länge in Schlägen (ohne Zahl 1). B ist das deutsche B, H das deutsche H. */
export const LIEDER = [
  { id: 'entchen', name: 'Alle meine Entchen', bild: 'duck', farbe: '#7cc8ec', ort: 'wiese', tempo: 108, zeilen: [['Al-le mei-ne Ent-chen', 'C D E F G2 G2'], ['schwim-men auf dem See,', 'A A A A G4'], ['schwim-men auf dem See,', 'A A A A G4'], ['Köpf-chen in das Was-ser,', 'F F F F E2 E2'], ['Schwänz-chen in die Höh.', 'D D D D C4']] },
  { id: 'haenschen', name: 'Hänschen klein', bild: 'backpack', farbe: '#a5d86e', ort: 'wald', tempo: 112, zeilen: [['Häns-chen klein ging al-lein', 'G E E2 F D D2'], ['in die wei-te Welt hin-ein.', 'C D E F G G G2'], ['Stock und Hut steht ihm gut,', 'G E E2 F D D2'], ['ist gar wohl-ge-mut.', 'C E G G C4'], ['A-ber Mut-ter wei-net sehr,', 'D D D D D E F2'], ['hat ja nun kein Häns-chen mehr.', 'E E E E E F G2'], ['Da be-sinnt sich das Kind,', 'G E E2 F D D2'], ['läuft nach Haus ge-schwind.', 'C E G G C4']] },
  { id: 'jakob', name: 'Bruder Jakob', bild: 'bell', farbe: '#7cc8ec', ort: 'zimmer', tempo: 104, zeilen: [['Bru-der Ja-kob, Bru-der Ja-kob,', 'C D E C C D E C'], ['schläfst du noch? Schläfst du noch?', 'E F G2 E F G2'], ['Hörst du nicht die Glo-cken?', 'G.5 A.5 G.5 F.5 E C'], ['Hörst du nicht die Glo-cken?', 'G.5 A.5 G.5 F.5 E C'], ['Ding, dang, dong! Ding, dang, dong!', 'C G, C2 C G, C2']] },
  { id: 'summ', name: 'Summ, summ, summ', bild: 'honeybee', farbe: '#ffd76a', ort: 'wiese', tempo: 108, zeilen: [['Summ, summ, summ!', 'G2 F2 E4'], ['Bien-chen, summ her-um!', 'D E F D C4'], ['Ei, wir tun dir nichts zu-lei-de,', 'E F G E D E F D'], ['flieg nur aus in Wald und Hei-de!', 'E F G E D E F D'], ['Summ, summ, summ!', 'G2 F2 E4'], ['Bien-chen, summ her-um!', 'D E F D C4']] },
  { id: 'kuckuck', name: 'Kuckuck', bild: 'bird', farbe: '#8fd19a', ort: 'wald', tempo: 126, takt: 3, zeilen: [['Ku-ckuck, Ku-ckuck,', 'G E2 G E2'], ['ruft’s aus dem Wald.', 'D C D C3'], ['Las-set uns sin-gen,', 'D D E F2 D'], ['tan-zen und sprin-gen!', 'E E F G2 E'], ['Früh-ling, Früh-ling', 'G E2 G E2'], ['wird es nun bald.', 'F E D C3']] },
  { id: 'stern', name: 'Kleiner Stern', bild: 'glowing-star', farbe: '#7f8df0', ort: 'nacht', tempo: 100, zeilen: [['Klei-ner Stern am Him-mels-zelt,', 'C C G G A A G2'], ['leuch-test ü-ber uns-re Welt.', 'F F E E D D C2'], ['Siehst du mich in mei-nem Haus?', 'G G F F E E D2'], ['Win-ke ich zu dir hin-aus.', 'G G F F E E D2'], ['Klei-ner Stern, nun gu-te Nacht,', 'C C G G A A G2'], ['hast so schön auf uns ge-lacht.', 'F F E E D D C2']] },
  { id: 'tannenbaum', name: 'O Tannenbaum', bild: 'christmas-tree', farbe: '#5fb27a', ort: 'nacht', tempo: 92, takt: 3, auftakt: 0.5, zeilen: [['O Tan-nen-baum, o Tan-nen-baum,', 'C.5 F.75 F.25 F1.5 G.5 A.75 A.25 A1.5'], ['wie treu sind dei-ne Blät-ter!', 'A.5 G.5 A.5 B E G F1.5'], ['Du grünst nicht nur zur Som-mer-zeit,', "C'.5 C'.5 A.5 D'1.5 C'.5 C'.5 B.5 B1.5"], ['nein, auch im Win-ter, wenn es schneit.', "B.5 B.5 G.5 C'1.5 B.5 B.5 A.5 A1.5"], ['O Tan-nen-baum, o Tan-nen-baum,', 'C.5 F.75 F.25 F1.5 G.5 A.75 A.25 A1.5'], ['wie treu sind dei-ne Blät-ter!', 'A.5 G.5 A.5 B E G F1.5']] },
  { id: 'geburtstag', name: 'Zum Geburtstag', bild: 'birthday-cake', farbe: '#ff9dbb', ort: 'zimmer', tempo: 108, takt: 3, auftakt: 1, zeilen: [['Zum Ge-burts-tag viel Glück,', 'C.75 C.25 D C F E2'], ['zum Ge-burts-tag viel Glück,', 'C.75 C.25 D C G F2'], ['zum Ge-burts-tag von Her-zen,', "C.75 C.25 C' A F E D"], ['zum Ge-burts-tag viel Glück!', 'B.75 B.25 A F G F3']] },
];
/** Zerlegt ein Lied in Noten: {silbe, midi, von, lang, zeile, wortende}, Zeit in Schlägen. */
export function noten(lied) {
  const N = []; let t = 0; lied.zeilen.forEach(([text, folge], zeile) => {
    const S = text.split(' ').flatMap(w => w.split('-').map((s, i, a) => [s, i === a.length - 1])), F = folge.split(' '); if (S.length !== F.length) throw new Error(`${lied.id}, Zeile ${zeile + 1}: ${S.length} Silben, ${F.length} Noten`);
    F.forEach((f, i) => { const m = f.match(/^([A-H])([',]?)(\d*\.?\d*)$/), lang = m[3] ? Number(m[3]) : 1; N.push({ silbe: S[i][0], wortende: S[i][1], midi: TON[m[1]] + (m[2] === "'" ? 12 : m[2] === ',' ? -12 : 0), von: t, lang, zeile }); t += lang; }); });
  return N;
}
export const laenge = N => N.at(-1).von + N.at(-1).lang;
/** Tonhöhe in Hertz, 0 wenn niemand singt. Vergleicht das Signal mit sich selbst (normierte Differenz wie bei YIN). */
export function tonhoehe(x, rate, leise = 0.012) {
  let q = 0; for (let i = 0; i < x.length; i++) q += x[i] * x[i]; if (Math.sqrt(q / x.length) < leise) return 0;
  const k = Math.max(1, Math.round(rate / 12000)), n = Math.floor(x.length / k), y = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += x[i * k + j]; y[i] = s / k; }
  const r = rate / k, von = Math.floor(r / 1100), bis = Math.min(Math.floor(r / 85), n >> 1), d = new Float32Array(bis + 2), m = n - bis - 1; let summe = 0;
  for (let t = 1; t <= bis + 1; t++) { let s = 0; for (let i = 0; i < m; i++) { const u = y[i] - y[i + t]; s += u * u; } summe += s; d[t] = summe ? s * t / summe : 1; }
  let b = 0; for (let t = von; t <= bis; t++) if (d[t] < 0.18) { while (t < bis && d[t + 1] < d[t]) t++; b = t; break; } if (!b) return 0;
  const a = d[b - 1], c = d[b + 1], nenner = a + c - 2 * d[b]; return r / (b + (nenner ? (a - c) / (2 * nenner) : 0));
}
export const alsMidi = hz => 69 + 12 * Math.log2(hz / 440);
/** Holt eine gesungene Höhe in die Oktave der Zielnote: Kinder und Erwachsene singen dasselbe Lied verschieden hoch. */
export const nahe = (midi, ziel) => midi - 12 * Math.round((midi - ziel) / 12);
