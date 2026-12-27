// Freies Ausmalen: Strichzeichnungen mit Pinsel, Kreide, Glitzer, Mustern, Stempeln und Zauberpinsel.
import { FORM } from '../ausmal-bilder.js';
import { stil, el, bildknopf, ICON, leinwand, kasten, kreis, animieren } from './buehne.js';
export const B = 1024, H = 768;
export const THEMEN = [
  ['wiese', 'Tiere', ['dog', 'cat', 'rabbit', 'horse', 'hedgehog', 'cow', 'pig', 'rooster', 'snail', 'butterfly', 'squirrel'], ['tulip', 'sunflower', 'blossom', 'mushroom', 'deciduous-tree']],
  ['meer', 'Meer', ['dolphin', 'octopus', 'tropical-fish', 'turtle', 'spouting-whale', 'crab', 'seal', 'shark'], ['coral', 'spiral-shell', 'fish', 'star', 'coral']],
  ['safari', 'Safari', ['lion', 'elephant', 'giraffe', 'zebra', 'monkey', 'parrot', 'tiger', 'crocodile', 'kangaroo', 'sloth'], ['palm-tree', 'cactus', 'palm-tree', 'blossom', 'cactus']],
  ['zauber', 'Zauberwelt', ['unicorn', 'dragon', 'castle', 't-rex', 'sauropod', 'phoenix-bird', 'crown', 'carousel-horse'], ['star', 'mushroom', 'red-heart', 'blossom', 'star']],
  ['strasse', 'Fahrzeuge', ['fire-engine', 'tractor', 'racing-car', 'locomotive', 'helicopter', 'bus', 'police-car', 'airplane', 'sailboat'], ['house-with-garden', 'deciduous-tree', 'evergreen-tree', 'blossom', 'house-with-garden']],
  ['all', 'Weltall', ['rocket', 'robot', 'alien', 'flying-saucer', 'ringed-planet', 'satellite', 'shooting-star'], ['star', 'ringed-planet', 'star', 'shooting-star', 'star']],
  ['fest', 'Fest', ['birthday-cake', 'ice-cream', 'cupcake', 'christmas-tree', 'snowman', 'wrapped-gift', 'jack-o-lantern', 'teddy-bear', 'hatching-chick', 'bouquet', 'strawberry', 'pineapple', 'hamburger', 'watermelon'], ['balloon', 'candy', 'lollipop', 'balloon', 'red-heart']],
];
const NAME = { dog: 'Hund', cat: 'Katze', rabbit: 'Hase', horse: 'Pferd', hedgehog: 'Igel', cow: 'Kuh', pig: 'Schwein', rooster: 'Hahn', snail: 'Schnecke', butterfly: 'Schmetterling', squirrel: 'Eichhörnchen', dolphin: 'Delfin', octopus: 'Oktopus', 'tropical-fish': 'Tropenfisch', turtle: 'Schildkröte', 'spouting-whale': 'Wal', crab: 'Krabbe', seal: 'Robbe', shark: 'Hai', lion: 'Löwe', elephant: 'Elefant', giraffe: 'Giraffe', zebra: 'Zebra', monkey: 'Affe', parrot: 'Papagei', tiger: 'Tiger', crocodile: 'Krokodil', kangaroo: 'Känguru', sloth: 'Faultier', unicorn: 'Einhorn', dragon: 'Drache', castle: 'Schloss', 't-rex': 'Dino', sauropod: 'Langhals', 'phoenix-bird': 'Feuervogel', crown: 'Krone', 'carousel-horse': 'Karussellpferd', 'fire-engine': 'Feuerwehr', tractor: 'Traktor', 'racing-car': 'Rennauto', locomotive: 'Lokomotive', helicopter: 'Hubschrauber', bus: 'Bus', 'police-car': 'Polizeiauto', airplane: 'Flugzeug', sailboat: 'Segelboot', rocket: 'Rakete', robot: 'Roboter', alien: 'Alien', 'flying-saucer': 'Ufo', 'ringed-planet': 'Planet', satellite: 'Satellit', 'shooting-star': 'Sternschnuppe', 'birthday-cake': 'Torte', 'ice-cream': 'Eis', cupcake: 'Muffin', 'christmas-tree': 'Christbaum', snowman: 'Schneemann', 'wrapped-gift': 'Geschenk', 'jack-o-lantern': 'Kürbis', 'teddy-bear': 'Teddy', 'hatching-chick': 'Küken', bouquet: 'Blumenstrauß', strawberry: 'Erdbeere', pineapple: 'Ananas', hamburger: 'Burger', watermelon: 'Wassermelone' };
const ART = { fliegt: ['butterfly', 'parrot', 'phoenix-bird', 'helicopter', 'airplane', 'rocket', 'flying-saucer', 'ringed-planet', 'satellite', 'shooting-star'], schwimmt: ['dolphin', 'octopus', 'tropical-fish', 'turtle', 'spouting-whale', 'seal', 'shark', 'crocodile', 'sailboat'], faehrt: ['fire-engine', 'tractor', 'racing-car', 'locomotive', 'bus', 'police-car'] };
export const SEITEN = THEMEN.flatMap(([thema, , haupt, deko]) => haupt.map((form, i) => ({ id: `ausmal-${form}`, form, thema, deko, i, name: NAME[form], art: Object.keys(ART).find(a => ART[a].includes(form)) || 'huepft' })));

/* Zeichnung bauen: gleiche Szene einmal als Kontur, einmal in Farbe (für den Zauberpinsel). */
const hell = h => { h = h.length === 4 ? [...h.slice(1)].map(c => c + c).join('') : h.slice(1); return 0.3 * parseInt(h.slice(0, 2), 16) + 0.59 * parseInt(h.slice(2, 4), 16) + 0.11 * parseInt(h.slice(4, 6), 16); };
const kontur = s => s.replace(/fill="(?!none)([^"]+)"/g, (_, f) => `fill="${/^#/.test(f) && hell(f) < 48 ? '#2b2b2b' : '#fff'}"`);
function teil(form, x, y, g, farbig) { const k = g / 32; return `<g transform="translate(${x - g / 2} ${y - g / 2}) scale(${k})" ${farbig ? '' : `stroke="#2b2b2b" stroke-width="${(g > 300 ? 5 : 4) / k}" stroke-linejoin="round"`}>${farbig ? FORM[form] : kontur(FORM[form])}</g>`; }
const FARBEN = { wiese: ['#bfe9fb', '#9bd96f', '#7cc454'], meer: ['#7fd3f2', '#4bb4e0', '#f0d58c'], safari: ['#ffe3a1', '#e9c46a', '#d9a94a'], zauber: ['#e4d1fb', '#bfe6a8', '#9bd58a'], strasse: ['#bfe9fb', '#9bd96f', '#8b97a1'], all: ['#38347a', '#4a4594', '#8f8bc9'], fest: ['#ffe0ec', '#ffd08a', '#ffb95e'] };
export function szene(s, farbig) {
  const [a, b, c] = farbig ? FARBEN[s.thema] : ['#fff', '#fff', '#fff'], st = farbig ? '' : 'stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round"', T = (f, x, y, g) => teil(f, x, y, g, farbig), d = k => s.deko[(s.i + k) % s.deko.length];
  let t = `<rect width="${B}" height="${H}" fill="${a}"/>`;
  const wolke = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-70 25a28 28 0 0 1 8-55a42 42 0 0 1 78-12a32 32 0 0 1 52 28a22 22 0 0 1-4 39z" fill="#fff" ${st}/>`, sonne = `<circle cx="900" cy="105" r="58" fill="${farbig ? '#ffd23e' : '#fff'}" ${st}/>`;
  if (s.thema === 'all') { for (const [x, y, r] of [[120, 560, 60], [905, 600, 85], [840, 130, 45]]) t += `<circle cx="${x}" cy="${y}" r="${r}" fill="${b}" ${st}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.25}" fill="${c}" ${st}/><circle cx="${x + r * 0.35}" cy="${y + r * 0.3}" r="${r * 0.18}" fill="${c}" ${st}/>`; t += T(d(0), 140, 150, 130) + T(d(1), 910, 340, 130) + T(d(2), 130, 370, 100); }
  else if (s.thema === 'meer') { t += `<path d="M-10 90Q60 40 130 90T270 90T410 90T550 90T690 90T830 90T970 90T1110 90V780H-10z" fill="${b}" ${st}/><path d="M-10 660Q260 590 520 660T1040 640V780H-10z" fill="${c}" ${st}/>`; for (const [x, y, r] of [[170, 260, 24], [215, 200, 15], [850, 220, 28], [900, 290, 16]]) t += `<circle cx="${x}" cy="${y}" r="${r}" fill="${farbig ? '#c9f0fb' : '#fff'}" ${st}/>`; t += T(d(0), 120, 620, 190) + T(d(1), 910, 640, 160) + T(d(2), 890, 440, 120); }
  else if (s.thema === 'fest') { t += `<path d="M-10 60Q150 150 320 60T650 60T1040 60" fill="none" stroke="#2b2b2b" stroke-width="4"/>`; for (let i = 0; i < 9; i++) t += `<path d="M${30 + i * 112} ${80 + (i % 3 === 1 ? 24 : 0)}l60 0l-30 62z" fill="${farbig ? ['#ff6b8b', '#ffd23e', '#5cc8e8', '#8bd17c'][i % 4] : '#fff'}" ${st}/>`; t += `<path d="M-10 640H1040V780H-10z" fill="${b}" ${st}/>` + T(d(0), 120, 330, 190) + T(d(1), 905, 320, 180) + T(d(2), 110, 630, 130) + T(d(3), 915, 620, 140); }
  else { t += sonne + wolke(170, 130, 1.1) + wolke(640, 80, 0.8) + `<path d="M-10 480Q230 380 500 470T1040 430V780H-10z" fill="${b}" ${st}/>`; if (s.thema === 'strasse') t += `<path d="M-10 610H1040V730H-10z" fill="${c}" ${st}/>` + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${30 + i * 180}" y="662" width="90" height="16" fill="${farbig ? '#fff' : '#fff'}" ${st}/>`).join(''); else t += `<path d="M-10 640Q300 560 620 640T1040 610V780H-10z" fill="${c}" ${st}/>`; t += T(d(0), 110, 440, 210) + T(d(1), 915, 430, 200) + (s.thema === 'strasse' ? '' : T(d(2), 150, 660, 130) + T(d(3), 890, 670, 130)); }
  return svg(t + T(s.form, B / 2, H / 2 + 20, 560));
}
const svg = t => `<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${H}" viewBox="0 0 ${B} ${H}">${t}</svg>`;
export const adresse = t => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(t)}`;
async function bild(q) { const i = new Image(); i.src = q; await i.decode(); return i; }
const flaeche = (b = B, h = H) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };

const PALETTE = ['#ff3b30', '#ff8a1f', '#ffd21a', '#8fd43a', '#2fa84f', '#2fc4c0', '#54b9f5', '#2b62d9', '#8a45d6', '#ff6fb5', '#f8c9a0', '#9a5b2e', '#8f9aa3', '#26262b', '#ffffff'];
const WERK = [
  ['pinsel', 'Pinsel', '<path d="M42 5L24 27l-5-5z" fill="#ffb35c" stroke="#8a5a2c" stroke-width="2"/><path d="M19 23l6 6c1 8-7 14-19 13 6-4 4-15 13-19z" fill="#ff6b52"/>'],
  ['kreide', 'Kreide', '<rect x="17" y="3" width="15" height="42" rx="5" fill="#54b9f5" transform="rotate(35 24 24)"/><path d="M4 42q8-6 14 0t14-1" stroke="#54b9f5" stroke-width="5" stroke-dasharray="3 3" fill="none"/>'],
  ['glitzer', 'Glitzer', '<path d="M20 6l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill="#ffd21a"/><path d="M37 26l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ff6fb5"/><circle cx="38" cy="10" r="4" fill="#54b9f5"/>'],
  ['muster', 'Muster', '<rect x="4" y="4" width="40" height="40" rx="10" fill="#8a45d6"/><g fill="#fff"><circle cx="14" cy="14" r="4"/><circle cx="30" cy="14" r="4"/><circle cx="22" cy="25" r="4"/><circle cx="37" cy="26" r="4"/><circle cx="14" cy="36" r="4"/><circle cx="30" cy="37" r="4"/></g>'],
  ['eimer', 'Farbeimer', '<path d="M8 20l18-12 14 18-17 13z" fill="#3f9bea"/><path d="M8 20l18-12 5 6-18 13z" fill="#ff6b52"/><path d="M41 28c4 6 4 12 0 12s-4-6 0-12z" fill="#ff6b52"/>'],
  ['stempel', 'Stempel', '<path d="M17 6h14l-3 16h11v12H9V22h11z" fill="#c77a3e"/><rect x="7" y="37" width="34" height="6" rx="3" fill="#ff6b52"/>'],
  ['zauber', 'Zauberpinsel', '<path d="M8 42L30 18" stroke="#4b2a86" stroke-width="7" stroke-linecap="round"/><path d="M34 3l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffd21a"/><circle cx="12" cy="14" r="4" fill="#ff6fb5"/><circle cx="40" cy="36" r="4" fill="#54b9f5"/>'],
  ['radierer', 'Radierer', '<path d="M6 30L26 8l16 13-20 22H14z" fill="#ff9dbb"/><path d="M6 30l8-9 16 13-8 9h-8z" fill="#fff" stroke="#c9d3d8" stroke-width="2"/>'],
];
const MUSTER = ['punkte', 'streifen', 'herzen', 'sterne', 'karo'], STEMPEL = ['star', 'red-heart', 'blossom', 'butterfly', 'tulip', 'snowflake', 'candy', 'strawberry', 'balloon', 'mushroom'];
const herz = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r); g.fill(); };
const stern = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };

export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); const wahl = api.option?.startsWith?.('ausmal-') ? SEITEN.find(s => s.id === api.option) : null; await api.setRouteOption(null); return wahl ? malen(wurzel, api, wahl) : aussuchen(wurzel, api);
}
const vorschau = s => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${B} ${H}"><rect width="${B}" height="${H}" fill="#fffdf8"/><ellipse cx="512" cy="410" rx="430" ry="320" fill="${FARBEN[s.thema][0]}"/><ellipse cx="512" cy="690" rx="400" ry="46" fill="${FARBEN[s.thema][1]}"/>${teil(s.form, 512, 384, 610, false)}</svg>`;
let fach = 'wiese';
async function aussuchen(wurzel, api) {
  const spiel = el('section', 'sb-spiel sb-atelier', wurzel), kopf = el('div', 'sb-kopfzeile', spiel); spiel.dataset.screen = 'ausmalen'; bildknopf(kopf, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese'));
  const faecher = el('nav', 'sb-faecher', kopf), blatt = el('div', 'sb-blatt', spiel), reihe = el('div', 'sb-karten sb-malblaetter', blatt); let stand = new Map(); try { stand = new Map((await api.werke()).map(w => [w.id, w])); } catch (f) { console.error('Ausmalbilder konnten nicht geladen werden.', f); }
  for (const [id, name, haupt] of THEMEN) { const b = el('button', 'sb-fach', faecher); b.type = 'button'; b.dataset.fach = id; b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${FORM[haupt[0]]}</svg>`; el('span', '', b, name); b.addEventListener('click', () => { fach = id; api.ton('tipp'); api.sprich(name); zeige(); }); }
  function zeige() {
    for (const b of faecher.children) b.setAttribute('aria-pressed', String(b.dataset.fach === fach)); reihe.replaceChildren(); blatt.scrollTop = 0;
    for (const s of SEITEN.filter(s => s.thema === fach)) { const b = el('button', 'sb-karte', reihe), i = el('img', '', b); b.type = 'button'; b.dataset.seite = s.id; b.setAttribute('aria-label', s.name); i.alt = ''; i.src = stand.get(s.id)?.klein || adresse(vorschau(s)); el('span', '', b, s.name); b.addEventListener('click', () => { api.ton('tipp'); api.route('ausmalen', s.id); }); }
  }
  zeige(); api.sprich('Was möchtest du ausmalen?'); return () => spiel.remove();
}

async function malen(wurzel, api, seite) {
  const ab = new AbortController(), O = { signal: ab.signal }; let tot = false, werk = 'pinsel', farbe = PALETTE[0], muster = 'punkte', stempel = 'star', dreckig = true, geaendert = false, funkeln = [], fertig = 0, figur = null; const zurueck = [], striche = new Map();
  const spiel = el('section', 'sb-spiel sb-blau-hell sb-ausmalen', wurzel); spiel.dataset.screen = 'ausmalblatt'; const raum = el('div', 'sb-raum', spiel), lw = leinwand(raum), g = lw.g; lw.c.setAttribute('aria-label', `Ausmalbild ${seite.name}`); lw.neu = () => { dreckig = true; };
  const leiste = el('div', 'sb-leiste', raum), werkzeuge = el('div', 'sb-unter', leiste), farben = el('div', 'sb-werk', leiste), oben = el('div', 'sb-oben', spiel);
  bildknopf(oben, 'Zurück zu den Ausmalbildern', ICON.zurueck, 'sb-rot').addEventListener('click', async () => { await merke(); api.route('ausmalen', ''); }, O); el('span', 'sb-luecke', oben); const rechts = el('div', 'sb-oben-rechts', oben), undo = bildknopf(rechts, 'Rückgängig', ICON.rueck), neu = bildknopf(rechts, 'Neu anfangen', ICON.neu), los = bildknopf(rechts, 'Fertig', ICON.los, 'sb-gruen');
  // Ebenen: Farbe des Kindes, Konturen, fertiges Vorbild für den Zauberpinsel, Maske der berührten Fläche.
  const mal = flaeche(), m = mal.getContext('2d', { willReadFrequently: true }), linien = flaeche(), l = linien.getContext('2d', { willReadFrequently: true }), maske = flaeche(), k = maske.getContext('2d'), notiz = flaeche(), q = notiz.getContext('2d');
  const [kon, vorbild, umriss] = await Promise.all([szene(seite, false), szene(seite, true), svg(teil(seite.form, B / 2, H / 2 + 20, 560, true))].map(t => bild(adresse(t)))); if (tot) return () => {};
  l.drawImage(kon, 0, 0); const P = l.getImageData(0, 0, B, H), wand = new Uint8Array(B * H); for (let i = 0; i < wand.length; i++) { const h = P.data[i * 4]; wand[i] = h < 150 ? 1 : 0; P.data[i * 4] = P.data[i * 4 + 1] = P.data[i * 4 + 2] = 43; P.data[i * 4 + 3] = 255 - h; } l.putImageData(P, 0, 0);
  const alt = (await api.werke().catch(() => [])).find(w => w.id === seite.id); if (alt?.daten) try { m.drawImage(await bild(alt.daten), 0, 0); } catch (f) { console.error('Angefangenes Ausmalbild ist beschädigt.', f); }

  const stoff = new Map(); // Musterkacheln je Farbe
  function fuellung(art = werk) {
    if (art === 'zauber') return m.createPattern(vorbildFlaeche, 'no-repeat'); if (art !== 'muster' && art !== 'kreide' && art !== 'glitzer') return farbe; const key = `${art}-${muster}-${farbe}`; if (stoff.has(key)) return stoff.get(key);
    const c = flaeche(64, 64), h = c.getContext('2d'), weiss = hell(farbe) > 215 ? '#ff9dbb' : '#ffffff';
    if (art === 'kreide') { const d = h.createImageData(64, 64), n = parseInt(farbe.slice(1), 16); let z = 7; for (let i = 0; i < 4096; i++) { z = (z * 1103515245 + 12345) % 2147483648; d.data.set([n >> 16, n >> 8 & 255, n & 255, z / 2147483648 < 0.3 ? 50 : 215], i * 4); } h.putImageData(d, 0, 0); }
    else { h.fillStyle = farbe; h.fillRect(0, 0, 64, 64); h.fillStyle = weiss; if (art === 'glitzer') { let z = 11; const r = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648; for (let i = 0; i < 46; i++) { h.globalAlpha = 0.35 + r() * 0.65; const x = r() * 60 + 2, y = r() * 60 + 2; if (i % 6) h.fillRect(x, y, 2.5, 2.5); else stern(h, x, y, 6); } h.globalAlpha = 1; } else if (muster === 'punkte') for (const [x, y] of [[16, 16], [48, 48]]) kreis(h, x, y, 9, weiss); else if (muster === 'streifen') for (const x of [0, 32]) h.fillRect(x, 0, 14, 64); else if (muster === 'herzen') { herz(h, 16, 16, 10); herz(h, 48, 48, 10); } else if (muster === 'sterne') { stern(h, 16, 16, 12); stern(h, 48, 48, 12); } else { h.globalAlpha = 0.55; h.fillRect(0, 0, 32, 64); h.fillRect(0, 0, 64, 32); h.globalAlpha = 1; } }
    const p = m.createPattern(c, 'repeat'); stoff.set(key, p); return p;
  }
  const vorbildFlaeche = flaeche(); vorbildFlaeche.getContext('2d').drawImage(vorbild, 0, 0);
  /** Füllt die Maske mit der Fläche zwischen den Linien; danach kann beim Malen nichts mehr über den Rand gehen. */
  function fasse(x, y) {
    x = Math.round(x); y = Math.round(y); let s = -1; for (let r = 0; r < 9 && s < 0; r++) for (let a = 0; a < 8 && s < 0; a++) { const u = Math.round(x + Math.cos(a * 0.785) * r), v = Math.round(y + Math.sin(a * 0.785) * r); if (u >= 0 && v >= 0 && u < B && v < H && !wand[v * B + u]) s = v * B + u; } if (s < 0) return false;
    const da = new Uint8Array(B * H), stapel = [s], D = k.createImageData(B, H); da[s] = 1;
    while (stapel.length) { const i = stapel.pop(), a = i % B; D.data[i * 4 + 3] = 255; if (a && !da[i - 1] && !wand[i - 1]) { da[i - 1] = 1; stapel.push(i - 1); } if (a < B - 1 && !da[i + 1] && !wand[i + 1]) { da[i + 1] = 1; stapel.push(i + 1); } if (i >= B && !da[i - B] && !wand[i - B]) { da[i - B] = 1; stapel.push(i - B); } if (i < B * (H - 1) && !da[i + B] && !wand[i + B]) { da[i + B] = 1; stapel.push(i + B); } }
    k.clearRect(0, 0, B, H); k.putImageData(D, 0, 0); k.globalCompositeOperation = 'destination-over'; for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) k.drawImage(maske, a, b); k.globalCompositeOperation = 'source-over'; return true;
  }
  function auftragen(zeichne, x, y, b, h) { x = Math.max(0, Math.floor(x)); y = Math.max(0, Math.floor(y)); b = Math.min(B - x, Math.ceil(b)); h = Math.min(H - y, Math.ceil(h)); if (b < 1 || h < 1) return; q.save(); q.clearRect(x, y, b, h); q.beginPath(); q.rect(x, y, b, h); q.clip(); zeichne(q); q.globalCompositeOperation = 'destination-in'; q.drawImage(maske, x, y, b, h, x, y, b, h); q.restore(); m.save(); if (werk === 'radierer') m.globalCompositeOperation = 'destination-out'; m.drawImage(notiz, x, y, b, h, x, y, b, h); m.restore(); dreckig = geaendert = true; }
  const dicke = () => ({ pinsel: 46, kreide: 40, glitzer: 46, muster: 56, zauber: 74, radierer: 56 })[werk];
  function ziehe(a, b) { const d = dicke(); auftragen(h => { h.strokeStyle = werk === 'radierer' ? '#000' : fuellung(); h.lineWidth = d; h.lineCap = 'round'; h.beginPath(); h.moveTo(a.x, a.y); h.lineTo(b.x + 0.01, b.y); h.stroke(); }, Math.min(a.x, b.x) - d, Math.min(a.y, b.y) - d, Math.abs(a.x - b.x) + d * 2, Math.abs(a.y - b.y) + d * 2); if (werk === 'glitzer' || werk === 'zauber') funkeln.push({ x: b.x + (Math.random() - 0.5) * 50, y: b.y + (Math.random() - 0.5) * 50, l: 1 }); }
  const stempelBild = new Map(); async function lade(f) { if (!stempelBild.has(f)) stempelBild.set(f, await bild(adresse(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 32 32">${FORM[f]}</svg>`))); return stempelBild.get(f); } STEMPEL.forEach(f => lade(f).catch(x => console.error('Stempel fehlt.', x)));

  function sichere() { const c = flaeche(); c.getContext('2d').drawImage(mal, 0, 0); zurueck.push(c); if (zurueck.length > 6) zurueck.shift(); }
  const zusammen = (hinter = '#fff') => { const c = flaeche(), h = c.getContext('2d'); if (hinter) { h.fillStyle = hinter; h.fillRect(0, 0, B, H); } h.drawImage(mal, 0, 0); h.drawImage(linien, 0, 0); return c; };
  async function merke() { if (!geaendert) return; geaendert = false; const kl = flaeche(400, 300); kl.getContext('2d').drawImage(zusammen(), 0, 0, 400, 300); try { await api.speichereWerk({ id: seite.id, name: seite.name, daten: mal.toDataURL('image/png'), klein: kl.toDataURL('image/png') }); } catch (f) { geaendert = true; console.error('Ausmalbild konnte nicht gespeichert werden.', f); api.sprich('Das Bild konnte nicht gespeichert werden. Hol bitte einen Erwachsenen.'); } }
  const lage = () => { const s = Math.min((lw.w - 24) / B, (lw.h - 24) / H); return { s, x: (lw.w - B * s) / 2, y: (lw.h - H * s) / 2 }; }, ort = e => { const p = lw.punkt(e), o = lage(); return { x: (p.x - o.x) / o.s, y: (p.y - o.y) / o.s }; };

  function zeigFarben() {
    farben.replaceChildren(); for (const b of werkzeuge.children) b.setAttribute('aria-pressed', String(b.dataset.werk === werk));
    if (werk === 'stempel') return STEMPEL.forEach(f => { const b = bildknopf(farben, f, '', 'sb-stil'); b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${FORM[f]}</svg>`; b.dataset.stempel = f; b.setAttribute('aria-pressed', String(f === stempel)); b.addEventListener('click', () => { stempel = f; api.ton('tipp'); zeigFarben(); }, O); });
    if (werk === 'zauber' || werk === 'radierer') return void el('div', 'sb-hinweisbild', farben, werk === 'zauber' ? '✨🌈✨' : '🧽');
    if (werk === 'muster') MUSTER.forEach(x => { const b = el('button', 'sb-topf sb-musterknopf', farben), c = el('canvas', '', b), merk = muster; b.type = 'button'; b.setAttribute('aria-label', `Muster ${x}`); b.setAttribute('aria-pressed', String(x === muster)); c.width = c.height = 64; muster = x; c.getContext('2d').fillStyle = fuellung('muster'); c.getContext('2d').fillRect(0, 0, 64, 64); muster = merk; b.addEventListener('click', () => { muster = x; api.ton('tipp'); zeigFarben(); }, O); });
    PALETTE.forEach(f => { const b = el('button', 'sb-topf', farben); b.type = 'button'; b.style.background = f; b.dataset.farbe = f; b.setAttribute('aria-label', `Farbe ${f}`); b.setAttribute('aria-pressed', String(f === farbe)); b.addEventListener('click', () => { farbe = f; api.ton('tipp'); zeigFarben(); }, O); });
  }
  for (const [id, name, bildchen] of WERK) { const b = bildknopf(werkzeuge, name, bildchen, 'sb-werkzeug'); b.dataset.werk = id; b.addEventListener('click', () => { werk = id; api.ton('tipp'); api.sprich(name); zeigFarben(); }, O); } zeigFarben();

  lw.c.addEventListener('pointerdown', e => {
    e.preventDefault(); if (fertig) return; const p = ort(e); if (p.x < 0 || p.y < 0 || p.x >= B || p.y >= H) return; try { lw.c.setPointerCapture(e.pointerId); } catch { /* Selbsttest */ }
    if (werk === 'stempel') { const i = stempelBild.get(stempel); if (!i) return; sichere(); m.drawImage(i, p.x - 62, p.y - 62, 124, 124); dreckig = geaendert = true; api.ton('klack'); return; }
    if (!fasse(p.x, p.y)) return; sichere(); if (werk === 'eimer') { auftragen(h => { h.fillStyle = farbe; h.fillRect(0, 0, B, H); }, 0, 0, B, H); api.ton('wasser'); return; }
    striche.set(e.pointerId, p); ziehe(p, p); }, O);
  lw.c.addEventListener('pointermove', e => { const strich = striche.get(e.pointerId); if (!strich) return; for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = ort(x); ziehe(strich, p); striche.set(e.pointerId, p); } }, O);
  for (const n of ['pointerup', 'pointercancel']) lw.c.addEventListener(n, e => striche.delete(e.pointerId), O);
  undo.addEventListener('click', () => { const c = zurueck.pop(); if (!c) return; m.clearRect(0, 0, B, H); m.drawImage(c, 0, 0); dreckig = geaendert = true; api.ton('tipp'); }, O);
  neu.addEventListener('click', () => { sichere(); m.clearRect(0, 0, B, H); dreckig = geaendert = true; api.ton('klack'); }, O);
  los.addEventListener('click', async () => {
    if (fertig) return; geaendert = true; await merke(); if (tot) return; const ganz = zusammen(), h = ganz.getContext('2d'); h.globalCompositeOperation = 'destination-in'; h.drawImage(umriss, 0, 0); figur = flaeche(512, 512); figur.getContext('2d').drawImage(ganz, B / 2 - 285, H / 2 + 20 - 285, 570, 570, 0, 0, 512, 512);
    fertig = performance.now(); leiste.hidden = rechts.hidden = true; api.ton('jubel'); api.sprich(`Wunderschön! Dein Bild ${seite.name} wird lebendig!`); try { await api.speichereBild(figur, { id: seite.id, name: seite.name, art: seite.art }); await api.bildGemalt(); } catch (f) { console.error('Bild konnte nicht auf die Wiese.', f); } if (tot) return;
    bildknopf(raum, 'Nächstes Ausmalbild', ICON.karte, 'sb-weiter sb-unten sb-ende-links').addEventListener('click', async () => { await api.aufgabeFertig(); if (!tot) api.route('ausmalen', ''); }, O); bildknopf(raum, 'Zur Spielwiese', ICON.los, 'sb-gruen sb-weiter sb-unten sb-ende-rechts').addEventListener('click', async () => { await api.aufgabeFertig(); if (!tot) api.route('wiese'); }, O);
  }, O);
  function zeichne(t) {
    if (tot || !lw.w || (!dreckig && !funkeln.length && !fertig)) return; dreckig = false; const o = lage(); g.fillStyle = '#a8e0f5'; g.fillRect(0, 0, lw.w, lw.h); kasten(g, o.x - 8, o.y - 8, B * o.s + 16, H * o.s + 16, 18, '#fff');
    g.save(); g.translate(o.x, o.y); g.scale(o.s, o.s); g.imageSmoothingQuality = 'high'; g.drawImage(mal, 0, 0); g.drawImage(linien, 0, 0); g.fillStyle = '#fff'; for (const f of funkeln) { g.globalAlpha = Math.max(0, f.l); stern(g, f.x, f.y, 16 * f.l + 4); f.l -= 0.04; } g.globalAlpha = 1; funkeln = funkeln.filter(f => f.l > 0); if (funkeln.length === 0) dreckig = false;
    if (fertig) { const z = (t - fertig) / 1000, h = api.reduziert ? 0 : Math.abs(Math.sin(z * 4)) * 70; g.fillStyle = '#a8e0f5cc'; g.fillRect(-9, -9, B + 18, H + 18); g.translate(B / 2, H / 2 - 40 - h); g.rotate(api.reduziert ? 0 : Math.sin(z * 3) * 0.08); g.drawImage(figur, -290, -290, 580, 580); } g.restore();
  }
  lw.c.blattPunkt = (x, y) => { const r = lw.c.getBoundingClientRect(), o = lage(); return [r.left + o.x + x * o.s, r.top + o.y + y * o.s]; }; lw.c.farbeBei = (x, y) => [...m.getImageData(x, y, 1, 1).data];
  const stopp = animieren(zeichne, api.signal); api.sprich(`${seite.name}! Such dir eine Farbe aus und mal los.`); const sichern = setInterval(() => { if (!document.hidden) void merke(); }, 15000);
  return () => { tot = true; clearInterval(sichern); void merke(); ab.abort(); stopp(); lw.ende(); spiel.remove(); };
}
