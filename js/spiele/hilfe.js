// „So geht's“: kurze Hilfefilme zu jedem Spiel. Ein Bild des Spiels, eine zeigende Hand und die Erzählstimme.
// Die Bilder in app/hilfe/ sind Bildschirmfotos (1024 × 768); Orte stehen in Prozent des Bildes.
import { stil, el, bildknopf, ICON } from './buehne.js';
/** Seite: Schritte [Text, x, y] zum Antippen oder [Text, x, y, x2, y2] zum Ziehen. „-spiel“ gilt, sobald ein Spielbrett offen ist. */
export const HILFE = {
  auswahl: [['Oben suchst du dir ein Fach aus.', 32, 7], ['Dann tippst du auf ein Bild, und schon kannst du malen.', 50, 30], ['Mit der Kamera wird sogar dein eigenes Foto zum Malbild.', 14, 30]],
  malen: [['Such dir unten eine Farbe aus.', 11.5, 87], ['Reib mit dem Finger über die Felder mit derselben Nummer.', 40, 45, 62, 35], ['Die Glühbirne zeigt dir, wo noch etwas fehlt.', 95, 63]],
  ausmalen: [['Such dir einen Stift aus.', 21, 74], ['Tipp auf eine Farbe.', 35, 84], ['Und jetzt mal los, wohin du willst!', 35, 38, 65, 38], ['Mit dem grünen Knopf wird dein Bild lebendig.', 95, 26]],
  zeichnen: [['Setz den Finger auf den grünen Punkt.', 27, 44], ['Fahr die Punkte entlang, einmal rundherum.', 27, 44, 66, 44], ['Unten kannst du die Farbe wechseln.', 58, 94]],
  foto: [['Hier machst du ein neues Foto.', 40, 50], ['Oder du suchst dir ein Bild aus, das schon da ist.', 60, 50]],
  'sticker-spiel': [['Zieh einen Sticker auf das Bild.', 14, 93, 30, 62], ['Zieh ihn herum, bis er dir gefällt.', 30, 62, 70, 70], ['Was weg soll, kommt in den Papierkorb.', 70, 70, 94, 77]],
  helfen: [['Jedes Haus ist ein Beruf. Tipp eines an, und schon hilfst du mit.', 50, 65]],
  haustier: [['Schau auf die Gedankenblase. Sie verrät, was dein Tier möchte.', 67, 30], ['Tipp unten auf Essen, Waschen, Spielen oder Schlafen.', 45, 92], ['Zum Waschen reibst du mit dem Schwamm über dein Tier.', 45, 58, 56, 48]],
  'friseur-spiel': [['Such dir unten ein Werkzeug aus.', 42, 93], ['Dann fährst du damit über die Haare.', 38, 25, 38, 62], ['Die Kamera macht ein Foto von der neuen Frisur.', 95, 6]],
  anziehen: [['Tipp zuerst an, was du anziehen willst: Hut, Oberteil, Hose oder Schuhe.', 42, 74], ['Dann such dir ein Stück aus.', 45, 85], ['Und jetzt noch die Farbe!', 46, 95]],
  wesen: [['Mal hier dein eigenes Wesen.', 35, 40, 62, 50], ['Im Farbtopf kannst du Farben mischen.', 21, 90], ['Ist es fertig, drückst du auf den grünen Haken.', 94, 47]],
  ausflug: [['Tipp an, wohin dein Tier springen soll.', 18, 86], ['Probier alles aus! Hier kann nichts falsch sein.', 72, 70]],
  rennen: [['Such dir ein Fahrzeug aus.', 50, 30], ['Dann tippst du auf eine Welt, und los geht die Fahrt.', 50, 80], ['Halt den Finger auf den Bildschirm, dann gibst du Gas.', 50, 50]],
  weg: [['Nimm unten ein Stück Straße.', 11, 90], ['Leg es auf ein Feld. So baust du den Weg bis zum Ziel.', 11, 90, 31, 53], ['Dann drückst du auf den grünen Knopf.', 94, 6]],
  zug: [['Der Zug fährt von selbst. An jeder Haltestelle gibt es etwas zu tun.', 60, 65], ['Mit der Hupe grüßt du unterwegs.', 95, 6]],
  bauen: [['Such dir eine Farbe aus.', 50, 80], ['Zieh einen Klotz auf den Platz.', 17, 92, 45, 66], ['Rechts gibt es Baupläne zum Nachbauen.', 95, 16]],
  puzzle: [['Tipp auf ein Bild, dann wird ein Puzzle daraus.', 50, 28], ['Mit der Kamera machst du ein Puzzle aus deinem eigenen Foto.', 14, 28]],
  denken: [['Such dir ein Knobelspiel aus. Es wird schwerer, wenn du besser wirst.', 60, 45]],
  lernen: [['Mit dem Stern beginnt eine kleine Lernrunde.', 16, 28], ['Oder du suchst dir selbst ein Spiel aus.', 60, 53]],
  memory: [['Dreh zwei Karten um.', 20, 28], ['Sind sie gleich, bleiben sie offen. Merk dir gut, wo was liegt!', 60, 55], ['Oben wählst du, wie viele Karten es sind.', 80, 6]],
  zahlenspur: [['Leg den Finger auf das Auto.', 37, 28], ['Zieh es die Straße entlang bis ins Ziel.', 37, 28, 52, 76], ['Unten suchst du dir eine andere Zahl aus.', 60, 94]],
  tanzen: [['Such aus, wer tanzt.', 27, 82], ['Dann tippst du vier Tanzschritte an.', 31, 94], ['Oben kannst du die Musik wechseln.', 72, 6]],
  musik: [['Jede Farbe klingt anders. Tipp auf die Felder!', 45, 45, 70, 45], ['Mit dem grünen Knopf spielt dein Bild von selbst.', 94, 6]],
  robo: [['Tipp auf den grünen Knopf, dann beginnt die nächste Aufgabe.', 53, 31], ['Hier baust du deine eigene Strecke.', 60, 31]],
  'robo-spiel': [['Der Roboter macht genau, was du ihm sagst. Tipp auf die Pfeile.', 60, 93], ['Dann drückst du auf den grünen Knopf, und er fährt los.', 71, 93], ['Klappt es nicht, hilft dir die Glühbirne.', 95, 6]],
  figuren: [['Tipp unten auf Bausteine. Sie sagen der Figur, was sie tun soll.', 13, 94], ['Dann drückst du auf den grünen Knopf.', 94, 6], ['Mit dem Plus kommt noch eine Figur dazu.', 85, 6]],
  computer: [['Nimm ein Teil und zieh es auf den passenden Umriss.', 58, 92, 55, 33]],
  tasten: [['Schau, welcher Buchstabe blinkt.', 33, 53], ['Dann suchst du ihn auf der Tastatur.', 59, 94]],
  maus: [['Halt ein Bild fest und zieh es in den Ordner.', 41, 38, 50, 78]],
  lampen: [['Links siehst du, welche Lampen leuchten sollen.', 23, 29], ['Tipp in derselben Reihe auf die Lampen.', 48, 29], ['Am Ende entsteht ein geheimes Bild!', 58, 54]],
  kugelbahn: [['Die Kugel soll in das Fach mit dem Stern.', 10, 90], ['Tipp auf ein Brett, dann kippt es auf die andere Seite.', 62, 32], ['Der grüne Knopf lässt die Kugel rollen.', 94, 6]],
  bruecke: [['Tipp ins Wasser, dann kommt ein Pfeiler.', 50, 60], ['Der grüne Knopf lässt den Hasen losfahren. Hält deine Brücke?', 94, 6]],
  technik: [['Hier probierst du Strom, Zahnräder und Licht aus. Tipp auf ein Bild!', 50, 55]],
  labor: [['Hier machst du Versuche. Rate zuerst, und dann probier es aus!', 24, 38]],
  natur: [['Tipp auf ein Bild und entdeck, wie die Natur funktioniert.', 50, 38]],
  weltall: [['Tipp auf ein Bild, und schon fliegen wir los.', 24, 55]],
  haus: [['Zieh alles dorthin, wo du es haben willst.', 50, 71, 24, 71], ['Tipp die Sachen an, dann passiert etwas.', 60, 32], ['Aus der Lade holst du neue Möbel und Leute.', 28, 93], ['Mit dem Mond wird es Nacht im Haus.', 88, 6]],
  minigolf: [['Leg den Finger auf den Ball und zieh ihn zurück, weg vom Loch.', 15, 55, 6, 55], ['Lass los, dann rollt der Ball in die andere Richtung.', 15, 55, 84, 55]],
  singen: [['Such dir ein Lied aus.', 65, 35], ['Oder verzauber deine Stimme.', 16, 35]],
  'singen-spiel': [['Mit dem grünen Knopf spielt das Lied. Sing einfach mit!', 44, 6], ['Die Silbe, die gerade dran ist, leuchtet.', 30, 45], ['Mit dem roten Mikrofon nimmst du dich auf und hörst dich danach selbst.', 55, 6]],
  'singen-zauber': [['Drück auf das Mikrofon und sag etwas.', 50, 74], ['Dann tipp auf ein Tier. Es spricht mit deiner Stimme!', 41, 94]],
  'singen-vogel': [['Schalte zuerst das Mikrofon ein.', 50, 6], ['Wenn du singst, fliegt das Küken zu den Sternen.', 41, 50, 60, 35], ['Du kannst es auch mit dem Finger ziehen.', 41, 50, 41, 30]],
  beat: [['Der grüne Knopf startet die Musik.', 38, 6], ['Tipp auf die Felder. Jede Reihe klingt anders.', 34, 36], ['Bei der Schallplatte gibt es fertige Beats zum Umbauen.', 62, 6]],
  trickfilm: [['Hol dir unten Figuren auf die Bühne.', 26, 93], ['Drück auf den roten Knopf und warte, bis es piept.', 94, 6], ['Jetzt zieh eine Figur herum. Alles wird aufgenommen.', 28, 62, 55, 45], ['Danach schaust du dir deinen Film an.', 83, 6]],
  kino: [['Tipp auf ein Bild, dann beginnt der Film.', 13, 28]],
  geschichten: [['Such dir eine Geschichte aus. Du bestimmst, wie sie weitergeht!', 25, 34]],
};
const FRAGE = '<path d="M16 17q0-9 9-9t9 8q0 6-6 9-3 2-3 6" fill="none" stroke="#7a4b2a" stroke-width="6" stroke-linecap="round"/><circle cx="25" cy="40" r="3.800" fill="#7a4b2a"/>', NOCHMAL = '<path d="M38 24a14 14 0 1 1-5-11M34 4v10H24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
const HAKEN = '<path d="M9 25l10 11 20-24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>', HAND = '<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M17 6q4-4 8 0v20l12 3q6 2 5 8l-3 13q-1 6-8 6H20q-4 0-7-4L4 38q-1-5 5-5l8 6z" fill="#fff" stroke="#33304a" stroke-width="3" stroke-linejoin="round"/></svg>';
/** Welcher Film gilt gerade? Auf Auswahlseiten der allgemeine, im Spiel der eigene. */
export function hilfeFuer(seite, imSpiel) { const s = `${seite}-spiel`; if (imSpiel && HILFE[s]) return s; if (['denken', 'lernen', 'labor', 'natur', 'technik', 'weltall', 'helfen', 'kino', 'geschichten', 'robo'].includes(seite) && imSpiel) return null; return HILFE[seite] ? seite : HILFE[s] ? s : null; }
/** Hängt an jede Kopfleiste einen Fragezeichen-Knopf, auch wenn das Spiel sie neu aufbaut. */
export function hilfeAnhaengen(slot, seite, api, neu) {
  if (!Object.keys(HILFE).some(k => k.replace('-spiel', '') === seite)) return; let film = null; stil();
  const brett = () => [...slot.querySelectorAll('canvas')].some(c => !c.closest('button, .sb-karte, .sb-hilfefilm') && c.offsetWidth > 200), schau = () => {
    for (const oben of slot.querySelectorAll('.sb-oben, .sb-kopfzeile')) { const teil = `${seite}-${slot.querySelector('[data-teil]')?.dataset.teil}`, k = HILFE[teil] ? teil : hilfeFuer(seite, brett()); let b = oben.querySelector('.sb-hilfeknopf'); if (!k) { b?.remove(); continue; } if (b) { b.dataset.hilfe = k; continue; } const rot = oben.querySelector(':scope > .sb-rot'); if (!rot) continue; b = bildknopf(oben, "So geht's", FRAGE, 'sb-hilfeknopf'); b.dataset.hilfe = k; if (neu) b.classList.add('sb-puls'); rot.after(b); b.addEventListener('click', () => { neu = false; b.classList.remove('sb-puls'); film?.(); film = zeige(slot, b.dataset.hilfe, api); }); }
  };
  let faellig = 0; const w = new MutationObserver(() => { faellig ||= requestAnimationFrame(() => { faellig = 0; schau(); }); }); w.observe(slot, { childList: true, subtree: true }); schau(); api.signal.addEventListener('abort', () => { w.disconnect(); cancelAnimationFrame(faellig); film?.(); });
}
function zeige(slot, k, api) {
  const S = HILFE[k], d = el('div', 'sb-hilfefilm', slot), karte = el('div', 'sb-hilfekarte', d), rahmen = el('div', 'sb-hilfebild', karte), bild = el('img', '', rahmen), hand = el('div', 'sb-hilfehand', rahmen), text = el('p', '', karte), leiste = el('div', 'sb-hilfeleiste', karte), nochmal = bildknopf(leiste, 'Noch einmal', NOCHMAL, 'sb-blau'), fertig = bildknopf(leiste, 'Verstanden', HAKEN, 'sb-gruen sb-gross');
  d.dataset.film = k; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', "So geht's"); bild.alt = ''; bild.src = new URL(`../../hilfe/${k}.webp`, import.meta.url).href; hand.innerHTML = HAND; let uhr = 0, lauf = null;
  const zu = () => { clearTimeout(uhr); lauf?.cancel(); if (d.isConnected) { api.schweig(); d.remove(); } }, spiele = i => {
    clearTimeout(uhr); lauf?.cancel(); if (i >= S.length) { hand.hidden = true; fertig.classList.add('sb-puls'); return; } const [t, x, y, x2 = x, y2 = y] = S[i], ms = Math.max(2600, api.sprechdauer(t) * 1000 + 700), zieh = x2 !== x || y2 !== y, ort = (a, b, s = 1, o = 1) => ({ left: `${a}%`, top: `${b}%`, transform: `translate(-42%, -8%) scale(${s})`, opacity: o });
    hand.hidden = false; text.textContent = t; d.dataset.schritt = String(i); api.sprich(t); lauf = hand.animate(zieh ? [{ ...ort(x, y, 1.25, 0) }, { ...ort(x, y, 1.25), offset: 0.12 }, { ...ort(x, y, 0.95), offset: 0.25 }, { ...ort(x2, y2, 0.95), offset: 0.75 }, { ...ort(x2, y2, 1.25), offset: 0.88 }, { ...ort(x2, y2, 1.25, 0) }] : [ort(x, y + 8, 1.2, 0), { ...ort(x, y, 1.2), offset: 0.25 }, { ...ort(x, y, 0.88), offset: 0.42 }, { ...ort(x, y, 1.2), offset: 0.6 }, ort(x, y, 1.2)], { duration: Math.min(ms, 2600), iterations: Infinity, easing: 'ease-in-out' }); uhr = setTimeout(() => spiele(i + 1), ms);
  };
  nochmal.addEventListener('click', () => { fertig.classList.remove('sb-puls'); spiele(0); }); fertig.addEventListener('click', zu); d.addEventListener('click', e => { if (e.target === d) zu(); }); spiele(0); return zu;
}
