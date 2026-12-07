// Original sound, synthesized with WebAudio: wind over the sea, soft clicks, a
// pickup chime, the crank's clunk and the lamp's swell. No audio files.
export function createAudio() {
  let ctx = null;
  let windGain = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    // Wind: looped noise through a lowpass, breathing slowly.
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    windGain = ctx.createGain();
    windGain.gain.value = 0.05;
    src.connect(filter).connect(windGain).connect(ctx.destination);
    src.start();
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(windGain.gain);
    lfo.start();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume();
    },
    click() { tone(660, 0.07, 'sine', 0.12); },
    pickup() { tone(523, 0.12, 'sine', 0.14); tone(784, 0.18, 'sine', 0.12, 0.08); },
    crank() { tone(140, 0.18, 'triangle', 0.2); tone(90, 0.25, 'triangle', 0.16, 0.1); },
    lamp() {
      tone(392, 0.5, 'sine', 0.12);
      tone(523, 0.6, 'sine', 0.12, 0.15);
      tone(659, 0.9, 'sine', 0.12, 0.3);
    },
    toggleMute() {
      muted = !muted;
      if (windGain) windGain.gain.value = muted ? 0 : 0.05;
      return muted;
    },
  };
}
