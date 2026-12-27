import { memoryMischung } from '../kern.js';
import { stil, el, bildknopf, ICON } from '../spiele/buehne.js';
import { motivBild } from '../ui.js';
const misch = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Paare je Stufe; auf der letzten gehören Bild und geschriebenes Wort zusammen. */
export const STUFEN = [{ n: 3 }, { n: 6 }, { n: 8 }, { n: 10 }, { n: 12 }, { n: 10, wort: true }], MAX = STUFEN.length - 1;

export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); let stufe = api.stufe('memory', MAX), paare = STUFEN[stufe].n, daneben = 0, offen = [], gefunden = 0, sperre = false, tot = false; const uhren = [];
  const spiel = el('section', 'sb-spiel sb-memo', wurzel); spiel.dataset.screen = 'memory'; const oben = el('div', 'sb-oben', spiel); bildknopf(oben, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese')); el('span', 'sb-luecke', oben);
  const gross = stufe > 2 || api.settings.alter === 'profi', wahl = gross ? [1, 2, 3, 4, 5] : [0, 1, 2], stufen = wahl.map(w => { const { n, wort } = STUFEN[w], b = bildknopf(oben, wort ? 'Bild und Wort' : `${n} Paare`, w > 2 ? `<rect x="4" y="4" width="40" height="40" rx="8" fill="#6f7de0"/><text x="24" y="33" text-anchor="middle" font-size="${wort ? 17 : 25}" font-weight="900" fill="#fff" font-family="system-ui">${wort ? 'Abc' : n}</text>` : Array.from({ length: { 3: 2, 6: 4, 8: 9 }[n] }, (_, i) => { const s = { 3: 2, 6: 2, 8: 3 }[n], g = s === 2 ? 17 : 11; return `<rect x="${6 + i % s * (g + 3)}" y="${(n === 3 ? 15 : 6) + Math.floor(i / s) * (g + 3)}" width="${g}" height="${g}" rx="4" fill="#6f7de0"/>`; }).join('')); b.addEventListener('click', () => { stufe = w; paare = n; neu(); }); return b; });
  const brett = el('div', 'sb-brett', spiel), weiter = bildknopf(spiel, 'Noch einmal', ICON.neu, 'sb-weiter sb-unten'); weiter.hidden = true; weiter.addEventListener('click', () => neu());
  let eigene = []; try { eigene = await api.bilder(); } catch (f) { console.error('Album konnte nicht geladen werden.', f); } if (tot) return () => {};
  const ids = new Set(eigene.map(b => b.id)), vorrat = (await api.mischung()).filter(m => !ids.has(m.id)).map(m => ({ id: m.id, name: m.name, canvas: motivBild(m) }));
  function neu() {
    const mitWort = STUFEN[stufe].wort, namen = new Set(), kurz = vorrat.filter(m => m.name.length < 11 && !namen.has(m.name) && namen.add(m.name));
    uhren.forEach(clearTimeout); daneben = 0; offen = []; gefunden = 0; sperre = false; weiter.hidden = true; stufen.forEach((b, i) => b.setAttribute('aria-pressed', String(wahl[i] === stufe))); brett.replaceChildren(); brett.className = `sb-brett sb-brett-${paare}`;
    for (const k of misch(mitWort ? memoryMischung([], misch(kurz), paare) : memoryMischung(misch(eigene).slice(0, Math.ceil(paare / 2)), misch(vorrat), paare))) { const b = el('button', 'sb-memokarte', brett); b.type = 'button'; b.dataset.paar = k.paar; b.setAttribute('aria-label', 'Verdeckte Karte'); b.setAttribute('aria-pressed', 'false'); const i = el('span', '', b), v = el('i', '', i), c = el('canvas', '', i); v.textContent = '?'; c.width = c.height = 256; c.getContext('2d').imageSmoothingEnabled = false; if (mitWort && k.id.endsWith('-b')) { const g = c.getContext('2d'); let s = 80; g.fillStyle = '#26323a'; g.textAlign = 'center'; g.textBaseline = 'middle'; do g.font = `900 ${s -= 2}px ui-rounded, system-ui, sans-serif`; while (g.measureText(k.bild.name).width > 224); g.fillText(k.bild.name, 128, 132); } else c.getContext('2d').drawImage(k.bild.canvas, 14, 14, 228, 228); b.addEventListener('click', () => dreh(b, k)); }
    api.sprich(mitWort ? 'Finde zu jedem Bild das richtige Wort!' : 'Finde zwei gleiche Bilder!');
  }
  function dreh(b, k) {
    if (sperre || b.getAttribute('aria-pressed') === 'true') return; b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', k.bild.name); api.ton('klack'); api.sprich(k.bild.name); offen.push(b); if (offen.length < 2) return; const [x, y] = offen; offen = [];
    if (x.dataset.paar === y.dataset.paar) { gefunden++; uhren.push(setTimeout(() => { x.classList.add('sb-hopp'); y.classList.add('sb-hopp'); api.ton('jubel'); if (gefunden === paare) { api.sprich('Alle gefunden! Du hast dir gut gemerkt, wo sie liegen.'); void api.geuebt('memory', { fehler: daneben > paare * 2 ? 2 : 0 }, MAX).then(() => { stufe = Math.max(wahl[0], api.stufe('memory', MAX)); paare = STUFEN[stufe].n; return api.aufgabeFertig(); }).catch(f => console.error('Der Lernstand konnte nicht gespeichert werden.', f)); weiter.hidden = false; } }, 380)); return; }
    daneben++; sperre = true; uhren.push(setTimeout(() => { for (const z of [x, y]) { z.setAttribute('aria-pressed', 'false'); z.setAttribute('aria-label', 'Verdeckte Karte'); } sperre = false; }, 1300));
  }
  neu(); return () => { tot = true; uhren.forEach(clearTimeout); spiel.remove(); };
}
