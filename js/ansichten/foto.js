import { fotoZuZahlenbild, verkleinern, faerben } from '../kern.js';
import { stil, el, bildknopf, ICON, leinwand, kasten, kreis, linie } from '../spiele/buehne.js';
import { motivBild } from '../ui.js';
import { teileVorschau } from '../spiele/puzzle.js';
const STUFEN = [[16, 5, 'Leicht'], [24, 7, 'Mittel'], [32, 9, 'Schwer'], [48, 9, 'Profi']], MAX_FOTOS = 40;
const STILE = [['natur', 'Echte Farben', ['#c98d5a', '#5a9b45', '#7db8dc']], ['bunt', 'Knallbunt', ['#ff3b30', '#ffcf1a', '#1f8bff']], ['zauber', 'Zauberfarben', ['#6a2fa0', '#f2577a', '#ffc04a']], ['meer', 'Meeresfarben', ['#1b4b8f', '#2fb0c8', '#b4e6a0']]];
const FRAGEN = ['Wer oder was ist auf deinem Bild?', 'Wo hast du dieses Foto gemacht?', 'Was gefällt dir auf dem Bild am besten?', 'Was ist auf dem Foto passiert?'];
const LASSO = '<path d="M24 8c11 0 18 5 18 12s-8 12-18 12S6 27 6 20 13 8 24 8z" fill="none" stroke="#ff6b52" stroke-width="5" stroke-dasharray="7 5"/><path d="M16 31c-4 5 0 11 5 10" fill="none" stroke="#ff6b52" stroke-width="5" stroke-linecap="round"/>';
const LUPE = p => `<circle cx="20" cy="20" r="13" fill="#dff3fb" stroke="#1c4e80" stroke-width="5"/><path d="M30 30l12 12" stroke="#1c4e80" stroke-width="7" stroke-linecap="round"/><path d="M14 20h12${p ? 'M20 14v12' : ''}" stroke="#ff6b52" stroke-width="4" stroke-linecap="round"/>`;
const BILDER = '<rect x="4" y="9" width="40" height="31" rx="5" fill="#fff"/><path d="M8 36l11-14 8 9 5-5 8 10z" fill="#4fb35a"/><circle cx="33" cy="18" r="4" fill="#ffd23e"/>';

export async function start(wurzel, api) {
  const puzzle = api.option === 'puzzle'; await api.setRouteOption(null); stil(); wurzel.replaceChildren(); const ab = new AbortController(), O = { signal: ab.signal }; let foto = null, sicht = { k: 1, x: 0, y: 0 }, lasso = false, farbstil = 'natur', kreisel = [], kneif = null, tot = false, uhr = 0; const zeiger = new Map();
  const spiel = el('section', 'sb-spiel sb-blau-hell', wurzel); spiel.dataset.screen = 'foto'; const raum = el('div', 'sb-raum', spiel), lw = leinwand(raum), g = lw.g, leiste = el('div', 'sb-leiste sb-fotoleiste', raum), stilreihe = el('div', 'sb-werk', leiste), karten = el('div', 'sb-werk', leiste), oben = el('div', 'sb-oben', spiel); leiste.hidden = true; lw.c.setAttribute('aria-label', 'Foto mit dem Finger zurechtschieben');
  bildknopf(oben, 'Zurück zur Bildauswahl', ICON.zurueck, 'sb-rot').addEventListener('click', () => puzzle ? api.route('puzzle', 'fotos') : api.route('auswahl'), O); el('span', 'sb-luecke', oben); const rechts = el('div', 'sb-oben-rechts', oben), anders = bildknopf(rechts, 'Anderes Foto', BILDER, 'sb-blau'), nah = bildknopf(rechts, 'Näher heran', LUPE(true)), weit = bildknopf(rechts, 'Weiter weg', LUPE(false)), um = bildknopf(rechts, 'Motiv umkreisen', LASSO); rechts.hidden = true; um.hidden = puzzle;
  const datei = el('input', '', spiel); datei.type = 'file'; datei.accept = 'image/*'; datei.multiple = true; datei.hidden = true; datei.setAttribute('aria-label', 'Fotos auswählen'); const kamera = el('input', '', spiel); kamera.type = 'file'; kamera.accept = 'image/*'; kamera.setAttribute('capture', 'environment'); kamera.hidden = true; kamera.setAttribute('aria-label', 'Foto aufnehmen');
  const gross = el('div', 'sb-fotostart', raum), knipsen = bildknopf(gross, 'Foto machen', ICON.kamera, 'sb-blau sb-puls'), aussuchen = bildknopf(gross, 'Fotos aussuchen', BILDER, 'sb-gruen'); knipsen.addEventListener('click', () => kamera.click(), O); for (const b of [aussuchen, anders]) b.addEventListener('click', () => datei.click(), O);
  for (const [b, k] of [[nah, 1.35], [weit, 1 / 1.35]]) b.addEventListener('click', () => { const alt = sicht.k; sicht.k = Math.max(1, Math.min(5, alt * k)); sicht.x *= sicht.k / alt; sicht.y *= sicht.k / alt; klemme(); api.ton('tipp'); zeichne(); bald(); }, O);
  for (const [id, name, f] of STILE) { const b = bildknopf(stilreihe, name, f.map((c, i) => `<circle cx="${[24, 15, 33][i]}" cy="${[15, 31, 31][i]}" r="12" fill="${c}"/>`).join(''), 'sb-stil'); b.dataset.stil = id; b.addEventListener('click', () => { farbstil = id; api.ton('tipp'); api.sprich(name); vorschau(); }, O); }
  const ecke = () => { const eng = lw.w < lw.h + 260, s = Math.min(lw.w - 30, lw.h - (eng ? 120 : 30)); return { s, x: (lw.w - s) / 2, y: eng ? 95 : (lw.h - s) / 2 }; };

  /** Zeichnet einen quadratischen Ausschnitt; Verschiebung in Anteilen der Kantenlänge. */
  function male(q, s, bild = foto, v = sicht) { const b = s / Math.min(bild.width, bild.height) * v.k, w = bild.width * b, h = bild.height * b; q.drawImage(bild, (s - w) / 2 + v.x * s, (s - h) / 2 + v.y * s, w, h); }
  function klemme() { const b = sicht.k / Math.min(foto.width, foto.height), gx = Math.max(0, (foto.width * b - 1) / 2), gy = Math.max(0, (foto.height * b - 1) / 2); sicht.x = Math.max(-gx, Math.min(gx, sicht.x)); sicht.y = Math.max(-gy, Math.min(gy, sicht.y)); }
  function zeichne() { if (!lw.w) return; g.fillStyle = '#a8e0f5'; g.fillRect(0, 0, lw.w, lw.h); for (let i = 0; i < 40; i++) kreis(g, (i * 173) % lw.w, (i * 97) % lw.h, 9 + i % 4 * 5, '#b8e8f9'); if (!foto) return; const m = ecke(); kasten(g, m.x - 9, m.y - 9, m.s + 18, m.s + 18, 22, '#fff'); g.save(); g.beginPath(); g.roundRect(m.x, m.y, m.s, m.s, 14); g.clip(); g.translate(m.x, m.y); male(g, m.s); if (kreisel.length > 1) { const l = kreisel.map(p => [p[0] * m.s, p[1] * m.s]); linie(g, l, '#ffffff', 12); linie(g, l, '#ff6b52', 6); } g.restore(); }
  lw.neu = zeichne;

  /** Macht aus einem Ausschnitt eine Malvorlage, auf Wunsch nur innerhalb der umkreisten Form. */
  function mache(bild, v, n, k, form = []) {
    const f = 6, s = n * f, c = document.createElement('canvas'); c.width = c.height = s; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#fff'; q.fillRect(0, 0, s, s); q.imageSmoothingQuality = 'high'; male(q, s, bild, v);
    let { rows, pal } = fotoZuZahlenbild(verkleinern(q.getImageData(0, 0, s, s).data, n, f), n, k, farbstil);
    if (form.length > 8) { const aus = rows.map((r, y) => [...r].map((w, x) => innen((x + 0.5) / n, (y + 0.5) / n, form) ? w : '.').join('')), da = [...new Set(aus.join('').replaceAll('.', ''))].sort(); if (da.length) { pal = da.map(w => pal[w - 1]); rows = aus.map(r => r.replace(/[1-9]/g, w => da.indexOf(w) + 1)); } }
    return { id: `foto-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: 'Dein Foto', art: 'huepft', frage: FRAGEN[Math.floor(Math.random() * FRAGEN.length)], pal, rows };
  }
  /** Puzzlebild: der Ausschnitt selbst, eingefärbt im gewählten Stil. */
  function ausschnitt(bild, v, s) { const c = document.createElement('canvas'); c.width = c.height = s; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#fff'; q.fillRect(0, 0, s, s); q.imageSmoothingQuality = 'high'; male(q, s, bild, v); if (farbstil !== 'natur') { const d = q.getImageData(0, 0, s, s); faerben(d.data, farbstil); q.putImageData(d, 0, 0); } return c; }
  async function speicherePuzzle(bild, v) { const c = ausschnitt(bild, v, 768), k = document.createElement('canvas'); k.width = k.height = 260; k.getContext('2d').drawImage(c, 0, 0, 260, 260); return api.speichereWerk({ id: `pfoto-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: 'Dein Foto', daten: c.toDataURL('image/jpeg', 0.88), klein: k.toDataURL('image/jpeg', 0.85) }); }
  function puzzleVorschau() {
    for (const b of stilreihe.children) b.setAttribute('aria-pressed', String(b.dataset.stil === farbstil)); karten.replaceChildren(); const c = ausschnitt(foto, sicht, 300);
    for (const n of [4, 9, 16, 25, 49, 100]) { const b = el('button', 'sb-karte sb-fotokarte', karten); b.type = 'button'; b.dataset.teile = n; b.setAttribute('aria-label', `${n} Teile`); b.append(teileVorschau(c, n, 240)); el('span', '', b, String(n)); b.addEventListener('click', async () => { api.ton('tipp'); for (const x of karten.children) x.disabled = true; try { const w = await speicherePuzzle(foto, sicht); await api.route('puzzle', `${w.id}|${n}`); } catch (f) { console.error('Puzzlefoto konnte nicht gespeichert werden.', f); for (const x of karten.children) x.disabled = false; api.sprich('Das konnte ich nicht speichern. Hol bitte einen Erwachsenen.'); } }, O); }
  }
  function vorschau() {
    if (puzzle) { if (foto && !tot) puzzleVorschau(); return; }
    if (!foto || tot) return; for (const b of stilreihe.children) b.setAttribute('aria-pressed', String(b.dataset.stil === farbstil)); karten.replaceChildren();
    for (const [n, k, name] of STUFEN) try {
      const motiv = mache(foto, sicht, n, k, kreisel), b = el('button', 'sb-karte sb-fotokarte', karten); b.type = 'button'; b.dataset.n = n; b.append(motivBild(motiv)); el('span', '', b, name);
      b.addEventListener('click', async () => { api.ton('tipp'); for (const x of karten.children) x.disabled = true; try { api.setCurrent(await api.speichereVorlage(motiv)); await api.route('malen'); } catch (f) { console.error('Vorlage konnte nicht gespeichert werden.', f); for (const x of karten.children) x.disabled = false; api.sprich('Das konnte ich nicht speichern. Hol bitte einen Erwachsenen.'); } }, O);
    } catch (f) { console.error('Foto konnte nicht verwandelt werden.', f); }
  }
  const bald = () => { clearTimeout(uhr); uhr = setTimeout(vorschau, 120); };
  /** Über ein <img>: dreht nach EXIF und versteht am iPad auch HEIC, anders als createImageBitmap in älteren Safari-Versionen. */
  async function lade(d) {
    const url = URL.createObjectURL(d), b = new Image(); try { await new Promise((gut, schlecht) => { b.onload = gut; b.onerror = () => schlecht(new Error(`Bildformat nicht lesbar: ${d.type || d.name}`)); b.src = url; }); const k = Math.min(1, 1400 / Math.max(b.naturalWidth, b.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.naturalWidth * k)); c.height = Math.max(1, Math.round(b.naturalHeight * k)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c; } finally { URL.revokeObjectURL(url); }
  }
  /** Bei Hochformat sitzt der Kopf fast immer oben: Ausschnitt nach oben rücken. */
  const anfang = f => ({ k: 1, x: 0, y: Math.max(0, f.height / f.width - 1) / 2 * 0.8 });
  /** Mehrere Fotos auf einmal: jedes wird sofort eine mittlere Vorlage in „Meine Fotos“. */
  async function stapel(dateien) {
    gross.hidden = rechts.hidden = leiste.hidden = true; foto = null; zeichne(); const zahl = el('div', 'sb-zaehler', raum); let gut = 0; api.sprich(puzzle ? 'Ich mache aus allen Fotos Puzzles!' : 'Ich zaubere aus allen Fotos Malbilder!');
    for (const [i, d] of dateien.entries()) { if (tot) return; zahl.textContent = `${i + 1} / ${dateien.length}`; await new Promise(r => setTimeout(r, 20)); try { const f = await lade(d); if (puzzle) await speicherePuzzle(f, anfang(f)); else await api.speichereVorlage(mache(f, anfang(f), 24, 7)); gut++; } catch (f) { console.error('Ein Foto wurde übersprungen.', f); } }
    if (tot) return; zahl.remove(); if (!gut) { gross.hidden = false; api.sprich('Diese Bilder kann ich nicht öffnen. Nimm andere.'); return; } api.ton('jubel'); if (puzzle) return api.route('puzzle', 'fotos'); api.setCurrent({ id: 'foto' }); await api.route('auswahl');
  }
  for (const feld of [datei, kamera]) feld.addEventListener('change', async () => {
    const L = [...feld.files]; feld.value = ''; if (!L.length) return; if (L.length > 1) return stapel(L.slice(0, MAX_FOTOS));
    try { const f = await lade(L[0]); if (tot) return; foto = f; sicht = anfang(f); kreisel = []; gross.hidden = true; rechts.hidden = leiste.hidden = false; lw.passe(); zeichne(); vorschau(); api.sprich('Schieb dein Foto zurecht. Dann such dir unten ' + (puzzle ? 'dein Puzzle aus!' : 'ein Malbild aus!')); } catch (f) { console.error('Foto konnte nicht geöffnet werden.', f); api.sprich('Dieses Bild kann ich nicht öffnen. Nimm ein anderes.'); }
  }, O);
  um.addEventListener('click', () => { lasso = !lasso; kreisel = []; um.setAttribute('aria-pressed', String(lasso)); if (lasso) api.sprich('Fahr mit dem Finger einmal rund um dein Motiv.'); zeichne(); bald(); }, O);
  const anteil = e => { const p = lw.punkt(e), m = ecke(); return [(p.x - m.x) / m.s, (p.y - m.y) / m.s]; }, zwei = () => { const [a, b] = [...zeiger.values()]; return { d: Math.max(0.05, Math.hypot(a[0] - b[0], a[1] - b[1])), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
  lw.c.addEventListener('pointerdown', e => { if (!foto) return; e.preventDefault(); try { lw.c.setPointerCapture(e.pointerId); } catch { /* Selbsttest */ } const p = anteil(e); zeiger.set(e.pointerId, p); if (zeiger.size === 2) kneif = { ...zwei(), s: { ...sicht } }; else if (lasso) kreisel = [p]; }, O);
  lw.c.addEventListener('pointermove', e => { const alt = zeiger.get(e.pointerId); if (!alt) return; const p = anteil(e); zeiger.set(e.pointerId, p); if (kneif && zeiger.size === 2) { const z = zwei(); sicht.k = Math.max(1, Math.min(5, kneif.s.k * z.d / kneif.d)); const q = sicht.k / kneif.s.k; sicht.x = z.x - 0.5 - (kneif.x - 0.5 - kneif.s.x) * q; sicht.y = z.y - 0.5 - (kneif.y - 0.5 - kneif.s.y) * q; } else if (lasso) kreisel.push(p); else { sicht.x += p[0] - alt[0]; sicht.y += p[1] - alt[1]; } klemme(); zeichne(); }, O);
  for (const n of ['pointerup', 'pointercancel']) lw.c.addEventListener(n, e => { if (!zeiger.delete(e.pointerId)) return; if (zeiger.size < 2) kneif = null; if (lasso && kreisel.length > 8) kreisel.push(kreisel[0]); zeichne(); bald(); }, O);
  lw.c.addEventListener('wheel', e => { if (!foto) return; e.preventDefault(); sicht.k = Math.max(1, Math.min(5, sicht.k * (e.deltaY < 0 ? 1.1 : 0.9))); klemme(); zeichne(); bald(); }, { signal: ab.signal, passive: false });
  zeichne(); api.sprich('Mach ein Foto oder such eines aus!'); return () => { tot = true; clearTimeout(uhr); ab.abort(); lw.ende(); spiel.remove(); };
}
function innen(x, y, p) { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, e] = p[j]; if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; }
