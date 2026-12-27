// Klecks’ Ideen: drei Vorschläge aus dem, was dieses Kind gern spielt, gerade übt und noch nicht kennt.
import { stil, el, bildknopf, ICON, begleiter } from '../spiele/buehne.js';
import { BEREICHE } from './wiese.js';
import { ideen } from '../empfehlung.js';
import { BILD } from '../forscher-bilder.js';
const ZEICHEN = { gern: ['Das magst du', '<path d="M24 42L7 25a10 10 0 0 1 17-12 10 10 0 0 1 17 12z" fill="#ff4f74"/>'], ueben: ['Da wirst du gerade besser', `<g transform="scale(1.5)">${BILD.seedling}</g>`], neu: ['Das kennst du noch nicht', `<g transform="scale(1.5)">${BILD.telescope}</g>`] };
export async function start(wurzel, api) {
  stil(); wurzel.replaceChildren(); const spiel = el('section', 'sb-spiel sb-lernwelt sb-ideen', wurzel); spiel.dataset.screen = 'ideen'; const raum = el('div', 'sb-raum', spiel), oben = el('div', 'sb-oben', spiel); bildknopf(oben, 'Zur Spielwiese', ICON.zurueck, 'sb-rot').addEventListener('click', () => api.route('wiese'));
  const klein = api.settings.alter === 'klein', L = ideen(api.settings, api.heute(), s => (s !== 'foto' || api.settings.kamera) && !(klein && ['buchstaben', 'tasten'].includes(s)) && !(api.settings.alter === 'profi' && s === 'zahlenspur')), seite = el('div', 'sb-ideenseite', raum), karten = el('div', 'sb-ideenkarten', seite); begleiter(raum, api);
  for (const { art, seite: ziel, option } of L) { const [, name, farbe, svg] = BEREICHE.find(m => m[0] === (ziel === 'buchstaben' ? 'lernen' : ziel)), [satz, zeichen] = ZEICHEN[art], b = el('button', 'sb-karte sb-idee', karten); b.type = 'button'; b.dataset.idee = art; b.dataset.ziel = ziel; b.setAttribute('aria-label', `${satz}: ${name}`); b.style.setProperty('--f', farbe); b.innerHTML = `<i><svg viewBox="0 0 48 48" aria-hidden="true">${zeichen}</svg></i><em><svg viewBox="0 0 48 48" aria-hidden="true">${svg}</svg></em>`; el('span', '', b, name); b.addEventListener('click', () => { api.ton('tipp'); api.sprich(`${satz}: ${name}`); api.route(ziel, option); }); }
  api.sprich('Ich hab drei Ideen für dich! Du darfst aussuchen.'); return () => spiel.remove();
}
