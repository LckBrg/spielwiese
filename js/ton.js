import { zerlege, paket } from './stimme.js';
const FREQUENZEN = { tipp: 660, klack: 420, jubel: 784, wasser: 330, foen: 120, schere: 520, motor: 180 };

export function tonModul(einstellungen) {
  let context, rauschen = null, freigeschaltet = false, stimmeAusstehend = '', rede = null, seit = 0, kurz = false;
  const enabled = () => einstellungen().ton !== false, klang = new Map();
  // Ohne diesen Hinweis bliebe das iPad im Lautlos-Modus auch bei der Erzählstimme still.
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (error) { console.info('Tonart nicht einstellbar.', error); }
  function ctx(erlaubt = enabled()) {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!C || !freigeschaltet || !erlaubt || document.hidden) return null;
    context ||= new C();
    if (context.state === 'suspended') context.resume().catch(error => console.warn('Audio konnte nicht gestartet werden.', error));
    return context;
  }
  function tone(frequency, duration = .12, type = 'sine', gain = .035) {
    const c = ctx(); if (!c) return;
    const oscillator = c.createOscillator(), volume = c.createGain(), now = c.currentTime;
    oscillator.type = type; oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(.0001, now); volume.gain.exponentialRampToValueAtTime(gain, now + .015); volume.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(volume).connect(c.destination); oscillator.start(now); oscillator.stop(now + duration + .02);
  }
  const verstumme = () => { const r = rede; rede = null; if (!r) return; r.aus = true; for (const q of r.quellen) { try { q.stop(); } catch { /* schon zu Ende */ } } r.fertig(false); };
  async function lade(c, a) {
    const id = `${a[0]}-${a[1]}`; if (klang.has(id)) return klang.get(id);
    const daten = (await paket(a[0])).slice(a[1], a[1] + a[2]), b = await new Promise((ja, nein) => { c.decodeAudioData(daten, ja, nein)?.catch?.(nein); });
    klang.set(id, b); if (klang.size > 60) klang.delete(klang.keys().next().value); return b;
  }
  /** Spricht einen Text mit der aufgenommenen Stimme. Das Versprechen ergibt true, wenn alles zu Ende gesprochen wurde. */
  function sprich(text) {
    const satz = String(text), { teile, luecken } = zerlege(satz); (globalThis.__gesagt ||= new Set()).add(satz); if (luecken.length) (globalThis.__stimmluecken ||= new Map()).set(satz, luecken);
    if (einstellungen().stimme === false) return Promise.resolve(false);
    if (!freigeschaltet) { stimmeAusstehend = satz; return Promise.resolve(false); }
    const c = ctx(true); if (!c || !teile.length) return Promise.resolve(false);
    // Ein eben angetippter Name wird zu Ende gesprochen, alles andere wird unterbrochen.
    const vorher = rede && kurz && performance.now() - seit < 900 ? rede : null; if (!vorher) verstumme(); seit = performance.now(); kurz = !vorher && satz.length < 24 && !/[.!?]$/.test(satz);
    let fertig; const ende = new Promise(r => { fertig = r; }), r = { aus: false, quellen: [], fertig, ende }; rede = r;
    void (async () => {
      try {
        const [toene] = await Promise.all([Promise.all(teile.map(t => lade(c, t.a))), vorher?.ende]); if (r.aus) return;
        let t = c.currentTime + 0.02; const laut = c.createGain(); laut.gain.value = 0.95; laut.connect(c.destination);
        toene.forEach((b, i) => { const q = c.createBufferSource(); q.buffer = b; q.connect(laut); q.start(t); t += b.duration + teile[i].pause; r.quellen.push(q); });
        r.quellen.at(-1).onended = () => { if (rede === r) rede = null; fertig(!r.aus); };
      } catch (error) { if (rede === r) rede = null; fertig(false); console.warn('Die Erzählstimme konnte nicht abgespielt werden.', error); }
    })();
    return ende;
  }
  function resume() {
    if (!freigeschaltet) return;
    ctx(true); // weckt den Ton auf, falls er ruht
  }
  function activate() {
    freigeschaltet = true; resume();
    if (stimmeAusstehend) { const text = stimmeAusstehend; stimmeAusstehend = ''; sprich(text); }
  }
  function pause() {
    if (context?.state === 'running') context.suspend().catch(error => console.warn('Audio konnte nicht pausiert werden.', error));
  }
  return {
    activate, resume, pause,
    /** „falsch“ klingt wie eine Frage, nicht wie eine Strafe: zwei leise Töne nach oben. */
    ton(name) { if (name === 'falsch') { if (enabled()) { tone(330, .11); setTimeout(() => tone(392, .16), 120); } return; } if (name === 'jubel') dispatchEvent(new Event('klecks-jubel')); if (enabled()) tone(FREQUENZEN[name] || 440, name === 'jubel' ? .22 : .1, name === 'motor' || name === 'foen' ? 'triangle' : 'sine'); },
    sprich,
    note(midi, duration = .18) { if (enabled()) tone(440 * 2 ** ((midi - 69) / 12), duration); },
    stop: verstumme, kontext: () => ctx(true), uhr: () => { const c = ctx(); return c?.state === 'running' ? c.currentTime : null; },
    /** Schlagzeug, Bass und Synthesizer für das Beatstudio. wann = Zeit der Tonuhr, damit der Takt nicht wackelt. */
    schlag(art, wann = 0, hoehe = 0) {
      const c = ctx(); if (!c) return; const t = Math.max(c.currentTime, wann), v = c.createGain(); v.connect(c.destination);
      const huelle = (laut, lang) => { v.gain.setValueAtTime(laut, t); v.gain.exponentialRampToValueAtTime(.0001, t + lang); }, welle = (form, von, bis, lang) => { const o = c.createOscillator(); o.type = form; o.frequency.setValueAtTime(von, t); if (bis !== von) o.frequency.exponentialRampToValueAtTime(bis, t + lang * .6); o.connect(v); o.start(t); o.stop(t + lang + .02); };
      const rausch = (filter, freq, lang) => { if (!rauschen) { rauschen = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = rauschen.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const q = c.createBufferSource(), f = c.createBiquadFilter(); q.buffer = rauschen; f.type = filter; f.frequency.value = freq; q.connect(f).connect(v); q.start(t, Math.random() * .5, lang + .02); };
      if (art === 'bumm') { huelle(.55, .32); welle('sine', 150, 46, .32); } else if (art === 'tschak') { huelle(.22, .2); rausch('highpass', 1400, .2); welle('triangle', 210, 160, .12); } else if (art === 'klatsch') { huelle(.26, .16); rausch('bandpass', 1500, .16); } else if (art === 'tss') { huelle(.09, .07); rausch('highpass', 7500, .07); } else if (art === 'glocke') { huelle(.1, .3); welle('square', 820, 820, .3); }
      else { const f = 440 * 2 ** ((hoehe - 69) / 12); if (art === 'bass') { huelle(.26, .3); welle('triangle', f, f, .3); } else { huelle(.09, .34); welle('triangle', f, f, .34); welle('sine', f * 2, f * 2, .2); } }
    },
  };
}
