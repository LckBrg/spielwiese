import { FORM } from '../ausmal-bilder.js';
import { stil, el, bildknopf, ICON, leinwand, kreis, oval, kasten, linie, animieren, lebenszeit } from './buehne.js';
import { PFUETZE, erzeugeStrecke, boden, neuerStand, schritt, kunststueck } from './rennen-kern.js';

/** So nah ist die Kamera: Auto und Strecke füllen auch ein großes iPad. */
const naehe = lw => Math.max(1, Math.min(2.1, Math.min(lw.h / 430, lw.w / 480)));
const FAHRZEUGE = [
  ['racing-car', 'Rennauto'], ['tractor', 'Traktor'], ['fire-engine', 'Feuerwehrauto'],
  ['police-car', 'Polizeiauto'], ['bus', 'Bus'], ['locomotive', 'Lokomotive'],
];
const WELTEN = [
  ['wiese', 'Wiese', '#4fb35a'], ['wueste', 'Wüste', '#e7aa43'], ['schnee', 'Schnee', '#83c9e8'],
];
const PALETTE = ['#ff5f7e', '#ffd23e', '#3f9bea', '#4fb35a', '#9159c9', '#ff86bd'];
const WELT_SVG = {
  wiese: '<circle cx="24" cy="13" r="8" fill="#ffd23e"/><path d="M3 38q9-15 18-3 9-17 24 3v7H3z" fill="#4fb35a"/><path d="M11 38v-9l7-6 7 6v9z" fill="#ff6b52"/>',
  wueste: '<circle cx="34" cy="13" r="9" fill="#ffd23e"/><path d="M3 38q15-24 27 0 8-17 15-2v10H3z" fill="#e9bb68"/><path d="M12 37V24m0 7l-6-4m6 1 6-5" stroke="#4fb35a" stroke-width="4" stroke-linecap="round"/>',
  schnee: '<circle cx="36" cy="12" r="7" fill="#fff"/><path d="M2 40l14-23 13 23 8-14 10 14v5H2z" fill="#fff" stroke="#79b8df" stroke-width="2"/><path d="M13 25l3-8 4 8-4-2z" fill="#83c9e8"/>',
};
const bildLager = new Map();
function formBild(form) {
  if (!bildLager.has(form)) {
    const bild = new Image();
    bild.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 32 32">${FORM[form]}</svg>`)}`;
    bildLager.set(form, bild);
  }
  return bildLager.get(form);
}

function himmel(g, w, h, welt, zeit) {
  const farben = welt === 'wueste' ? ['#85d5ef', '#e9f4d0'] : welt === 'schnee' ? ['#7fc5e8', '#edfaff'] : ['#78d2f3', '#e4f8ff'];
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, farben[0]); v.addColorStop(1, farben[1]); g.fillStyle = v; g.fillRect(0, 0, w, h);
  if (welt === 'schnee') {
    g.fillStyle = '#d7effa'; g.beginPath(); g.moveTo(0, h * 0.58); for (let x = 0; x <= w + 100; x += 95) g.lineTo(x, h * (0.32 + ((x / 95) % 2) * 0.11)); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    kreis(g, w * 0.81, h * 0.17, 34, '#fff');
  } else {
    kreis(g, w * 0.82, h * 0.18, welt === 'wueste' ? 45 : 35, welt === 'wueste' ? '#ffd064' : '#ffe785');
    for (let i = 0; i < 4; i++) {
      const x = ((i * 227 - (zeit * 0.012) % (w + 240)) + w + 240) % (w + 240) - 120, y = h * (0.16 + (i % 2) * 0.12);
      oval(g, x, y, 35, 13, '#ffffffcc'); oval(g, x + 24, y - 5, 23, 16, '#ffffffcc'); oval(g, x + 44, y, 27, 12, '#ffffffcc');
    }
  }
}

function bodenMalen(g, welt, strecke, kamera, w, h) {
  const grund = h * 0.73, scale = Math.min(1.05, h / 520), punkt = x => grund - boden(strecke, x) * scale;
  if (welt !== 'wueste') { g.fillStyle = welt === 'schnee' ? '#d3e9f5' : '#a5dd84'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 30; x += 30) g.lineTo(x, h * 0.57 + Math.sin((x + kamera * 0.33) / 170) * 14); g.lineTo(w + 30, h); g.fill(); }
  if (welt === 'wueste') {
    for (let i = -1; i < 8; i++) { const x = ((i * 180 - kamera * 0.28) % (w + 180) + w + 180) % (w + 180) - 90, y = h * 0.66 + (i % 2) * 24; oval(g, x, y, 130, 90, '#d59b54'); oval(g, x + 25, y - 12, 90, 64, '#e8b465'); }
  } else if (welt === 'schnee') {
    for (let i = 0; i < 7; i++) { const x = ((i * 190 - kamera * 0.33) % (w + 200) + w + 200) % (w + 200) - 100, y = h * 0.6 - (i % 3) * 11; kasten(g, x - 7, y - 45, 14, 48, 5, '#855f4d'); for (const [dx, dy, r] of [[0, -72, 36], [-22, -48, 25], [22, -50, 25]]) kreis(g, x + dx, y + dy, r, '#4e9a80'); }
  } else {
    for (let i = 0; i < 8; i++) { const x = ((i * 146 - kamera * 0.34) % (w + 160) + w + 160) % (w + 160) - 80, y = h * 0.59 - (i % 2) * 16; kasten(g, x - 5, y - 31, 10, 34, 3, '#996036'); kreis(g, x, y - 45, 29, i % 2 ? '#6cbf64' : '#82cf70'); }
  }
  g.beginPath(); g.moveTo(0, h);
  for (let sx = 0; sx <= w + 16; sx += 16) g.lineTo(sx, punkt(kamera + sx));
  g.lineTo(w, h); g.closePath();
  const f = welt === 'wueste' ? '#dbad63' : welt === 'schnee' ? '#eefaff' : '#75c956'; g.fillStyle = f; g.fill();
  g.beginPath(); for (let sx = 0; sx <= w + 16; sx += 16) { const sy = punkt(kamera + sx); if (!sx) g.moveTo(sx, sy); else g.lineTo(sx, sy); }
  g.lineWidth = 13; g.lineCap = 'round'; g.strokeStyle = welt === 'wueste' ? '#f5d894' : welt === 'schnee' ? '#fff' : '#a9df75'; g.stroke();
  g.beginPath(); for (let sx = 0; sx <= w + 16; sx += 16) { const sy = punkt(kamera + sx); if (!sx) g.moveTo(sx, sy + 8); else g.lineTo(sx, sy + 8); }
  g.lineWidth = 3; g.setLineDash([14, 22]); g.strokeStyle = welt === 'schnee' ? '#b5dceb' : '#fff8'; g.stroke(); g.setLineDash([]);
  return { grund, scale, punkt };
}

function fahrzeugMalen(g, fahrzeug, x, radY, neigung, dreh, zeit, tempo, luft) {
  g.save(); g.translate(x, radY - 38); g.rotate(neigung + dreh);
  if (!luft) oval(g, 0, 42, 56, 7, '#00000024');
  const im = formBild(fahrzeug); g.scale(-1, 1); if (im.complete && im.naturalWidth) g.drawImage(im, -58, -57, 116, 116);
  g.restore();
}

function sternMalen(g, x, y, r, t, gross) {
  g.save(); g.translate(x, y); g.rotate(Math.sin(t / 650 + x) * 0.13); g.fillStyle = gross ? '#ffd23e' : '#fff'; g.strokeStyle = '#e8a21d'; g.lineWidth = 3; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  g.closePath(); g.fill(); g.stroke(); g.restore();
}

/** Pfütze in der Mulde. Wer durchfährt, gießt die Blumen daneben, und sie blühen auf. */
function pfuetzeMalen(g, p, cam, m, t, seit, i) {
  const am = x => [x - cam, m.punkt(x)];
  for (const [k, d] of [[0, -96], [1, -74], [2, 74], [3, 98]]) {
    const [x, y] = am(p.x + d), auf = seit ? Math.min(1, Math.max(0, (t - seit - k * 120) / 700)) : 0, hoch = 16 + auf * 20, kopf = y - 4 - hoch;
    linie(g, [[x, y - 3], [x + Math.sin(t / 600 + k) * 2, kopf]], '#3f8f45', 4);
    if (!auf) { oval(g, x, kopf, 5, 7, '#6cbf64'); continue; }
    for (let b = 0; b < 5; b++) kreis(g, x + Math.cos(b * 1.257) * 8 * auf, kopf + Math.sin(b * 1.257) * 8 * auf, 6 * auf, PALETTE[(i + k) % PALETTE.length]);
    kreis(g, x, kopf, 5 * auf, '#fff3c4');
  }
  const spur = (b, dy) => { const L = []; for (let d = -b; d <= b; d += 8) { const [x, y] = am(p.x + d); L.push([x, y + dy]); } return L; };
  linie(g, spur(PFUETZE, 2), '#2f9fdc', 15); linie(g, spur(PFUETZE - 8, 0), '#7fd0f7', 7); linie(g, spur(12, -1), '#e2f6ff', 3);
}

export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren();
  const ab = lebenszeit(api), O = { signal: ab.signal };
  const spiel = el('section', 'sb-spiel sb-rennen', wurzel); spiel.dataset.screen = 'rennen';
  const raum = el('div', 'sb-raum sb-rennen-raum', spiel), lw = leinwand(raum), g = lw.g;
  const oben = el('div', 'sb-oben sb-rennen-oben', spiel);
  bildknopf(oben, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese'), O);
  el('span', 'sb-luecke', oben);
  const auswahl = el('div', 'sb-rennen-wahl', spiel), fahrzeugZeile = el('div', 'sb-rennen-gruppe', auswahl), weltZeile = el('div', 'sb-rennen-gruppe', auswahl);
  fahrzeugZeile.setAttribute('aria-label', 'Fahrzeuge'); weltZeile.setAttribute('aria-label', 'Welten');
  let tropfen = [], bluete = [], platsch = false, fahrzeug = FAHRZEUGE.some(f => f[0] === api.option) ? api.option : null, welt = null, strecke = null, stand = null, alt = 0, tot = false, gas = false, fertigUI = false, konfetti = [];
  const gasK = bildknopf(raum, 'Gas geben. Zum Ausrollen loslassen.', '<path d="M8 36V15c0-5 7-5 7 0v11-17c0-5 7-5 7 0v16-15c0-5 7-5 7 0v16-10c0-5 7-5 7 0v16c0 11-7 18-18 18S8 44 8 36z" fill="#fff" stroke="#278c49" stroke-width="2"/>', 'sb-rennen-gas sb-gruen'); gasK.hidden = true;
  gasK.addEventListener('pointerdown', e => { e.preventDefault(); gas = true; gasK.classList.add('sb-rennen-gas-an'); try { gasK.setPointerCapture(e.pointerId); } catch { /* Testumgebung */ } }, O);
  const loslassen = () => { gas = false; gasK.classList.remove('sb-rennen-gas-an'); };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) gasK.addEventListener(n, loslassen, O);
  addEventListener('pointerup', loslassen, O); addEventListener('pointercancel', loslassen, O); addEventListener('blur', loslassen, O);
  lw.c.setAttribute('aria-label', 'Rennstrecke. Tippe während eines Sprungs für einen Überschlag.');
  lw.c.addEventListener('pointerdown', e => {
    if (stand && !stand.fertig && !stand.luft) { gas = true; gasK.classList.add('sb-rennen-gas-an'); return; } if (!stand || stand.fertig) return;
    gas = true; gasK.classList.add('sb-rennen-gas-an'); e.preventDefault(); const vorher = stand.kunststuecke || 0; stand = kunststueck(stand);
    if (stand.kunststuecke > vorher) { api.ton('jubel'); api.sprich('Turbo!'); }
  }, O);

  function zeigAuswahl() {
    fahrzeugZeile.replaceChildren(); weltZeile.replaceChildren();
    for (const [form, name] of FAHRZEUGE) {
      const b = bildknopf(fahrzeugZeile, name, `<g transform="translate(48 0) scale(-1.5 1.5)">${FORM[form]}</g>`, 'sb-rennen-wahlknopf sb-rennen-auto');
      b.dataset.fahrzeug = form; b.setAttribute('aria-pressed', String(fahrzeug === form));
      b.addEventListener('click', () => { fahrzeug = form; api.ton('tipp'); api.sprich(`${name}! Such dir eine Welt aus.`); zeigAuswahl(); }, O);
    }
    for (const [id, name, farbe] of WELTEN) {
      const b = bildknopf(weltZeile, name, WELT_SVG[id], 'sb-rennen-wahlknopf sb-rennen-welt');
      b.dataset.welt = id; b.style.setProperty('--rennf', farbe); b.setAttribute('aria-pressed', String(welt === id));
      b.addEventListener('click', () => {
        if (!fahrzeug) { api.ton('tipp'); return api.sprich('Such zuerst dein Fahrzeug aus.'); }
        welt = id; api.ton('klack'); starte();
      }, O);
    }
  }
  function sternZiel(p, cam, grund, scale, t) { const sx = p.x - cam; if (sx < -45 || sx > lw.w / naehe(lw) + 45) return; sternMalen(g, sx, grund - p.y * scale - 18, p.gross ? 27 : 19, t, p.gross); }
  function konfettiStart() {
    if (api.reduziert) return;
    konfetti = Array.from({ length: 90 }, (_, i) => ({ x: Math.random() * lw.w, y: -Math.random() * lw.h * 0.8, vy: 90 + Math.random() * 210, d: Math.random() * 6, farbe: PALETTE[i % PALETTE.length] }));
  }
  async function beenden() {
    if (fertigUI || tot) return; fertigUI = true; gas = false; gasK.hidden = true; api.ton('jubel'); api.sprich(`Juhu! Du hast ${stand.sterne} Sterne gesammelt!`); konfettiStart();
    try { await api.bildGemalt(); } catch (f) { console.error('Rennen konnte nicht als fertig gemeldet werden.', f); }
    if (tot) return;
    const nochmal = bildknopf(raum, 'Noch einmal', ICON.neu, 'sb-rennen-ende sb-rennen-nochmal');
    const spielwiese = bildknopf(raum, 'Zur Spielwiese', ICON.los, 'sb-rennen-ende sb-rennen-zurueck sb-gruen');
    const anders = bildknopf(raum, 'Anderes Fahrzeug', `<g transform="translate(48 0) scale(-1.5 1.5)">${FORM[fahrzeug === 'tractor' ? 'racing-car' : 'tractor']}</g>`, 'sb-rennen-ende sb-rennen-anders');
    anders.addEventListener('click', async () => { await api.aufgabeFertig(); if (tot) return; for (const b of raum.querySelectorAll('.sb-rennen-ende')) b.remove(); stand = null; konfetti = []; fahrzeug = null; auswahl.hidden = false; zeigAuswahl(); api.sprich('Such dir ein Fahrzeug aus.'); }, O);
    nochmal.addEventListener('click', async () => { await api.aufgabeFertig(); if (!tot) starte(); }, O);
    spielwiese.addEventListener('click', async () => { await api.aufgabeFertig(); if (!tot) api.route('wiese'); }, O);
  }
  function starte() {
    for (const b of raum.querySelectorAll('.sb-rennen-ende')) b.remove();
    auswahl.hidden = true; raum.hidden = false; gasK.hidden = false; stand = neuerStand(strecke = erzeugeStrecke(Math.floor(Math.random() * 0x7fffffff)));
    alt = 0; fertigUI = false; tropfen = []; bluete = []; platsch = false; konfetti = []; api.sprich('Halt den Finger drauf, dann gibst du Gas! Tipp in der Luft, dann kommt der Turbo!');
    lw.passe();
  }
  function malen(t) {
    if (tot || !lw.w || !stand) return;
    const dt = Math.min(0.05, Math.max(0, (t - (alt || t)) / 1000)); alt = t;
    if (!stand.fertig) {
      const vorher = stand.sterne; stand = schritt(stand, strecke, dt, gas);
      if (stand.sterne > vorher) { api.ton('klack'); api.note(68 + Math.min(12, stand.sterne), 0.12); }
      stand.nass.forEach((n, i) => {
        if (!n || bluete[i]) return; bluete[i] = t; api.ton('wasser'); if (!platsch) { platsch = true; api.sprich('Platsch! Jetzt blühen die Blumen!'); }
        if (!api.reduziert) for (let k = 0; k < 18; k++) tropfen.push({ x: stand.x + (Math.random() - 0.5) * 60, y: stand.y + 6, vx: (Math.random() - 0.4) * 260 + stand.tempo * 0.5, vy: 120 + Math.random() * 190, r: 3 + Math.random() * 5 });
      });
      if (stand.fertig) void beenden();
    }
    const N = naehe(lw), W = lw.w / N, H = lw.h / N; g.save(); g.scale(N, N); himmel(g, W, H, welt, t);
    const cam = stand.x - W * 0.3, m = bodenMalen(g, welt, strecke, cam, W, H);
    strecke.pfuetzen.forEach((p, i) => { if (p.x > cam - 160 && p.x < cam + W + 160) pfuetzeMalen(g, p, cam, m, t, bluete[i], i); });
    for (let i = 0; i < strecke.sterne.length; i++) if (!stand.gesammelt?.[i]) sternZiel(strecke.sterne[i], cam, m.grund, m.scale, t);
    const carX = stand.x - cam, carY = m.grund - stand.y * m.scale;
    if (stand.turbo > 0 && !stand.fertig) for (let i = 0; i < 6; i++) { const k = (t / 260 + i / 6) % 1; g.globalAlpha = 1 - k; kreis(g, carX - 46 - k * 62, carY - 18 + Math.sin(i * 5) * 9, 11 * (1 - k * 0.5), i % 2 ? '#ff932e' : '#ffd23e'); g.globalAlpha = 1; }
    fahrzeugMalen(g, fahrzeug, carX, carY, stand.neigung, stand.flipWinkel, t, stand.tempo, stand.luft);
    for (const p of tropfen) { p.vy -= 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; kreis(g, p.x - cam, m.grund - p.y * m.scale, p.r, '#5cc0f2'); } tropfen = tropfen.filter(p => p.y > boden(strecke, p.x) - 4);
    if (!fertigUI) {
      const zielX = strecke.ziel - cam;
      if (zielX > -20 && zielX < W + 30) { linie(g, [[zielX, carY - 118], [zielX, m.punkt(strecke.ziel)]], '#fff', 7); kreis(g, zielX, carY - 118, 18, '#ff6b52'); }
    }
    g.restore();
    for (const p of konfetti) { p.y += p.vy * dt; p.d += dt * 5; g.save(); g.translate(p.x, p.y); g.rotate(p.d); g.fillStyle = p.farbe; g.fillRect(-6, -10, 12, 20); g.restore(); if (p.y > lw.h + 24) { p.y = -20; p.x = Math.random() * lw.w; } }
  }
  lw.c.stand = () => ({ fertig: !!stand?.fertig, x: stand?.x || 0, ziel: strecke?.ziel || 0, sterne: stand?.sterne || 0, nass: stand?.nass.filter(Boolean).length || 0 });
  lw.c.vorspulen = sekunden => {
    let rest = Math.max(0, Number.isFinite(Number(sekunden)) ? Number(sekunden) : 0);
    while (rest > 0 && stand && !stand.fertig) { const dt = Math.min(0.05, rest); stand = schritt(stand, strecke, dt, true); rest -= dt; }
    if (stand?.fertig) void beenden();
  };
  await api.setRouteOption(null); zeigAuswahl(); api.sprich(fahrzeug ? 'Dein Fahrzeug steht bereit! Such dir eine Welt aus.' : 'Such zuerst ein Fahrzeug aus und dann deine Welt.');
  const stopp = animieren(malen, api.signal);
  return () => { tot = true; gas = false; ab.abort(); stopp(); lw.ende(); spiel.remove(); };
}
