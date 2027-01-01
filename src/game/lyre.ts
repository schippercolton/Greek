import { onGame, soundOn } from "./kleos";

// A small plucked-string synth (Karplus-Strong), so there are no audio files to load.
let ctx: AudioContext | undefined;
const strings = new Map<number, AudioBuffer>();

const pluck = (freq: number, delay = 0, volume = 0.16) => {
  ctx ??= new AudioContext();
  void ctx.resume();
  let buffer = strings.get(freq);
  if (!buffer) {
    const rate = ctx.sampleRate, period = Math.round(rate / freq);
    buffer = ctx.createBuffer(1, rate * 1.6, rate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = i < period ? Math.random() * 2 - 1 : (d[i - period] + (d[i - period - 1] ?? 0)) * 0.498;
    }
    strings.set(freq, buffer);
  }
  const src = ctx.createBufferSource(), gain = ctx.createGain(), tone = ctx.createBiquadFilter();
  src.buffer = buffer;
  gain.gain.value = volume;
  tone.type = "lowpass";
  tone.frequency.value = 2600;
  src.connect(tone).connect(gain).connect(ctx.destination);
  src.start(ctx.currentTime + delay);
};

// Dorian mode on E, climbing as the streak grows
const SCALE = [329.6, 370, 392, 440, 493.9, 554.4, 587.3, 659.3];

export const startLyre = () => onGame((e) => {
  if (!soundOn()) return;
  if (e.type === "reward") {
    const n = Math.min(e.streak - 1, 5);
    pluck(SCALE[n]);
    pluck(SCALE[n + 2], 0.08);
  } else if (e.type === "miss") pluck(164.8, 0, 0.12);
  else if (e.type === "triumph") [0, 2, 4, 7, 4, 7].forEach((n, i) => pluck(SCALE[n], i * 0.12));
  else [0, 4, 7].forEach((n, i) => pluck(SCALE[n] / 2, 0.5 + i * 0.05, 0.2));
});
