// Macht aus einer starren Tierzeichnung ein bewegliches Tier: Ein feines Gitter verbiegt Kopf, Schwanz und Beine ohne Nähte.
import { FORM } from '../ausmal-bilder.js';
import { svgBild } from './bilder.js';
/** Gelenke in den 32 Einheiten der Zeichnung, alle Tiere schauen nach links. kopf/schwanz: [Mitte x, y, Radius, Drehpunkt x, y], auge: [x, y, Größe, Lidfarbe]. */
export const GELENKE = {
  cat: { kopf: [7.5, 10, 8, 12.5, 15], schwanz: [25.5, 8, 8, 28, 16], beine: [11.5, 15.7, 19.7, 23.7], huefte: 22, auge: [6.5, 12, 1.1, '#f3ad61'] },
  dog: { kopf: [8, 11.5, 8, 13, 16], schwanz: [25.5, 9, 7, 27.5, 16], beine: [7, 15.5, 19.5, 27.5], huefte: 22, auge: [7.5, 11.05, 1.1, '#f3ad61'] },
  rabbit: { kopf: [7, 12.5, 7, 12.5, 16], schwanz: [27, 13.5, 3.5, 24, 16], beine: [9.5, 20], huefte: 24, auge: [6.81, 13.8, 1.2, '#ffffff'], ohr: [18, 7.5, 6, 10, 9], huepft: true },
  hedgehog: { kopf: [4.5, 22.5, 4.5, 10, 21], beine: [9.5, 15.8, 22, 25.8], huefte: 25.3, auge: [7.75, 22.75, 1.15, '#f3ad61'] },
  't-rex': { kopf: [9.5, 7.5, 7, 13.5, 13], schwanz: [27.5, 15, 7, 20, 20], beine: [11.7, 16.3], huefte: 24.5, auge: [9.4, 5.9, 1.1, '#00d26a'] },
  unicorn: { kopf: [8, 9.5, 11.5, 18, 26], schwanz: [27, 18, 6, 25, 29], beine: [], huefte: 30, auge: [12, 13.5, 1.5, '#efd5ff'], huepft: true },
  parrot: { kopf: [10, 6.5, 6, 11, 12.5], schwanz: [25, 22, 5, 18, 21], beine: [], huefte: 28, auge: [11.32, 6.32, 1.5, '#e6e6e6'], fluegel: [15, 18.5, 6, 11, 13], huepft: true },
  turtle: { kopf: [4.5, 23.5, 4, 9, 25], schwanz: [28.5, 26.5, 2.4, 26, 26], beine: [9.2, 24.5], huefte: 25.8, auge: [4.5, 22.5, 0.9, '#c3ef3c'] },
};
const sanft = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }, N = 36, RAND = 5, GANZ = 32 + RAND * 2;
const dreh = (p, [cx, cy, r, px, py], w, biege) => { const m = 1 - sanft(r * 0.82, r * 1.25, Math.hypot(p[0] - cx, p[1] - cy)); if (m <= 0) return; const dx = p[0] - px, dy = p[1] - py, a = w * m * (biege ? Math.min(1.3, Math.hypot(dx, dy) / (r * 1.5)) : 1), c = Math.cos(a), s = Math.sin(a); p[0] = px + dx * c - dy * s; p[1] = py + dx * s + dy * c; };
/** Verschiebt einen Punkt der Zeichnung nach der Haltung. Rein rechnerisch, damit es prüfbar bleibt. */
export function verbiege(J, x, y, H) {
  const p = [x, y]; if (J.ohr) dreh(p, J.ohr, H.ohr || 0, true); dreh(p, J.kopf, H.kopf || 0); if (J.fluegel) dreh(p, J.fluegel, H.fluegel || 0, true); if (J.schwanz) dreh(p, J.schwanz, H.schwanz || 0, true);
  if (H.lauf && y > J.huefte - 2) J.beine.forEach((c, i) => { const w = (1 - sanft(1.5, 2.9, Math.abs(x - c))) * sanft(J.huefte - 2, 30, y) * H.lauf, a = H.takt + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.7 : 0); p[0] += Math.sin(a) * 1.9 * w; p[1] -= Math.max(0, Math.cos(a)) * 1.7 * w; });
  const atem = 1 + (H.atem || 0), l = H.liegt || 0, tief = 30 - J.huefte; p[1] = p[1] > J.huefte ? 30 - (30 - p[1]) * (1 - 0.8 * l) : J.huefte + tief * 0.8 * l - (J.huefte - p[1]) * atem * (1 - 0.06 * l); return p;
}
const VS = 'attribute vec2 p,u;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}', FS = 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}';
export function lebendig(id) {
  const J = GELENKE[id], bild = svgBild(id, '0 0 32 32', FORM[id]), c = document.createElement('canvas'); c.width = c.height = 640; let gl = null, tex = null, puffer = null, menge = 0;
  const ecken = new Float32Array((N + 1) * (N + 1) * 2);
  function starte() {
    gl = c.getContext('webgl', { premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true }); if (!gl) return false;
    const pr = gl.createProgram(); for (const [art, quelle] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(art); gl.shaderSource(s, quelle); gl.compileShader(s); gl.attachShader(pr, s); } gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { gl = null; return false; } gl.useProgram(pr);
    const uv = new Float32Array(ecken.length), idx = []; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) { const i = y * (N + 1) + x; uv[i * 2] = x / N; uv[i * 2 + 1] = y / N; if (x < N && y < N) idx.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1); } menge = idx.length;
    const lege = (name, daten, art) => { const b = gl.createBuffer(), o = gl.getAttribLocation(pr, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, daten, art); gl.enableVertexAttribArray(o); gl.vertexAttribPointer(o, 2, gl.FLOAT, false, 0, 0); return b; }; lege('u', uv, gl.STATIC_DRAW); puffer = lege('p', ecken, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    tex = [false, true].map(zu => { const q = document.createElement('canvas'); q.width = q.height = 1024; const g = q.getContext('2d'); g.scale(32, 32); g.drawImage(bild, 0, 0, 32, 32); if (zu) { const [x, y, r, f] = J.auge; g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r * 0.95, r * 1.1, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2618'; g.lineWidth = r * 0.42; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - r * 0.35, r * 0.8, 0.35, Math.PI - 0.35); g.stroke(); }
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }); return true;
  }
  let versucht = false;
  return {
    /** Zeichnet das Tier; (x, y) ist die Mitte, G die Kantenlänge, blick -1 heißt nach rechts. */
    male(g, x, y, G, H) {
      if (!(bild.complete && bild.naturalWidth)) return; if (!versucht || gl?.isContextLost()) { versucht = true; try { if (gl?.isContextLost()) gl = null; else starte(); } catch (f) { console.error('Das bewegliche Tier läuft hier nicht, es bleibt ein Bild.', f); gl = null; } }
      g.save(); g.translate(x, y); g.scale(H.blick ?? 1, 1); if (!gl) { g.drawImage(bild, -G / 2, -G / 2, G, G); g.restore(); return; }
      for (let b = 0; b <= N; b++) for (let a = 0; a <= N; a++) { const i = (b * (N + 1) + a) * 2, q = verbiege(J, a / N * 32, b / N * 32, H); ecken[i] = (q[0] + RAND) / GANZ; ecken[i + 1] = (q[1] + RAND) / GANZ; }
      gl.viewport(0, 0, 640, 640); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ecken); gl.bindTexture(gl.TEXTURE_2D, tex[H.zu ? 1 : 0]); gl.drawElements(gl.TRIANGLES, menge, gl.UNSIGNED_SHORT, 0); const S = G * GANZ / 32; g.drawImage(c, -S / 2, -S / 2, S, S); g.restore();
    },
    beweglich: () => !!gl, ende() { gl?.getExtension('WEBGL_lose_context')?.loseContext(); gl = null; },
  };
}
