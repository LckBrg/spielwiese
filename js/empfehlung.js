// Auswertung der Spieldaten eines Kindes, nur auf dem Gerät und nach festen, nachlesbaren Regeln.
import { TEILZAHLEN } from './spiele/puzzle-kern.js';
import { PROFI } from './spiele/profi-kern.js';
/** Themenfelder: [Name für Eltern, Seiten, Ideen ohne Tablet, verwandte Felder] */
export const FELDER = {
  kunst: ['Gestalten und Malen', ['auswahl', 'ausmalen', 'zeichnen', 'foto', 'sticker', 'anziehen', 'friseur', 'wesen', 'trickfilm'], 'Papier, Kleber und alte Zeitungen bereitlegen, eine kleine Ausstellung im Vorzimmer machen.', ['musik', 'natur', 'computer']],
  sorgen: ['Helfen und Kümmern', ['helfen', 'haustier', 'haus'], 'Eine Pflanze oder ein Vogelhaus versorgen, beim Kochen helfen lassen.', ['natur', 'kunst']],
  technik: ['Bauen und Technik', ['bauen', 'weg', 'zug', 'rennen', 'minigolf', 'kugelbahn', 'bruecke', 'technik'], 'Aus Kartonrollen eine Kugelbahn kleben, gemeinsam einen alten Aufziehwecker aufschrauben. Nie Elektrogeräte, Akkus oder Netzteile, und kleine Teile außer Reichweite von Geschwistern.', ['forschen', 'computer', 'denken']],
  forschen: ['Experimente', ['labor', 'kino'], 'In der Badewanne testen, was schwimmt. Mit Rotkrautsaft und Zitrone Farben zaubern.', ['natur', 'technik']],
  natur: ['Natur und Weltall', ['natur', 'weltall', 'ausflug'], 'Kresse auf feuchter Watte wachsen lassen, abends gemeinsam den Mond suchen.', ['forschen', 'sorgen']],
  computer: ['Computer und Roboter', ['robo', 'figuren', 'computer', 'tasten', 'maus', 'lampen'], 'Roboter spielen: Ein Kind gibt Befehle, der Erwachsene macht genau das.', ['technik', 'denken']],
  denken: ['Knobeln', ['puzzle', 'denken', 'memory', 'zahlenspur'], 'Brettspiele, Suchspiele beim Spazierengehen, Muster aus Steinen legen.', ['computer', 'technik', 'sprache']],
  sprache: ['Sprache und Buchstaben', ['lernen', 'buchstaben', 'geschichten'], 'Vorlesen und das Ende erfinden lassen, Reime suchen, den eigenen Namen schreiben.', ['kunst', 'musik', 'denken']],
  musik: ['Musik und Bewegung', ['tanzen', 'musik', 'beat', 'singen'], 'Topfkonzert, Lieder mit Bewegungen, Rhythmen nachklatschen.', ['kunst', 'sprache']],
};
/** Höchste Stufe je Fähigkeit, sonst 4. */
const SECHS = Object.fromEntries(['kugelbahn', 'bruecke', 'strom', 'rad', 'licht'].map(k => [k, 6])), DREI = Object.fromEntries(['schwimmt', 'magnet', 'loest', 'farben', 'saft', 'werden', 'garten', 'planeten'].map(k => [k, 3]));
const SIEBEN = Object.fromEntries(['versteck', 'paare', 'groesse', 'sortieren', 'band', 'suchen', 'eier', 'befehle', 'anlaut', 'wort', 'gefuehl', 'schatten', 'gehoert', 'fangen', 'legen', 'zug'].map(k => [k, PROFI]));
export const HOECHSTE = { ...SIEBEN, ...SECHS, ...DREI, koerper: 2, tag: 2, mond: 2, memory: 5, lampen: 2, pc: 3, puzzle: TEILZAHLEN.length - 1 };
export const feldVon = seite => Object.keys(FELDER).find(f => FELDER[f][1].includes(seite)) || '';
/** Wo eine Fähigkeit geübt wird: [Seite, Unterspiel] */
export const ORT = {
  versteck: ['denken', 'versteck'], paare: ['denken', 'paare'], groesse: ['denken', 'groesse'], sortieren: ['denken', 'sortieren'], band: ['denken', 'band'], suchen: ['denken', 'suchen'], eier: ['denken', 'eier'], befehle: ['denken', 'befehle'],
  anlaut: ['lernen'], wort: ['lernen'], gefuehl: ['lernen'], schatten: ['lernen'], gehoert: ['lernen'], fangen: ['buchstaben', 'fangen'], legen: ['buchstaben', 'legen'], memory: ['memory'], zug: ['zug'], puzzle: ['puzzle'],
  tasten: ['tasten'], maus: ['maus'], lampen: ['lampen'], pc: ['computer'], kugelbahn: ['kugelbahn'], bruecke: ['bruecke'], strom: ['technik', 'strom'], rad: ['technik', 'rad'], licht: ['technik', 'licht'],
  schwimmt: ['labor', 'schwimmt'], magnet: ['labor', 'magnet'], loest: ['labor', 'loest'], farben: ['labor', 'farben'], saft: ['labor', 'saft'], werden: ['natur', 'werden'], garten: ['natur', 'garten'], koerper: ['natur', 'koerper'], planeten: ['weltall', 'planeten'], tag: ['weltall', 'tag'], mond: ['weltall', 'mond'],
};
const TAG = 864e5, nummer = tag => Math.round(Date.parse(`${tag}T12:00:00Z`) / TAG);
/** Schreibt einen Besuch in die Nutzung. Kurzes Hineinschauen zählt nur als Versuch, lange Pausen werden gekappt. */
export function besuch(nutzung = {}, seite, sekunden, tag, fertig = 0) {
  if (!feldVon(seite)) return nutzung; const a = nutzung[seite] || { min: 0, mal: 0, kurz: 0, fertig: 0, tage: [] }, s = Math.min(sekunden, 1200), echt = s >= 20;
  return { ...nutzung, [seite]: { min: Math.round((a.min + s / 60) * 10) / 10, mal: a.mal + (echt ? 1 : 0), kurz: a.kurz + (echt ? 0 : 1), fertig: a.fertig + fertig, tage: echt && !a.tage.includes(tag) ? [...a.tage, tag].slice(-60) : a.tage } };
}
/** Je Feld: Minuten, verschiedene Tage und ein Zustand. „interesse“ erst nach mehreren Tagen über mindestens zwei Wochen. */
export function felder(nutzung = {}, heute) {
  const L = Object.entries(FELDER).map(([id, [name, seiten]]) => { const N = seiten.map(s => nutzung[s]).filter(Boolean), tage = [...new Set(N.flatMap(n => n.tage))].sort(), min = N.reduce((s, n) => s + n.min, 0), frisch = tage.filter(t => nummer(heute) - nummer(t) <= 21).length; return { id, name, min: Math.round(min), tage: tage.length, spanne: tage.length ? nummer(tage.at(-1)) - nummer(tage[0]) : 0, frisch, wert: Math.sqrt(min) + frisch * 1.5 + Math.min(tage.length, 12) * 0.5 }; });
  const mittel = L.reduce((s, f) => s + f.wert, 0) / L.length; for (const f of L) f.zustand = !f.tage ? 'neu' : f.tage >= 4 && f.spanne >= 14 && f.frisch >= 2 && f.wert > mittel * 1.25 ? 'interesse' : f.wert > mittel * 1.25 ? 'gern' : 'kennt';
  return L.sort((a, b) => b.wert - a.wert);
}
/** Drei Ideen für heute: gern (Geliebtes), ueben (etwas, das gerade wächst), neu (Unbekanntes, das zu den Vorlieben passt). */
export function ideen({ nutzung = {}, lernweg = {}, alter = 'mittel' }, heute, erlaubt = () => true) {
  const F = felder(nutzung, heute), tag = nummer(heute), ok = s => erlaubt(s), aus = [], da = new Set(), nimm = (art, seite, option, grund) => { if (!seite || da.has(seite)) return false; da.add(seite); aus.push({ art, seite, option: option || null, grund }); return true; };
  const heuteGespielt = s => nutzung[s]?.tage.at(-1) === heute, lieb = F.filter(f => f.tage);
  // „Das magst du“ gilt nur für wirklich Gespieltes; was heute schon dran war, kommt zuletzt.
  const G = lieb.slice(0, 3).flatMap(f => FELDER[f.id][1].filter(s => ok(s) && nutzung[s]?.mal > 0).sort((a, b) => nutzung[b].min - nutzung[a].min).map(s => [s, f.id])).sort((a, b) => heuteGespielt(a[0]) - heuteGespielt(b[0])); if (G.length) nimm('gern', G[0][0], null, G[0][1]);
  if (!aus.length) nimm('gern', ok('auswahl') ? 'auswahl' : 'puzzle', null, 'kunst');
  const K = Object.entries(lernweg).filter(([k, s]) => ORT[k] && ok(ORT[k][0]) && (s.schwer || s.stufe < (HOECHSTE[k] ?? 4))).map(([k, s]) => ({ k, not: (s.schwer > 2 ? -2 : (s.schwer || 0) * 2) + Math.min(s.gut || 0, 2) + (String(s.verlauf || '').includes('s') ? 1 : 0) })).sort((a, b) => heuteGespielt(ORT[a.k][0]) - heuteGespielt(ORT[b.k][0]) || b.not - a.not || a.k.localeCompare(b.k));
  let geuebt = false; for (const { k } of K) if (nimm('ueben', ORT[k][0], ORT[k][1], k)) { geuebt = true; break; }
  if (!geuebt) for (const s of [alter === 'klein' ? 'memory' : 'robo', 'denken', 'puzzle', 'memory']) if (ok(s) && nimm('ueben', s, null, '')) break;
  const verwandt = lieb.length ? FELDER[lieb[0].id][3] : ['forschen', 'technik', 'natur'], rang = f => { const i = verwandt.indexOf(f.id); return (i < 0 ? 5 : i) + f.tage; }, N = F.slice().sort((a, b) => rang(a) - rang(b)).flatMap(f => { const S = FELDER[f.id][1].filter(s => ok(s) && !nutzung[s]?.mal); return S.length ? [S[tag % S.length]] : []; });
  for (const s of [...N, ...Object.values(FELDER).flatMap(f => f[1]).filter(ok).sort((a, b) => (nutzung[a]?.tage.at(-1) || '').localeCompare(nutzung[b]?.tage.at(-1) || ''))]) if (nimm('neu', s, null, feldVon(s))) break;
  return aus;
}
/* ---------- Kinderprofile ---------- */
export const KINDTIERE = ['cat', 'dog', 'rabbit', 'lion', 'elephant', 'octopus', 't-rex', 'unicorn'];
export const KINDFELDER = { alter: 'mittel', lernweg: {}, nutzung: {}, sterne: 0, geschenke: 0, schaetze: [], traegt: '', robo: null, gemalt: 0, tierchen: [], geburt: '', welt: '', malstufe: null, elapsedMinutes: 0, dayKey: '' };
const auszug = S => Object.fromEntries(Object.entries(KINDFELDER).map(([k, v]) => [k, structuredClone(S[k] ?? v)]));
/** Wechselt das Kind: legt den Stand des bisherigen Kindes ab und holt den des neuen. */
export function wechsle(S, id) { const neu = S.kinder.find(k => k.id === id); if (!neu || S.kind === id) return false; const alt = S.kinder.find(k => k.id === S.kind); if (alt) alt.stand = auszug(S); Object.assign(S, structuredClone(KINDFELDER), neu.stand || {}); neu.stand = null; S.kind = id; return true; }
/** Legt ein Kind an. Das erste übernimmt den bisherigen Stand. */
export function neuesKind(S, { tier, name = '', alter = 'mittel' }) { const id = `kind-${Date.now()}-${S.kinder.length}`, erstes = !S.kinder.length; S.kinder = [...S.kinder, { id, tier, name: String(name).trim().slice(0, 20), stand: erstes ? null : { ...structuredClone(KINDFELDER), alter } }]; if (erstes) { S.kind = id; S.alter = alter; } return id; }
/** Entfernt ein Kind samt Lernstand; ist es gerade dran, übernimmt das nächste. */
export function entferneKind(S, id) { const rest = S.kinder.filter(k => k.id !== id); if (S.kind === id) { if (rest.length) { wechsle(S, rest[0].id); } else { S.kind = ''; } } S.kinder = S.kinder.filter(k => k.id !== id); }
