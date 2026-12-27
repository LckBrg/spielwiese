// Mitmach-Geschichten: zuhören, Figuren antippen, entscheiden. Jede Geschichte hat mehrere Enden.
import { stil, el, bildknopf, ICON, leinwand, animieren, lebenszeit } from './buehne.js';
import { malkasten, figurSvg, ORTE } from './kulisse.js';
import { BUCH } from './geschichten-buch.js';
const OHR = '<path d="M8 18h8l12-10v32L16 30H8z" fill="#7a4b2a"/><path d="M34 16q6 8 0 16M39 11q10 13 0 26" fill="none" stroke="#7a4b2a" stroke-width="4" stroke-linecap="round"/>';
const enden = G => Object.keys(G.seiten).filter(k => !G.seiten[k].wahl);
export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); const ab = lebenszeit(api), O = { signal: ab.signal }, spiel = el('section', 'sb-spiel sb-kino sb-geschichten', wurzel); spiel.dataset.screen = 'geschichten'; let ende = () => {}, tot = false, gefunden = {};
  try { const [w] = await api.werke('geschichten'), d = w && JSON.parse(w.daten); if (d && typeof d === 'object') gefunden = d; } catch (f) { console.error('Die gefundenen Enden konnten nicht geladen werden.', f); }
  const da = G => enden(G).filter(k => Array.isArray(gefunden[G.id]) && gefunden[G.id].includes(k)), punkte = (G, wo) => { const p = el('div', 'sb-filmpunkte sb-enden', wo), n = da(G).length; enden(G).forEach((_, i) => el('i', i < n ? 'sb-da' : '', p)); };
  function wahl(leise) {
    ende(); ende = () => {}; spiel.replaceChildren(); delete spiel.dataset.buch; const oben = el('div', 'sb-oben', spiel); bildknopf(oben, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese'), O);
    const d = el('div', 'sb-wahl', spiel), r = el('div', 'sb-karten sb-filmkarten', d); for (const G of BUCH) { const b = el('button', 'sb-karte sb-filmkarte', r); b.type = 'button'; b.dataset.buchwahl = G.id; b.setAttribute('aria-label', G.titel); b.style.setProperty('--f', G.farbe); b.innerHTML = figurSvg(G.bild); el('span', '', b, G.titel); punkte(G, b); b.addEventListener('click', () => { api.ton('tipp'); lies(G); }, O); }
    if (!leise) api.sprich('Such dir eine Geschichte aus. Du entscheidest, wie es weitergeht!');
  }
  function lies(G) {
    ende(); spiel.replaceChildren(); spiel.dataset.buch = G.id; const raum = el('div', 'sb-raum', spiel), lw = leinwand(raum), K = malkasten(lw.g), oben = el('div', 'sb-oben', spiel); lw.c.setAttribute('aria-label', G.titel);
    bildknopf(oben, 'Alle Geschichten', ICON.zurueck, 'sb-rot').addEventListener('click', () => { api.schweig(); wahl(true); }, O); el('span', 'sb-luecke', oben); bildknopf(oben, 'Noch einmal vorlesen', OHR).addEventListener('click', () => vorlesen(), O);
    const unten = el('div', 'sb-buchunten', spiel), text = el('p', 'sb-buchtext', unten), knoepfe = el('div', 'sb-buchwahl', unten); let S = G.seiten.start, id = 'start', z = 0, alt = 0, blende = 1, sprung = [], lauf = 0;
    async function vorlesen() { const n = ++lauf; await api.sprich(S.text); if (tot || n !== lauf || !S.wahl || S.wahl.length < 2) return; await new Promise(r => setTimeout(r, 350)); if (tot || n !== lauf) return; for (let i = 0; i < S.wahl.length; i++) { const b = knoepfe.children[i]; if (n !== lauf || !b) return; b.classList.add('sb-dran'); const ok = await api.sprich(i ? `Oder: ${S.wahl[i][1]}?` : `${S.wahl[i][1]}?`); b.classList.remove('sb-dran'); if (!ok) return; } }
    async function seite(neu) {
      id = neu; S = G.seiten[neu]; blende = 1; z = 0; sprung = S.fig.map(() => 0); text.textContent = S.text; knoepfe.replaceChildren(); spiel.dataset.seite = neu; void vorlesen();
      for (const [bild, t, zu] of S.wahl || []) { const b = el('button', 'sb-karte sb-buchknopf', knoepfe); b.type = 'button'; b.dataset.zu = zu; b.setAttribute('aria-label', t); b.innerHTML = figurSvg(bild); el('span', '', b, t); b.addEventListener('click', () => { lauf++; api.ton('tipp'); void seite(zu); }, O); }
      if (S.wahl) return; const neuesEnde = !da(G).includes(neu); if (neuesEnde) gefunden[G.id] = [...da(G), neu];
      const n = el('button', 'sb-karte sb-buchknopf', knoepfe); n.type = 'button'; n.dataset.nochmal = '1'; n.setAttribute('aria-label', 'Noch einmal, mit anderem Ende'); n.innerHTML = figurSvg('books'); el('span', '', n, 'Noch einmal, mit anderem Ende'); n.addEventListener('click', () => { lauf++; api.ton('tipp'); void seite('start'); }, O); punkte(G, knoepfe);
      if (neuesEnde) { try { await api.speichereWerk({ id: 'geschichten', name: 'Geschichten', daten: JSON.stringify(gefunden) }); await api.stern(); await api.aufgabeFertig(); } catch (f) { console.error('Das Ende der Geschichte konnte nicht gespeichert werden.', f); } }
    }
    const lage = i => { const [, x, y, s, art] = S.fig[i], q = api.reduziert ? 0 : z, h = Math.max(0, sprung[i]); let X = x, Y = y, dreh = 0; if (art === 'huepf') Y -= Math.abs(Math.sin(q * 3 + i)) * s * 0.16; if (art === 'flieg') { X += Math.sin(q * 0.8 + i * 2) * 26; Y += Math.sin(q * 1.6 + i) * 16; } if (art === 'schwimm') { X += Math.sin(q * 0.6 + i) * 34; Y += Math.sin(q * 1.3 + i) * 14; dreh = Math.sin(q * 1.3 + i) * 0.07; } if (art === 'wackel') dreh = Math.sin(q * 2.6 + i) * 0.08; if (art === 'dreh') dreh = Math.sin(q * 3) * 0.3; if (h) { Y -= Math.sin(h * Math.PI) * s * 0.45; dreh += h * 6.283; } return { X, Y, s, dreh }; };
    const stopp = animieren(t => { const dt = Math.min(0.05, (t - (alt || t)) / 1000); alt = t; if (tot || !lw.w) return; z += dt; blende = Math.max(0, blende - dt * 2.4); sprung = sprung.map(h => Math.max(0, h - dt * 1.5)); const platz = Math.min(lw.h * 0.42, unten.offsetHeight + 8);
      K.rahmen(lw.w, lw.h, () => { ORTE[S.ort][1](K, z); S.fig.forEach((f, i) => { const L = lage(i); if (['steht', 'huepf', 'wackel', 'dreh'].includes(f[4]) && S.ort !== 'meer' && f[2] > 360) K.oval(f[1], f[2] + f[3] * 0.47, f[3] * 0.36, f[3] * 0.07, '#0002'); K.f(f[0], L.X, L.Y, L.s, { dreh: L.dreh, um: f[5] }); }); K.zart(blende, () => K.himmel('#14122b')); }, platz); }, api.signal);
    lw.c.addEventListener('pointerdown', e => { const p = lw.punkt(e), x = (p.x - K.x) / K.s, y = (p.y - K.y) / K.s; for (let i = S.fig.length - 1; i >= 0; i--) { const L = lage(i); if (Math.hypot(L.X - x, L.Y - y) < L.s * 0.5) { sprung[i] = 1; api.note(64 + i * 3, 0.16); return; } } }, O);
    lw.c.buch = () => ({ id, S }); ende = () => { lauf++; stopp(); lw.ende(); }; void seite('start');
  }
  wahl(); return () => { tot = true; ende(); ab.abort(); api.schweig(); spiel.remove(); };
}
