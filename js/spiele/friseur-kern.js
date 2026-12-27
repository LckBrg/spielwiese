// Haarphysik ohne DOM. Alle Maße in einer quadratischen Welt von 0 bis 1.
export const KOPF = Object.freeze({ x: 0.5, y: 0.43, rx: 0.15, ry: 0.175 });
export const MAX_STRAEHNEN = 140, MAX_FREI = 20, SEG = 0.03;
export const KUNDEN = Object.freeze([
  { id: 'mila', name: 'Mila', typ: 'scheitel', haut: '#f6cba6', haar: '#8a5230', umhang: '#ff8f7a', hoergeraet: '#3f7ff0', locke: 0, frei: 9 },
  { id: 'flora', name: 'Fee Flora', typ: 'scheitel', haut: '#fbd9c0', haar: '#f59ac0', umhang: '#8e6fd0', locke: 0.25, frei: 15 },
  { id: 'sami', name: 'Sami', typ: 'scheitel', haut: '#c98a5e', haar: '#4a3022', umhang: '#38a89d', locke: 0.35, frei: 3 },
  { id: 'noor', name: 'Noor', typ: 'scheitel', haut: '#dba679', haar: '#33231f', umhang: '#ffc53d', locke: 0.75, frei: 10 },
  { id: 'ben', name: 'Ben', typ: 'afro', haut: '#8a5a40', haar: '#2f211d', umhang: '#4d9be6', brille: '#ffd23e', locke: 1, frei: 3 },
  { id: 'leo', name: 'Löwe Leo', typ: 'maehne', haut: '#f2b24e', haar: '#b5561f', umhang: '#5dbb63', locke: 0.2, frei: 5 },
  { id: 'pippa', name: 'Pudel Pippa', typ: 'pudel', haut: '#fff1dc', haar: '#ffd9e6', umhang: '#e5527a', locke: 1, frei: 4 },
].map(Object.freeze));

const zufall = (i, s = 1) => { let v = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(s + 13, 0x85ebca6b); v = Math.imul(v ^ (v >>> 15), 0x7feb352d); return ((v ^ (v >>> 14)) >>> 0) / 4294967296; };
const ab2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const P = (x, y, c) => ({ x, y, px: x, py: y, c });

export function neuesHaar(kunde) {
  const S = [], K = KOPF, c = kunde.haar;
  const neu = (ebene, fest, dir, steif, frei) => {
    const pts = fest.map(([x, y]) => P(x, y, c)); let a = pts.at(-1);
    for (let i = 0; i < frei; i++) { a = P(a.x + dir[0] * SEG, a.y + dir[1] * SEG, c); pts.push(a); }
    S.push({ id: S.length, ebene, fest: fest.length, dir, steif, pts, nass: 0, locke: kunde.locke, ton: (zufall(S.length) - 0.5) * 0.24, wuchs: 0 });
  };
  if (kunde.typ === 'scheitel') {
    for (let i = 0; i < 44; i++) { const t = i / 43 * 2 - 1; neu('hinten', [[K.x + t * K.rx * 0.98, K.y - K.ry * 0.35 * (1 - t * t)]], [t * 0.12, 0.99], 0.05, Math.max(1, kunde.frei - 1 + Math.round(zufall(i, 3) * 2))); }
    for (const s of [-1, 1]) for (let i = 0; i < 26; i++) {
      const w = 0.8 + 0.34 * (i / 25), f = []; for (let k = 0; k < 6; k++) { const a = (0.04 + k / 5 * 0.98) * Math.PI / 2; f.push([K.x + s * K.rx * w * Math.sin(a), K.y - K.ry * (0.74 + 0.4 * (i / 25)) * Math.cos(a) - 0.004]); }
      neu('vorn', f, [s * 0.1, 0.99], 0.05, Math.max(1, kunde.frei + Math.round(zufall(i, s + 5) * 2)));
    }
  } else {
    const von = kunde.typ === 'maehne' ? 0 : Math.PI * 1.0, weit = kunde.typ === 'maehne' ? Math.PI * 2 : Math.PI, n = kunde.typ === 'maehne' ? 64 : 44;
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) {
      const a = von + weit * (i + r * 0.5) / (n - (kunde.typ === 'maehne' ? 0 : 1)), q = r ? 0.82 : 1.02, d = [Math.cos(a), Math.sin(a)];
      if (kunde.typ === 'pudel' && Math.abs(d[0]) > 0.62) continue;
      neu(r ? 'vorn' : 'hinten', [[K.x + d[0] * K.rx * q, K.y + d[1] * K.ry * q]], d, 0.5, Math.max(1, kunde.frei - r));
    }
    if (kunde.typ === 'pudel') for (const s of [-1, 1]) for (let i = 0; i < 22; i++) neu('vorn', [[K.x + s * K.rx * (0.92 + 0.42 * zufall(i, 8)), K.y - K.ry * (0.55 - 0.35 * zufall(i, 9))]], [s * (zufall(i, 4) - 0.3) * 0.5, 0.95], 0.2, 5);
  }
  return { typ: kunde.typ, straehnen: S, fallend: [], wind: null };
}
export const kopie = h => JSON.parse(JSON.stringify(h));

/** Wendet ein Werkzeug an einer Stelle an. Liefert die Zahl berührter Strähnen. */
export function werkzeug(haar, art, at, { r = 0.05, farbe = '#ff5f7e', dx = 0, dy = 0 } = {}) {
  if (art === 'foen') haar.wind = { x: at.x, y: at.y, dx, dy };
  const rr = art === 'foen' ? r * 3 : r, treffer = haar.straehnen.filter(s => s.pts.some(p => ab2(p, at) <= rr * rr)); let n = 0;
  for (const s of treffer) {
    if (art === 'shampoo') { for (const p of s.pts) if (ab2(p, at) <= r * r) p.s = Math.min(1, (p.s || 0) + 0.1); n++; }
    else if (art === 'brause') { s.nass = 1; for (const p of s.pts) if (p.s && ab2(p, at) <= r * r * 3) p.s = Math.max(0, p.s - 0.15); n++; }
    else if (art === 'foen') { s.nass = Math.max(0, s.nass - 0.03); n++; }
    else if (art === 'schere') {
      let i = s.pts.findIndex(p => ab2(p, at) <= r * r); if (i < 0) continue; i = Math.max(i, s.fest); if (i >= s.pts.length) continue;
      haar.fallend.push({ pts: s.pts.slice(i - 1).map(p => ({ x: p.x, y: p.y, c: p.c })), v: 0, vx: (zufall(s.id) - 0.5) * 0.004 }); s.pts.length = i; n++;
    } else if (art === 'tonikum') {
      if (s.pts.length - s.fest >= MAX_FREI) continue; s.wuchs += 0.12;
      if (s.wuchs >= 1) { s.wuchs = 0; const a = s.pts.at(-1); s.pts.push(P(a.x + s.dir[0] * SEG * 0.6, a.y + s.dir[1] * SEG * 0.6, a.c)); } n++;
    } else if (art === 'kamm') { s.locke = Math.max(0, s.locke - 0.03); n++; }
    else if (art === 'lockenstab') { s.locke = Math.min(1, s.locke + 0.04); n++; }
    else if (art === 'farbe') { for (const p of s.pts) if (ab2(p, at) <= r * r * 1.3) p.c = farbe; n++; }
  }
  return n;
}

export function schritt(haar) {
  const K = KOPF, w = haar.wind;
  for (const s of haar.straehnen) {
    const q = s.pts;
    for (let i = s.fest; i < q.length; i++) {
      const p = q[i], a = q[i - 1], vx = (p.x - p.px) * 0.86, vy = (p.y - p.py) * 0.86; p.px = p.x; p.py = p.y;
      const st = s.steif * (1 - s.nass * 0.85) * 0.35; p.x += vx + (a.x + s.dir[0] * SEG - p.x) * st; p.y += vy + (a.y + s.dir[1] * SEG - p.y) * st + (0.0009 + s.nass * 0.0008) * (1 - s.steif);
      if (w) { const ex = p.x - w.x, ey = p.y - w.y, d = Math.hypot(ex, ey) || 1e-4; if (d < 0.3) { const k = (1 - d / 0.3) * 0.0062; p.x += ex / d * k + w.dx * 0.02; p.y += ey / d * k + w.dy * 0.02; } }
    }
    for (let z = 0; z < 3; z++) for (let i = s.fest; i < q.length; i++) {
      const a = q[i - 1], b = q[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-4, k = (l - SEG) / l;
      if (i === s.fest) { b.x -= dx * k; b.y -= dy * k; } else { a.x += dx * k * 0.4; a.y += dy * k * 0.4; b.x -= dx * k * 0.6; b.y -= dy * k * 0.6; }
    }
    if (s.ebene === 'vorn' && haar.typ === 'scheitel') for (let i = s.fest; i < q.length; i++) {
      const p = q[i], ux = (p.x - K.x) / (K.rx * 1.02), uy = (p.y - K.y) / (K.ry * 1.04), d = Math.hypot(ux, uy);
      if (d < 1 && d > 0) { p.x = K.x + ux / d * K.rx * 1.02; p.y = K.y + uy / d * K.ry * 1.04; }
    }
  }
  haar.wind = null;
  for (const f of haar.fallend) { f.v += 0.0009; for (const p of f.pts) { p.y += f.v; p.x += f.vx; } }
  haar.fallend = haar.fallend.filter(f => f.pts[0].y < 1.4).slice(-60);
  return haar;
}
export const werte = h => ({ straehnen: h.straehnen.length, punkte: h.straehnen.reduce((n, s) => n + s.pts.length, 0), nass: h.straehnen.filter(s => s.nass > 0).length, schaum: h.straehnen.filter(s => s.pts.some(p => p.s > 0)).length });
