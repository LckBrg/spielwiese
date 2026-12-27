// Belohnung für Können und Dranbleiben: Sterne füllen eine Leiste, nach fünf gibt es ein Geschenk zum Benutzen.
// Keine Münzen, kein Verlust, kein Zufall: Das nächste Geschenk ist immer sichtbar.
export const VOLL = 5;
/** [Kennung, Satz, wofür, Bild]. Klecks-Sachen sind im Koordinatensystem der Figur (-50 bis 50) gezeichnet, Roboterteile in 48 × 48. */
export const SCHAETZE = [
  ['schleife', 'eine Schleife für Klecks', 'klecks', '<path d="M0-38c-16-16-26-10-24 0s12 8 24 0zM0-38c16-16 26-10 24 0s-12 8-24 0z" fill="#3f9bea"/><circle cy="-38" r="6" fill="#1f6fbd"/>'],
  ['ketten', 'Kettenräder für deinen Roboter', 'antrieb', '<rect x="4" y="14" width="40" height="20" rx="10" fill="#26323a"/><g fill="#9fb2bc"><circle cx="14" cy="24" r="6"/><circle cx="24" cy="24" r="6"/><circle cx="34" cy="24" r="6"/></g>'],
  ['partyhut', 'ein Partyhut für Klecks', 'klecks', '<path d="M-17-34L0-74l17 40z" fill="#9159c9"/><path d="M-12-46l22 4M-7-57l12 2" stroke="#ffd23e" stroke-width="5"/><circle cy="-75" r="6" fill="#ffd23e"/>'],
  ['propeller', 'ein Propeller für deinen Roboter', 'extra', '<path d="M24 44V22" stroke="#7a8b93" stroke-width="5"/><ellipse cx="13" cy="19" rx="11" ry="5" fill="#ff6b52"/><ellipse cx="35" cy="19" rx="11" ry="5" fill="#ffd23e"/><circle cx="24" cy="19" r="4" fill="#26323a"/>'],
  ['brille', 'eine Brille für Klecks', 'klecks', '<g fill="#fff3" stroke="#26323a" stroke-width="4"><circle cx="-14" cy="-6" r="14"/><circle cx="14" cy="-6" r="14"/></g>'],
  ['bildschirm', 'ein Bildschirmkopf für deinen Roboter', 'kopf', '<rect x="5" y="8" width="38" height="30" rx="5" fill="#26323a"/><rect x="9" y="12" width="30" height="22" rx="3" fill="#5cc8ff"/><path d="M16 20h4M28 20h4M17 27q7 5 14 0" stroke="#fff" stroke-width="3" fill="none"/>'],
  ['schal', 'ein Schal für Klecks', 'klecks', '<path d="M-30 24q30 18 60 0v10q-30 18-60 0z" fill="#35b8b4"/><path d="M14 32l14-3 4 20-13 2z" fill="#2a9a96"/>'],
  ['gold', 'goldene Farbe für deinen Roboter', 'farbe', '<circle cx="24" cy="24" r="17" fill="#e8b321"/><path d="M14 17q7-8 16-4" stroke="#fff3b0" stroke-width="5" fill="none" stroke-linecap="round"/>'],
  ['krone', 'eine Krone für Klecks', 'klecks', '<path d="M-22-36l-5-26 14 11L0-70l13 19 14-11-5 26z" fill="#ffc53d" stroke="#d18f12" stroke-width="2"/><circle cy="-45" r="4" fill="#ff5f7e"/>'],
  ['schweben', 'ein Schwebeantrieb für deinen Roboter', 'antrieb', '<ellipse cx="24" cy="18" rx="19" ry="7" fill="#9159c9"/><path d="M12 27l-3 13M24 28v14M36 27l3 13" stroke="#5cc8ff" stroke-width="5" stroke-linecap="round"/>'],
  ['kopfhoerer', 'Kopfhörer für Klecks', 'klecks', '<path d="M-38-8a38 40 0 0 1 76 0" fill="none" stroke="#26323a" stroke-width="6"/><rect x="-47" y="-14" width="15" height="24" rx="7" fill="#ff932e"/><rect x="32" y="-14" width="15" height="24" rx="7" fill="#ff932e"/>'],
  ['lampe', 'eine Blinklampe für deinen Roboter', 'extra', '<rect x="12" y="34" width="24" height="8" rx="3" fill="#7a8b93"/><path d="M14 34V22a10 10 0 0 1 20 0v12z" fill="#ff5f4a"/><path d="M24 4v5M6 12l4 4M42 12l-4 4" stroke="#ffd23e" stroke-width="4" stroke-linecap="round"/>'],
  ['zylinder', 'ein Zauberhut für Klecks', 'klecks', '<path d="M-17-38v-32h34v32z" fill="#33305e"/><rect x="-28" y="-41" width="56" height="8" rx="4" fill="#33305e"/><rect x="-17" y="-49" width="34" height="7" fill="#ff5f7e"/>'],
  ['glas', 'ein Glaskopf für deinen Roboter', 'kopf', '<path d="M8 38V24a16 16 0 0 1 32 0v14z" fill="#bfeaff" stroke="#5cc8ff" stroke-width="3"/><circle cx="18" cy="25" r="4" fill="#26323a"/><circle cx="30" cy="25" r="4" fill="#26323a"/>'],
  ['blume', 'eine Blume für Klecks', 'klecks', '<g transform="translate(20 -34)"><g fill="#fff" stroke="#c9a3e8" stroke-width="2"><circle cx="0" cy="-9" r="7"/><circle cx="9" cy="-2" r="7"/><circle cx="5" cy="8" r="7"/><circle cx="-5" cy="8" r="7"/><circle cx="-9" cy="-2" r="7"/></g><circle r="6" fill="#ffd23e"/></g>'],
  ['greifer', 'Greifarme für deinen Roboter', 'extra', '<path d="M24 44V26" stroke="#7a8b93" stroke-width="7"/><path d="M24 28C8 26 8 8 18 5M24 28C40 26 40 8 30 5" fill="none" stroke="#ff932e" stroke-width="7" stroke-linecap="round"/>'],
];
export const schatz = id => SCHAETZE.find(s => s[0] === id);
export const naechster = habe => SCHAETZE.find(s => !habe.includes(s[0])) || null;
/** Zählt einen Stern dazu und sagt, ob ein Geschenk fertig ist. */
export function sternDazu(sterne) { const n = sterne + 1; return n >= VOLL ? { sterne: 0, geschenk: true } : { sterne: n, geschenk: false }; }
export const klecksSachen = id => { const s = schatz(id); return s && s[2] === 'klecks' ? s[3] : ''; };
export const STERN = '<path d="M24 3l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 18l15-1z" fill="#ffd23e" stroke="#e8a21d" stroke-width="2.500" stroke-linejoin="round"/>';
const svg = (inhalt, v = '0 0 48 48') => `<svg viewBox="${v}" aria-hidden="true">${inhalt}</svg>`;
export const schatzBild = s => s[2] === 'klecks' ? svg(`<path d="M0-36C22-36 46-22 42 8 40 36 22 46 0 46s-40-10-42-38C-46-22-22-36 0-36z" fill="#ff86a0"/><circle cx="-14" r="11" fill="#fff"/><circle cx="14" r="11" fill="#fff"/><circle cx="-13" cy="1" r="6" fill="#26323a"/><circle cx="13" cy="1" r="6" fill="#26323a"/><path d="M-8 17q8 7 16 0" fill="none" stroke="#8c2f38" stroke-width="4" stroke-linecap="round"/>${s[3]}`, '-66 -80 132 132') : svg(s[3]);
const GESCHENK = '<rect x="5" y="18" width="38" height="26" rx="4" fill="#ff5f7e"/><rect x="2" y="12" width="44" height="11" rx="4" fill="#ff86bd"/><path d="M20 12h8v32h-8z" fill="#ffd23e"/><path d="M24 12C10 8 12-1 18 2c4 2 6 10 6 10s2-8 6-10c6-3 8 6-6 10z" fill="#ffb52e"/>';

let schlange = Promise.resolve();
/** Zeigt den neuen Stern über dem laufenden Spiel. Ein Geschenk wartet, bis das Kind es öffnet. */
export function feiere(api, stand, satz) { return schlange = schlange.then(() => zeige(api, stand, satz)).catch(f => console.error('Belohnung konnte nicht gezeigt werden.', f)); }
function zeige(api, { vorher, geschenk, dazu }, satz) {
  return new Promise(fertig => {
    const d = document.createElement('div'); d.className = `sb-belohnung${geschenk ? ' sb-mit-geschenk' : ''}`; d.setAttribute('role', 'status');
    const reihe = Array.from({ length: VOLL }, (_, i) => `<i class="${i < vorher ? 'an' : i === vorher ? 'an neu' : ''}">${svg(STERN)}</i>`).join('');
    d.innerHTML = `<div class="sb-sternleiste">${reihe}</div>`; document.body.append(d); api.ton('jubel'); if (satz) api.sprich(satz);
    const weg = () => { d.remove(); fertig(); };
    if (!geschenk) { setTimeout(weg, 1900); return; }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sb-geschenk'; b.setAttribute('aria-label', 'Geschenk öffnen'); b.innerHTML = svg(GESCHENK); d.append(b); setTimeout(() => { if (!b.dataset.offen) api.sprich('Fünf Sterne! Mach dein Geschenk auf!'); }, satz ? 2600 : 300);
    b.addEventListener('click', () => { if (b.dataset.offen) return weg(); b.dataset.offen = '1'; b.setAttribute('aria-label', 'Weiter'); b.innerHTML = dazu ? schatzBild(dazu) : svg('<path d="M24 4c9 0 15 14 15 24s-6 16-15 16S9 38 9 28 15 4 24 4z" fill="#fff3d6"/><circle cx="19" cy="20" r="4" fill="#ff9dbb"/><circle cx="30" cy="28" r="4" fill="#8be0c6"/>'); b.classList.add('sb-hopp'); api.ton('jubel'); api.sprich(dazu ? `Schau, ${dazu[1]}! Du findest das ${dazu[2] === 'klecks' ? 'oben beim Stern' : 'beim Roboter in der Werkstatt'}.` : 'Ein neues Tier wartet im Ei auf der Wiese!'); setTimeout(() => d.isConnected && weg(), 6000); });
  });
}
