// Mikrofon: hört nur zu, solange ein Singspiel offen und das Fenster sichtbar ist. Nichts wird gespeichert oder verschickt.
/** Öffnet das Mikrofon. Liefert {quelle, ende()} oder wirft, wenn es nicht erlaubt ist. */
export async function mikrofon(kontext, opt = {}) {
  const sitzung = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (f) { console.info('Tonart nicht einstellbar.', f); } };
  // Nur für den Selbsttest: ein künstlicher Ton statt des Mikrofons.
  if (globalThis.__mikrofonprobe) { const quelle = globalThis.__mikrofonprobe(kontext); return { quelle, ende: () => quelle.disconnect() }; }
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Dieses Gerät gibt kein Mikrofon frei.');
  sitzung('play-and-record'); let strom;
  try { strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !!opt.echo, noiseSuppression: false, autoGainControl: true } }); } catch (f) { sitzung('playback'); throw f; }
  if (kontext.state !== 'running') await kontext.resume().catch(() => {});
  let quelle; try { quelle = kontext.createMediaStreamSource(strom); } catch (f) { strom.getTracks().forEach(s => s.stop()); sitzung('playback'); throw f; }
  let zu = false; return { quelle, ende() { if (zu) return; zu = true; try { quelle.disconnect(); } catch { /* schon getrennt */ } strom.getTracks().forEach(s => s.stop()); sitzung('playback'); } };
}
/** Schneidet mit, bis ende() gerufen wird. Ergebnis: AudioBuffer, auf gute Lautstärke gebracht, oder null. */
export function mitschnitt(c, quelle, hoechstens = 90) {
  const p = c.createScriptProcessor(4096, 1, 1), still = c.createGain(), T = []; let n = 0; still.gain.value = 0; const beginn = c.currentTime;
  p.onaudioprocess = e => { if (n < hoechstens * c.sampleRate) { const d = new Float32Array(e.inputBuffer.getChannelData(0)); T.push(d); n += d.length; } }; quelle.connect(p); p.connect(still).connect(c.destination);
  return { beginn, ende() { p.onaudioprocess = null; try { quelle.disconnect(p); } catch { /* schon getrennt */ } p.disconnect(); if (!n) return null; const b = c.createBuffer(1, n, c.sampleRate), z = b.getChannelData(0); let i = 0, max = 0; for (const d of T) { z.set(d, i); i += d.length; } for (let j = 0; j < n; j++) max = Math.max(max, Math.abs(z[j])); const k = max > 0.004 ? Math.min(14, 0.85 / max) : 1; for (let j = 0; j < n; j++) z[j] *= k; b.laut = max; return b; } };
}
