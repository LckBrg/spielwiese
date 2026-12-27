// Puzzle-Studio: Fotos, eigene Bilder und gemalte Szenen als Puzzle mit 4 bis 100 Teilen.
import { createPuzzle, pieceShape, snapPosition, puzzleSolved, TEILZAHLEN } from './puzzle-kern.js';
import { stil, el, bildknopf, ICON, leinwand, kasten, kreis, oval, animieren } from './buehne.js';
import { SEITEN, THEMEN, szene, adresse } from './ausmalen.js';
import { FORM } from '../ausmal-bilder.js';
const TAB = 22, merker = { fach: 'heute' };
const BILD = {
  auge: '<path d="M4 24q20-26 40 0-20 26-40 0z" fill="#fff" stroke="#2f7fd6" stroke-width="4"/><circle cx="24" cy="24" r="8" fill="#2f7fd6"/>',
  hauch: '<rect x="6" y="6" width="36" height="36" rx="7" fill="#d9f3fb" stroke="#2f7fd6" stroke-width="4" stroke-dasharray="6 5"/><path d="M12 36l9-12 7 8 4-5 6 9z" fill="#8bd17c"/><circle cx="32" cy="17" r="4" fill="#ffd23e"/>',
  lampe: '<path d="M24 4a14 14 0 0 0-8 25c2 2 2 4 2 6h12c0-2 0-4 2-6A14 14 0 0 0 24 4z" fill="#ffd23e"/><path d="M18 38h12M20 43h8" stroke="#7a8b93" stroke-width="4" stroke-linecap="round"/>',
  stab: '<path d="M8 42L30 18" stroke="#4b2a86" stroke-width="7" stroke-linecap="round"/><path d="M34 3l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffd21a"/>',
  rand: '<rect x="6" y="6" width="36" height="36" rx="5" fill="none" stroke="#ff6b52" stroke-width="9"/><rect x="17" y="17" width="14" height="14" rx="3" fill="#dfe7ea"/>',
  dreh: '<path d="M38 24a14 14 0 1 1-5-11M34 4v10H24" fill="none" stroke="#9159c9" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="18" y="18" width="13" height="13" rx="3" fill="#ffb52e"/>',
};
const flaeche = (s = 768) => { const c = document.createElement('canvas'); c.width = c.height = s; return c; };
async function lade(q) { const i = new Image(); i.src = q; await i.decode(); return i; }

/** Setzt ein freigestelltes Bild in eine Landschaft, damit jedes Puzzleteil etwas zeigt. */
function landschaft(b) {
  const c = flaeche(512), g = c.getContext('2d'), nass = b.art === 'schwimmt', v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, '#6cc8f0'); v.addColorStop(1, '#d8f5fb'); g.fillStyle = v; g.fillRect(0, 0, 512, 512);
  kreis(g, 436, 74, 62, '#ffe48a'); kreis(g, 436, 74, 46, '#ffd23e'); for (const [x, y, r] of [[58, 78, 26], [92, 62, 36], [130, 78, 28], [300, 44, 18], [324, 36, 24], [350, 46, 18]]) kreis(g, x, y, r, '#fff');
  oval(g, 90, 430, 300, 170, '#a9dd7c'); oval(g, 460, 440, 280, 180, '#8fd06a'); g.fillStyle = nass ? '#2fb0d0' : '#74c455'; g.fillRect(0, 370, 512, 142);
  if (nass) { g.strokeStyle = '#9be8f4'; g.lineWidth = 7; g.lineCap = 'round'; for (const [x, y] of [[30, 402], [150, 480], [330, 488], [440, 410], [24, 470], [436, 462]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 12, x + 40, y); g.stroke(); } }
  else [[34, 404], [96, 476], [24, 484], [180, 492], [330, 486], [420, 470], [482, 400], [476, 492]].forEach(([x, y], i) => { for (let k = 0; k < 5; k++) kreis(g, x + Math.cos(k * 1.26) * 11, y + Math.sin(k * 1.26) * 11, 9, ['#ff5f7e', '#ffd23e', '#fff', '#c58bf2'][i % 4]); kreis(g, x, y, 7, '#f0a020'); });
  g.imageSmoothingEnabled = false; g.drawImage(b.canvas, 71, 82, 370, 370); return c;
}
/** Teilelinien über ein Bild zeichnen, für die Auswahl der Schwierigkeit. */
export function teileVorschau(bild, n, s = 300) {
  const c = flaeche(s), q = c.getContext('2d'), pz = createPuzzle(n, 5), z = s / pz.cols; q.drawImage(bild, 0, 0, s, s); q.strokeStyle = '#fff'; for (const t of pz.pieces) { q.save(); q.translate(t.col * z, t.row * z); q.scale(z / 100, z / 100); q.lineWidth = Math.min(9, 420 / z + 1); q.stroke(new Path2D(pieceShape(t.edges, 100, 100, TAB))); q.restore(); } return c;
}
const szenenBild = s => ({ id: s.id, name: s.name, thema: s.thema, bild: adresse(szene(s, true)), async lade() { const c = flaeche(); c.getContext('2d').drawImage(await lade(this.bild), -128, 0); return c; } });
const SZENEN = SEITEN.map(s => ({ id: s.id, thema: s.thema, name: s.name, hole: () => szenenBild(s) }));

export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); const ab = new AbortController(), O = { signal: ab.signal }, direkt = String(api.option || '').split('|'); await api.setRouteOption(null);
  const spiel = el('section', 'sb-spiel sb-atelier sb-puzzle', wurzel); spiel.dataset.screen = 'puzzle'; const kopf = el('div', 'sb-kopfzeile', spiel), blatt = el('div', 'sb-blatt', spiel), karten = el('div', 'sb-karten sb-motive', blatt), menge = el('div', 'sb-wahl sb-tisch', spiel), raum = el('div', 'sb-raum sb-tisch', spiel);
  bildknopf(kopf, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese'), O); const faecher = el('nav', 'sb-faecher', kopf);
  const oben = el('div', 'sb-oben', spiel), zur = bildknopf(oben, 'Zurück', ICON.zurueck, 'sb-rot'); el('span', 'sb-luecke', oben); const auge = bildknopf(oben, 'Bild anschauen', BILD.auge), hauch = bildknopf(oben, 'Vorlage zeigen', BILD.hauch), neu = bildknopf(oben, 'Neu mischen', ICON.neu);
  const helfer = el('div', 'sb-puzzlehelfer', raum), stab = bildknopf(helfer, 'Zauberstab: legt ein Teil', BILD.stab, 'sb-rund'), lampe = bildknopf(helfer, 'Lampe: zeigt den Platz', BILD.lampe, 'sb-rund'), randK = bildknopf(helfer, 'Nur Randteile', BILD.rand, 'sb-rund');
  const weiter = bildknopf(raum, 'Anderes Puzzle', ICON.karte, 'sb-weiter sb-unten'), lw = leinwand(raum), g = lw.g; lw.c.setAttribute('aria-label', 'Puzzletisch');
  let quelle = null, bild = null, T = [], P = null, schau = false, fertig = 0, konf = [], tot = false, letzte = '', wach = 0, verdreht = false, vorlage = true, nurRand = false, tip = null, hintergrund = null, sichern = Promise.resolve(), hinweisUhr = 0; const finger = new Map(), wecke = (ms = 900) => { wach = Math.max(wach, performance.now() + ms); };
  let stand = new Map(), fotos = [], eigene = [];
  async function lies() {
    const W = await api.werke('ps-'); stand = new Map(); for (const w of W) try { stand.set(w.id.slice(3), { ...JSON.parse(w.daten), zeit: w.zeit }); } catch (f) { console.error('Puzzlestand ist unlesbar.', f); }
    fotos = (await api.werke('pfoto-')).sort((a, b) => b.zeit - a.zeit).map(w => ({ id: w.id, name: 'Dein Foto', bild: w.klein || w.daten, foto: true, async lade() { const c = flaeche(); c.getContext('2d').drawImage(await lade(w.daten), 0, 0, 768, 768); return c; } }));
    const B = (await api.bilder(30, 256)).reverse(), F = await api.frisuren(); eigene = [...B.map(b => ({ id: `eigen-${b.id}`, name: b.name, get bild() { return landschaft(b); }, lade: async () => landschaft({ ...b, canvas: await lade(b.data) }) })), ...F.slice(-12).reverse().map(f => ({ id: `eigen-${f.id}`, name: f.name, bild: f.data, async lade() { const i = await lade(f.data), s = Math.min(i.width, i.height), c = flaeche(); c.getContext('2d').drawImage(i, (i.width - s) / 2, (i.height - s) / 2, s, s, 0, 0, 768, 768); return c; } }))];
  }
  function ansicht(n) { kopf.hidden = blatt.hidden = n !== 0; menge.hidden = n !== 1; raum.hidden = n !== 2; oben.hidden = n === 0; auge.hidden = hauch.hidden = neu.hidden = n !== 2; }

  /* Auswahl */
  const FAECHER = [['heute', 'Heute', '<svg viewBox="0 0 48 48"><path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffd23e" stroke="#e8a020" stroke-width="2"/></svg>'], ['fotos', 'Fotos', `<svg viewBox="0 0 48 48">${ICON.foto}</svg>`], ['eigene', 'Gemaltes', '<svg viewBox="0 0 48 48"><path d="M30 5l13 13-23 23-15 3 3-15z" fill="#ffd23e"/><path d="M30 5l13 13-6 6-13-13z" fill="#ff9dbb"/></svg>'], ...THEMEN.map(([id, name, haupt]) => [id, name, `<svg viewBox="0 0 32 32">${FORM[haupt[1]]}</svg>`])];
  for (const [id, name, svg] of FAECHER) { const b = el('button', 'sb-fach', faecher); b.type = 'button'; b.dataset.fach = id; b.innerHTML = svg; el('span', '', b, name); b.addEventListener('click', () => { merker.fach = id; api.ton('tipp'); api.sprich(name); zeige(); }, O); }
  function karte(b) {
    const k = el('button', 'sb-karte', karten), s = stand.get(b.id), q = b.bild; k.type = 'button'; k.dataset.bild = b.id; k.setAttribute('aria-label', b.name); if (typeof q === 'string') { const i = el('img', '', k); i.alt = ''; i.src = q; } else k.append(q); if (!b.foto) el('span', '', k, b.name);
    if (s && !s.fertig) { el('i', 'sb-balken', k).style.setProperty('--p', `${s.da.length / s.n * 100}%`); } else if (s?.fertig) el('i', 'sb-haken', k, '✓'); k.addEventListener('click', () => { api.ton('tipp'); waehle(b, s && !s.fertig ? s : null); }, O);
  }
  function zeige() {
    const { fach } = merker; for (const b of faecher.children) b.setAttribute('aria-pressed', String(b.dataset.fach === fach)); faecher.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); karten.replaceChildren(); blatt.scrollTop = 0;
    if ((fach === 'heute' || fach === 'fotos') && api.settings.kamera) { const b = bildknopf(karten, 'Aus einem Foto ein Puzzle machen', ICON.foto, 'sb-neufoto'); el('b', '', b, '+'); if (!fotos.length) b.classList.add('sb-puls'); b.addEventListener('click', () => { api.ton('tipp'); api.route('foto', 'puzzle'); }, O); }
    if (fach === 'fotos') return fotos.forEach(karte); if (fach === 'eigene') { eigene.forEach(karte); if (!eigene.length) SZENEN.slice(0, 3).forEach(s => karte(s.hole())); return; } if (fach !== 'heute') return SZENEN.filter(s => s.thema === fach).forEach(s => karte(s.hole()));
    const alle = new Map([...fotos, ...eigene].map(b => [b.id, b])), da = new Set(), L = [...stand].filter(([, s]) => !s.fertig).sort((a, b) => b[1].zeit - a[1].zeit).map(([id]) => alle.get(id) || SZENEN.find(s => s.id === id)?.hole()).filter(Boolean).slice(0, 8); let z = new Date().getDate() * 31 + new Date().getMonth() * 7; const vorrat = SZENEN.slice(); while (L.length < 20 && vorrat.length) { z = (z * 1103515245 + 12345) % 2147483648; L.push(vorrat.splice(z % vorrat.length, 1)[0].hole()); } L.push(...fotos.slice(0, 4)); for (const b of L) if (!da.has(b.id)) { da.add(b.id); karte(b); }
  }
  async function rufeBilder() { await merke(); ansicht(0); try { await lies(); } catch (f) { console.error('Puzzlebilder konnten nicht geladen werden.', f); } if (tot) return; zeige(); api.sprich('Welches Bild möchtest du puzzeln?'); }
  async function waehle(b, s) { try { const c = await b.lade(); if (tot) return; quelle = b; bild = c; } catch (f) { console.error('Puzzlebild ist nicht lesbar.', f); return api.sprich('Dieses Bild kann ich nicht öffnen.'); } if (s) beginne(s.n, s); else waehleZahl(); }
  function waehleZahl() {
    menge.replaceChildren(); const L = el('div', 'sb-karten sb-teilzahlen', menge); for (const n of TEILZAHLEN) { const k = el('button', 'sb-karte sb-zahl', L); k.type = 'button'; k.dataset.teile = n; k.classList.toggle('sb-dran', n === TEILZAHLEN[api.stufe('puzzle', TEILZAHLEN.length - 1)]); k.setAttribute('aria-label', `${n} Teile`); k.append(teileVorschau(bild, n)); el('span', '', k, String(n)); k.addEventListener('click', () => beginne(n), O); }
    const d = bildknopf(menge, 'Teile verdreht', BILD.dreh, 'sb-drehwahl'); d.setAttribute('aria-pressed', String(verdreht)); d.addEventListener('click', () => { verdreht = !verdreht; d.setAttribute('aria-pressed', String(verdreht)); api.ton('tipp'); api.sprich(verdreht ? 'Die Teile sind verdreht. Tipp ein Teil an, dann dreht es sich.' : 'Alle Teile liegen richtig herum.'); }, O); ansicht(1); api.sprich('Wie viele Teile?');
  }

  /* Tisch */
  const mass = () => { const w = lw.w, h = lw.h, quer = w > h * 1.05, s = quer ? Math.min(h - 40, w * 0.5) : Math.min(w - 32, (h - 150) * 0.56); return { quer, s, x: quer ? Math.max(106, w * 0.3 - s / 2) : (w - s) / 2, y: quer ? (h - s) / 2 : 88, z: s / P.cols }; };
  // Ablage neben (quer) oder unter (hoch) dem Brett
  function plaetze(n) { const m = mass(), a = m.quer ? { x: m.x + m.s + 24, y: 92, w: lw.w - m.x - m.s - 40, h: lw.h - 110 } : { x: 14, y: m.y + m.s + 84, w: lw.w - 28, h: lw.h - m.y - m.s - 96 }; let sp = 1, best = 0; for (let k = 1; k <= n; k++) { const gr = Math.min(a.w / k, a.h / Math.ceil(n / k)); if (gr > best + 0.5) { best = gr; sp = k; } } const re = Math.ceil(n / sp); return Array.from({ length: n }, (_, i) => ({ x: a.x + a.w * ((i % sp) + 0.5) / sp, y: a.y + a.h * (Math.floor(i / sp) + 0.5) / re, gr: Math.min(1, a.w / sp / (m.z * 1.32), a.h / re / (m.z * 1.32)) })); }
  /** Lose Teile rücken zusammen: Je weniger übrig sind, desto größer liegen sie da. */
  function legeAb() { const m = mass(); helfer.classList.toggle('sb-quer', m.quer); helfer.style.top = m.quer ? '' : `${m.y + m.s + 14}px`; const lose = T.filter(t => !t.placed).sort((a, b) => a.platz - b.platz), sicht = nurRand ? lose.filter(rand) : lose, pl = plaetze(Math.max(1, sicht.length)); for (const t of lose) { const p = pl[sicht.indexOf(t)] || { x: lw.w + 200, y: lw.h / 2, gr: 0.5 }; if (t.hand || t.flug) continue; t.zx = p.x; t.zy = p.y; t.gr = p.gr; if (t.x === undefined) { t.x = p.x; t.y = p.y; } } wecke(); }
  const rand = t => Object.values(t.edges).some(k => !k), ort = t => { const m = mass(); return { x: m.x + (t.col + 0.5) * m.z, y: m.y + (t.row + 0.5) * m.z }; };
  function beginne(n, s = null) {
    const seed = s?.seed ?? 1 + Math.floor(Math.random() * 9999); P = createPuzzle(n, seed); T = P.pieces; if (s) verdreht = !!s.verdreht; const o = T.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    T.forEach((t, i) => { t.nr = i; t.platz = o[i]; t.f = new Path2D(pieceShape(t.edges, 100, 100, TAB)); t.s = 1; t.placed = !!s?.da.includes(i); t.dreh = t.placed || !verdreht ? 0 : s?.dreh?.[i] ?? 1 + Math.floor(Math.random() * 3); t.w = t.dreh; t.c = null; }); fertig = 0; konf = []; tip = null; nurRand = false; finger.clear(); schau = false; weiter.hidden = true; helfer.hidden = api.settings.helfer === false; randK.setAttribute('aria-pressed', 'false'); randK.hidden = n < 16; hauch.setAttribute('aria-pressed', String(vorlage)); ansicht(2); lw.passe(); letzte = ''; wecke(2000); api.sprich(s ? 'Weiter geht’s mit deinem Puzzle!' : `${n} Teile. Los geht’s!`); if (!s) merke();
  }
  function merke() { if (!P || !quelle) return Promise.resolve(); const w = { id: `ps-${quelle.id}`, name: quelle.name, daten: JSON.stringify({ n: P.pieceCount, seed: P.seed, da: T.filter(t => t.placed).map(t => t.nr), dreh: T.map(t => t.dreh), verdreht, fertig: !!fertig }) }; sichern = sichern.then(() => api.speichereWerk(w)).catch(f => console.error('Puzzlestand konnte nicht gespeichert werden.', f)); return sichern; }
  /** Jedes Teil wird einmal vorgezeichnet; so bleiben auch 100 Teile flüssig. */
  function teilbild(t, z) {
    const d = Math.min(2, devicePixelRatio || 1), s = Math.ceil(z * 1.5 * d); if (t.c?.width === s) return t.c; const c = flaeche(s), h = c.getContext('2d'), k = s / 150, n = P.cols, b = bild.width / n, r = TAB / 100 + 0.02; h.scale(k, k); h.translate(25, 25); h.save(); h.clip(t.f); const sx = Math.max(0, (t.col - r) * b), sy = Math.max(0, (t.row - r) * b), ex = Math.min(bild.width, (t.col + 1 + r) * b), ey = Math.min(bild.width, (t.row + 1 + r) * b); h.drawImage(bild, sx, sy, ex - sx, ey - sy, (sx / b - t.col) * 100, (sy / b - t.row) * 100, (ex - sx) / b * 100, (ey - sy) / b * 100); h.restore(); h.lineWidth = Math.max(2.4, 130 / z); h.strokeStyle = '#ffffffcc'; h.stroke(t.f); h.lineWidth *= 0.4; h.strokeStyle = '#5b362077'; h.stroke(t.f); t.c = c; return c;
  }
  function male(t, x, y, z, schatten, m) { g.save(); g.translate(x, y); if (t.w) g.rotate(t.w * Math.PI / 2); if (schatten) { g.save(); g.rotate(-t.w * Math.PI / 2); g.translate(schatten * 0.5, schatten); g.rotate(t.w * Math.PI / 2); g.scale(z / 100, z / 100); g.translate(-50, -50); g.fillStyle = '#4a2c1a38'; g.fill(t.f); g.restore(); } g.drawImage(teilbild(t, m.z), -z * 0.75, -z * 0.75, z * 1.5, z * 1.5); g.restore(); }
  let zuvor = 0; function zeichne(t) {
    const schub = Math.min(6, Math.max(0.5, (t - zuvor) / 16.7)), sanft = a => 1 - (1 - a) ** schub; zuvor = t; const m = mass(), sig = `${lw.w}x${lw.h}`; if (sig !== letzte) { letzte = sig; legeAb(); } const nacht = !!api.settings.nacht;
    g.fillStyle = nacht ? '#3a2f52' : '#ffcf6b'; g.fillRect(0, 0, lw.w, lw.h); g.strokeStyle = nacht ? '#453963' : '#f7bd4a'; g.lineWidth = 3; for (let y = 40; y < lw.h; y += 74) { g.beginPath(); g.moveTo(0, y); g.lineTo(lw.w, y); g.stroke(); }
    const wack = fertig && !api.reduziert ? Math.sin(t / 130) * 0.012 : 0; g.save(); g.translate(m.x + m.s / 2, m.y + m.s / 2); g.rotate(wack); g.translate(-m.x - m.s / 2, -m.y - m.s / 2); kasten(g, m.x - 12, m.y - 6, m.s + 24, m.s + 24, 20, '#4a2c1a22'); kasten(g, m.x - 12, m.y - 12, m.s + 24, m.s + 24, 20, '#c9793a'); kasten(g, m.x, m.y, m.s, m.s, 4, '#fff6ea');
    if (schau || vorlage || fertig) { g.globalAlpha = schau || fertig ? 1 : 0.22; g.drawImage(bild, m.x, m.y, m.s, m.s); g.globalAlpha = 1; }
    if (!schau) { for (const p of T) if (!p.placed) { g.save(); g.translate(m.x + p.col * m.z, m.y + p.row * m.z); g.scale(m.z / 100, m.z / 100); g.strokeStyle = '#b98a4e77'; g.lineWidth = Math.max(1.6, 100 / m.z); g.stroke(p.f); if (p === tip) { g.fillStyle = `rgba(255,107,82,${0.35 + 0.3 * Math.sin(t / 160)})`; g.fill(p.f); } g.restore(); }
      const f = Math.max(0, 1 - (fertig ? (t - fertig) / 1600 : 0)); g.globalAlpha = f; if (f) for (const p of T) if (p.placed) { const o = ort(p); male(p, o.x, o.y, m.z * p.s, 0, m); } g.globalAlpha = 1; } g.restore();
    for (const p of T) { if (p.s > 1) p.s = Math.max(1, p.s - 0.012 * schub); p.w += (p.dreh - p.w) * sanft(0.3); if (Math.abs(p.dreh - p.w) < 0.01) { p.w = p.dreh % 4; p.dreh %= 4; } if (p.placed || p.hand) { if (p.hand) p.d = (p.d ?? 1) + (1.06 - (p.d ?? 1)) * 0.3; continue; } p.d = (p.d ?? p.gr) + (p.gr - (p.d ?? p.gr)) * sanft(0.25); p.x += (p.zx - p.x) * sanft(p.flug ? 0.14 : 0.25); p.y += (p.zy - p.y) * sanft(p.flug ? 0.14 : 0.25); if (p.flug && Math.hypot(p.zx - p.x, p.zy - p.y) < 3) { p.flug = false; rasteEin(p); continue; } male(p, p.x, p.y + (p === tip && !api.reduziert ? -Math.abs(Math.sin(t / 150)) * 9 : 0), m.z * p.d, p.flug ? 11 : 4, m); }
    for (const p of T) if (p.hand && !p.placed) male(p, p.x, p.y, m.z * p.d, 11, m);
    for (const k of konf) { k.y += k.v; k.w += 0.1; g.save(); g.translate(k.x + Math.sin(k.w) * 12, k.y); g.rotate(k.w); g.fillStyle = k.c; g.fillRect(-6, -9, 12, 18); g.restore(); } konf = konf.filter(k => k.y < lw.h + 20);
  }
  function rasteEin(t) {
    t.placed = true; t.hand = false; t.s = 1.12; if (t === tip) tip = null; api.ton('klack'); api.note(60 + Math.round(T.filter(p => p.placed).length / T.length * 19), 0.14); if (nurRand && !T.some(p => !p.placed && rand(p))) { nurRand = false; randK.setAttribute('aria-pressed', 'false'); api.sprich('Der Rand ist fertig!'); } legeAb();
    if (!puzzleSolved(T)) return merke(); fertig = performance.now(); helfer.hidden = true; weiter.hidden = false; wecke(12000); api.ton('jubel'); api.sprich(quelle.foto ? 'Geschafft! Wer oder was ist auf deinem Foto?' : `Geschafft! Das ist ${quelle.name}.`); if (!api.reduziert) for (let i = 0; i < 70; i++) konf.push({ x: lw.w * Math.random(), y: -30 - Math.random() * 200, v: 2 + Math.random() * 3, w: Math.random() * 7, c: ['#ff5f7e', '#3f9bea', '#4fb35a', '#9159c9', '#fff'][i % 5] });
    const hoechste = TEILZAHLEN.length - 1, passt = P.pieceCount >= TEILZAHLEN[api.stufe('puzzle', hoechste)]; void api.geuebt('puzzle', { fehler: passt ? 0 : 1, gewicht: P.pieceCount > 15 ? 2 : 1 }, hoechste).catch(f => console.error('Der Lernstand konnte nicht gespeichert werden.', f));
    merke(); api.bildGemalt().catch(f => console.error(f));
  }
  lw.c.addEventListener('pointerdown', e => { e.preventDefault(); if (fertig || !P) return; try { lw.c.setPointerCapture(e.pointerId); } catch { /* Selbsttest */ } const p = lw.punkt(e), m = mass(), t = T.filter(t => !t.placed && !t.hand && !t.flug && (!nurRand || rand(t))).map(t => ({ t, d: Math.max(Math.abs(p.x - t.x), Math.abs(p.y - t.y)) })).filter(o => o.d < Math.max(30, m.z * o.t.gr * 0.62)).sort((a, b) => a.d - b.d)[0]?.t; if (!t) return; t.hand = true; t.start = p; finger.set(e.pointerId, t); t.x = p.x; t.y = p.y - m.z * 0.22; wecke(); api.ton('tipp'); }, O);
  lw.c.addEventListener('pointermove', e => { const t = finger.get(e.pointerId); if (!t) return; const p = lw.punkt(e); t.x = p.x; t.y = p.y - mass().z * 0.22; wecke(); }, O);
  for (const n of ['pointerup', 'pointercancel']) lw.c.addEventListener(n, e => {
    const t = finger.get(e.pointerId); if (!t) return; finger.delete(e.pointerId); t.hand = false; wecke(); if (n === 'pointercancel') return legeAb(); const m = mass(), p = lw.punkt(e); if (verdreht && Math.hypot(p.x - t.start.x, p.y - t.start.y) < 9) { t.dreh++; api.ton('tipp'); legeAb(); return; }
    const o = ort(t); if (!snapPosition(t, o, m.z * 0.42).snapped) return legeAb(); if (t.dreh % 4) { api.ton('falsch'); api.sprich('Gute Stelle! Dreh das Teil noch, tipp es an.'); return legeAb(); } rasteEin(t);
  }, O);
  const naechstes = () => tip && !tip.placed ? tip : T.filter(t => !t.placed && !t.hand && !t.flug && (!nurRand || rand(t))).sort((a, b) => (rand(b) - rand(a)) || a.nr - b.nr)[0];
  lampe.addEventListener('click', () => { const t = naechstes(); if (!t) return; clearTimeout(hinweisUhr); tip = t; wecke(6000); hinweisUhr = setTimeout(() => { hinweisUhr = 0; if (tip === t) tip = null; wecke(); }, 6000); api.ton('tipp'); api.sprich('Dieses Teil gehört auf das rote Feld!'); }, O);
  stab.addEventListener('click', () => { const t = naechstes(); if (!t) return; const o = ort(t); t.flug = true; t.dreh = 0; t.zx = o.x; t.zy = o.y; t.gr = 1; wecke(2500); api.sprich('Simsalabim!'); }, O);
  randK.addEventListener('click', () => { nurRand = !nurRand && T.some(t => !t.placed && rand(t)); randK.setAttribute('aria-pressed', String(nurRand)); api.ton('tipp'); api.sprich(nurRand ? 'Zuerst den Rand!' : 'Alle Teile sind wieder da.'); legeAb(); }, O);
  hauch.addEventListener('click', () => { vorlage = !vorlage; hauch.setAttribute('aria-pressed', String(vorlage)); api.ton('tipp'); api.sprich(vorlage ? 'Du siehst das Bild auf dem Brett.' : 'Jetzt ohne Vorlage, das ist schwerer!'); wecke(); }, O);
  zur.addEventListener('click', () => { finger.clear(); void rufeBilder(); }, O); weiter.addEventListener('click', async () => { await api.aufgabeFertig(); if (!tot && spiel.isConnected) void rufeBilder(); }, O); neu.addEventListener('click', () => beginne(P.pieceCount), O);
  auge.addEventListener('pointerdown', () => { schau = true; wecke(1e9); }, O); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) auge.addEventListener(n, () => { schau = false; if (!fertig) wach = performance.now() + 500; }, O);
  lw.neu = () => wecke(); lw.c.teile = () => { const m = mass(), r = lw.c.getBoundingClientRect(), x = r.left, y = r.top; return T.filter(t => !t.placed).map(t => ({ nr: t.nr, dreh: t.dreh, von: [x + t.x, y + t.y], nach: [x + m.x + (t.col + 0.5) * m.z, y + m.y + (t.row + 0.72) * m.z] })); };
  const zeichneAktiv = t => { if (!raum.hidden && lw.w && P && (t < wach || finger.size || T.some(p => p.flug))) zeichne(t); }; const stopp = animieren(zeichneAktiv, api.signal);
  try { await lies(); } catch (f) { console.error('Puzzlebilder konnten nicht geladen werden.', f); }
  if (direkt[0].startsWith('pfoto-')) { merker.fach = 'fotos'; const b = fotos.find(f => f.id === direkt[0]); ansicht(0); zeige(); if (b) { quelle = b; bild = await b.lade(); beginne(Number(direkt[1]) || 9); } } else if (!quelle) { if (direkt[0] === 'fotos') merker.fach = 'fotos'; ansicht(0); zeige(); api.sprich('Welches Bild möchtest du puzzeln?'); }
  return () => { tot = true; clearTimeout(hinweisUhr); ab.abort(); stopp(); lw.ende(); spiel.remove(); };
}
