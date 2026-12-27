import { malzustand } from '../kern.js';
import { stil, el, bildknopf, ICON, leinwand, kreis, kasten, ton as heller, animieren } from '../spiele/buehne.js';
import { artVon } from './wiese.js';
export const ZAHL = ['Null', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf', 'Dreizehn', 'Vierzehn', 'Fünfzehn', 'Sechzehn', 'Siebzehn', 'Achtzehn', 'Neunzehn', 'Zwanzig'];
const BILD = {
  bunt: '<path d="M24 5a19 19 0 1 0 0 38c5 0 4-5 3-7-2-4 1-7 5-7h5c5 0 6-3 6-6C43 12 35 5 24 5z" fill="#e8b98a"/><circle cx="15" cy="17" r="4" fill="#f0463c"/><circle cx="26" cy="13" r="4" fill="#ffd23e"/><circle cx="35" cy="20" r="4" fill="#4fb35a"/><circle cx="13" cy="28" r="4" fill="#3f7ff0"/>',
  nacht: '<path d="M30 6a19 19 0 1 0 12 28A16 16 0 0 1 30 6z" fill="#6f7de0"/><path d="M37 9l1.6 4 4 1.6-4 1.6L37 20l-1.6-3.8-4-1.6 4-1.6z" fill="#ffd23e"/>',
  hut: '<ellipse cx="24" cy="38" rx="20" ry="6" fill="#4b2a86"/><path d="M12 36l3-22h18l3 22z" fill="#6a3fb5"/><path d="M13 30h22l.8 6H12.200z" fill="#ff5f9e"/><path d="M24 2l1.700 4.300L30 8l-4.300 1.700L24 14l-1.700-4.300L18 8l4.300-1.700z" fill="#ffd23e"/>',
  eimer: '<path d="M8 20l18-12 14 18-17 13z" fill="#3f9bea"/><path d="M8 20l18-12 5 6-18 13z" fill="#ff6b52"/><path d="M12 17C9 6 22 2 26 8" fill="none" stroke="#5b3620" stroke-width="3"/><path d="M41 28c4 6 4 12 0 12s-4-6 0-12z" fill="#ff6b52"/>',
  lampe: '<path d="M24 4a14 14 0 0 0-8 25c2 2 2 4 2 6h12c0-2 0-4 2-6A14 14 0 0 0 24 4z" fill="#ffd23e"/><path d="M18 38h12M20 43h8" stroke="#7a8b93" stroke-width="4" stroke-linecap="round"/><path d="M18 15a7 7 0 0 1 6-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  bombe: '<path d="M24 9c5-6 11 0 9 6 7-1 10 7 4 11 5 5 0 12-6 9-2 7-11 7-13 0-7 3-12-5-6-10-6-4-2-12 4-10-2-6 4-11 8-6z" fill="#3f9bea"/><circle cx="18" cy="19" r="3.500" fill="#ffffffa0"/><circle cx="40" cy="9" r="4" fill="#ff6b52"/><circle cx="8" cy="10" r="3" fill="#ffd23e"/><circle cx="41" cy="40" r="3" fill="#4fb35a"/>',
};
const licht = h => (0.3 * parseInt(h.slice(1, 3), 16) + 0.59 * parseInt(h.slice(3, 5), 16) + 0.11 * parseInt(h.slice(5, 7), 16)) / 255;

export async function start(wurzel, api) {
  const motiv = api.aktuell; if (!motiv?.rows) { api.route('auswahl'); return () => {}; }
  stil(); let alt = null; try { alt = await api.fortschritt(motiv.id); } catch (f) { console.error('Fortschritt konnte nicht geladen werden.', f); }
  let S; try { S = malzustand(motiv, { fortschritt: alt?.farben }); } catch (f) { console.error('Ungültiger Fortschritt wird verworfen.', f); S = malzustand(motiv); alt = null; }
  const n = S.n, art = artVon(motiv.art), ab = new AbortController(), O = { signal: ab.signal }, radius = n <= 8 ? 0.6 : n <= 12 ? 0.7 : n <= 16 ? 0.8 : n <= 24 ? 1 : n < 96 ? 1.25 : 1.6, fein = n >= 64, HELL = motiv.pal.map(p => licht(p.hex)), LICHT = motiv.pal.map(p => heller(p.hex, 0.18));
  let farbe = 1, frei = false, tip = -1, fertig = 0, tot = false, wach = 0, sicht = { k: 1, x: 0, y: 0 }, fahrt = null, strich = null, schieb = null, kneif = null, wack = 0, wackAn = -1, folge = 0, teile = [], welle = [], werkzeug = null, uhr = 0, sichern = Promise.resolve();
  const reihe = Array.isArray(alt?.reihe) ? alt.reihe.filter(i => Number.isInteger(i) && i >= 0 && i < n * n) : [], pop = new Map(), zeiger = new Map(), wecke = (ms = 500) => { wach = Math.max(wach, performance.now() + ms); };

  wurzel.replaceChildren(); const spiel = el('section', 'sb-spiel sb-malen', wurzel); spiel.dataset.screen = 'malen'; const raum = el('div', 'sb-raum', spiel), feldraum = el('div', 'sb-malraum', raum), lw = leinwand(feldraum), g = lw.g; lw.c.setAttribute('aria-label', `Malvorlage ${motiv.name}`); lw.neu = () => { spiel.classList.toggle('sb-eng', mass().eng); wecke(); };
  const leiste = el('div', 'sb-leiste', raum), toepfe = el('div', 'sb-werk', leiste), oben = el('div', 'sb-oben', spiel);
  bildknopf(oben, 'Zurück zur Bildauswahl', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('auswahl'), O);
  const ganz = el('button', 'sb-knopf sb-ganz', oben), mini = el('canvas', '', ganz); ganz.type = 'button'; ganz.setAttribute('aria-label', 'Ganzes Bild zeigen'); ganz.hidden = true; mini.width = mini.height = 96; el('span', 'sb-luecke', oben); const obenRechts = el('div', 'sb-oben-rechts', oben);
  const undo = bildknopf(obenRechts, 'Rückgängig', ICON.rueck), bunt = bildknopf(obenRechts, 'Freie Farben', BILD.bunt), nacht = bildknopf(obenRechts, 'Nachtmodus', BILD.nacht); bunt.dataset.action = 'frei';
  const links = el('div', 'sb-helfer sb-helfer-links', feldraum), rechts = el('div', 'sb-helfer sb-helfer-rechts', feldraum), helfer = {};
  for (const [id, name, wo] of [['hut', 'Zauberhut: malt die ganze Farbe', links], ['eimer', 'Farbeimer: füllt eine Fläche', links], ['lampe', 'Lampe: zeigt ein Feld', rechts], ['bombe', 'Farbklecks: malt rundherum', rechts]]) { helfer[id] = bildknopf(wo, name, BILD[id], 'sb-rund'); helfer[id].dataset.helfer = id; } links.hidden = rechts.hidden = api.settings.helfer === false;
  const wiese = bildknopf(raum, 'Zur Spielwiese', ICON.los, 'sb-gruen sb-weiter sb-unten sb-ende-rechts'), naechstes = bildknopf(raum, 'Nächstes Bild', ICON.karte, 'sb-weiter sb-unten sb-ende-links'); wiese.hidden = naechstes.hidden = true;

  toepfe.classList.toggle('sb-viele', motiv.pal.length > 9);
  /* Maße und Sicht */
  const mass = () => { const eng = lw.w < lw.h + 230, hilfe = links.hidden ? 0 : 74, s = eng ? Math.min(lw.w - 24, lw.h - 96 - hilfe) : lw.h - 28; return { s, eng, x: (lw.w - s) / 2, y: eng ? 88 + (lw.h - 88 - hilfe - s) / 2 : (lw.h - s) / 2, z: s / n }; };
  const feld = p => { const m = mass(); return { x: ((p.x - lw.w / 2 - sicht.x) / sicht.k + lw.w / 2 - m.x) / m.z - 0.5, y: ((p.y - lw.h / 2 - sicht.y) / sicht.k + lw.h / 2 - m.y) / m.z - 0.5 }; };
  const nr = f => { const x = Math.round(f.x), y = Math.round(f.y); return x >= 0 && y >= 0 && x < n && y < n ? y * n + x : -1; };
  const klemme = s => { if (s.k < 1.04) return { k: 1, x: 0, y: 0 }; const m = mass(), gx = Math.max(0, (m.s * s.k - lw.w) / 2 + 70), gy = Math.max(0, (m.s * s.k - lw.h) / 2 + 110); return { k: s.k, x: Math.max(-gx, Math.min(gx, s.x)), y: Math.max(-gy, Math.min(gy, s.y)) }; };
  const KMAX = Math.max(8, n / 6), nah = () => Math.max(1, Math.min(KMAX, 40 / mass().z));
  function fliege(i, k = Math.max(sicht.k, nah())) { if (k < 1.15) return; const m = mass(); fahrt = klemme({ k, x: -((i % n + 0.5) * m.z + m.x - lw.w / 2) * k, y: -((Math.floor(i / n) + 0.5) * m.z + m.y - lw.h / 2) * k }); wecke(1500); }
  const offen = i => S.ziel[i] && !S.farben[i] && (frei || S.ziel[i] === farbe);
  /** Sind alle sichtbaren Felder dieser Farbe fertig, fährt die Kamera von selbst zum nächsten. */
  function weiterfahren() {
    if (sicht.k < 1.3) return; const a = feld({ x: 30, y: 60 }), b = feld({ x: lw.w - 30, y: lw.h - 30 }), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; let best = -1, weg = Infinity;
    for (let i = 0; i < n * n; i++) if (offen(i)) { const x = i % n, y = Math.floor(i / n); if (x > a.x && x < b.x && y > a.y && y < b.y) return; const d = Math.hypot(x - mx, y - my); if (d < weg) { weg = d; best = i; } } if (best >= 0) fliege(best, sicht.k);
  }

  /* Farbtöpfe */
  function maleToepfe(hopp) {
    toepfe.replaceChildren(); motiv.pal.forEach((p, i) => { const r = S.restzahl(i + 1), alle = S.ziel.filter(z => z === i + 1).length || 1, b = el('button', 'sb-farbe', toepfe); b.type = 'button'; b.dataset.color = i + 1; b.setAttribute('aria-label', `${i + 1}. ${p.name}. Noch ${r} Felder.`); b.setAttribute('aria-pressed', String(farbe === i + 1)); b.style.setProperty('--c', p.hex); b.style.setProperty('--p', `${(1 - r / alle) * 360}deg`); b.style.color = HELL[i] < 0.55 ? '#fff' : '#26323a'; if (hopp === i + 1) b.classList.add('sb-hopp'); el('span', '', b, r || frei ? String(i + 1) : '✓'); b.addEventListener('click', () => { farbe = i + 1; api.ton('tipp'); api.sprich(`${ZAHL[i + 1]}. ${p.name}.`); maleToepfe(); wecke(); weiterfahren(); }, O); });
    mini.getContext('2d').clearRect(0, 0, 96, 96); const q = mini.getContext('2d'), z = 96 / n; for (let i = 0; i < n * n; i++) if (S.ziel[i]) { q.globalAlpha = S.farben[i] ? 1 : 0.25; q.fillStyle = motiv.pal[(S.farben[i] || S.ziel[i]) - 1].hex; q.fillRect(i % n * z, Math.floor(i / n) * z, z + 0.4, z + 0.4); } q.globalAlpha = 1;
  }
  function werkzeugWahl(id) { werkzeug = werkzeug === id ? null : id; for (const k of ['eimer', 'bombe']) helfer[k].setAttribute('aria-pressed', String(werkzeug === k)); }

  /* Malen */
  function gemalt(L) {
    if (!L.length) return; const m = mass(), t = performance.now(); tip = -1; wecke(900);
    for (const i of L) { pop.set(i, t); reihe.push(i); if (!api.reduziert && teile.length < 90) teile.push({ x: (m.x + (i % n + 0.5) * m.z - lw.w / 2) * sicht.k + lw.w / 2 + sicht.x, y: (m.y + (Math.floor(i / n) + 0.5) * m.z - lw.h / 2) * sicht.k + lw.h / 2 + sicht.y, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4, l: 1, c: motiv.pal[S.farben[i] - 1].hex }); }
    if (t - folge > 70) { folge = t; api.note(60 + [0, 2, 4, 7, 9, 12, 14, 16][Math.floor(Math.random() * 8)], 0.14); }
  }
  function streiche(a, b) { const w = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 3)), neu = []; for (let i = 0; i <= w; i++) neu.push(...S.reiben(a.x + (b.x - a.x) * i / w, a.y + (b.y - a.y) * i / w, radius, farbe).geaendert); gemalt(neu); }
  function flaeche(i) { const L = [i], da = new Set(L), z = S.ziel[i]; for (const a of L) { const x = a % n, y = Math.floor(a / n); for (const [p, q] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const b = q * n + p; if (p >= 0 && q >= 0 && p < n && q < n && !da.has(b) && S.ziel[b] === z) { da.add(b); L.push(b); } } } return L; }
  function umkreis(i) { const r = Math.max(1.6, n / 9), L = []; for (let j = 0; j < n * n; j++) if (Math.hypot(j % n - i % n, Math.floor(j / n) - Math.floor(i / n)) <= r) L.push(j); return L; }
  const abschluss = () => { if (S.fertig()) return void ende(); let hopp; if (!frei && !S.restzahl(farbe)) { for (let k = 1; k <= motiv.pal.length; k++) { const c = (farbe - 1 + k) % motiv.pal.length + 1; if (S.restzahl(c)) { farbe = hopp = c; break; } } api.ton('jubel'); api.sprich(`Super! Jetzt ${ZAHL[farbe]}. ${motiv.pal[farbe - 1].name}.`); } maleToepfe(hopp); weiterfahren(); };
  /** Helfer malen Felder als Welle vom Startpunkt aus, immer in der richtigen Farbe. */
  function zaubere(L, von) {
    const x = von % n, y = Math.floor(von / n), sortiert = L.filter(i => S.ziel[i] && !S.farben[i]).sort((a, b) => Math.hypot(a % n - x, Math.floor(a / n) - y) - Math.hypot(b % n - x, Math.floor(b / n) - y)); if (!sortiert.length) return;
    S.beginneStrich(); S.zaubern(sortiert); S.endeStrich(); const t = performance.now(), takt = Math.min(25, 700 / sortiert.length); sortiert.forEach((i, k) => { pop.set(i, t + k * takt); reihe.push(i); }); wecke(sortiert.length * takt + 700); tip = -1; api.ton('klack'); for (let k = 0; k < 6; k++) welle.push(setTimeout(() => { if (!tot) api.note(60 + k * 3, 0.16); }, k * 90)); merke(); abschluss();
  }
  function merke() { const f = S.exportieren(), r = reihe.slice(-n * n * 2); sichern = sichern.then(() => api.speichereFortschritt(motiv.id, f, r)).catch(x => { console.error('Malstrich konnte nicht gespeichert werden.', x); api.sprich('Achtung, das Bild konnte nicht gespeichert werden. Hol bitte einen Erwachsenen.'); }); }
  function strichEnde() { schieb = null; if (!strich) return; strich = null; S.endeStrich(); merke(); abschluss(); }

  /* Abschluss mit Malfilm */
  const film = document.createElement('canvas'); film.width = film.height = 576; let filmReihe = [], filmBis = 0, filmDauer = 0;
  function punkt(q, i, f) { const x = i % n, y = Math.floor(i / n), a = Math.round(x * 576 / n), b = Math.round(y * 576 / n); q.fillStyle = f; q.fillRect(a, b, Math.round((x + 1) * 576 / n) - a, Math.round((y + 1) * 576 / n) - b); }
  async function ende() {
    if (fertig) return; fertig = performance.now(); fahrt = null; sicht = { k: 1, x: 0, y: 0 }; leiste.hidden = undo.hidden = bunt.hidden = ganz.hidden = links.hidden = rechts.hidden = true;
    const bild = document.createElement('canvas'); bild.width = bild.height = 576; for (let i = 0; i < n * n; i++) if (S.farben[i]) punkt(bild.getContext('2d'), i, motiv.pal[S.farben[i] - 1].hex);
    const da = new Set(); filmReihe = reihe.slice().reverse().filter(i => S.farben[i] && !da.has(i) && da.add(i)).reverse(); const q = film.getContext('2d'); for (let i = 0; i < n * n; i++) if (S.farben[i]) punkt(q, i, da.has(i) ? grau(i, false) : motiv.pal[S.farben[i] - 1].hex); filmDauer = api.reduziert || filmReihe.length < 12 ? 0 : 900 + Math.min(3200, filmReihe.length * 9);
    api.ton('jubel'); api.sprich(`Geschafft! ${motiv.frage || 'Was macht dein Bild jetzt?'}`); await sichern;
    try { await api.speichereBild(bild, { id: motiv.id, name: motiv.name, art }); await api.bildGemalt(); } catch (f) { console.error('Fertiges Bild konnte nicht gespeichert werden.', f); api.sprich('Das Bild konnte nicht gespeichert werden. Hol bitte einen Erwachsenen.'); } if (!tot) wiese.hidden = naechstes.hidden = false;
  }

  /* Bedienung */
  const abstand = () => { const [a, b] = [...zeiger.values()]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  lw.c.addEventListener('pointerdown', e => {
    e.preventDefault(); if (fertig) return; clearTimeout(uhr); wecke(); try { lw.c.setPointerCapture(e.pointerId); } catch { /* künstliche Zeiger im Selbsttest */ } const p = lw.punkt(e); zeiger.set(e.pointerId, p); fahrt = null;
    if (zeiger.size > 1) { strichEnde(); if (zeiger.size === 2 && !fertig) kneif = { ...abstand(), s: { ...sicht } }; return; }
    const f = feld(p), i = nr(f);
    if (werkzeug && i >= 0 && S.ziel[i]) return zaubere(werkzeug === 'eimer' ? flaeche(i) : umkreis(i), i);
    if (api.settings.tipphilfe && i >= 0 && offen(i) && !frei) return zaubere(flaeche(i), i);
    const zieht = sicht.k > 1.15 && (frei ? i < 0 : i < 0 || !offen(i)), falsch = !zieht && i >= 0 && S.ziel[i] && !S.farben[i] && !frei && S.ziel[i] !== farbe; if (falsch) { wack = 1; wackAn = i; api.ton('falsch'); api.sprich(`Hier ist die ${ZAHL[S.ziel[i]]}.`); }
    if (zieht) { schieb = { id: e.pointerId, p, i, s: { ...sicht } }; return; }
    S.beginneStrich(); strich = { id: e.pointerId, f }; streiche(f, f);
  }, O);
  lw.c.addEventListener('pointermove', e => {
    if (!zeiger.has(e.pointerId)) return; const p = lw.punkt(e); zeiger.set(e.pointerId, p); wecke();
    if (kneif && zeiger.size >= 2) { const a = abstand(), k = Math.max(1, Math.min(KMAX, kneif.s.k * a.d / kneif.d)), q = k / kneif.s.k; sicht = klemme({ k, x: a.x - lw.w / 2 - (kneif.x - lw.w / 2 - kneif.s.x) * q, y: a.y - lw.h / 2 - (kneif.y - lw.h / 2 - kneif.s.y) * q }); return; }
    if (schieb?.id === e.pointerId) { sicht = klemme({ k: sicht.k, x: schieb.s.x + p.x - schieb.p.x, y: schieb.s.y + p.y - schieb.p.y }); return; }
    if (strich?.id !== e.pointerId) return; const f = feld(p); streiche(strich.f, f); strich.f = f;
  }, O);
  for (const x of ['pointerup', 'pointercancel']) lw.c.addEventListener(x, e => { const q = schieb?.id === e.pointerId && x === 'pointerup' && !frei ? schieb : null, p = lw.punkt(e); if (q && q.i >= 0 && S.ziel[q.i] && !S.farben[q.i] && Math.hypot(p.x - q.p.x, p.y - q.p.y) < 10) { wack = 1; wackAn = q.i; api.ton('falsch'); api.sprich(`Hier ist die ${ZAHL[S.ziel[q.i]]}.`); wecke(); } zeiger.delete(e.pointerId); if (zeiger.size < 2) kneif = null; if (strich?.id === e.pointerId || schieb?.id === e.pointerId) strichEnde(); }, O);
  lw.c.addEventListener('wheel', e => { e.preventDefault(); if (fertig) return; fahrt = null; const p = lw.punkt(e), k = Math.max(1, Math.min(KMAX, sicht.k * (e.deltaY < 0 ? 1.15 : 0.87))), q = k / sicht.k; sicht = klemme({ k, x: p.x - lw.w / 2 - (p.x - lw.w / 2 - sicht.x) * q, y: p.y - lw.h / 2 - (p.y - lw.h / 2 - sicht.y) * q }); wecke(); }, { signal: ab.signal, passive: false });
  undo.addEventListener('click', () => { if (S.rueckgaengig()) { api.ton('tipp'); merke(); maleToepfe(); wecke(); } }, O);
  bunt.addEventListener('click', () => { frei = !frei; S.freiSchalten(frei); bunt.setAttribute('aria-pressed', String(frei)); api.sprich(frei ? 'Jetzt darfst du malen, wie du willst!' : 'Wieder nach Zahlen.'); maleToepfe(); wecke(); }, O);
  const zeigNacht = () => { spiel.classList.toggle('sb-dunkel', !!api.settings.nacht); nacht.setAttribute('aria-pressed', String(!!api.settings.nacht)); wecke(); };
  nacht.addEventListener('click', () => { api.settings.nacht = !api.settings.nacht; zeigNacht(); api.ton('tipp'); api.settingsSpeichern().catch(f => console.error('Nachtmodus konnte nicht gespeichert werden.', f)); }, O);
  ganz.addEventListener('click', () => { fahrt = { k: 1, x: 0, y: 0 }; wecke(1500); }, O);
  helfer.lampe.addEventListener('click', () => { tip = S.ziel.findIndex((_, i) => offen(i)); if (tip < 0) return; api.ton('tipp'); api.sprich('Schau, hier!'); fliege(tip); wecke(); }, O);
  helfer.hut.addEventListener('click', () => { const L = [...S.ziel.keys()].filter(i => S.ziel[i] === farbe && !S.farben[i]); if (!L.length) return; api.sprich('Simsalabim!'); fahrt = { k: 1, x: 0, y: 0 }; zaubere(L, L[0]); }, O);
  helfer.eimer.addEventListener('click', () => { werkzeugWahl('eimer'); api.ton('tipp'); api.sprich(werkzeug ? 'Tipp auf eine Fläche!' : 'Jetzt malst du wieder selbst.'); }, O);
  helfer.bombe.addEventListener('click', () => { werkzeugWahl('bombe'); api.ton('tipp'); api.sprich(werkzeug ? 'Tipp ins Bild, dann macht es platsch!' : 'Jetzt malst du wieder selbst.'); }, O);
  wiese.addEventListener('click', async () => { await api.aufgabeFertig(); if (!tot) await api.route('wiese'); }, O); naechstes.addEventListener('click', async () => { await api.aufgabeFertig(); if (!tot) await api.route('auswahl'); }, O);

  /* Zeichnen */
  // Von weitem ist ein Feld ein Bildpunkt: Das ganze Blatt wird als ein kleines Bild gezeichnet statt Feld für Feld.
  const blatt = document.createElement('canvas'); blatt.width = blatt.height = n; const bq = blatt.getContext('2d'), punkte = bq.createImageData(n, n), hexe = motiv.pal.map(p => [1, 3, 5].map(i => parseInt(p.hex.slice(i, i + 2), 16)));
  function fernbild(t, dunkel) {
    const d = punkte.data; for (let i = 0, k = 0; i < n * n; i++, k += 4) { const zi = S.ziel[i]; if (!zi) continue; const f = S.farben[i], da = f && t >= (pop.get(i) ?? -1e9); let c; if (da) c = hexe[f - 1]; else if (frei || zi === farbe) c = dunkel ? [169, 133, 39] : [255, 224, 138]; else { const v = Math.round(dunkel ? 46 + HELL[zi - 1] * 62 : 150 + HELL[zi - 1] * 96); c = [v, v + 3, v + (dunkel ? 14 : 6)]; } d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
    bq.putImageData(punkte, 0, 0); return blatt;
  }
  // Glitzer liegt fest je Feld, damit er beim Malen nicht flimmert.
  const zufall = i => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
  function glitzer(x, y, z, i) { g.fillStyle = '#ffffff5c'; for (let k = 0; k < 4; k++) { const s = z * (0.03 + zufall(i * 4 + k) * 0.035); g.fillRect(x + zufall(i * 7 + k * 31) * (z - s), y + zufall(i * 5 + k * 17) * (z - s), s, s); } }
  function funkeln(t, m, z) { for (let k = 0; k < 26; k++) { const takt = t / 1500 + k * 0.39, i = Math.floor(zufall(k * 97 + Math.floor(takt)) * n * n), h = Math.sin((takt % 1) * Math.PI); if (!S.farben[i]) continue; const x = m.x + (i % n + 0.5) * z, y = m.y + (Math.floor(i / n) + 0.5) * z, r = h * (k % 5 ? 6 : 12) / Math.sqrt(sicht.k); g.fillStyle = '#ffffffd9'; g.beginPath(); for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, l = q % 2 ? r * 0.16 : r; g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.fill(); } }
  function grau(i, dunkel) { const l = HELL[S.ziel[i] - 1], v = Math.round(dunkel ? 46 + l * 62 : 188 + l * 60); return `rgb(${v},${v + 3},${v + (dunkel ? 14 : 6)})`; }
  let letztes = 0; // Die Kamerafahrt rechnet mit der Zeit, damit sie auf langsamen Geräten gleich schnell ankommt.
  function bild(t) {
    if (tot || !lw.w || (!fertig && t > wach && !fahrt && tip < 0 && !teile.length && wack <= 0)) { letztes = t; return; }
    const takt = Math.min(0.25, Math.max(0.001, (t - letztes) / 1000)); letztes = t; const dunkel = !!api.settings.nacht, m = mass(), z = m.z; g.fillStyle = dunkel ? '#1b1d33' : '#a8e0f5'; g.fillRect(0, 0, lw.w, lw.h); for (let i = 0; i < 40; i++) kreis(g, (i * 173) % lw.w, (i * 97) % lw.h, dunkel ? 1.5 + i % 3 : 9 + i % 4 * 5, dunkel ? '#ffe9a366' : '#b8e8f9');
    if (fertig) {
      const f = filmDauer ? Math.min(1, (t - fertig) / filmDauer) : 1, q = film.getContext('2d'), soll = Math.floor(f * filmReihe.length); while (filmBis < soll) { const i = filmReihe[filmBis++]; punkt(q, i, motiv.pal[S.farben[i] - 1].hex); }
      const nach = t - fertig - filmDauer, tanzt = nach > 0 && !api.reduziert, s = Math.min(lw.w, lw.h) * 0.66, h = tanzt ? Math.abs(Math.sin(nach / 330)) * 34 : 0; if (nach > 0) { g.save(); g.translate(lw.w / 2, lw.h * 0.43); g.fillStyle = dunkel ? '#ffffff14' : '#ffffff66'; g.rotate(tanzt ? nach / 9000 : 0); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, -lw.w); g.lineTo(60, -lw.w); g.fill(); } g.restore(); }
      g.save(); g.translate(lw.w / 2, lw.h * 0.43 - h); if (tanzt) g.rotate(Math.sin(nach / 400) * 0.06); g.imageSmoothingEnabled = false; g.drawImage(film, -s / 2, -s / 2, s, s); g.restore(); if (tanzt && nach < 2600 && teile.length < 150) teile.push({ x: Math.random() * lw.w, y: -10, vx: (Math.random() - 0.5) * 2, vy: 3, l: 3, c: ['#ff5f7e', '#ffd23e', '#3f9bea', '#4fb35a'][teile.length % 4] });
    } else {
      if (fahrt) { const w = api.reduziert ? 1 : 1 - Math.exp(-7 * takt); sicht = { k: sicht.k + (fahrt.k - sicht.k) * w, x: sicht.x + (fahrt.x - sicht.x) * w, y: sicht.y + (fahrt.y - sicht.y) * w }; if (Math.abs(fahrt.k - sicht.k) < 0.004 && Math.hypot(fahrt.x - sicht.x, fahrt.y - sicht.y) < 0.6) { sicht = fahrt; fahrt = null; } } ganz.hidden = sicht.k < 1.1;
      g.save(); g.translate(lw.w / 2 + sicht.x, lw.h / 2 + sicht.y); g.scale(sicht.k, sicht.k); g.translate(-lw.w / 2, -lw.h / 2); kasten(g, m.x - 7, m.y - 2, m.s + 14, m.s + 14, 14, '#1c4e8026'); kasten(g, m.x - 7, m.y - 7, m.s + 14, m.s + 14, 14, dunkel ? '#2a2d4a' : '#ffffff'); if (fein && z * sicht.k > 14) { g.fillStyle = dunkel ? '#3a3e60' : '#c3cad0'; for (let i = 0; i < n * n; i++) if (S.ziel[i] && !S.farben[i]) { const a = i % n * z + m.x, b = Math.floor(i / n) * z + m.y; if ((a - lw.w / 2) * sicht.k + sicht.x > -lw.w / 2 - 80 && (a - lw.w / 2) * sicht.k + sicht.x < lw.w / 2 + 20 && (b - lw.h / 2) * sicht.k + sicht.y > -lw.h / 2 - 80 && (b - lw.h / 2) * sicht.k + sicht.y < lw.h / 2 + 20) g.fillRect(a, b, z + 0.3, z + 0.3); } } wack = Math.max(0, wack - 0.04); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${z * 0.52}px ui-rounded, system-ui, sans-serif`;
      const puls = 0.5 + 0.5 * Math.sin(t / 260), a0 = feld({ x: 0, y: 0 }), b0 = feld({ x: lw.w, y: lw.h }), zahlen = z * sicht.k > 10, rund = z * sicht.k > (fein ? 14 : 7);
      if (fein && !rund) { g.imageSmoothingEnabled = false; g.drawImage(fernbild(t, dunkel), m.x, m.y, m.s, m.s); if (tip >= 0) { g.globalAlpha = 0.45 + puls * 0.55; kreis(g, m.x + (tip % n + 0.5) * z, m.y + (Math.floor(tip / n) + 0.5) * z, z * 1.6, '#ff6b52'); g.globalAlpha = 1; } } else for (let yy = Math.max(0, Math.floor(a0.y)); yy <= Math.min(n - 1, Math.ceil(b0.y)); yy++) for (let xx = Math.max(0, Math.floor(a0.x)); xx <= Math.min(n - 1, Math.ceil(b0.x)); xx++) {
        const i = yy * n + xx, zi = S.ziel[i]; if (!zi) continue; const x = m.x + xx * z, y = m.y + yy * z, f = S.farben[i], a = f ? Math.min(1, (t - (pop.get(i) ?? -1e9)) / 260) : 0;
        if (f && a > 0) { if (a >= 1) { g.fillStyle = motiv.pal[f - 1].hex; g.fillRect(x, y, z + 0.5, z + 0.5); if (fein) { if (zahlen) glitzer(x, y, z, i); } else if (rund) { g.fillStyle = LICHT[f - 1]; g.fillRect(x + z * 0.08, y + z * 0.08, z * 0.84, z * 0.1); } } else { const k = 0.35 + 0.65 * a + Math.sin(a * Math.PI) * 0.35; g.fillStyle = motiv.pal[f - 1].hex; g.beginPath(); g.roundRect(x + z / 2 - z * k / 2, y + z / 2 - z * k / 2, z * k, z * k, z * 0.3 * (1 - a)); g.fill(); } continue; }
        const passt = frei || zi === farbe, dx = i === wackAn ? Math.sin(wack * 30) * wack * z * 0.2 : 0; g.fillStyle = i === tip ? `rgba(255,107,82,${0.45 + puls * 0.55})` : passt ? (dunkel ? '#a98527' : '#ffe08a') : grau(i, dunkel); if (fein) { if (!passt && i !== tip && !dunkel) g.fillStyle = '#ffffff'; g.fillRect(x + z * 0.02 + dx, y + z * 0.02, z * 0.96, z * 0.96); } else if (rund) { g.beginPath(); g.roundRect(x + z * 0.03 + dx, y + z * 0.03, z * 0.94, z * 0.94, z * 0.14); g.fill(); } else g.fillRect(x, y, z + 0.5, z + 0.5);
        if (zahlen) { g.fillStyle = passt ? (dunkel ? '#fff' : '#6b4a00') : dunkel ? '#a9b0cf' : '#6d7f88'; g.fillText(zi, x + z / 2 + dx, y + z * 0.54, z * 0.8); }
      } if (fein && !api.reduziert) funkeln(t, m, z); g.restore();
    }
    for (const p of teile) { p.x += p.vx; p.y += p.vy; if (!fertig) p.vy += 0.25; p.l -= 0.03; g.globalAlpha = Math.max(0, Math.min(1, p.l)); kreis(g, p.x, p.y, 5, p.c); } g.globalAlpha = 1; teile = teile.filter(p => p.l > 0);
  }
  /* Für den Selbsttest: Bildschirmpunkt eines Feldes */
  lw.c.feldMitte = i => { const r = lw.c.getBoundingClientRect(), m = mass(); return [r.left + lw.w / 2 + sicht.x + (m.x + (i % n + 0.5) * m.z - lw.w / 2) * sicht.k, r.top + lw.h / 2 + sicht.y + (m.y + (Math.floor(i / n) + 0.5) * m.z - lw.h / 2) * sicht.k]; };
  if (!S.restzahl(farbe)) farbe = motiv.pal.findIndex((_, i) => S.restzahl(i + 1)) + 1 || 1;
  maleToepfe(); zeigNacht(); wecke(1500); api.sprich(`${motiv.name}! Reib mit dem Finger über die gelben Felder.`); const stopp = animieren(bild, api.signal); if (S.fertig()) ende(); else uhr = setTimeout(() => { if (!tot && !fertig && mass().z < 26) { const i = S.ziel.findIndex((_, k) => offen(k)); if (i >= 0) fliege(i); } }, 1700);
  return () => { tot = true; clearTimeout(uhr); welle.forEach(clearTimeout); ab.abort(); stopp(); lw.ende(); spiel.remove(); };
}
