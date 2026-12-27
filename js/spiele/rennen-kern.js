// Deterministische, fehlertolerante Physik für das hügelfreundliche Rennen.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const zahl = (x, ersatz = 0) => Number.isFinite(Number(x)) ? Number(x) : ersatz;

/** Halbe Breite einer Pfütze. */
export const PFUETZE = 46;

function zufall(startzahl) {
  let a = (Math.trunc(zahl(startzahl)) >>> 0) || 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Erzeugt eine endliche, stets befahrbare Strecke für eine beliebige Startzahl. */
export function erzeugeStrecke(startzahl = 1) {
  const r = zufall(startzahl), phase = r() * Math.PI * 2;
  const ziel = 9800 + Math.floor(r() * 700);
  const rampen = [];
  for (let x = 560; x < ziel - 260; x += 1150 + Math.floor(r() * 260)) {
    const start = x + Math.floor(r() * 100);
    const abflug = start + 230 + Math.floor(r() * 40);
    rampen.push({ start, abflug, ende: abflug + 170, hoehe: 78 + Math.floor(r() * 34) });
  }
  const strecke = { startzahl: Math.trunc(zahl(startzahl)), ziel, phase, rampen, sterne: [] };
  for (let x = 220; x < ziel - 90; x += 380) {
    if (!rampen.some(q => x > q.abflug - 60 && x < q.abflug + 420)) strecke.sterne.push({ x, y: boden(strecke, x) + 48 });
  }
  // Über jeder Rampe: ein Stern für den Sprung mit Schwung, einer ganz oben für den Turbo nach einem Überschlag.
  for (const q of rampen) if (q.abflug + 330 < ziel) { const oben = boden(strecke, q.abflug); strecke.sterne.push({ x: q.abflug + 180, y: oben + 96, luft: true }, { x: q.abflug + 285, y: oben + 150, luft: true, gross: true }); }
  strecke.sterne.sort((a, b) => a.x - b.x);
  // Pfützen sammeln sich wie in echt in den Mulden, nie auf einer Rampe.
  strecke.pfuetzen = [];
  const frei = x => !rampen.some(q => x > q.start - 50 && x < q.ende + 50); let tief = null;
  for (let x = 380; x < ziel - 300; x += 20) { if (frei(x) && (tief === null || boden(strecke, x) < boden(strecke, tief))) tief = x; const y = boden(strecke, x); if (y <= boden(strecke, x - 20) && y <= boden(strecke, x + 20) && y < boden(strecke, x - 120) && y < boden(strecke, x + 120) && frei(x)) { strecke.pfuetzen.push({ x }); x += 300; } }
  if (!strecke.pfuetzen.length && tief !== null) strecke.pfuetzen.push({ x: tief });
  return strecke;
}

/** Höhe der durchgehenden Fahrbahn. Positive Werte liegen über dem Talboden. */
export function boden(strecke, x) {
  x = zahl(x);
  const phase = zahl(strecke?.phase);
  let hoehe = 70 + 40 * Math.sin(x / 390 + phase) + 16 * Math.sin(x / 190 + phase * 0.7);
  for (const r of strecke?.rampen || []) {
    if (x < r.start || x > r.ende) continue;
    const weich = t => t * t * (3 - 2 * t);
    if (x <= r.abflug) hoehe += r.hoehe * weich((x - r.start) / (r.abflug - r.start));
    else hoehe += r.hoehe * (1 - weich((x - r.abflug) / (r.ende - r.abflug)));
  }
  return Math.max(0, hoehe);
}

/** Gibt die Rampe unter x samt Fortschritt zurück, sonst null. */
export function rampe(strecke, x) {
  x = zahl(x);
  const r = (strecke?.rampen || []).find(q => x >= q.start && x <= q.ende);
  return r ? { ...r, fortschritt: clamp((x - r.start) / (r.ende - r.start), 0, 1) } : null;
}

export function neuerStand(strecke) {
  return { x: 0, y: boden(strecke, 0), vy: 0, tempo: 0, luft: false, fertig: false, sterne: 0, gesammelt: [], nass: [], neigung: 0, flipWinkel: 0, flipRest: 0, kunststuecke: 0, turbo: 0 };
}

/** Landet sanft, sobald die durchgehende Fahrbahn erreicht ist. */
export function landung(stand, strecke) {
  if (!stand || !Number.isFinite(stand.x) || !Number.isFinite(stand.y)) return stand;
  const flaeche = boden(strecke, stand.x);
  if (!stand.luft) return { ...stand, y: flaeche, vy: 0 };
  if (stand.y < flaeche) return { ...stand, y: flaeche, vy: 0, luft: false, neigung: 0, flipWinkel: 0, flipRest: 0 };
  return stand;
}

/** Einen Überschlag starten. Nur in der Luft gibt es dafür ein Lob. */
export function kunststueck(stand) {
  if (!stand?.luft || stand.flipRest > 0) return stand;
  return { ...stand, flipWinkel: 0, flipRest: 0.72, kunststuecke: (stand.kunststuecke || 0) + 1, turbo: 6 };
}

/** Ein reiner Physikschritt. dt wird auf höchstens 0,1 Sekunden begrenzt. */
export function schritt(stand, strecke, dt, gas = false) {
  const s = stand || neuerStand(strecke);
  if (s.fertig) return { ...s };
  dt = clamp(zahl(dt), 0, 0.1);
  const turbo = Math.max(0, zahl(s.turbo) - dt), hoechst = turbo > 0 ? 300 : Math.max(225, zahl(s.tempo) - 90 * dt);
  let tempo = clamp(zahl(s.tempo) + (gas ? 130 : -70) * dt, 0, hoechst);
  let x = Math.min(strecke.ziel, Math.max(0, zahl(s.x)) + tempo * dt), y = zahl(s.y, boden(strecke, x));
  let vy = zahl(s.vy), luft = !!s.luft, neigung = zahl(s.neigung), flipWinkel = zahl(s.flipWinkel), flipRest = Math.max(0, zahl(s.flipRest));
  const start = zahl(s.x);
  if (!luft && tempo > 60 && (strecke.rampen || []).some(r => start < r.abflug && x >= r.abflug)) {
    luft = true;
    vy = 120 + tempo * 0.55;
  }
  if (luft) {
    y += vy * dt;
    vy -= 300 * dt;
    const aufsetzen = { x, y, vy, luft, neigung, flipWinkel, flipRest };
    const gelandet = landung(aufsetzen, strecke);
    y = gelandet.y; vy = gelandet.vy; luft = gelandet.luft;
    if (!luft) { neigung = 0; flipWinkel = 0; flipRest = 0; }
    else {
      neigung += (clamp(-vy / 900, -0.22, 0.22) - neigung) * Math.min(1, dt * 2.4);
      if (flipRest > 0) {
        const verbraucht = Math.min(dt, flipRest), dauer = 0.72;
        flipWinkel += Math.PI * 2 * verbraucht / dauer;
        flipRest -= verbraucht;
        if (flipRest <= 0) { flipWinkel = 0; flipRest = 0; }
      }
    }
  } else {
    y = boden(strecke, x);
    neigung += (-Math.atan2(boden(strecke, x + 24) - boden(strecke, x - 24), 48) - neigung) * Math.min(1, dt * 9);
  }
  let sterne = Math.max(0, Math.trunc(zahl(s.sterne))), gesammelt = Array.isArray(s.gesammelt) ? s.gesammelt.slice() : [];
  for (let i = 0; i < (strecke.sterne || []).length; i++) {
    const p = strecke.sterne[i];
    if (!gesammelt[i] && Math.abs(x - p.x) < 52 && Math.abs(y - p.y) < (p.gross ? 34 : p.luft ? 46 : 120)) { gesammelt[i] = true; sterne++; }
  }
  // Pfützen spritzen nur und bremsen nie.
  const nass = Array.isArray(s.nass) ? s.nass.slice() : [];
  if (!luft) (strecke.pfuetzen || []).forEach((p, i) => { if (start < p.x + PFUETZE && x > p.x - PFUETZE) nass[i] = true; });
  const fertig = x >= strecke.ziel;
  // Im Ziel steht das Fahrzeug immer auf der Straße, auch nach einem Sprung.
  if (fertig) { luft = false; vy = 0; neigung = 0; flipWinkel = 0; flipRest = 0; y = boden(strecke, x); }
  return { ...s, turbo, x, y: Math.max(y, boden(strecke, x)), vy, tempo: fertig ? 0 : tempo, luft, fertig, sterne, gesammelt, nass, neigung, flipWinkel, flipRest };
}
