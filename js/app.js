import { bewerte, startstufe } from './lernweg.js';
import { KINDFELDER, besuch, wechsle, neuesKind, entferneKind } from './empfehlung.js';
import { feiere, naechster, sternDazu } from './belohnung.js';
import { wachse, weltVon, benenne } from './welt.js';
import { speichern } from './speicher.js';
import { tonModul } from './ton.js';
import { dauer } from './stimme.js';
import { element, button, icon } from './ui.js';
import { motivPruefen, pruefeSicherung } from './kern.js';
import { uebernimm } from './stand.js';
import { MOTIVE as FALLBACK } from './motive-fallback.js';

const root = document.querySelector('#screen');
const settingsDefault = { id: 'all', ton: true, stimme: true, tipphilfe: false, kamera: true, mikrofon: true, minuten: 20, blendung: false, dayKey: '', elapsedMinutes: 0, helfer: true, nacht: false, gemalt: 0, tierchen: [], alter: 'mittel', lernweg: {}, sterne: 0, geschenke: 0, schaetze: [], traegt: '', robo: null, geburt: '', welt: '', malstufe: null, begruesst: false, nutzung: {}, kinder: [], kind: '' };
const state = { motive: FALLBACK, settings: { ...settingsDefault }, current: null, option: null, previous: 'wiese', cleanup: null, elapsed: 0, day: '', started: Date.now(), limitReached: false, active: 'wiese' };
const audio = tonModul(() => state.settings);
let routeVersion = 0, routeAbort = null, cancelGate = null;

// Safari erlaubt Ton erst beim Loslassen des Fingers, nicht schon beim Aufsetzen.
for (const n of ['pointerup', 'touchend', 'click']) document.addEventListener(n, () => audio.activate(), { capture: true, passive: true });
document.addEventListener('keydown', () => audio.activate(), { capture: true });

try {
  const foreign = await import('./motive.js');
  if (Array.isArray(foreign.MOTIVE) && foreign.MOTIVE.length) state.motive = foreign.MOTIVE.map(motivPruefen);
} catch (error) {
  if (error?.code !== 'ERR_MODULE_NOT_FOUND' && !/Failed to fetch|Importing a module script failed/i.test(error?.message || '')) console.warn('Eigene Motive sind nicht verfügbar; die Startmotive werden verwendet.', error);
}

try {
  const saved = await speichern.holen('einstellungen', 'all');
  if (saved && typeof saved === 'object') state.settings = { ...settingsDefault, ...saved };
  state.day = dayKey();
  state.elapsed = state.settings.dayKey === state.day ? Math.max(0, Number(state.settings.elapsedMinutes) || 0) : 0;
  state.settings.dayKey = state.day; state.settings.elapsedMinutes = state.elapsed; state.started = Date.now(); wachse(state.settings, state.day);
  await saveSettings();
  // Angefangene Fotobilder aus der ersten Fassung in das neue Fach „Meine Fotos“ übernehmen.
  for (const f of await speichern.alle('fortschritt')) if (f.motiv) { const { motiv, ...rest } = f; await speichern.setzen('vorlagen', { ...motiv, zeit: f.updatedAt || 0 }); await speichern.setzen('fortschritt', rest); }
  void speichern.persistieren(); // nicht abwarten: manche Browser fragen hier erst nach
} catch (error) {
  showStartupError(`Der Gerätespeicher ist nicht bereit: ${error.message}`);
}

function showStartupError(message) {
  root.replaceChildren(element('section', { class: 'hinweisbox' }, [element('h2', { text: 'Speicher gerade nicht verfügbar' }), element('p', { text: message }), element('p', { text: 'Bitte öffne die Spielwiese über den lokalen Server neu.' })]));
}

/** Merkt sich, wie lange welche Seite sichtbar war. Grundlage für die Ideen, bleibt auf dem Gerät. */
let gast = null;
function betritt(seite) { gast = { seite, summe: 0, seit: Date.now(), fertig: 0 }; }
function pausiert() { if (gast?.seit) { gast.summe += (Date.now() - gast.seit) / 1000; gast.seit = 0; } }
function verlasse() { if (!gast) return; pausiert(); const { seite, summe, fertig } = gast; gast = null; const n = besuch(state.settings.nutzung, seite, summe, dayKey(), fertig); if (n === state.settings.nutzung) return; state.settings.nutzung = n; void saveSettings().catch(error => console.error('Spielzeit je Bereich konnte nicht gespeichert werden.', error)); }
async function saveSettings() { await speichern.setzen('einstellungen', state.settings); }
/** Aussehen der ganzen App nach Welt und Alter des Kindes. */
function kleide() { const d = document.documentElement.dataset; d.look = weltVon(state.settings); document.querySelector('meta[name=theme-color]')?.setAttribute('content', { neon: '#0b0d2a', weltraum: '#070a22', zauber: '#3e3596' }[d.look] || '#fff8e9'); }
function dayKey() { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
function refreshDay() {
  const today = dayKey();
  if (state.day !== today) { state.day = today; state.elapsed = 0; state.started = Date.now(); state.limitReached = false; state.verabschiedet = false; state.gewarnt = false; state.settings.dayKey = today; state.settings.elapsedMinutes = 0; wachse(state.settings, today); void saveSettings().catch(error => console.error('Tageswechsel konnte nicht gespeichert werden.', error)); }
}
function dailyMinute() { refreshDay(); return state.elapsed + Math.floor((Date.now() - state.started) / 60000); }
function checkTime() { state.limitReached = state.settings.minuten > 0 && dailyMinute() >= state.settings.minuten; }
function sunset() {
  routeVersion++; routeAbort?.abort(); routeAbort = null;
  state.cleanup?.(); state.cleanup = null; state.active = 'sonne'; audio.sprich('Die Sonne geht schlafen. Deine Bilder sind sicher. Bis morgen!');
  root.replaceChildren(element('section', { class: 'hinweisbox', 'data-screen': 'sonne' }, [
    element('div', { class: 'knopf-bild', html: icon('wesen', 80) }),
    element('h2', { text: 'Die Sonne geht schlafen' }),
    element('p', { text: 'Deine Bilder sind sicher. Morgen ist die Spielwiese wieder da.' }),
    button('Elternbereich', () => route('eltern'), { icon: 'eltern' }),
  ]));
}

function appApi() {
  return {
    sprich: text => audio.sprich(benenne(text, weltVon(state.settings))), ton: name => audio.ton(name), note: (midi, duration) => audio.note(midi, duration),
    schweig: () => audio.stop(), schlag: (art, wann, hoehe) => audio.schlag(art, wann, hoehe), tonuhr: () => audio.uhr(), tonkontext: () => audio.kontext(), sprechdauer: text => dauer(benenne(text, weltVon(state.settings))),
    zurueck: () => route('wiese'),
    /** Die neuesten fertigen Bilder, das jüngste zuletzt. */
    bilder: async (hoechstens = 40, seite = 512) => {
      const saved = (await speichern.alle('bilder')).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)).slice(-hoechstens);
      // Ein beschädigtes Bild darf die anderen nicht mitreißen.
      const fertig = await Promise.allSettled(saved.map(async item => {
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = seite;
        const img = new Image(); img.src = item.data;
        await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = () => reject(new Error(`Bild ${item.name} konnte nicht geladen werden.`)); });
        canvas.getContext('2d').drawImage(img, 0, 0, seite, seite);
        return { id: item.id, name: item.name, data: item.data, canvas, art: item.art || 'hüpft' };
      }));
      return fertig.flatMap(f => { if (f.status === 'fulfilled') return [f.value]; console.error(f.reason); return []; });
    },
    speichereFrisur: async object => { const clean = { id: object.id || `frisur-${Date.now()}`, name: String(object.name || 'Frisur'), data: object.data }; await speichern.setzen('frisuren', clean); return clean; },
    frisuren: () => speichern.alle('frisuren'),
    reduziert: matchMedia('(prefers-reduced-motion: reduce)').matches,
    motive: state.motive,
    mischung: async () => [...state.motive, ...(await import('./motive-alle.js')).tagesmix(18, 1)],
    settings: state.settings,
    aktuell: state.current,
    option: state.option,
    route,
    setCurrent: motiv => { state.current = motiv; },
    async fortschritt(id) { return speichern.holen('fortschritt', id); },
    fortschritte: () => speichern.alle('fortschritt'),
    async speichereFortschritt(id, farben, reihe = []) { await speichern.setzen('fortschritt', { id, farben: Array.from(farben), reihe, updatedAt: Date.now() }); },
    werke: anfang => speichern.alle('werke', anfang),
    async speichereWerk(w) { const x = { ...w, zeit: Date.now() }; await speichern.setzen('werke', x); return x; },
    entferneWerk: id => speichern.entfernen('werke', id),
    vorlagen: async () => (await speichern.alle('vorlagen')).sort((a, b) => b.zeit - a.zeit),
    async speichereVorlage(motiv) { const m = { ...motivPruefen(motiv), zeit: Date.now() }; await speichern.setzen('vorlagen', m); return m; },
    async entferneVorlage(id) { await speichern.entfernen('vorlagen', id); await speichern.entfernen('fortschritt', id); },
    bildIds: () => speichern.schluessel('bilder'),
    /** Stufe einer Fähigkeit; ohne Übung beginnt sie je nach Alter. */
    stufe(koennen, hoechste = 4) { const s = state.settings.lernweg?.[koennen]; return s ? Math.min(hoechste, s.stufe || 0) : startstufe(state.settings.alter, hoechste, koennen); },
    /** Meldet eine gelöste Aufgabe. Erst nach mehreren Aufgaben ohne Hilfe wird es schwerer. */
    async geuebt(koennen, ergebnis, hoechste = 4) { const r = bewerte(state.settings.lernweg?.[koennen] || { stufe: startstufe(state.settings.alter, hoechste, koennen) }, ergebnis, hoechste); state.settings.lernweg = { ...state.settings.lernweg, [koennen]: r.stand }; if (r.stern) await this.stern(); else await saveSettings(); return r; },
    async stern() { const vorher = state.settings.sterne || 0, n = sternDazu(vorher); state.settings.sterne = n.sterne; if (n.geschenk) state.settings.geschenke = (state.settings.geschenke || 0) + 1; await saveSettings(); void feiere(api, { vorher }); },
    /** Geschenke warten auf einen ruhigen Moment, damit sie keine Aufgabe unterbrechen. */
    geschenkZeigen() { if (!state.settings.geschenke) return; state.settings.geschenke--; const s = naechster(state.settings.schaetze || []); if (s) state.settings.schaetze = [...(state.settings.schaetze || []), s[0]]; else state.settings.gemalt = Math.min(9, (state.settings.gemalt || 0) + 3); void saveSettings().catch(error => console.error('Das Geschenk konnte nicht gespeichert werden.', error)); void feiere(api, { vorher: 5, geschenk: true, dazu: s }); },
    /** Zählt jedes fertige Spiel: nach je drei schlüpft auf der Wiese ein Tierchen. */
    async bildGemalt() { state.gezaehlt = routeVersion; if (gast) gast.fertig++; state.settings.gemalt = Math.min(9, (state.settings.gemalt || 0) + 1); await saveSettings(); },
    async schluepfen() { const { themenbilder } = await import('./motive-alle.js'), alle = themenbilder('tiere', 1), da = new Set(state.settings.tierchen), frei = alle.filter(m => !da.has(m.id)), L = frei.length ? frei : alle, m = L[Math.floor(Math.random() * L.length)]; state.settings.tierchen = [...state.settings.tierchen, m.id]; state.settings.gemalt = Math.max(0, (state.settings.gemalt || 0) - 3); await saveSettings(); return m; },
    async tierchen() { if (!state.settings.tierchen.length) return []; const { motivNachId } = await import('./motive-alle.js'); const L = state.settings.tierchen.slice(); for (let i = L.length - 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L.slice(-8).map(motivNachId).filter(Boolean); },
    async speichereBild(canvas, meta = {}) {
      const item = { id: meta.id || `bild-${Date.now()}`, name: String(meta.name || 'Mein Bild'), art: meta.art || 'hüpft', data: canvas.toDataURL('image/png'), createdAt: Date.now() };
      await speichern.setzen('bilder', item); await speichern.entfernen('fortschritt', item.id); return item;
    },
    async entferneBild(id) { await speichern.entfernen('bilder', id); await speichern.entfernen('fortschritt', id); },
    async gate(text) { return gate(text); },
    async checkTime() { checkTime(); return state.limitReached; },
    async aufgabeFertig() { state.elapsed = dailyMinute(); state.started = Date.now(); state.settings.dayKey = state.day; state.settings.elapsedMinutes = state.elapsed; if (state.gezaehlt !== routeVersion) await this.bildGemalt(); else await saveSettings(); checkTime(); if (state.limitReached && state.letzteAufgabe === routeVersion) return sunset(); state.letzteAufgabe = routeVersion; },
    async settingsSpeichern() { state.settings.dayKey = dayKey(); state.settings.elapsedMinutes = dailyMinute(); state.elapsed = state.settings.elapsedMinutes; state.started = Date.now(); await saveSettings(); checkTime(); if (!state.limitReached) { state.verabschiedet = false; state.gewarnt = false; } },
    async exportSicherung() { return speichern.exportieren(state.settings); },
    async importSicherung(data) {
      const daten = pruefeSicherung(data); state.settings.dayKey = state.day; state.settings.elapsedMinutes = dailyMinute(); const neu = daten.stand ? uebernimm(state.settings, daten.stand) : null;
      await speichern.importieren(daten, neu); if (neu) { Object.assign(state.settings, neu); spielzeitHolen(); } return daten;
    },
    async allesLoeschen() { await speichern.allesLoeschen(); const { elapsedMinutes, dayKey: tag, alter } = state.settings; Object.assign(state.settings, structuredClone(KINDFELDER), { elapsedMinutes, dayKey: tag, alter, kinder: [], kind: '' }); await saveSettings(); },
    heute: () => dayKey(),
    async kindDazu(k) { const id = neuesKind(state.settings, k); await saveSettings(); return id; },
    async kindWeg(id) { state.settings.elapsedMinutes = dailyMinute(); entferneKind(state.settings, id); spielzeitHolen(); await saveSettings(); },
    /** Wechselt das Kind; Spielzeit, Lernstand, Sterne und Schätze gehören zum Kind. */
    async kindWechseln(id) { state.settings.elapsedMinutes = dailyMinute(); state.settings.dayKey = state.day; if (!wechsle(state.settings, id)) return; spielzeitHolen(); wachse(state.settings, state.day); await saveSettings(); },
    async aktualisiereBilder() { return this.bilder(); },
    async setRouteOption(value) { state.option = value; },
    routeName: () => state.active, kleide,
  };
}
function spielzeitHolen() { state.day = dayKey(); state.elapsed = state.settings.dayKey === state.day ? Math.max(0, Number(state.settings.elapsedMinutes) || 0) : 0; state.settings.dayKey = state.day; state.settings.elapsedMinutes = state.elapsed; state.started = Date.now(); state.gewarnt = state.verabschiedet = false; checkTime(); }
const api = appApi();
Object.defineProperties(api, {
  aktuell: { get: () => state.current },
  option: { get: () => state.option },
});

const CORE = {
  wiese: './ansichten/wiese.js', auswahl: './ansichten/auswahl.js', malen: './ansichten/malen.js', foto: './ansichten/foto.js',
  wesen: './ansichten/wesen.js', zahlenspur: './ansichten/zahlenspur.js', musik: './ansichten/musik.js',
  memory: './ansichten/memory.js', schaetze: './ansichten/schaetze.js', ideen: './ansichten/ideen.js', eltern: './ansichten/eltern.js',
};
const GAMES = { singen: './spiele/singen.js', kino: './spiele/kino.js', geschichten: './spiele/geschichten.js', trickfilm: './spiele/trickfilm.js', haus: './spiele/haus.js', beat: './spiele/beat.js', minigolf: './spiele/minigolf.js', weg: './spiele/strasse.js', puzzle: './spiele/puzzle.js', friseur: './spiele/friseur.js', ausmalen: './spiele/ausmalen.js', bauen: './spiele/bauen.js', zug: './spiele/zug.js', lernen: './spiele/lernen.js', denken: './spiele/denken.js', helfen: './spiele/helfen.js', tanzen: './spiele/tanzen.js', anziehen: './spiele/anziehen.js', haustier: './spiele/haustier.js', zeichnen: './spiele/zeichnen.js', buchstaben: './spiele/buchstaben.js', rennen: './spiele/rennen.js', sticker: './spiele/sticker.js', robo: './spiele/robo.js', figuren: './spiele/figuren.js', computer: './spiele/rechner.js', tasten: './spiele/rechner.js', maus: './spiele/rechner.js', lampen: './spiele/rechner.js', kugelbahn: './spiele/kugelbahn.js', bruecke: './spiele/bruecke.js', technik: './spiele/technik.js', labor: './spiele/labor.js', natur: './spiele/natur.js', weltall: './spiele/weltall.js', ausflug: './spiele/ausflug.js' };
const RUHIG = ['wiese', 'schaetze', 'robo'];

let abschiedUhr = 0;
async function route(name, option) {
  const version = ++routeVersion; verlasse(); kleide();
  const pendingGate = cancelGate; cancelGate = null; pendingGate?.();
  routeAbort?.abort(); routeAbort = null;
  if (option !== undefined) state.option = option;
  if (state.cleanup) { try { state.cleanup(); } catch (error) { console.error('Ansicht konnte nicht aufgeräumt werden.', error); } state.cleanup = null; }
  if (name === 'eltern' && !(await gate('Elternbereich öffnen'))) { if (version === routeVersion) return route('wiese'); return; }
  if (version !== routeVersion) return;
  if (name === 'foto') {
    if (!state.settings.kamera) return note('Fotos sind im Elternbereich ausgeschaltet.');
  }
  // Nach der Spielzeit darf das Kind noch einmal auf die Wiese schauen, bevor die Sonne untergeht.
  clearTimeout(abschiedUhr);
  if (state.limitReached && name !== 'eltern') {
    if (state.verabschiedet) return sunset();
    name = 'wiese'; state.verabschiedet = true; abschiedUhr = setTimeout(() => { if (state.active === 'wiese') sunset(); }, 10000);
  }
  const path = CORE[name] || GAMES[name];
  if (!path) return note('Diese Seite gibt es hier nicht.');
  const controller = new AbortController(), slot = document.createElement('div');
  slot.dataset.routeRoot = ''; slot.routeSignal = controller.signal; slot.style.cssText = 'display:flex;flex:1;min-height:0;width:100%;'; routeAbort = controller;
  root.replaceChildren(element('p', { class: 'ladehinweis', text: 'Einen Augenblick …' }));
  try {
    const module = await import(path);
    if (version !== routeVersion) { controller.abort(); return; }
    root.replaceChildren(slot); state.active = name; betritt(name);
    const viewApi = Object.create(api), routeOption = state.option;
    Object.defineProperties(viewApi, { option: { value: routeOption }, signal: { value: controller.signal } });
    viewApi.setRouteOption = value => { if (version === routeVersion) state.option = value; };
    viewApi.setCurrent = motiv => { if (version === routeVersion) state.current = motiv; };
    const cleanup = await module.start(slot, viewApi);
    if (version !== routeVersion) { try { if (typeof cleanup === 'function') cleanup(); } finally { controller.abort(); } return; }
    state.cleanup = typeof cleanup === 'function' ? cleanup : null;
    if (name !== 'wiese' && name !== 'eltern') { try { const { hilfeAnhaengen } = await import('./spiele/hilfe.js'); if (version === routeVersion) hilfeAnhaengen(slot, name, viewApi, (state.settings.nutzung?.[name]?.mal || 0) < 1); } catch (fehler) { console.error('Die Hilfe konnte nicht geladen werden.', fehler); } if (version !== routeVersion) return; }
    if (RUHIG.includes(name) && state.settings.geschenke && !state.limitReached) setTimeout(() => { if (version === routeVersion) api.geschenkZeigen(); }, 500);
  } catch (error) {
    if (version !== routeVersion) { controller.abort(); return; }
    controller.abort();
    if (GAMES[name] && (error?.code === 'ERR_MODULE_NOT_FOUND' || /Failed to fetch|Importing a module script failed|404/.test(error?.message || ''))) {
      root.replaceChildren(element('section', { class: 'hinweisbox', 'data-screen': 'fehlendes-spiel' }, [
        element('div', { class: 'knopf-bild', html: icon(name === 'weg' ? 'weg' : name, 76) }),
        element('h2', { text: 'Das Spiel kommt bald' }),
        element('p', { text: 'Dieses Spiel wird gerade vorbereitet. Deine Bilder bleiben hier.' }),
        button('Zur Spielwiese', () => route('wiese'), { icon: 'zurueck' }),
      ]));
      state.active = 'fehlendes-spiel';
    } else {
      console.error(`Ansicht ${name} konnte nicht geöffnet werden.`, error);
      root.replaceChildren(element('section', { class: 'hinweisbox' }, [element('h2', { text: 'Diese Seite konnte nicht geöffnet werden' }), element('p', { text: error.message || 'Bitte versuche es noch einmal.' }), button('Zur Spielwiese', () => route('wiese'))]));
    }
  }
}
function note(message) {
  audio.sprich(message);
  root.replaceChildren(element('section', { class: 'hinweisbox' }, [element('h2', { text: 'Noch nicht möglich' }), element('p', { text: message }), button('Zur Spielwiese', () => route('wiese'), { icon: 'zurueck' })]));
}

/** Elternsperre ohne Rechnen: eine Frage, die man nur beantworten kann, wenn man lesen kann. Sie wird nie vorgelesen. */
const LESEFRAGEN = [['Welches Wort ist ein Werkzeug?', ['Hammer', 'Hummer', 'Kammer', 'Sommer']], ['Welches Wort ist ein Monat?', ['März', 'Herz', 'Scherz', 'Nerz']], ['Welches Wort ist ein Möbelstück?', ['Tisch', 'Fisch', 'frisch', 'Gischt']], ['Welches Wort ist ein Getränk?', ['Kaffee', 'Kassa', 'Karree', 'Kanister']], ['Welches Wort ist ein Beruf?', ['Bäcker', 'Becher', 'Wecker', 'lecker']]];
function gate(reason) {
  return new Promise(resolve => {
    const [frage, worte] = LESEFRAGEN[Math.floor(Math.random() * LESEFRAGEN.length)], box = element('section', { class: 'hinweisbox', role: 'dialog', 'aria-modal': 'true' }), reihe = element('div', { class: 'aktionsreihe lesesperre' });
    const done = value => { box.remove(); if (cancelGate === abbrechen) cancelGate = null; resolve(value); }, abbrechen = () => done(false); cancelGate = abbrechen;
    for (const wort of [...worte].sort(() => Math.random() - 0.5)) { const b = button(wort, () => done(wort === worte[0]), { class: 'mini-knopf' }); if (wort === worte[0]) b.dataset.antwort = '1'; reihe.append(b); }
    box.append(element('h2', { text: 'Für Erwachsene' }), element('p', { text: `${reason}. ${frage}` }), reihe, button('Zurück', () => done(false), { icon: 'zurueck' })); root.replaceChildren(box);
  });
}
window.__kidsapp = { api, route, state }; sessionStorage.removeItem('ladeversuch');
if ('serviceWorker' in navigator && !new URLSearchParams(location.search).has('selbsttest')) {
  // Das Ladesignal kann hier längst vorbei sein, deshalb erst nachsehen.
  const offline = () => navigator.serviceWorker.register('./sw.js').catch(error => console.error('Offline-Cache konnte nicht eingerichtet werden.', error));
  // Die Erzählstimme lädt nach dem Start im Hintergrund weiter, bis alle Pakete auf dem Gerät liegen.
  const stimme = () => navigator.serviceWorker.ready.then(r => r.active?.postMessage('stimme')).catch(error => console.warn('Die Erzählstimme konnte nicht vorgeladen werden.', error)); setTimeout(stimme, 4000); navigator.serviceWorker.addEventListener('controllerchange', () => setTimeout(stimme, 1500));
  if (document.readyState === 'complete') void offline(); else addEventListener('load', offline, { once: true });
}
checkTime(); state.verabschiedet = state.limitReached;
await route('wiese');
let lastSavedMinute = state.elapsed, spielzeitTimer = 0;
function spielzeitTick() {
  spielzeitTimer = 0; if (document.hidden) return;
  const minute = dailyMinute(); checkTime();
  if (minute !== lastSavedMinute) { lastSavedMinute = minute; state.settings.dayKey = state.day; state.settings.elapsedMinutes = minute; state.elapsed = minute; state.started = Date.now(); void saveSettings().catch(error => console.error('Spielzeit konnte nicht gespeichert werden.', error)); }
  if (state.limitReached && state.active === 'wiese' && !state.verabschiedet) { state.verabschiedet = true; audio.sprich('Die Sonne geht jetzt schlafen. Sag deinen Tieren gute Nacht!'); clearTimeout(abschiedUhr); abschiedUhr = setTimeout(() => { if (state.active === 'wiese') sunset(); }, 10000); }
  if (state.settings.minuten > 0 && !state.gewarnt && state.settings.minuten - minute <= 2 && !state.limitReached && !['eltern', 'wiese'].includes(state.active)) { state.gewarnt = true; audio.sprich('Die Sonne wird langsam müde. Mach das noch in Ruhe fertig.'); }
  if (!document.hidden) spielzeitTimer = setTimeout(spielzeitTick, 15000);
}
document.addEventListener('visibilitychange', () => {
  clearTimeout(spielzeitTimer); spielzeitTimer = 0;
  if (document.hidden) { pausiert(); audio.pause(); } else { if (gast && !gast.seit) gast.seit = Date.now(); audio.resume(); spielzeitTick(); }
});
spielzeitTimer = setTimeout(spielzeitTick, 15000);
if (new URLSearchParams(location.search).has('selbsttest')) {
  try { const selftest = await import('./selbsttest.js'); await selftest.run(api); }
  catch (error) { const result = document.querySelector('#selbsttest-ergebnis'); result.hidden = false; result.dataset.status = 'error'; result.textContent = `FEHLER: ${error.message}`; console.error('Selbsttest fehlgeschlagen.', error); }
}
