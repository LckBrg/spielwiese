// Bauklötze: frei bauen oder eine Vorlage nachbauen. Eigene runde Holzklötze, keine Noppensteine.
import { stil, el, bildknopf, ICON, leinwand, ton, kreis, kasten, oval, animieren, statisch, lebenszeit } from './buehne.js';
import { BREITE, HOEHE, KLOTZ, lege, setze, VORLAGEN, passt } from './bauen-kern.js';
const FARBEN = ['#f0524a', '#ffb52e', '#4fb35a', '#3f9bea', '#9159c9', '#ff86bd', '#f3e3c8'], TEILE = Object.keys(KLOTZ).filter(t => t !== 'figur');
const PLAN = '<rect x="7" y="5" width="34" height="38" rx="5" fill="#3f9bea"/><path d="M14 34V22l10-9 10 9v12z" fill="none" stroke="#fff" stroke-width="3.500" stroke-dasharray="4 3"/>', RUMS = '<path d="M24 3l5 11 11-5-5 11 11 5-11 5 5 11-11-5-5 11-5-11-11 5 5-11-11-5 11-5-5-11 11 5z" fill="#ffd23e" stroke="#ff6b52" stroke-width="3"/>';

function male(g, t, x, y, z, f, bild) { // x, y = linke obere Ecke
  const [b, h] = KLOTZ[t], w = b * z, k = h * z, r = z * 0.28, d = ton(f, -0.22), l = ton(f, 0.3);
  if (t === 'figur') { g.imageSmoothingEnabled = false; if (bild) g.drawImage(bild, x, y, w, k); return; }
  if (t === 'rad') { kreis(g, x + z, y + z, z * 0.98, '#3b444c'); kreis(g, x + z, y + z, z * 0.6, f); kreis(g, x + z, y + z, z * 0.2, '#fff'); return; }
  if (t === 'baum') { kasten(g, x + z * 0.7, y + k - z * 1.1, z * 0.6, z * 1.1, r * 0.5, '#8a5a3b'); kreis(g, x + z, y + z, z, '#3f9a56'); kreis(g, x + z * 0.7, y + z * 0.7, z * 0.45, '#62bd74'); return; }
  g.save(); g.beginPath();
  if (t === 'dach' || t === 'spitz') { const m = x + w / 2; g.moveTo(m - r * 0.6, y + r * 0.4); g.quadraticCurveTo(m, y - r * 0.3, m + r * 0.6, y + r * 0.4); g.lineTo(x + w - r * 0.2, y + k - r); g.quadraticCurveTo(x + w, y + k, x + w - r, y + k); g.lineTo(x + r, y + k); g.quadraticCurveTo(x, y + k, x + r * 0.2, y + k - r); g.closePath(); }
  else if (t === 'bogen') { g.roundRect(x, y, w, k, r); g.moveTo(x + z * 3, y + k); g.arc(x + z * 2, y + k, z, 0, Math.PI, true); }
  else g.roundRect(x, y, w, k, t === 'saeule' ? z * 0.4 : r);
  g.fillStyle = f; g.fill(t === 'bogen' ? 'evenodd' : 'nonzero'); g.clip(t === 'bogen' ? 'evenodd' : 'nonzero'); g.fillStyle = d; g.fillRect(x, y + k - z * 0.2, w, z * 0.2); g.fillStyle = l; g.globalAlpha = 0.75; if (t === 'dach' || t === 'spitz') { g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + k); g.lineTo(x, y + k); g.fill(); g.globalAlpha = 1; } else g.fillRect(x, y, w, z * 0.18); g.globalAlpha = 1; g.restore();
  if (t === 'tuer') { kasten(g, x + z * 0.35, y + z * 0.4, w - z * 0.7, k - z * 0.4, z * 0.6, d); kreis(g, x + w - z * 0.7, y + k * 0.6, z * 0.13, '#ffd23e'); }
  if (t === 'fenster') { kasten(g, x + z * 0.35, y + z * 0.35, w - z * 0.7, k - z * 0.7, r * 0.7, '#cdf0fb'); g.fillStyle = f; g.fillRect(x + w / 2 - z * 0.07, y + z * 0.3, z * 0.14, k - z * 0.6); g.fillRect(x + z * 0.3, y + k / 2 - z * 0.07, w - z * 0.6, z * 0.14); }
}
export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); const ab = lebenszeit(api), O = { signal: ab.signal }; let K = [], tot = false, farbe = FARBEN[0], vorlage = null, jubel = 0, truemmer = [], geaendert = false; const hand = new Map(), figuren = new Map(), zurueck = [];
  const spiel = el('section', 'sb-spiel', wurzel); spiel.dataset.screen = 'bauen'; const raum = el('div', 'sb-raum', spiel), lw = leinwand(raum), g = lw.g; lw.c.setAttribute('aria-label', 'Bauplatz');
  const leiste = el('div', 'sb-leiste', raum), topf = el('div', 'sb-unter', leiste), regal = el('div', 'sb-werk sb-regal', leiste), oben = el('div', 'sb-oben', spiel);
  bildknopf(oben, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese'), O); el('span', 'sb-luecke', oben);
  const rechts = el('div', 'sb-oben-rechts', oben), undo = bildknopf(rechts, 'Rückgängig', ICON.rueck), plan = bildknopf(rechts, 'Etwas nachbauen', PLAN), rums = bildknopf(rechts, 'Umwerfen', RUMS), foto = bildknopf(rechts, 'Bauwerk auf die Wiese stellen', ICON.los, 'sb-gruen');
  const mass = () => { const z = Math.min((lw.w - 20) / BREITE, (lw.h - 60) / HOEHE); return { z, x: (lw.w - z * BREITE) / 2, b: lw.h - 34 }; }, rang = k => { const m = mass(), h = KLOTZ[k.t][1]; return [m.x + k.x * m.z, m.b - (k.y + h) * m.z]; };
  const merkePlan = () => { zurueck.push(K.map(k => ({ ...k }))); if (zurueck.length > 20) zurueck.shift(); geaendert = true; };
  let jubelUhr = 0;
  try { const L = [...await api.tierchen().then(async T => { const { motivBild } = await import('../ui.js'); return T.map(m => ({ id: m.id, name: m.name, canvas: motivBild(m, 128) })); }), ...await api.bilder(5, 128)]; for (const b of L) figuren.set(b.id, b); if (!figuren.size) { const { motivBild } = await import('../ui.js'); for (const m of api.motive.filter(m => m.art === 'huepft').slice(0, 3)) figuren.set(m.id, { id: m.id, name: m.name, canvas: motivBild(m, 128) }); }
    const alt = (await api.werke('bauplatz')).find(w => w.id === 'bauplatz'); if (alt) K = JSON.parse(alt.daten).filter(k => KLOTZ[k.t] && FARBEN.includes(k.f) && Number.isInteger(k.x) && Number.isInteger(k.y) && (k.t !== 'figur' || figuren.has(k.bild))).slice(0, 150).map(k => ({ ...k, oben: k.y })); } catch (f) { console.error('Bauplatz konnte nicht geladen werden.', f); }
  if (tot) return () => {};
  let eigen = null;
  async function merke() { if (!geaendert || eigen) return; geaendert = false; try { await api.speichereWerk({ id: 'bauplatz', name: 'Bauplatz', daten: JSON.stringify(K.map(({ t, x, y, f, bild }) => ({ t, x, y, f, bild }))) }); } catch (f) { console.error('Bauplatz konnte nicht gespeichert werden.', f); } }

  function zeigRegal() {
    topf.replaceChildren(); regal.replaceChildren(); for (const f of FARBEN) { const b = el('button', 'sb-topf', topf); b.type = 'button'; b.style.background = f; b.setAttribute('aria-label', `Farbe ${f}`); b.setAttribute('aria-pressed', String(f === farbe)); b.addEventListener('click', () => { farbe = f; api.ton('tipp'); zeigRegal(); }, O); }
    const knopf = (t, bild, name) => { const b = el('button', 'sb-knopf sb-klotz', regal), c = el('canvas', '', b), [w, h] = KLOTZ[t], z = Math.min(104 / w, 84 / h); b.type = 'button'; b.dataset.klotz = bild || t; b.setAttribute('aria-label', name || t); c.width = 120; c.height = 96; male(c.getContext('2d'), t, (120 - w * z) / 2, (96 - h * z) / 2, z, farbe, figuren.get(bild)?.canvas);
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (K.length >= 150) return api.sprich('Der Bauplatz ist voll.'); merkePlan(); const k = { t, f: farbe, x: 0, y: 0, bild }; hand.set(e.pointerId, { k, dx: w / 2, dy: h / 2, p: lw.punkt(e), neu: true, start: lw.punkt(e) }); api.ton('tipp'); }, O); };
    for (const t of TEILE) knopf(t); for (const [id, b] of figuren) knopf('figur', id, b.name);
  }
  const finde = p => { const m = mass(); for (const k of [...K].reverse()) { const [b, h] = KLOTZ[k.t], [x, y] = rang(k); if (p.x >= x && p.x <= x + b * m.z && p.y >= y && p.y <= y + h * m.z) return { k, dx: (p.x - x) / m.z, dy: (p.y - y) / m.z }; } };
  lw.c.addEventListener('pointerdown', e => { e.preventDefault(); const p = lw.punkt(e), f = finde(p); if (!f) return; merkePlan(); K = K.filter(k => k !== f.k); hand.set(e.pointerId, { ...f, p, start: p }); api.ton('tipp'); }, O);
  addEventListener('pointermove', e => { const h = hand.get(e.pointerId); if (h) h.p = lw.punkt(e); }, O);
  const ziel = h => { const m = mass(), [, hoch] = KLOTZ[h.k.t]; return { ...h.k, x: Math.round((h.p.x - m.x) / m.z - h.dx), y: Math.max(0, Math.round((m.b - h.p.y) / m.z + h.dy - hoch)) }; };
  function lass(e) {
    const h = hand.get(e.pointerId); if (!h) return; hand.delete(e.pointerId); h.p = lw.punkt(e); if (h.neu && Math.hypot(h.p.x - h.start.x, h.p.y - h.start.y) < 12) { h.p = { x: lw.w / 2 + (Math.random() - 0.5) * lw.w * 0.3, y: lw.h * 0.2 }; } // Antippen genügt
    if (h.p.y > lw.h + 10) { setze(K); api.ton('klack'); return; } const von = ziel(h).y, k = lege(ziel(h), K); if (!k) { api.ton('falsch'); if (!h.neu) K.push(lege(h.k, K) || h.k); setze(K); return; } k.oben = Math.max(von, k.y); K.push(k); setze(K); api.note(52 + k.y * 2, 0.12);
    if (vorlage && !jubel && passt(vorlage, K).every(Boolean)) { jubel = performance.now(); api.ton('jubel'); api.sprich(`Super gebaut! Das ist ${vorlage.id === 'haus' || vorlage.id === 'schloss' || vorlage.id === 'auto' ? 'ein' : vorlage.id === 'turm' ? 'ein' : 'eine'} ${vorlage.name}!`); clearTimeout(jubelUhr); jubelUhr = setTimeout(() => { jubelUhr = 0; if (!tot) { vorlage = null; jubel = 0; if (eigen) { merkePlan(); K = eigen; eigen = null; api.sprich('Dein eigenes Bauwerk ist wieder da.'); } } }, 4000); }
  }
  addEventListener('pointerup', lass, O); addEventListener('pointercancel', e => { if (hand.delete(e.pointerId)) { K = zurueck.pop() || K; } }, O);
  undo.addEventListener('click', () => { const v = zurueck.pop(); if (!v) return; K = v; geaendert = true; api.ton('tipp'); }, O);
  let naechste = 0; plan.addEventListener('click', () => { if (!vorlage && K.length) { void merke(); eigen = K.map(k => ({ ...k })); } if (K.length) { merkePlan(); K = []; } vorlage = VORLAGEN[naechste++ % VORLAGEN.length]; jubel = 0; api.ton('tipp'); api.sprich(`Bau das nach: ${vorlage.name}!`); }, O);
  rums.addEventListener('click', () => { if (!K.length) return; merkePlan(); const m = mass(); truemmer = K.map(k => { const [x, y] = rang(k); return { ...k, px: x, py: y, vx: (k.x - BREITE / 2) * 0.5 + (Math.random() - 0.5) * 7, vy: -4 - Math.random() * 9, r: 0, vr: (Math.random() - 0.5) * 0.2, z: m.z }; }); K = []; api.ton('jubel'); api.sprich('Rums!'); }, O);
  foto.addEventListener('click', async () => {
    if (!K.length) return api.sprich('Bau zuerst etwas!'); const L = K, x0 = Math.min(...L.map(k => k.x)), x1 = Math.max(...L.map(k => k.x + KLOTZ[k.t][0])), y1 = Math.max(...L.map(k => k.y + KLOTZ[k.t][1])), s = Math.max(x1 - x0, y1), z = 512 / s, c = document.createElement('canvas'); c.width = c.height = 512; for (const k of L) male(c.getContext('2d'), k.t, (k.x - x0 + (s - (x1 - x0)) / 2) * z, 512 - (k.y + KLOTZ[k.t][1]) * z, z, k.f, figuren.get(k.bild)?.canvas);
    try { await merke(); await api.speichereBild(c, { name: 'Dein Bauwerk', art: 'huepft' }); await api.bildGemalt(); api.ton('jubel'); api.sprich('Dein Bauwerk steht jetzt auf der Wiese!'); await api.aufgabeFertig(); if (!tot) await api.route('wiese'); } catch (f) { console.error('Bauwerk konnte nicht gespeichert werden.', f); api.sprich('Das hat nicht geklappt. Hol bitte einen Erwachsenen.'); }
  }, O);
  const hintergrund = {};
  function bild(t) {
    if (tot || !lw.w) return; const m = mass(), z = m.z; statisch(g, lw.w, lw.h, hintergrund, (q, w, h) => { let v = q.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#8fd8f5'); v.addColorStop(1, '#e2f7fc'); q.fillStyle = v; q.fillRect(0, 0, w, h); for (const [x, y, s] of [[0.2, 0.2, 1], [0.7, 0.13, 0.7], [0.9, 0.34, 0.9]]) for (const [a, b, r] of [[-40, 6, 24], [-10, -8, 34], [26, 0, 28]]) kreis(q, x * w + a * s, y * h + b * s, r * s, '#fff'); oval(q, w * 0.25, m.b + 40, w * 0.5, 110, '#a5dc7e'); oval(q, w * 0.8, m.b + 40, w * 0.45, 90, '#b5e48c'); q.fillStyle = '#74c455'; q.fillRect(0, m.b, w, h); kasten(q, m.x - 10, m.b, z * BREITE + 20, 12, 6, '#d9a45f'); });
    if (vorlage) { const da = passt(vorlage, K); vorlage.teile.forEach((k, i) => { if (da[i]) return; const [x, y] = rang(k); g.globalAlpha = 0.3 + 0.08 * Math.sin(t / 300); male(g, k.t, x, y, z, '#5d7f99'); g.globalAlpha = 1; }); }
    for (const h of hand.values()) { const k = lege(ziel(h), K); if (k && h.p.y < lw.h) { const [x, y] = rang(k); g.globalAlpha = 0.25; male(g, k.t, x, y, z, k.f, figuren.get(k.bild)?.canvas); g.globalAlpha = 1; } }
    for (const k of K) { k.oben ??= k.y; k.v = (k.v || 0) + 0.035; k.oben = Math.max(k.y, k.oben - k.v); if (k.oben === k.y) k.v = 0; const h = jubel && !api.reduziert ? Math.abs(Math.sin((t - jubel) / 160 + k.x)) * 8 : 0, [x, y] = rang({ ...k, y: k.oben }); male(g, k.t, x, y - h, z, k.f, figuren.get(k.bild)?.canvas); }
    for (const k of truemmer) { k.vy += 0.6; k.px += k.vx; k.py += k.vy; k.r += k.vr; const [b, h] = KLOTZ[k.t]; g.save(); g.translate(k.px + b * k.z / 2, k.py + h * k.z / 2); g.rotate(k.r); male(g, k.t, -b * k.z / 2, -h * k.z / 2, k.z, k.f, figuren.get(k.bild)?.canvas); g.restore(); } truemmer = truemmer.filter(k => k.py < lw.h + 200);
    for (const h of hand.values()) { const s = z * 1.06; g.shadowColor = '#0004'; g.shadowBlur = 16; g.shadowOffsetY = 8; male(g, h.k.t, h.p.x - h.dx * s, h.p.y - h.dy * s, s, h.k.f, figuren.get(h.k.bild)?.canvas); g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0; }
  }
  lw.c.klotzPunkt = (x, y) => { const r = lw.c.getBoundingClientRect(), m = mass(); return [r.left + m.x + x * m.z, r.top + m.b - y * m.z]; }; lw.c.kloetze = () => K; lw.c.vorlage = () => vorlage;
  zeigRegal(); const stopp = animieren(bild, api.signal); api.sprich('Bau, was du willst! Zieh die Klötze auf den Platz.'); const sichern = setInterval(() => { if (!document.hidden) void merke(); }, 10000);
  return () => { tot = true; clearTimeout(jubelUhr); clearInterval(sichern); void merke(); ab.abort(); stopp(); lw.ende(); spiel.remove(); };
}
