// Lernstand, Sterne, Schätze und Kinderprofile für die Sicherungsdatei. Alles aus der Datei wird geprüft und auf Bekanntes reduziert.
import { istWelt } from './welt.js';
import { KOENNEN } from './lernweg.js';
import { SCHAETZE } from './belohnung.js';
import { HOECHSTE, KINDFELDER, KINDTIERE, feldVon } from './empfehlung.js';
const ALTER = ['klein', 'mittel', 'gross', 'profi'], WEGE = { robo: 30, wege: 25 }, objekt = v => v && typeof v === 'object' && !Array.isArray(v), liste = v => Array.isArray(v) ? v : [], ganz = (v, max) => Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
const zahlen = (s, felder) => Object.fromEntries(Object.entries(felder).filter(([k]) => Number.isFinite(s[k])).map(([k, max]) => [k, ganz(s[k], max)]));
function lernweg(L) {
  const aus = {}; if (!objekt(L)) return aus;
  for (const [k, s] of Object.entries(L)) { if (!objekt(s)) continue; if (Object.hasOwn(WEGE, k)) aus[k] = { weiter: 0, ...zahlen(s, { weiter: WEGE[k], uebt: 9999, geuebt: 9999, ab: 25 }) }; else if (Object.hasOwn(KOENNEN, k)) aus[k] = { stufe: 0, ...zahlen(s, { stufe: HOECHSTE[k] ?? 4, gut: 99, schwer: 99, geuebt: 9999 }), ...(/^[gms]{1,8}$/.test(s.verlauf) && { verlauf: s.verlauf }) }; }
  return aus;
}
const istTag = t => typeof t === 'string' && /^\d{4}-\d\d-\d\d$/.test(t) && Number.isFinite(Date.parse(`${t}T12:00:00Z`));
function nutzung(N) {
  const aus = {}; if (!objekt(N)) return aus;
  for (const [k, n] of Object.entries(N)) if (feldVon(k) && objekt(n)) aus[k] = { min: Number.isFinite(n.min) ? Math.max(0, Math.min(1e6, n.min)) : 0, mal: ganz(n.mal, 1e6), kurz: ganz(n.kurz, 1e6), fertig: ganz(n.fertig, 1e6), tage: [...new Set(liste(n.tage).filter(istTag))].sort().slice(-60) };
  return aus;
}
/** Stand eines Kindes. Die Spielzeit von heute gehört zum Gerät und kommt nicht in die Datei. */
function kindstand(s) {
  if (!objekt(s)) throw new TypeError('Die Sicherung enthält einen ungültigen Lernstand.');
  const schaetze = SCHAETZE.map(x => x[0]).filter(id => liste(s.schaetze).includes(id)), klecks = SCHAETZE.some(x => x[0] === s.traegt && x[2] === 'klecks'), robo = objekt(s.robo) ? Object.fromEntries(['farbe', 'kopf', 'antrieb', 'extra'].filter(k => typeof s.robo[k] === 'string' && /^[a-z]{1,20}$/.test(s.robo[k])).map(k => [k, s.robo[k]])) : null;
  return { alter: ALTER.includes(s.alter) ? s.alter : KINDFELDER.alter, lernweg: lernweg(s.lernweg), nutzung: nutzung(s.nutzung), sterne: ganz(s.sterne, 4), geschenke: ganz(s.geschenke, 99), schaetze, traegt: klecks && schaetze.includes(s.traegt) ? s.traegt : '', robo, gemalt: ganz(s.gemalt, 9), geburt: /^\d{4}-(0[1-9]|1[0-2])$/.test(s.geburt) ? s.geburt : '', welt: istWelt(s.welt) ? s.welt : '', malstufe: [0, 1, 2, 3].includes(s.malstufe) ? s.malstufe : null, tierchen: liste(s.tierchen).filter(t => typeof t === 'string' && /^g-[a-z0-9-]{1,80}-(16|24|32|48)$/.test(t)).slice(-2000) };
}
/** Prüft den Teil `stand`: oben steht das Kind, das gerade spielt, die anderen liegen in `kinder`. */
export function pruefeStand(s) {
  const aktiv = kindstand(s), ids = new Set(), kinder = liste(s.kinder); if (kinder.length > 50) throw new TypeError('Die Sicherung enthält zu viele Kinderprofile.');
  const K = kinder.map(k => { if (!objekt(k) || typeof k.id !== 'string' || !/^kind-[\w-]{1,60}$/.test(k.id) || ids.has(k.id)) throw new TypeError('Die Sicherung enthält ein ungültiges Kinderprofil.'); ids.add(k.id); return { id: k.id, tier: KINDTIERE.includes(k.tier) ? k.tier : KINDTIERE[0], name: typeof k.name === 'string' ? k.name.trim().slice(0, 20) : '', stand: k.id === s.kind ? null : kindstand(k.stand) }; });
  if (K.length && !ids.has(s.kind)) throw new TypeError('In der Sicherung fehlt das Kind, das zuletzt gespielt hat.');
  return { ...aktiv, kinder: K, kind: K.length ? s.kind : '' };
}
/** Neue Einstellungen aus dem geprüften Stand. Gerätesachen wie Ton bleiben; wer hier heute schon gespielt hat, behält seine Spielzeit. */
export function uebernimm(settings, stand) {
  const zeit = s => ({ elapsedMinutes: s?.elapsedMinutes || 0, dayKey: s?.dayKey || '' }), da = new Map((settings.kinder || []).map(k => [k.id, zeit(k.id === settings.kind ? settings : k.stand)])), neu = structuredClone(stand);
  for (const k of neu.kinder) if (k.stand) Object.assign(k.stand, da.get(k.id) || zeit());
  return { ...settings, ...neu, ...(da.get(neu.kind) || zeit(settings)) };
}
