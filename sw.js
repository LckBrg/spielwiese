const CACHE = 'spielwiese-v29';
const CORE_FILES = [
  './', './index.html', './stil.css', './manifest.webmanifest', './package.json', './LIZENZEN.txt',
  './js/app.js', './js/spiele/folge.js', './js/kern.js', './js/lernweg.js', './js/belohnung.js', './js/empfehlung.js', './js/stand.js', './js/welt.js', './js/ansichten/kulissen.js', './js/forscher-bilder.js', './js/speicher.js', './js/ton.js', './js/stimme.js', './stimme/liste.js', './js/ui.js', './js/motive-fallback.js', './js/motive-gross.js', './js/motive-meister.js', './js/motive-szenen.js', './js/motive-meisterbilder.js', './js/motive-alle.js', './js/ausmal-bilder.js', './js/formen.js', './js/selbsttest.js',
  './js/ansichten/wiese.js', './js/ansichten/auswahl.js', './js/ansichten/malen.js', './js/ansichten/foto.js',
  './js/ansichten/wesen.js', './js/ansichten/zahlenspur.js', './js/ansichten/musik.js', './js/ansichten/memory.js', './js/ansichten/schaetze.js', './js/ansichten/ideen.js', './js/ansichten/eltern.js',
  './symbole/icon-180.png', './symbole/icon-192.png', './symbole/icon-512.png',
];
const OPTIONAL_FILES = [
  './js/motive.js',
  './js/spiele/buehne.js',
  './js/spiele/strasse.js', './js/spiele/puzzle.js', './js/spiele/friseur.js',
  './js/spiele/ausmalen.js', './js/spiele/bauen.js', './js/spiele/bauen-kern.js', './js/spiele/zug.js', './js/spiele/lernen.js', './js/spiele/denken.js', './js/spiele/denken-kern.js', './js/spiele/profi-kern.js', './js/spiele/helfen.js',
  './js/spiele/bilder.js', './js/spiele/tanzen.js', './js/spiele/anziehen.js', './js/spiele/haustier.js', './js/spiele/lebendig.js', './js/spiele/ausflug.js', './js/spiele/kulisse.js', './js/mikro.js', './js/spiele/singen.js', './js/spiele/singen-kern.js', './js/spiele/hilfe.js', './js/spiele/kino.js', './js/spiele/filme.js', './js/spiele/geschichten.js', './js/spiele/geschichten-buch.js', './js/spiele/trickfilm.js', './js/spiele/haus.js', './js/spiele/haus-moebel.js', './js/spiele/beat.js', './js/spiele/minigolf.js', './js/spiele/minigolf-kern.js', './js/spiele/zeichnen.js', './js/spiele/buchstaben.js', './js/spiele/rennen.js', './js/spiele/rennen-kern.js', './js/spiele/sticker.js', './js/spiele/coden.js', './js/spiele/coden-kern.js', './js/spiele/robo.js', './js/spiele/forschen-kern.js', './js/spiele/kugelbahn.js', './js/spiele/bruecke.js', './js/spiele/technik.js', './js/spiele/labor.js', './js/spiele/natur.js', './js/spiele/weltall.js', './js/spiele/figuren.js', './js/spiele/rechner.js',
  './js/spiele/strasse-kern.js', './js/spiele/puzzle-kern.js', './js/spiele/friseur-kern.js', './js/spiele/spiele.css',
  './hilfe/auswahl.webp', './hilfe/malen.webp', './hilfe/singen.webp', './hilfe/singen-spiel.webp', './hilfe/singen-zauber.webp', './hilfe/singen-vogel.webp', './hilfe/ausmalen.webp', './hilfe/zeichnen.webp', './hilfe/foto.webp', './hilfe/sticker-spiel.webp', './hilfe/helfen.webp', './hilfe/haustier.webp', './hilfe/friseur-spiel.webp', './hilfe/anziehen.webp', './hilfe/wesen.webp', './hilfe/ausflug.webp', './hilfe/rennen.webp', './hilfe/weg.webp', './hilfe/zug.webp', './hilfe/bauen.webp', './hilfe/puzzle.webp', './hilfe/denken.webp', './hilfe/lernen.webp', './hilfe/memory.webp', './hilfe/zahlenspur.webp', './hilfe/tanzen.webp', './hilfe/musik.webp', './hilfe/robo.webp', './hilfe/robo-spiel.webp', './hilfe/figuren.webp', './hilfe/computer.webp', './hilfe/tasten.webp', './hilfe/maus.webp', './hilfe/lampen.webp', './hilfe/kugelbahn.webp', './hilfe/bruecke.webp', './hilfe/technik.webp', './hilfe/labor.webp', './hilfe/natur.webp', './hilfe/weltall.webp', './hilfe/haus.webp', './hilfe/minigolf.webp', './hilfe/beat.webp', './hilfe/trickfilm.webp', './hilfe/kino.webp', './hilfe/geschichten.webp',
];
// Die Erzählstimme liegt in einem eigenen Speicher: Ihre Pakete tragen den Inhalt im Namen, unveränderte bleiben bei neuen Fassungen erhalten.
const STIMME = 'spielwiese-stimme', PAKET = /\/stimme\/s-[0-9a-f]+\.bin$/;
const frisch = path => fetch(new Request(path, { cache: 'no-cache' }));
let laedt = null;
async function stimmeLaden() {
  const quelle = await (await caches.open(CACHE)).match('./stimme/liste.js') || await frisch('./stimme/liste.js'), namen = [...new Set((await quelle.text()).match(/s-[0-9a-f]+\.bin/g) || [])], cache = await caches.open(STIMME), da = new Map((await cache.keys()).map(r => [new URL(r.url).pathname.split('/').pop(), r]));
  const offen = namen.filter(n => !da.has(n));
  await Promise.all([0, 1, 2].map(async () => { for (let n = offen.shift(); n; n = offen.shift()) { const r = await fetch(`./stimme/${n}`); if (r.ok) await cache.put(`./stimme/${n}`, r); } }));
  for (const [n, r] of da) if (!namen.includes(n)) await cache.delete(r);
}
const stimme = () => laedt ||= stimmeLaden().catch(error => console.info('Die Erzählstimme wird später weiter geladen.', error)).finally(() => { laedt = null; });
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE), kern = await Promise.all(CORE_FILES.map(async path => { const r = await frisch(path); if (!r.ok) throw new Error(`Datei fehlt: ${path}`); return [path, r]; }));
  for (const [path, r] of kern) await cache.put(path, r);
  const offen = [...OPTIONAL_FILES];
  await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { for (let path = offen.shift(); path; path = offen.shift()) {
    try { const r = await frisch(path); if (r.ok) await cache.put(path, r); else console.info(`Optionales Modul noch nicht vorhanden: ${path}`); }
    catch (error) { console.info(`Optionales Modul noch nicht verfügbar: ${path}`, error); }
  } }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE && key !== STIMME && key.startsWith('spielwiese-')) await caches.delete(key);
  await self.clients.claim();
})()));
// Die Seite meldet sich nach jedem Start. So geht das Laden weiter, auch wenn es beim letzten Mal unterbrochen wurde.
self.addEventListener('message', event => { if (event.data === 'stimme') event.waitUntil(stimme()); });
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(PAKET.test(new URL(request.url).pathname) ? STIMME : CACHE), found = await cache.match(request);
    if (found) return found;
    try { const response = await fetch(request); if (response.status === 200 && new URL(request.url).pathname.startsWith(new URL(self.registration.scope).pathname)) await cache.put(request, response.clone()); return response; }
    catch (error) { if (request.mode === 'navigate') return cache.match('./index.html'); throw error; }
  })());
});
