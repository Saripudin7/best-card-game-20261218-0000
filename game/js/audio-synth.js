// audio-synth.js — tiny WebAudio sound effects, generated, no audio files.
// A soft harbour bell for lanterns, paper snaps for cards, low thuds for hits.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (muted) return null;
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { return null; }
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain = 0.08, delay = 0) {
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2400;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  deal() { noiseBurst(0.09, 0.05); tone(620, 0.07, "triangle", 0.03, 440); },
  play() { noiseBurst(0.12, 0.09); tone(330, 0.12, "triangle", 0.06, 520); },
  strike() { tone(140, 0.22, "sawtooth", 0.1, 60); noiseBurst(0.16, 0.1); },
  guard() { tone(220, 0.18, "sine", 0.1, 330); tone(440, 0.14, "sine", 0.05, null, 0.05); },
  mend() { tone(523, 0.25, "sine", 0.07); tone(659, 0.3, "sine", 0.07, null, 0.09); tone(784, 0.36, "sine", 0.06, null, 0.18); },
  venom() { tone(880, 0.2, "sine", 0.05, 520); },
  lantern() { tone(1175, 0.7, "sine", 0.09); tone(1760, 0.5, "sine", 0.04, null, 0.02); },
  hurt() { tone(110, 0.25, "square", 0.07, 70); },
  turn() { tone(392, 0.14, "triangle", 0.05); tone(587, 0.16, "triangle", 0.05, null, 0.08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.55, "triangle", 0.09, null, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, "triangle", 0.08, null, i * 0.17)); },
};
