import { FORM } from '../ausmal-bilder.js';
import { stil, el, bildknopf, ICON, leinwand, kreis, oval, kasten, linie, animieren, lebenszeit } from './buehne.js';

const ORTE = [
  { id: 'bauernhof', name: 'Bauernhof', sticker: [['cow', 'Kuh'], ['pig', 'Schwein'], ['rooster', 'Hahn'], ['horse', 'Pferd'], ['tractor', 'Traktor'], ['rabbit', 'Hase'], ['sunflower', 'Sonnenblume'], ['butterfly', 'Schmetterling'], ['strawberry', 'Erdbeere']] },
  { id: 'meer', name: 'Meer', sticker: [['dolphin', 'Delfin'], ['tropical-fish', 'Fisch'], ['octopus', 'Oktopus'], ['crab', 'Krebs'], ['turtle', 'Schildkröte'], ['coral', 'Koralle'], ['seal', 'Robbe'], ['spiral-shell', 'Muschel'], ['star', 'Seestern']] },
  { id: 'weltall', name: 'Weltall', sticker: [['rocket', 'Rakete'], ['alien', 'Weltraumfreund'], ['robot', 'Roboter'], ['ringed-planet', 'Ringplanet'], ['satellite', 'Satellit'], ['shooting-star', 'Sternschnuppe'], ['sauropod', 'Weltraum-Dino'], ['star', 'Stern']] },
  { id: 'schloss', name: 'Schloss', sticker: [['unicorn', 'Einhorn'], ['dragon', 'Drache'], ['crown', 'Krone'], ['castle', 'Schloss'], ['carousel-horse', 'Karussellpferd'], ['bouquet', 'Blumenstrauß'], ['tulip', 'Tulpe'], ['balloon', 'Luftballon']] },
  { id: 'stadt', name: 'Stadt', sticker: [['bus', 'Bus'], ['police-car', 'Polizeiauto'], ['fire-engine', 'Feuerwehrauto'], ['helicopter', 'Hubschrauber'], ['house-with-garden', 'Haus'], ['dog', 'Hund'], ['cat', 'Katze'], ['ice-cream', 'Eis']] },
];
const ORT = new Map(ORTE.map(o => [o.id, o]));
const MUELL_SVG = '<path d="M11 14h26l-2 28H13z" fill="#fff" stroke="#52727f" stroke-width="3" stroke-linejoin="round"/><path d="M8 11h32M17 7h14" fill="none" stroke="#52727f" stroke-width="4" stroke-linecap="round"/><path d="M19 19v17m10-17v17" stroke="#91b9c9" stroke-width="3" stroke-linecap="round"/>';
const WELT_SVG = '<rect x="4" y="8" width="40" height="32" rx="6" fill="#fff"/><rect x="7" y="11" width="34" height="26" rx="4" fill="#8fd8f5"/><circle cx="34" cy="18" r="4" fill="#ffd23e"/><path d="M7 33q10-14 18-4 7-9 16 0v4a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z" fill="#5fb04a"/>';
const bildLager = new Map();
const klammer = (x, a, b) => Math.max(a, Math.min(b, x));
const winkelDelta = (a, b) => ((a - b + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
function formBild(form) {
  if (!bildLager.has(form)) {
    const bild = new Image();
    bild.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 32 32">${FORM[form]}</svg>`)}`;
    bildLager.set(form, bild);
  }
  return bildLager.get(form);
}
/** Ausgeschnittener Aufkleber: weißer Rand rund um die Figur und ein leichter Schatten, einmal vorbereitet. */
const kleber = new Map();
function aufkleber(form) {
  if (kleber.has(form)) return kleber.get(form); const im = formBild(form); if (!im.complete || !im.naturalWidth) return null;
  const neu = () => { const c = document.createElement('canvas'); c.width = c.height = 360; return c; }, weiss = neu(), q = weiss.getContext('2d');
  for (let i = 0; i < 20; i++) q.drawImage(im, 34 + Math.cos(i / 20 * 6.283) * 11, 34 + Math.sin(i / 20 * 6.283) * 11, 292, 292); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, 360, 360);
  const c = neu(), g = c.getContext('2d'); g.shadowColor = '#26323a55'; g.shadowBlur = 9; g.shadowOffsetY = 5; g.drawImage(weiss, 0, 0); g.shadowColor = 'transparent'; g.drawImage(im, 34, 34, 292, 292); kleber.set(form, c); return c;
}
const svgForm = form => `<svg viewBox="0 0 32 32" aria-hidden="true">${FORM[form]}</svg>`;

function hintergrund(g, id, w, h, zeit = 0) {
  const verlauf = (oben, unten) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, oben); f.addColorStop(1, unten); g.fillStyle = f; g.fillRect(0, 0, w, h); };
  if (id === 'bauernhof') {
    verlauf('#8bdbfa', '#f7f3cf'); kreis(g, w * 0.82, h * 0.18, h * 0.075, '#ffe079');
    oval(g, w * 0.2, h * 0.77, w * 0.45, h * 0.2, '#91d577'); oval(g, w * 0.8, h * 0.81, w * 0.43, h * 0.24, '#6fc56e');
    const x = w * 0.55, y = h * 0.42, bw = Math.min(w * 0.29, h * 0.38); kasten(g, x - bw / 2, y, bw, h * 0.36, 8, '#f0805c');
    g.fillStyle = '#b94f45'; g.beginPath(); g.moveTo(x - bw * 0.63, y + 3); g.lineTo(x, y - h * 0.17); g.lineTo(x + bw * 0.63, y + 3); g.closePath(); g.fill();
    kasten(g, x - bw * 0.08, y + h * 0.17, bw * 0.16, h * 0.19, 8, '#7b4a36');
    for (let i = 0; i < 6; i++) { const fx = i * w / 5; linie(g, [[fx, h * 0.73], [fx, h * 0.9]], '#f5e1b5', 5); }
    linie(g, [[0, h * 0.77], [w, h * 0.77]], '#f5e1b5', 5); linie(g, [[0, h * 0.86], [w, h * 0.86]], '#f5e1b5', 5);
  } else if (id === 'meer') {
    verlauf('#8edbf5', '#e3f7ef'); kreis(g, w * 0.82, h * 0.16, h * 0.065, '#ffe27d');
    g.fillStyle = '#46badb'; g.fillRect(0, h * 0.43, w, h * 0.57);
    for (let i = 0; i < 7; i++) { const y = h * (0.53 + i * 0.07), x = ((i * 129 + zeit * 0.018) % (w + 120)) - 60; linie(g, [[x, y], [x + 55, y - 5], [x + 110, y]], '#aeeaf2', 4); }
    oval(g, w * 0.22, h * 0.92, w * 0.3, h * 0.12, '#f0d99c');
  } else if (id === 'weltall') {
    verlauf('#17245a', '#472c82');
    for (let i = 0; i < 48; i++) { const x = (i * 73 + 19) % Math.max(1, w), y = (i * 47 + 13) % Math.max(1, h * 0.8); kreis(g, x, y, i % 5 === 0 ? 2.7 : 1.6, '#fff3b0'); }
    kreis(g, w * 0.78, h * 0.3, h * 0.16, '#be87db'); oval(g, w * 0.78, h * 0.3, h * 0.25, h * 0.07, '#eab9ed', -0.3);
    kreis(g, w * 0.2, h * 0.76, h * 0.08, '#7898db');
  } else if (id === 'schloss') {
    verlauf('#a7dafa', '#fbe6f5'); kreis(g, w * 0.82, h * 0.18, h * 0.075, '#ffdb83');
    oval(g, w * 0.22, h * 0.86, w * 0.48, h * 0.2, '#8acb82'); oval(g, w * 0.8, h * 0.86, w * 0.46, h * 0.2, '#79bc7e');
    const cx = w * 0.53, base = h * 0.8, cw = Math.min(w * 0.52, h * 0.49), ch = h * 0.4;
    kasten(g, cx - cw * 0.31, base - ch * 0.73, cw * 0.62, ch * 0.73, 6, '#edb9c8');
    for (const dx of [-0.31, 0, 0.31]) {
      const tx = cx + dx * cw, tw = cw * (dx ? 0.24 : 0.34), th = ch * (dx ? 0.83 : 1.18);
      kasten(g, tx - tw / 2, base - th, tw, th, 4, '#e69db6');
      g.fillStyle = '#be708e'; g.beginPath(); g.moveTo(tx - tw * 0.58, base - th + 1); g.lineTo(tx, base - th - h * 0.12); g.lineTo(tx + tw * 0.58, base - th + 1); g.closePath(); g.fill();
      kasten(g, tx - tw * 0.11, base - th * 0.8, tw * 0.22, th * 0.3, 9, '#fff0d4');
    }
  } else {
    verlauf('#83d4f4', '#f1f3df'); kreis(g, w * 0.82, h * 0.16, h * 0.06, '#ffe077');
    const colors = ['#7eb8cc', '#f0a96b', '#a792cf', '#76b993', '#e17e7e'];
    for (let i = 0; i < 7; i++) {
      const bw = w / 10, bh = h * (0.35 + (i % 3) * 0.12), x = i * w / 7;
      kasten(g, x, h * 0.75 - bh, bw, bh, 5, colors[i % colors.length]);
      for (let y = h * 0.75 - bh + 12; y < h * 0.73; y += 22) for (let xx = x + 10; xx < x + bw - 8; xx += 18) kasten(g, xx, y, 7, 10, 2, '#e5f7f7');
    }
    g.fillStyle = '#757d87'; g.fillRect(0, h * 0.75, w, h * 0.25); linie(g, [[w * 0.5, h * 0.76], [w * 0.5, h]], '#fff1aa', 4);
  }
}

function maleSticker(g, sticker, w, h, zeit) {
  const x = sticker.x * w, y = sticker.y * h, b = sticker.b * Math.min(w, h);
  const sprung = sticker.hoppBis > zeit ? Math.sin((sticker.hoppBis - zeit) / 550 * Math.PI) * 22 : 0;
  g.save(); g.translate(x, y - sprung); g.rotate(sticker.dreh || 0); g.scale(1 + sprung / 240, 1 + sprung / 240);
  const im = aufkleber(sticker.form); if (im) g.drawImage(im, -b * 0.58, -b * 0.58, b * 1.16, b * 1.16);
  g.restore();
}

function datenPruefen(daten) {
  if (!Array.isArray(daten)) return [];
  return daten.slice(0, 120).filter(s => s && FORM[s.form] && [s.x, s.y, s.b, s.dreh].every(Number.isFinite))
    .map(s => ({ form: s.form, x: klammer(s.x, 0.03, 0.97), y: klammer(s.y, 0.03, 0.97), b: klammer(s.b, 0.09, 0.48), dreh: klammer(s.dreh, -Math.PI * 2, Math.PI * 2) }));
}

export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren();
  const abort = lebenszeit(api), O = { signal: abort.signal };
  const spiel = el('section', 'sb-spiel sb-sticker', wurzel); spiel.dataset.screen = 'sticker';
  const raum = el('div', 'sb-raum sb-sticker-raum', spiel), lw = leinwand(raum), g = lw.g; lw.c.classList.add('sb-sticker-leinwand');
  const oben = el('div', 'sb-oben sb-sticker-oben', spiel);
  bildknopf(oben, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese'), O);
  el('span', 'sb-luecke', oben);
  const ortKnopf = bildknopf(oben, 'Anderer Ort', WELT_SVG, 'sb-sticker-ort');
  const zurueck = bildknopf(oben, 'Rückgängig', ICON.rueck, 'sb-sticker-undo');
  const muell = el('div', 'sb-sticker-muell', raum); muell.setAttribute('role', 'img'); muell.setAttribute('aria-label', 'Papierkorb: Sticker hierher ziehen'); muell.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${MUELL_SVG}</svg>`;
  const regal = el('div', 'sb-sticker-regal', spiel), auswahl = el('div', 'sb-sticker-wahl', spiel), karten = el('div', 'sb-sticker-orte', auswahl);
  const werke = new Map(ORTE.map(o => [o.id, []])), undo = [];
  let ort = null, stickers = [], tot = false, sicherUhr = 0, speicherKette = Promise.resolve();
  const finger = new Map(), hand = new Map();

  try {
    const alt = await api.werke('sticker-');
    for (const w of alt || []) {
      const id = String(w?.id || '').slice('sticker-'.length);
      if (!w?.id?.startsWith('sticker-') || !ORT.has(id)) continue;
      try { werke.set(id, datenPruefen(JSON.parse(w.daten))); } catch { werke.set(id, []); }
    }
  } catch (f) { console.error('Stickerstände konnten nicht geladen werden.', f); }
  if (tot) return () => {};

  function snapshot() { undo.push(stickers.map(s => ({ form: s.form, x: s.x, y: s.y, b: s.b, dreh: s.dreh }))); if (undo.length > 30) undo.shift(); zurueck.disabled = !undo.length; }
  function speichern(id = ort) {
    if (!id || !ORT.has(id)) return Promise.resolve();
    const name = ORT.get(id).name, daten = JSON.stringify((id === ort ? stickers : werke.get(id) || []).map(({ form, x, y, b, dreh }) => ({ form, x, y, b, dreh })));
    speicherKette = speicherKette.catch(() => {}).then(() => api.speichereWerk({ id: `sticker-${id}`, name: `Stickerwelt: ${name}`, daten })).catch(f => console.error(`Stickerstand ${name} konnte nicht gespeichert werden.`, f));
    return speicherKette;
  }
  function aenderung() {
    werke.set(ort, stickers.map(s => ({ form: s.form, x: s.x, y: s.y, b: s.b, dreh: s.dreh })));
    clearTimeout(sicherUhr); sicherUhr = setTimeout(() => { sicherUhr = 0; void speichern(ort); }, 500);
  }
  function auswahlZeigen() {
    ort = null; raum.hidden = true; regal.hidden = true; muell.hidden = true; auswahl.hidden = false; ortKnopf.hidden = true; zurueck.hidden = true;
    api.sprich('Wohin möchtest du gehen?');
  }
  function ortOeffnen(id) {
    ort = id; stickers = (werke.get(id) || []).map(s => ({ ...s })); undo.length = 0; zurueck.disabled = true;
    auswahl.hidden = true; raum.hidden = false; regal.hidden = false; muell.hidden = false; ortKnopf.hidden = false; zurueck.hidden = false;
    regal.replaceChildren(); const leiste = el('div', 'sb-sticker-leiste', regal);
    for (const [form, name] of ORT.get(id).sticker) {
      const b = el('button', 'sb-knopf sb-sticker-knopf', leiste); b.type = 'button'; b.dataset.form = form; b.setAttribute('aria-label', name); b.innerHTML = svgForm(form);
      b.addEventListener('click', e => { if (e.detail === 0) legeSticker(form, 0.5, 0.48); }, O);
    }
    lw.passe(); api.ton('tipp'); api.sprich(`${ORT.get(id).name}! Zieh die Sticker auf den Ort.`);
  }
  function legeSticker(form, x, y) {
    if (!FORM[form] || stickers.length >= 120) return;
    snapshot(); stickers.push({ form, x: klammer(x, 0.05, 0.95), y: klammer(y, 0.05, 0.95), b: 0.23, dreh: 0, hoppBis: performance.now() + 550 });
    aenderung(); api.ton('klack'); api.sprich(ORT.get(ort).sticker.find(s => s[0] === form)?.[1] || 'Sticker');
  }
  function hit(p) {
    const b = Math.min(lw.w, lw.h);
    for (let i = stickers.length - 1; i >= 0; i--) { const s = stickers[i], dx = p.x - s.x * lw.w, dy = p.y - s.y * lw.h; if (Math.hypot(dx, dy) < s.b * b * 0.62) return s; }
    return null;
  }
  function trashDrop(e) {
    const r = muell.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }
  function centerAndDistance(a, b) {
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    return { x, y, dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), angle: Math.atan2(b.y - a.y, b.x - a.x) };
  }
  function pinchStart(z) {
    const a = finger.get(z.ids[0])?.p, b = finger.get(z.ids[1])?.p; if (!a || !b) return;
    const m = centerAndDistance(a, b); z.mode = 'pinch'; z.base = { x: z.item.x, y: z.item.y, b: z.item.b, dreh: z.item.dreh, ...m };
  }
  function fingerStart(e) {
    if (!ort) return; const p = lw.punkt(e), item = hit(p); if (!item) return;
    try { lw.c.setPointerCapture(e.pointerId); } catch { /* Testumgebung */ }
    finger.set(e.pointerId, { p, start: p });
    let z = hand.get(item);
    if (!z) { z = { item, ids: [e.pointerId], mode: 'move', base: { x: item.x, y: item.y, p }, bewegt: false, gesichert: false }; hand.set(item, z); }
    else if (z.ids.length < 2) { z.ids.push(e.pointerId); pinchStart(z); }
  }
  function fingerBewegt(e) {
    const f = finger.get(e.pointerId); if (!f) return;
    f.p = lw.punkt(e); const z = [...hand.values()].find(q => q.ids?.includes(e.pointerId)); if (!z) return;
    const a = z.mode === 'pinch' ? finger.get(z.ids[0])?.p : f.p, b = z.mode === 'pinch' ? finger.get(z.ids[1])?.p : null;
    if (z.mode === 'move') {
      const dx = f.p.x - f.start.x, dy = f.p.y - f.start.y;
      if (Math.hypot(dx, dy) < 6 && !z.bewegt) return;
      if (!z.gesichert) { snapshot(); z.gesichert = true; }
      z.bewegt = true; z.item.x = klammer(z.base.x + dx / Math.max(1, lw.w), 0.02, 0.98); z.item.y = klammer(z.base.y + dy / Math.max(1, lw.h), 0.02, 0.98);
    } else if (a && b) {
      const m = centerAndDistance(a, b), base = z.base;
      if (!z.gesichert && (Math.abs(m.dist - base.dist) > 3 || Math.abs(m.angle - base.angle) > 0.035 || Math.hypot(m.x - base.x, m.y - base.y) > 3)) { snapshot(); z.gesichert = true; }
      z.bewegt ||= z.gesichert;
      z.item.x = klammer(base.x + (m.x - base.x) / Math.max(1, lw.w), 0.02, 0.98);
      z.item.y = klammer(base.y + (m.y - base.y) / Math.max(1, lw.h), 0.02, 0.98);
      z.item.b = klammer(base.b * m.dist / base.dist, 0.1, 0.48);
      z.item.dreh = base.dreh + winkelDelta(m.angle, base.angle);
    }
  }
  function fingerEnd(e, abgebrochen = false) {
    const f = finger.get(e.pointerId); finger.delete(e.pointerId); if (!f) return;
    const z = [...hand.values()].find(q => q.ids?.includes(e.pointerId)); if (!z) return;
    if (z.mode === 'pinch' && z.ids.length === 2) {
      z.ids = z.ids.filter(id => id !== e.pointerId); const rest = finger.get(z.ids[0]);
      if (rest) { z.mode = 'move'; z.base = { x: z.item.x, y: z.item.y, p: rest.p }; rest.start = rest.p; }
      if (z.bewegt) aenderung(); return;
    }
    hand.delete(z.item);
    if (z.bewegt) {
      if (!abgebrochen && trashDrop(e)) { stickers = stickers.filter(s => s !== z.item); api.ton('klack'); api.sprich('Weg damit!'); }
      aenderung();
    } else if (!abgebrochen) {
      z.item.hoppBis = performance.now() + 550; api.ton('tipp');
      api.sprich(ORT.get(ort).sticker.find(s => s[0] === z.item.form)?.[1] || 'Sticker');
    }
  }
  function regalfinger(e) {
    const b = e.target.closest?.('[data-form]'); if (!b || !ort) return;
    const form = b.dataset.form; hand.set(e.pointerId, { regal: true, form, start: { x: e.clientX, y: e.clientY }, p: { x: e.clientX, y: e.clientY }, bewegt: false });
  }
  function regalBewegt(e) {
    const z = hand.get(e.pointerId); if (!z?.regal) return;
    z.p = { x: e.clientX, y: e.clientY }; z.bewegt ||= Math.hypot(z.p.x - z.start.x, z.p.y - z.start.y) > 12;
  }
  function regalEnd(e, abgebrochen = false) {
    const z = hand.get(e.pointerId); if (!z?.regal) return; hand.delete(e.pointerId);
    if (abgebrochen) return;
    const r = lw.c.getBoundingClientRect(), innen = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (innen && !trashDrop(e)) legeSticker(z.form, (e.clientX - r.left) / Math.max(1, r.width), (e.clientY - r.top) / Math.max(1, r.height));
    else if (!z.bewegt) legeSticker(z.form, 0.5, 0.48);
  }
  lw.c.addEventListener('pointerdown', fingerStart, O);
  window.addEventListener('pointerdown', regalfinger, O);
  window.addEventListener('pointermove', e => { if (finger.has(e.pointerId)) fingerBewegt(e); else regalBewegt(e); }, O);
  window.addEventListener('pointerup', e => { if (finger.has(e.pointerId)) fingerEnd(e); else regalEnd(e); }, O);
  window.addEventListener('pointercancel', e => { if (finger.has(e.pointerId)) fingerEnd(e, true); else regalEnd(e, true); }, O);
  zurueck.addEventListener('click', () => {
    const alt = undo.pop(); if (!alt) return; stickers = alt.map(s => ({ ...s })); zurueck.disabled = !undo.length; aenderung(); api.ton('tipp');
  }, O);
  ortKnopf.addEventListener('click', () => { void speichern(); auswahlZeigen(); }, O);
  for (const o of ORTE) {
    const b = el('button', 'sb-sticker-ortkarte', karten); b.type = 'button'; b.setAttribute('aria-label', o.name);
    const mini = el('canvas', 'sb-sticker-mini', b); mini.width = 300; mini.height = 172; hintergrund(mini.getContext('2d'), o.id, mini.width, mini.height);
    b.addEventListener('click', () => ortOeffnen(o.id), O);
  }
  function malen(t) {
    if (tot || !ort || !lw.w || !lw.h) return;
    hintergrund(g, ort, lw.w, lw.h, t);
    for (const s of stickers) maleSticker(g, s, lw.w, lw.h, t);
    if (hand.size && [...hand.values()].some(z => z.regal)) {
      const z = [...hand.values()].find(v => v.regal && v.bewegt), r = lw.c.getBoundingClientRect();
      if (z) { const p = z.p; g.globalAlpha = 0.68; maleSticker(g, { form: z.form, x: (p.x - r.left) / Math.max(1, r.width), y: (p.y - r.top) / Math.max(1, r.height), b: 0.23, dreh: 0 }, lw.w, lw.h, t); g.globalAlpha = 1; }
    }
  }
  lw.c.sticker = () => stickers.map(({ form, x, y }) => ({ form, x: x * lw.w, y: y * lw.h }));
  auswahlZeigen(); const stopp = animieren(malen, api.signal);
  return () => {
    tot = true; clearTimeout(sicherUhr); abort.abort(); stopp(); lw.ende();
    if (ort) { werke.set(ort, stickers.map(s => ({ form: s.form, x: s.x, y: s.y, b: s.b, dreh: s.dreh }))); void speichern(ort); }
    spiel.remove();
  };
}
