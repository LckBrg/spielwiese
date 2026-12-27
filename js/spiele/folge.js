// Vorschlag für ein passendes nächstes Spiel. Nur ein Knopf, nichts startet von selbst.
import { FORM } from '../ausmal-bilder.js';
import { bildknopf } from './buehne.js';
const gross = f => `<g transform="scale(1.5)">${FORM[f]}</g>`, SCHERE = '<path d="M14 5l14 26M34 5L20 31" stroke="#fff" stroke-width="6" stroke-linecap="round"/><g fill="none" stroke="#8a2f5c" stroke-width="5"><circle cx="14" cy="37" r="6"/><circle cx="34" cy="37" r="6"/></g>';
/** Woher: [Seite, Option, Name, Bild, gesprochener Satz]. Torte geht nie zum Haustier: Süßes ist für Tiere nichts. */
export const FOLGE = {
  zahnarzt: ['friseur', null, 'Zum Friseur', SCHERE, 'Magst du jetzt zum Friseur?'],
  tierarzt: ['haustier', null, 'Zum Haustier', gross('dog'), 'Magst du nach deinem Haustier schauen?'],
  tierbad: ['haustier', null, 'Zum Haustier', gross('dog'), 'Magst du nach deinem Haustier schauen?'],
  backstube: ['anziehen', 'fest', 'Für das Fest anziehen', gross('crown'), 'Magst du dich jetzt für das Fest anziehen?'],
  feuerwehr: ['rennen', 'fire-engine', 'Feuerwehrauto fahren', gross('fire-engine'), 'Magst du jetzt mit dem Feuerwehrauto fahren?'],
  friseur: ['anziehen', 'fest', 'Für das Fest anziehen', gross('crown'), 'Magst du dich jetzt für das Fest anziehen?'],
};
export function folgeKnopf(eltern, api, woher) {
  const [seite, option, name, bild] = FOLGE[woher], b = bildknopf(eltern, name, bild, 'sb-folge'); b.dataset.folge = seite;
  b.addEventListener('click', async () => { b.disabled = true; await api.aufgabeFertig(); if (!api.signal.aborted) api.route(seite, option); }, { signal: api.signal }); return b;
}
