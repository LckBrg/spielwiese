// Welten: Die App wächst mit. Das Alter schlägt vor, das Kind wählt selbst. Hier steht nur Rechnerisches und Bildtext, kein DOM-Zugriff beim Laden.
export const GRUPPEN_ALTER = ['klein', 'mittel', 'gross', 'profi'];
/** [Kennung, Name, Farbe der Karte] */
export const WELTEN = [['wiese', 'Spielwiese', '#86cf6a'], ['zauber', 'Zauberwald', '#8a6fd0'], ['weltraum', 'Weltraum', '#2a2f6e'], ['neon', 'Neonstadt', '#c23a86']];
export const istWelt = w => WELTEN.some(x => x[0] === w);
export const gruppeFuer = jahre => jahre < 5 ? 'klein' : jahre < 6 ? 'mittel' : jahre < 8 ? 'gross' : 'profi';
/** Ganze Jahre aus Geburtsmonat „2019-04“ und heutigem Tag; null bei Unsinn. */
export function jahreAlt(geburt, heute) { const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(geburt || ''), h = /^(\d{4})-(\d\d)/.exec(heute || ''); if (!m || !h) return null; const n = Math.floor((h[1] * 12 + +h[2] - m[1] * 12 - +m[2]) / 12); return n >= 0 && n <= 17 ? n : null; }
/** Hebt die Altersgruppe an, wenn das Kind älter geworden ist. Nie zurück: Das entscheiden die Eltern. Wer noch auf der Wiese ist, darf danach neu wählen. */
export function wachse(S, heute) { const j = jahreAlt(S.geburt, heute); if (j === null) return false; const soll = gruppeFuer(j); if (GRUPPEN_ALTER.indexOf(soll) <= GRUPPEN_ALTER.indexOf(S.alter)) return false; S.alter = soll; if (S.welt === 'wiese') S.welt = ''; return true; }
export const weltVon = S => istWelt(S.welt) ? S.welt : S.alter === 'profi' ? 'neon' : 'wiese';
/** Ab sechs darf das Kind einmal wählen, bevor es losgeht. */
export const darfWaehlen = S => !istWelt(S.welt) && ['gross', 'profi'].includes(S.alter);
/** Begleiter je Welt: Körper als SVG um die Mitte (0, 0), Augen [x, y, Halbmesser], Farbe der Pupille. */
export const FIGUR = {
  zauber: { name: 'Luna', auge: [[-14, -8, 14], [14, -8, 14]], weiss: '#fff6d8', pupille: '#2b1b4a', koerper: '<path d="M-34-20L-30-52L-10-38Q0-41 10-38L30-52L34-20Q44 44 0 46Q-44 44-34-20z" fill="#8a6fd0"/><path d="M-20 12Q0 0 20 12Q22 40 0 42Q-22 40-20 12z" fill="#c9b2f2"/><path d="M-34-6Q-50 18-32 34Q-24 14-30-4zM34-6Q50 18 32 34Q24 14 30-4z" fill="#6a4fb5"/><path d="M-10 18l5 5 5-5 5 5 5-5M-8 28l4 4 4-4 4 4 4-4" stroke="#8a6fd0" stroke-width="3" fill="none"/>', vorne: '<path d="M-5 3L5 3L0 12z" fill="#ffb52e"/><path d="M0-36l2.500 5 5.500.8-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8z" fill="#ffe48a"/>' },
  weltraum: { name: 'Kosmo', auge: [[-11, -10, 7], [11, -10, 7]], weiss: '#d8f5ff', pupille: '#171a45', koerper: '<rect x="-24" y="14" width="48" height="32" rx="14" fill="#e9edf7"/><path d="M-24 22Q-40 26-36 40M24 22Q40 26 36 40" stroke="#c9d0e4" stroke-width="11" stroke-linecap="round" fill="none"/><rect x="-11" y="24" width="22" height="13" rx="4" fill="#5f7fe0"/><circle cx="-5" cy="30.500" r="2.500" fill="#ffd23e"/><circle cx="4" cy="30.500" r="2.500" fill="#ff5f7e"/><circle cy="-11" r="37" fill="#f7f9ff"/><rect x="-28" y="-31" width="56" height="42" rx="20" fill="#1f2a66"/><rect x="-42" y="-19" width="9" height="19" rx="4" fill="#ff8a3d"/><rect x="33" y="-19" width="9" height="19" rx="4" fill="#ff8a3d"/>', vorne: '<path d="M-8 1Q0 7 8 1" stroke="#7fe3f2" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-20-20Q-14-28-4-28" stroke="#ffffff88" stroke-width="4" fill="none" stroke-linecap="round"/>' },
  neon: { name: 'Bit', auge: [[-14, -9, 9], [14, -9, 9]], weiss: '#0e1026', pupille: '#35f0e0', koerper: '<path d="M0-34V-46" stroke="#8b93c9" stroke-width="4"/><circle cy="-49" r="5.500" fill="#ff4fa3"/><rect x="-37" y="-35" width="74" height="56" rx="17" fill="#3b4288"/><rect x="-31" y="-29" width="62" height="42" rx="12" fill="#0e1026"/><rect x="-45" y="-18" width="8" height="20" rx="4" fill="#ff4fa3"/><rect x="37" y="-18" width="8" height="20" rx="4" fill="#ff4fa3"/><path d="M-20 24H20L13 42H-13z" fill="#2b3068"/><ellipse cy="46" rx="13" ry="4" fill="#35f0e0"/>', vorne: '<path d="M-11 5H11" stroke="#35f0e0" stroke-width="3.500" stroke-linecap="round"/>' },
};
export const figurName = w => FIGUR[w]?.name || 'Klecks';
/** In den anderen Welten heißt der Begleiter anders; „Farbklecks“ bleibt. */
export const benenne = (text, w) => FIGUR[w] ? String(text).replace(/(^|[^\p{L}])Klecks(?=$|[^\p{L}])/gu, `$1${FIGUR[w].name}`) : text;
export const augenSvg = w => { const F = FIGUR[w]; return [F.auge.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${F.weiss}"/>`).join(''), F.auge.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="${F.pupille}"/>`).join('')]; };
