import { stil, el, bildknopf, ICON } from '../spiele/buehne.js';
import { farbNr } from '../kern.js';
import { THEMEN, themenbilder, tagesmix, motivNachId, szenen, meisterbilder } from '../motive-alle.js';
const merker = { fach: 'heute', stufe: null, alter: null };
const STUFEN = ['Leicht', 'Mittel', 'Schwer', 'Meister'];

/** Meisterbilder stehen jeden Tag andere ganz vorne, je nach Stufe mehr. */
const tagesMeister = stufe => { const L = meisterbilder(stufe), t = Math.floor(Date.now() / 864e5) * 9; return Array.from({ length: [2, 6, 12, 12][stufe] }, (_, i) => L[(t + i * 11) % L.length]); };
/** Ab „Schwer“ kommen jeden Tag vier andere Szenen dazu, bei „Mittel“ eine. */
const tagesSzenen = stufe => { const L = szenen(stufe), t = Math.floor(Date.now() / 864e5) * 5; return [0, 1, 2, 3].slice(0, [0, 1, 4, 4][stufe]).map(i => L[(t + i * 7) % L.length]); };
/** Vorschau: unbemalte Felder in Grau wie auf dem Malblatt, bemalte in Farbe. */
function vorschau(c, motiv, farben) {
  const n = motiv.rows.length, z = Math.max(4, Math.floor(200 / n)); c.width = c.height = z * n; const g = c.getContext('2d'), grau = motiv.pal.map(p => { const [r, gr, b] = [1, 3, 5].map(i => parseInt(p.hex.slice(i, i + 2), 16)), v = x => Math.round(x * 0.5 + 238 * 0.5); return `rgb(${v(r)},${v(gr)},${v(b)})`; });
  motiv.rows.forEach((r, y) => [...r].forEach((f, x) => { if (f === '.') return; const da = farben === 'ganz' ? farbNr(f) : farben?.[y * n + x]; g.fillStyle = da ? motiv.pal[da - 1].hex : grau[farbNr(f) - 1]; g.fillRect(x * z, y * z, z, z); }));
}
export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); let tot = false; if (merker.stufe === null || merker.alter !== api.settings.alter) { merker.alter = api.settings.alter; merker.stufe = api.settings.malstufe ?? { klein: 0, mittel: 1, gross: 2, profi: 3 }[api.settings.alter] ?? 1; if (api.settings.alter === 'klein') merker.fach = 'einfach'; } const spiel = el('section', 'sb-spiel sb-atelier', wurzel), kopf = el('div', 'sb-kopfzeile', spiel); spiel.dataset.screen = 'auswahl';
  bildknopf(kopf, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese')); const faecher = el('nav', 'sb-faecher', kopf); faecher.setAttribute('aria-label', 'Themen');
  const stufen = el('div', 'sb-stufen', kopf), knoepfe = STUFEN.map((name, i) => { const b = el('button', 'sb-stufe', stufen); b.type = 'button'; b.dataset.stufe = i; b.setAttribute('aria-label', name); b.title = name; for (let k = 0; k <= i; k++) el('b', '', b); b.addEventListener('click', () => { merker.stufe = api.settings.malstufe = i; void api.settingsSpeichern().catch(f => console.error('Die Malstufe konnte nicht gespeichert werden.', f)); api.ton('tipp'); api.sprich(name); zeige(); }); return b; });
  const blatt = el('div', 'sb-blatt', spiel), reihe = el('div', 'sb-karten sb-motive', blatt);
  let fertig = new Set(), fotos = [], stand = new Map(); try { fertig = new Set(await api.bildIds()); fotos = await api.vorlagen(); stand = new Map((await api.fortschritte()).filter(f => f.farben.some(Boolean)).map(f => [f.id, f])); } catch (f) { console.error('Album konnte nicht geladen werden.', f); }
  if (tot) return () => {};
  const FAECHER = [['heute', 'Heute', '<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffd23e" stroke="#e8a020" stroke-width="2" stroke-linejoin="round"/>'], ['fotos', 'Fotos', ICON.foto], ['meister', 'Meister', null, meisterbilder(1)[10]], ['szenen', 'Szenen', null, szenen(1)[0]], ['einfach', 'Klein', null, api.motive[0]], ...THEMEN.map(([id, name]) => [id, name, null, themenbilder(id, 0)[0]])];
  for (const [id, name, svg, m] of FAECHER) { const b = el('button', 'sb-fach', faecher); b.type = 'button'; b.dataset.fach = id; if (svg) b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${svg}</svg>`; else vorschau(el('canvas', '', b), m, 'ganz'); el('span', '', b, name); b.addEventListener('click', () => { merker.fach = id; api.ton('tipp'); api.sprich(name); zeige(); }); }
  function karte(m, name) {
    const n = m.rows.length, b = el('button', 'sb-karte', reihe); b.type = 'button'; b.dataset.motivId = m.id; b.setAttribute('aria-label', m.name); const a = stand.get(m.id)?.farben; vorschau(el('canvas', '', b), m, a || (fertig.has(m.id) ? 'ganz' : null)); if (name) el('span', '', b, m.name);
    if (a) el('i', 'sb-balken', b).style.setProperty('--p', `${a.filter(Boolean).length / [...m.rows.join('')].filter(f => f !== '.').length * 100}%`); if (fertig.has(m.id) && !a) el('i', 'sb-haken', b, '✓'); if (n > 32) el('i', 'sb-gross-marke', b, '★');
    b.addEventListener('click', () => { api.ton('tipp'); api.sprich(m.name); api.setCurrent(m); api.route('malen'); });
  }
  function zeige() {
    const { fach, stufe } = merker; for (const b of faecher.children) b.setAttribute('aria-pressed', String(b.dataset.fach === fach)); faecher.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); knoepfe.forEach((b, i) => b.setAttribute('aria-pressed', String(i === stufe))); stufen.hidden = fach === 'fotos' || fach === 'einfach'; reihe.replaceChildren(); blatt.scrollTop = 0;
    if ((fach === 'heute' || fach === 'fotos') && api.settings.kamera) { const b = bildknopf(reihe, 'Aus einem Foto ein Malbild machen', ICON.foto, 'sb-neufoto'); el('b', '', b, '+'); if (!fotos.length) b.classList.add('sb-puls'); b.addEventListener('click', () => { api.ton('tipp'); api.route('foto'); }); }
    if (fach === 'fotos') return fotos.forEach(m => karte(m, false)); if (fach === 'meister') return meisterbilder(stufe).forEach(m => karte(m, true)); if (fach === 'szenen') return szenen(stufe).forEach(m => karte(m, true)); if (fach === 'einfach') return api.motive.forEach(m => karte(m, true)); if (fach !== 'heute') return themenbilder(fach, stufe).forEach(m => karte(m, true));
    const eigene = new Map([...api.motive, ...fotos].map(m => [m.id, m])), da = new Set(), angefangen = [...stand.values()].sort((a, b) => b.updatedAt - a.updatedAt).map(f => eigene.get(f.id) || motivNachId(f.id)).filter(Boolean).slice(0, 12); for (const m of [...angefangen, ...tagesMeister(stufe), ...tagesSzenen(stufe), ...tagesmix(24, stufe)]) if (!da.has(m.id)) { da.add(m.id); karte(m, !m.id.startsWith('foto')); }
  }
  if (api.aktuell?.id.startsWith('foto')) merker.fach = 'fotos'; zeige(); api.sprich(merker.fach === 'fotos' && !fotos.length ? 'Mach ein Foto. Daraus wird dein eigenes Malbild!' : 'Was möchtest du malen?');
  return () => { tot = true; spiel.remove(); };
}
