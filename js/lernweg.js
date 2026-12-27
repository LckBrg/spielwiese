// Lernweg: Jede Fähigkeit steigt erst, wenn Aufgaben ohne Hilfe gelingen. Bis dahin kommen neue Aufgaben derselben Stufe.
export const GUT = 3, SCHWER = 3, AUSDAUER = 5;
export const KOENNEN = {
  versteck: 'Merken: Versteckspiel', paare: 'Gleiches erkennen', groesse: 'Der Größe nach ordnen', sortieren: 'Sortieren', band: 'Aufmerksam bleiben', suchen: 'Finden und zählen', eier: 'Muster erkennen', befehle: 'Wege planen',
  anlaut: 'Anfangslaute hören', wort: 'Wörter verstehen', gefuehl: 'Gefühle erkennen', schatten: 'Formen erkennen', gehoert: 'Zuordnen', fangen: 'Buchstaben erkennen', legen: 'Wörter legen', puzzle: 'Puzzle', memory: 'Memory', zug: 'Zahlen in der Reihe',
  tasten: 'Tippen am Computer', maus: 'Umgang mit der Maus', lampen: 'Bilder aus An und Aus', pc: 'Teile des Computers',
  kugelbahn: 'Kugelbahn planen', bruecke: 'Brücken bauen', strom: 'Stromkreise', rad: 'Zahnräder', licht: 'Licht und Spiegel', schwimmt: 'Schwimmen und Sinken', magnet: 'Magnete', loest: 'Auflösen in Wasser', farben: 'Farben mischen', saft: 'Säuren und Laugen', werden: 'Wie Tiere und Pflanzen wachsen', garten: 'Was Pflanzen brauchen', koerper: 'Unser Körper', planeten: 'Planeten', tag: 'Tag und Nacht', mond: 'Mondphasen',
};
/** Ab Höchststufe 7 beginnen Acht- bis Zehnjährige bei der ersten schweren Stufe. Memory behält für Jüngere den alten Beginn. */
export const startstufe = (alter, hoechste, koennen = '') => koennen === 'memory' ? { klein: 0, mittel: 0, gross: 1, profi: 3 }[alter] ?? 0 : ({ klein: 0, gross: hoechste > 2 ? 2 : 1, profi: hoechste > 6 ? 5 : hoechste > 4 ? 4 : hoechste > 2 ? 3 : hoechste })[alter] ?? (hoechste > 2 ? 1 : 0);
/** Wertet eine Aufgabe. was: auf, ab oder gleich; stern: verdient für Können oder fürs Dranbleiben. */
export function bewerte(alt, { fehler = 0, hilfe = false, gewicht = 1 } = {}, hoechste = 4) {
  const s = { stufe: 0, gut: 0, schwer: 0, geuebt: 0, ...alt }; s.stufe = Math.max(0, Math.min(hoechste, s.stufe)); s.geuebt++; s.verlauf = `${s.verlauf || ''}${!fehler && !hilfe ? 'g' : fehler > 1 || hilfe ? 's' : 'm'}`.slice(-8); let was = 'gleich', stern = '';
  if (!fehler && !hilfe) { s.gut += gewicht; s.schwer = 0; } else if (fehler > 1 || hilfe) { s.gut = 0; s.schwer++; }
  // Wem zuletzt alles gelang, reichen zwei Aufgaben. Wer in den letzten sechs viermal schwer kämpfte, bekommt früher etwas Leichteres.
  const leicht = /g{6}$/.test(s.verlauf) ? GUT - 1 : GUT, zaeh = [...s.verlauf.slice(-6)].filter(c => c === 's').length >= 4;
  if (s.gut >= leicht) { s.gut = 0; if (s.stufe < hoechste) { s.stufe++; was = 'auf'; } stern = 'koennen'; }
  else if (s.schwer >= SCHWER || zaeh) { s.schwer = 0; s.verlauf = ''; if (s.stufe) { s.stufe--; was = 'ab'; } }
  if (!stern && s.geuebt >= AUSDAUER) stern = 'ausdauer';
  if (stern) s.geuebt = 0; return { stand: s, was, stern };
}
/** Roboteraufgaben sind fest gereiht. Allein gelöst: weiter. Sonst eine Variante, nach je drei Versuchen eine leichtere Aufgabe dazwischen. */
export function roboWeiter(alt, nr, selbst) {
  const s = { weiter: 0, uebt: 0, geuebt: 0, ...alt }; s.geuebt++; const neu = nr >= s.weiter && selbst, stern = neu || s.geuebt >= AUSDAUER; if (stern) s.geuebt = 0;
  if (nr < s.weiter) return { stand: s, naechste: s.weiter, variante: s.uebt % 4, neu, stern };
  if (selbst) { s.weiter = nr + 1; s.uebt = 0; return { stand: s, naechste: s.weiter, variante: 0, neu, stern }; }
  s.uebt++; return s.uebt % 3 === 0 && nr ? { stand: s, naechste: nr - 1, variante: 1, neu, stern } : { stand: s, naechste: nr, variante: s.uebt % 4, neu, stern };
}
