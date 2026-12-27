// Rechnerischer Teil vom Minigolf: Bahnen und Ballphysik, ohne Zeichnung und ohne DOM. Maße in 1000 × 600.
export const BALL = 13, LOCH = 21, MAX = 1150;
/** wand: [x, y, b, h], sand/wasser: [x, y, rx, ry], knopf: Prellknopf [x, y, r], muehle: [x, y, Armlänge, Tempo], schieber: [x, y, b, h, Weg, Tempo] (senkrecht), wind: [x, y, b, h, ax, ay] */
export const BAHNEN = [
  { name: 'Die Gerade', farbe: '#6cc25a', start: [150, 300], loch: [840, 300], par: 2, wand: [] },
  { name: 'Um die Ecke', farbe: '#5cb7a0', start: [140, 460], loch: [850, 140], par: 2, wand: [[420, 250, 60, 310]] },
  { name: 'Die Sandkiste', farbe: '#8cc152', start: [140, 300], loch: [860, 300], par: 3, wand: [[640, 40, 40, 150], [640, 410, 40, 150]], sand: [[470, 300, 110, 90]] },
  { name: 'Prellknöpfe', farbe: '#6f8fe0', start: [140, 300], loch: [850, 300], par: 3, wand: [], knopf: [[420, 200, 38], [420, 400, 38], [580, 300, 38], [710, 180, 32], [710, 420, 32]] },
  { name: 'Der Teich', farbe: '#7cc65a', start: [140, 480], loch: [850, 480], par: 3, wand: [[480, 40, 40, 90]], wasser: [[500, 430, 150, 110]] },
  { name: 'Die Windmühle', farbe: '#e0a04a', start: [140, 300], loch: [860, 300], par: 3, wand: [[480, 40, 40, 170], [480, 390, 40, 170]], muehle: [[500, 300, 84, 1.5]] },
  { name: 'Das Schiebetor', farbe: '#c07ad0', start: [140, 140], loch: [860, 460], par: 3, wand: [[330, 40, 36, 330], [640, 230, 36, 330]], schieber: [[480, 200, 40, 130, 110, 1.3]] },
  { name: 'Gegenwind', farbe: '#5fb0d8', start: [140, 300], loch: [860, 140], par: 3, wand: [[560, 260, 300, 34]], wind: [[380, 40, 170, 520, -230, 0]], sand: [[720, 440, 100, 60]] },
  { name: 'Das große Finale', farbe: '#e0708f', start: [130, 480], loch: [870, 120], par: 4, wand: [[300, 230, 36, 330], [640, 40, 36, 300]], muehle: [[318, 140, 80, 1.2]], wasser: [[480, 470, 80, 60]], knopf: [[790, 300, 34], [560, 180, 30]] },
];
export const RAND = [[-60, -60, 1120, 100], [-60, 560, 1120, 100], [-60, -60, 100, 720], [960, -60, 100, 720]];
export const schieberY = (s, t) => s[1] + Math.sin(t * s[5]) * s[4];
const kreuz = (b, x, y, r, federn = 1) => { const dx = b.x - x, dy = b.y - y, d = Math.hypot(dx, dy) || 0.001; if (d >= r) return 0; const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; b.x = x + nx * r; b.y = y + ny * r; if (v < 0) { b.vx -= (1 + federn) * v * nx; b.vy -= (1 + federn) * v * ny; } return Math.max(1, -v); };
const kiste = (b, [x, y, w, h]) => { const nx = Math.max(x, Math.min(x + w, b.x)), ny = Math.max(y, Math.min(y + h, b.y)); if (nx === b.x && ny === b.y) { const L = [[b.x - x, -1, 0], [x + w - b.x, 1, 0], [b.y - y, 0, -1], [y + h - b.y, 0, 1]].sort((p, q) => p[0] - q[0])[0]; b.x += L[1] * (L[0] + BALL); b.y += L[2] * (L[0] + BALL); if (L[1]) b.vx = L[1] * Math.abs(b.vx) * 0.8; else b.vy = L[2] * Math.abs(b.vy) * 0.8; return 1; } return kreuz(b, nx, ny, BALL, 0.8); };
const innen = (b, [x, y, a, c], k = 1) => ((b.x - x) / a) ** 2 + ((b.y - y) / c) ** 2 < k;
/** Rechnet einen kleinen Schritt. Ergebnis: '', 'wand', 'knopf', 'wasser' oder 'loch'. */
export function schritt(b, B, t, dt, loch = LOCH) {
  let was = ''; const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 7)), d = dt / n;
  for (let i = 0; i < n; i++) {
    for (const w of B.wind || []) if (b.x > w[0] && b.x < w[0] + w[2] && b.y > w[1] && b.y < w[1] + w[3] && Math.hypot(b.vx, b.vy) > 24) { b.vx += w[4] * d; b.vy += w[5] * d; }
    b.x += b.vx * d; b.y += b.vy * d; for (const w of [...RAND, ...B.wand]) if (kiste(b, w) > 30) was = 'wand';
    for (const s of B.schieber || []) if (kiste(b, [s[0], schieberY(s, t), s[2], s[3]])) was = 'wand';
    for (const k of B.knopf || []) if (kreuz(b, k[0], k[1], k[2] + BALL, 1)) { const v = Math.hypot(b.vx, b.vy) || 1, z = Math.min(900, Math.max(330, v * 1.12)); b.vx *= z / v; b.vy *= z / v; was = 'knopf'; }
    for (const m of B.muehle || []) for (let a = 0; a < 2; a++) { const w = t * m[3] + a * Math.PI / 2, c = Math.cos(w), s = Math.sin(w), q = Math.max(-m[2], Math.min(m[2], (b.x - m[0]) * c + (b.y - m[1]) * s)); if (kreuz(b, m[0] + c * q, m[1] + s * q, BALL + 8, 0.7)) { b.vx += -s * q * m[3] * 0.9; b.vy += c * q * m[3] * 0.9; was = 'wand'; } }
    const v = Math.hypot(b.vx, b.vy), h = Math.hypot(b.x - B.loch[0], b.y - B.loch[1]); if (h < loch && v < 620) return 'loch'; if (h < loch * 1.9 && v < 420) { b.vx -= (b.x - B.loch[0]) * 9 * d; b.vy -= (b.y - B.loch[1]) * 9 * d; }
    if ((B.wasser || []).some(w => innen(b, w, 0.82))) return 'wasser'; const brems = ((B.sand || []).some(w => innen(b, w)) ? 900 : 215) * d; if (v <= brems) { b.vx = b.vy = 0; break; } b.vx -= b.vx / v * brems; b.vy -= b.vy / v * brems;
  }
  return was;
}
/** Rollt einen Schlag bis zum Ende aus, für Prüfungen. */
export function rolle(B, x, y, winkel, kraft, t = 0, loch = LOCH) { const b = { x, y, vx: Math.cos(winkel) * kraft, vy: Math.sin(winkel) * kraft }; for (let i = 0; i < 900; i++) { const w = schritt(b, B, t + i / 60, 1 / 60, loch); if (w === 'loch' || w === 'wasser') return { ...b, was: w, t: t + i / 60 }; if (!b.vx && !b.vy) return { ...b, was: 'liegt', t: t + i / 60 }; } return { ...b, was: 'rollt', t: t + 15 }; }
