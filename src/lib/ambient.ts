"use client";

/**
 * Som ambiente gerado ao vivo com Web Audio — sem arquivos, sem direitos autorais.
 * Um drone grave (duas senoides levemente desafinadas) + "vento" (ruído filtrado
 * com um LFO lento). Sobe e desce em fade de alguns segundos.
 */

const PREF_KEY = "xc_sound";
type Listener = (on: boolean) => void;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let playing = false;
const listeners = new Set<Listener>();

function build() {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  // Drone: fundamental + quinta, levemente desafinados (batimento lento)
  for (const [freq, vol, detune] of [
    [55, 0.22, -4],
    [55, 0.18, 5],
    [82.4, 0.09, 3],
    [110, 0.04, -7],
  ] as const) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq;
    o.detune.value = detune;
    const g = ctx.createGain();
    g.gain.value = vol;
    o.connect(g).connect(master);
    o.start();
  }

  // Vento: ruído rosa aproximado → passa-banda que "respira"
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + w * 0.029591;
    b1 = 0.985 * b1 + w * 0.032534;
    b2 = 0.95 * b2 + w * 0.048056;
    data[i] = (b0 + b1 + b2 + w * 0.05) * 0.5;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  noise.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 420;
  bp.Q.value = 0.8;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.05; // um ciclo a cada 20 s
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 260;
  lfo.connect(lfoGain).connect(bp.frequency);
  const ng = ctx.createGain();
  ng.gain.value = 0.35;
  noise.connect(bp).connect(ng).connect(master);
  noise.start();
  lfo.start();
}

function emit() {
  listeners.forEach((l) => l(playing));
}

/** Precisa ser chamado a partir de um gesto do usuário (clique/toque). */
export async function startAmbient() {
  if (!ctx) build();
  if (!ctx || !master) return;
  await ctx.resume();
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0.16, t + 5);
  playing = true;
  savePref(true);
  emit();
}

export function stopAmbient() {
  if (!ctx || !master) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(master.gain.value, t);
  master.gain.linearRampToValueAtTime(0, t + 1.5);
  playing = false;
  savePref(false);
  emit();
  window.setTimeout(() => {
    if (!playing) void ctx?.suspend();
  }, 1700);
}

export function isPlaying() {
  return playing;
}

export function onAmbientChange(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function savePref(on: boolean) {
  try {
    localStorage.setItem(PREF_KEY, on ? "1" : "0");
  } catch {}
}

export function soundPreferred() {
  try {
    return localStorage.getItem(PREF_KEY) === "1";
  } catch {
    return false;
  }
}
