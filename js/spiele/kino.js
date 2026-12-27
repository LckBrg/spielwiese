// Kino: Erklärfilme zum Anschauen, Anhalten und Zurückspringen. Danach eine Frage, bei der man nichts verlieren kann.
import { stil, el, bildknopf, ICON, leinwand, animieren, lebenszeit } from './buehne.js';
import { misch } from './bilder.js';
import { malkasten, figurSvg } from './kulisse.js';
import { FILME } from './filme.js';
const PAUSE = '<rect x="11" y="8" width="9" height="32" rx="3" fill="#fff"/><rect x="28" y="8" width="9" height="32" rx="3" fill="#fff"/>', NOCHMAL = '<path d="M38 24a14 14 0 1 1-5-11M34 4v10H24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
const VOR = '<path d="M16 9l17 15-17 15z" fill="#7a4b2a"/><rect x="35" y="9" width="5" height="30" rx="2" fill="#7a4b2a"/>', RUECK = '<path d="M32 9L15 24l17 15z" fill="#7a4b2a"/><rect x="8" y="9" width="5" height="30" rx="2" fill="#7a4b2a"/>';
export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); const ab = lebenszeit(api), O = { signal: ab.signal }, spiel = el('section', 'sb-spiel sb-kino', wurzel); spiel.dataset.screen = 'kino'; let ende = () => {}, tot = false;
  function wahl(leise) {
    ende(); ende = () => {}; spiel.replaceChildren(); delete spiel.dataset.film; const oben = el('div', 'sb-oben', spiel); bildknopf(oben, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese'), O);
    const d = el('div', 'sb-wahl', spiel), r = el('div', 'sb-karten sb-filmkarten', d); for (const F of FILME) { const b = el('button', 'sb-karte sb-filmkarte', r); b.type = 'button'; b.dataset.filmwahl = F[0]; b.setAttribute('aria-label', F[1]); b.style.setProperty('--f', F[3]); b.innerHTML = figurSvg(F[2]); el('span', '', b, F[1]); b.addEventListener('click', () => { api.ton('tipp'); zeig(F); }, O); }
    if (!leise) api.sprich('Willkommen im Kino! Welchen Film möchtest du sehen?');
  }
  function zeig(F) {
    ende(); spiel.replaceChildren(); spiel.dataset.film = F[0]; const [, titel, , , szenen] = F, raum = el('div', 'sb-raum', spiel), lw = leinwand(raum), K = malkasten(lw.g), oben = el('div', 'sb-oben', spiel); lw.c.setAttribute('aria-label', titel);
    bildknopf(oben, 'Alle Filme', ICON.zurueck, 'sb-rot').addEventListener('click', () => { api.schweig(); wahl(true); }, O); el('span', 'sb-luecke', oben);
    const text = el('p', 'sb-filmtext', spiel), leiste = el('div', 'sb-filmleiste', spiel), vorher = bildknopf(leiste, 'Eine Szene zurück', RUECK), los = bildknopf(leiste, 'Anhalten', PAUSE, 'sb-gruen'), naechste = bildknopf(leiste, 'Eine Szene weiter', VOR), punkte = el('div', 'sb-filmpunkte', leiste);
    let nr = 0, z = 0, lang = 1, laeuft = true, alt = 0, blende = 1, vorbei = false; for (let i = 0; i < szenen.length; i++) el('i', '', punkte);
    const knopf = () => { los.firstChild.innerHTML = vorbei ? NOCHMAL : laeuft ? PAUSE : ICON.los; los.setAttribute('aria-label', vorbei ? 'Noch einmal' : laeuft ? 'Anhalten' : 'Weiterschauen'); };
    const setze = n => { nr = n; z = 0; blende = 1; vorbei = false; laeuft = true; lang = Math.max(3.5, api.sprechdauer(szenen[n][0]) + 0.9); text.textContent = szenen[n][0]; api.sprich(szenen[n][0]); [...punkte.children].forEach((p, i) => p.classList.toggle('sb-da', i <= n)); knopf(); };
    const schalte = () => { if (vorbei) return setze(0); if (laeuft) { laeuft = false; api.schweig(); knopf(); } else setze(nr); };
    los.addEventListener('click', schalte, O); lw.c.addEventListener('click', schalte, O); vorher.addEventListener('click', () => setze(Math.max(0, nr - 1)), O); naechste.addEventListener('click', () => { if (nr < szenen.length - 1) setze(nr + 1); else schluss(); }, O);
    function schluss() { if (vorbei) return; vorbei = true; laeuft = false; api.schweig(); knopf(); frage(); }
    function bild(t) {
      const dt = Math.min(0.05, (t - (alt || t)) / 1000); alt = t; if (tot || !lw.w) return; if (laeuft) { z += dt; if (z >= lang) { if (nr < szenen.length - 1) setze(nr + 1); else schluss(); } } blende = Math.max(0, blende - dt * 2.6);
      K.rahmen(lw.w, lw.h, () => { K.g.save(); szenen[nr][1](K, api.reduziert ? z * 0.35 : z, Math.min(1, z / lang)); K.g.restore(); K.zart(blende, () => K.himmel('#14122b')); });
    }
    function frage() {
      const [f, ...A] = F[5], d = el('div', 'sb-figurwahl sb-filmfrage', spiel); el('p', 'sb-filmfragetext', d, f); const r = el('div', 'sb-karten', d); api.sprich(f); let fehler = 0;
      for (const [bild, antwort] of misch(A)) { const b = el('button', 'sb-karte sb-ding', r); b.type = 'button'; b.setAttribute('aria-label', antwort); b.innerHTML = figurSvg(bild); el('span', '', b, antwort); if (antwort === A[0][1]) b.dataset.richtig = '1';
        b.addEventListener('click', async () => { if (d.dataset.fertig) return; if (!b.dataset.richtig) { fehler++; b.disabled = true; b.classList.add('sb-erledigt'); api.ton('falsch'); api.sprich(`${antwort}? Hihi, nein. Probier noch einmal!`); return; } d.dataset.fertig = '1'; b.classList.add('sb-gewaehlt'); api.ton('jubel'); api.sprich(`${antwort}. Genau! Du hast gut aufgepasst.`); if (!fehler) await api.stern(); await api.aufgabeFertig(); setTimeout(() => { if (!tot && d.isConnected) wahl(true); }, 4200); }, O); }
    }
    const stopp = animieren(bild, api.signal); ende = () => { stopp(); lw.ende(); }; lw.c.kino = () => ({ nr, z, lang, laeuft, vorbei, setze, spule: v => { z = lang * v; laeuft = false; blende = 0; } }); setze(0);
  }
  wahl(); return () => { tot = true; ende(); ab.abort(); api.schweig(); spiel.remove(); };
}
