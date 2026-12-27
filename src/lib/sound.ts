"use client";

import { prefersReducedMotion } from "@/hooks/useReducedMotion";

const TUNNEL_AUDIO_SRC = "/assets/audio/tunnel-whoosh.mp3";
const AMBIENT_BG_SRC = "/assets/audio/ambient-bg-96k.mp3";
const AMBIENT_TARGET_VOL = 0.56;

let audioCtx: AudioContext | null = null;
let noiseBuf: AudioBuffer | null = null;

let tunnelBuf: AudioBuffer | null = null;
let windBuf: AudioBuffer | null = null;
let preloadPromise: Promise<void> | null = null;
let ambientPromise: Promise<void> | null = null;
let audioAssetsReady = false;
const audioReadyListeners = new Set<() => void>();

let activeTunnelSrc: AudioBufferSourceNode | null = null;
let activeTunnelGain: GainNode | null = null;

let activeWindSrc: AudioBufferSourceNode | null = null;
let activeWindGain: GainNode | null = null;
let windStopTimer: ReturnType<typeof setTimeout> | null = null;

const MUTE_KEY = "iedc-sound-off";
const readMuted = () => {
  try {
    return typeof window !== "undefined" && sessionStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
};
let userMutedAmbient = readMuted();
let ambientGestureBound = false;
const ambientListeners = new Set<() => void>();
let lastLandMs = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || prefersReducedMotion()) return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

/** Ensures Web Audio Context is resumed directly inside a user gesture (e.g. clicking "Enter"). */
export function unlockAudioNow(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve();
  if (ctx.state === "suspended") {
    return ctx.resume().catch(() => {});
  }
  return Promise.resolve();
}

export function initSoundUnlock() {
  if (typeof window === "undefined" || prefersReducedMotion()) return;
  const onFirst = () => {
    void unlockAudioNow();
    if (audioCtx?.state === "running") {
      window.removeEventListener("pointerdown", onFirst, true);
      window.removeEventListener("keydown", onFirst, true);
      window.removeEventListener("touchstart", onFirst, true);
    }
  };
  window.addEventListener("pointerdown", onFirst, { capture: true, passive: true });
  window.addEventListener("keydown", onFirst, { capture: true, passive: true });
  window.addEventListener("touchstart", onFirst, { capture: true, passive: true });
}

/**
 * Trims leading/trailing MP3 encoder silence and crossfades the tail smoothly
 * into the head using an equal-power curve so looping produces zero audible click.
 */
function makeSeamlessLoopBuffer(ctx: AudioContext, raw: AudioBuffer, crossfadeSec = 1.6): AudioBuffer {
  const chCount = raw.numberOfChannels;
  const sr = raw.sampleRate;
  const len = raw.length;
  const ch0 = raw.getChannelData(0);

  let start = 0;
  while (start < len - 1 && Math.abs(ch0[start]) < 0.0025) start++;
  let end = len - 1;
  while (end > start + sr && Math.abs(ch0[end]) < 0.0025) end--;

  // Slight inward trim avoids faint edge fade distortion
  const pad = Math.min(Math.floor(sr * 0.03), Math.floor((end - start) * 0.05));
  start += pad;
  end -= pad;

  const usableLen = end - start;
  const xfade = Math.min(Math.floor(sr * crossfadeSec), Math.floor(usableLen * 0.16));
  const outLen = Math.max(sr, usableLen - xfade);

  const out = ctx.createBuffer(chCount, outLen, sr);
  for (let c = 0; c < chCount; c++) {
    const srcData = raw.getChannelData(c);
    const dstData = out.getChannelData(c);

    for (let i = 0; i < outLen; i++) {
      dstData[i] = srcData[start + i];
    }

    // Equal-power overlap of last `xfade` samples onto the opening `xfade` samples
    for (let i = 0; i < xfade; i++) {
      const t = i / xfade;
      const gainIn = Math.sin(t * Math.PI * 0.5);
      const gainOut = Math.cos(t * Math.PI * 0.5);
      dstData[i] = srcData[start + i] * gainIn + srcData[start + outLen + i] * gainOut;
    }
  }
  return out;
}

export function areAudioAssetsReady(): boolean {
  return audioAssetsReady;
}

export function subscribeAudioReady(listener: () => void) {
  audioReadyListeners.add(listener);
  return () => {
    audioReadyListeners.delete(listener);
  };
}

async function loadBuf(url: string): Promise<AudioBuffer | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    // A real AudioContext starts the audio device and blocks the page; decoding does not need one
    return await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await res.arrayBuffer());
  } catch {
    return null;
  }
}

/** Loads the wind loop on demand: it is only heard after "Enter", so it must not hold up the first load. */
function loadAmbient(ctx: AudioContext): Promise<void> {
  ambientPromise ??= loadBuf(AMBIENT_BG_SRC).then((buf) => {
    if (buf) windBuf = makeSeamlessLoopBuffer(ctx, buf);
    else ambientPromise = null; // allow a retry after a failed download
  });
  return ambientPromise;
}

/** Fetches and decodes the tunnel sound upfront so clicking "Enter" plays it with no delay. */
export function preloadAllAudio(): Promise<void> {
  if (typeof window === "undefined" || prefersReducedMotion()) {
    audioAssetsReady = true;
    return Promise.resolve();
  }
  if (preloadPromise) return preloadPromise;

  preloadPromise = loadBuf(TUNNEL_AUDIO_SRC).then((buf) => {
    if (buf) tunnelBuf = buf;
    audioAssetsReady = true;
    audioReadyListeners.forEach((l) => l());
  });

  return preloadPromise;
}

/** Backwards-compatible alias kept for callers expecting `preloadTunnelSound`. */
export function preloadTunnelSound() {
  void preloadAllAudio();
}

/* ---------- Intro "O" Tunnel Transition Audio & Hero Crossfade ---------- */
export function stopTunnelSound() {
  if (activeTunnelSrc) {
    try {
      activeTunnelSrc.stop();
      activeTunnelSrc.disconnect();
    } catch {}
    activeTunnelSrc = null;
  }
  if (activeTunnelGain) {
    try {
      activeTunnelGain.disconnect();
    } catch {}
    activeTunnelGain = null;
  }
}

export function playTunnelSound() {
  if (typeof window === "undefined" || prefersReducedMotion()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  void loadAmbient(ctx); // ready by the time the flight crossfades into the wind
  if (!tunnelBuf) return;

  const startIt = () => {
    stopTunnelSound();
    try {
      const now = ctx.currentTime;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.92, now + 0.14);

      const src = ctx.createBufferSource();
      src.buffer = tunnelBuf;
      src.connect(gain).connect(ctx.destination);
      src.onended = () => {
        if (activeTunnelSrc === src) activeTunnelSrc = null;
      };
      activeTunnelGain = gain;
      activeTunnelSrc = src;
      src.start(now);
    } catch {}
  };

  if (ctx.state === "running") {
    startIt();
  } else {
    void ctx.resume().then(() => {
      if (ctx.state === "running") startIt();
    }).catch(() => {});
  }
}

/**
 * Smoothly crossfades the tail of the "O" tunnel transition sound directly into
 * the looping Hero wind loop with zero silent gap or stacked sources.
 */
export function crossfadeTunnelToWind(fadeSec = 0.55) {
  if (typeof window === "undefined" || prefersReducedMotion()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (activeTunnelGain && activeTunnelSrc) {
    const now = ctx.currentTime;
    try {
      activeTunnelGain.gain.cancelScheduledValues(now);
      activeTunnelGain.gain.setValueAtTime(activeTunnelGain.gain.value, now);
      activeTunnelGain.gain.linearRampToValueAtTime(0, now + fadeSec);
      const oldSrc = activeTunnelSrc;
      const oldGain = activeTunnelGain;
      activeTunnelSrc = null;
      activeTunnelGain = null;
      setTimeout(() => {
        try {
          oldSrc.stop();
          oldSrc.disconnect();
          oldGain.disconnect();
        } catch {}
      }, Math.round(fadeSec * 1000) + 40);
    } catch {}
  }

  if (!userMutedAmbient) {
    startWindAudio(fadeSec);
  }
}

/* ---------- Continuous Wind Loop & ~300ms Single-Instance Toggle ---------- */
function clearWindStopTimer() {
  if (windStopTimer) {
    clearTimeout(windStopTimer);
    windStopTimer = null;
  }
}

function startWindAudio(fadeSec = 0.3) {
  if (typeof window === "undefined" || prefersReducedMotion() || userMutedAmbient) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  clearWindStopTimer();

  const begin = () => {
    if (userMutedAmbient || !windBuf) return;
    const now = ctx.currentTime;

    // Never spawn duplicate stacked wind sources: reuse & ramp existing gain if already live
    if (activeWindSrc && activeWindGain) {
      activeWindGain.gain.cancelScheduledValues(now);
      activeWindGain.gain.setValueAtTime(activeWindGain.gain.value, now);
      activeWindGain.gain.linearRampToValueAtTime(AMBIENT_TARGET_VOL, now + fadeSec);
      return;
    }

    try {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(AMBIENT_TARGET_VOL, now + fadeSec);

      const src = ctx.createBufferSource();
      src.buffer = windBuf;
      src.loop = true;
      src.connect(gain).connect(ctx.destination);
      src.onended = () => {
        if (activeWindSrc === src) activeWindSrc = null;
      };

      activeWindGain = gain;
      activeWindSrc = src;
      src.start(now);
      emitAmbient();
    } catch {}
  };

  if (!windBuf) {
    void loadAmbient(ctx).then(() => {
      if (ctx.state === "running") begin();
    });
    return;
  }

  if (ctx.state === "running") {
    begin();
  } else {
    void ctx.resume().then(() => {
      if (ctx.state === "running") begin();
    }).catch(() => {});
  }
}

function stopWindAudio(fadeSec = 0.3) {
  clearWindStopTimer();
  const ctx = getAudioContext();
  if (!ctx || !activeWindGain || !activeWindSrc) return;

  const now = ctx.currentTime;
  const targetSrc = activeWindSrc;
  const targetGain = activeWindGain;
  try {
    targetGain.gain.cancelScheduledValues(now);
    targetGain.gain.setValueAtTime(targetGain.gain.value, now);
    targetGain.gain.linearRampToValueAtTime(0, now + fadeSec);
  } catch {}

  windStopTimer = setTimeout(() => {
    windStopTimer = null;
    if (!userMutedAmbient) return;
    try {
      targetSrc.stop();
      targetSrc.disconnect();
      targetGain.disconnect();
    } catch {}
    if (activeWindSrc === targetSrc) activeWindSrc = null;
    if (activeWindGain === targetGain) activeWindGain = null;
  }, Math.round(fadeSec * 1000) + 30);
}

export function getAmbientSoundOn(): boolean {
  return !userMutedAmbient;
}

export function getServerAmbientSound(): boolean {
  return true;
}

function emitAmbient() {
  ambientListeners.forEach((l) => l());
}

export function subscribeAmbientSound(listener: () => void) {
  ambientListeners.add(listener);
  return () => {
    ambientListeners.delete(listener);
  };
}

/**
 * Starts the continuous wind loop after landing on Hero (including session reloads
 * that skip the intro title screen), safely unlocking on first gesture if needed.
 */
export function initAmbientBackgroundSound() {
  if (typeof window === "undefined" || prefersReducedMotion() || userMutedAmbient) return;
  if (activeWindSrc) return;

  const ctx = getAudioContext();
  if (ctx?.state === "running") {
    startWindAudio(0.35);
    return;
  }
  // Browsers that allow autoplay report "running" a moment after the context is created
  ctx?.addEventListener("statechange", () => {
    // After a tap it is the gesture handler below that decides, since a tap on the menu must stay silent
    if (ctx.state === "running" && !activeWindSrc && !navigator.userActivation?.hasBeenActive) startWindAudio(0.35);
  }, { once: true });

  if (!ambientGestureBound) {
    ambientGestureBound = true;
    const onGesture = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.("[data-ambient-toggle], [data-site-menu]")) return;
      void unlockAudioNow().then(() => {
        if (!userMutedAmbient && !activeWindSrc) startWindAudio(0.3);
      });
      window.removeEventListener("pointerdown", onGesture, true);
      window.removeEventListener("keydown", onGesture, true);
      window.removeEventListener("touchstart", onGesture, true);
    };
    window.addEventListener("pointerdown", onGesture, { capture: true, passive: true });
    window.addEventListener("keydown", onGesture, { capture: true, passive: true });
    window.addEventListener("touchstart", onGesture, { capture: true, passive: true });
  }
}

/** Toggles the continuous background wind sound ON / OFF with a smooth ~300ms fade. */
export function toggleAmbientSound() {
  try {
    sessionStorage.setItem(MUTE_KEY, userMutedAmbient ? "0" : "1");
  } catch {}
  if (!userMutedAmbient) {
    userMutedAmbient = true;
    emitAmbient();
    stopWindAudio(0.3);
  } else {
    userMutedAmbient = false;
    emitAmbient();
    void unlockAudioNow().then(() => {
      if (!userMutedAmbient) startWindAudio(0.3);
    });
  }
}

/* ---------- Mascot Ground Land SFX (always enabled regardless of wind mute) ---------- */
function ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuf = buffer;
  return buffer;
}

export function playMascotLandSound() {
  if (prefersReducedMotion()) return;
  const nowMs = performance.now();
  if (nowMs - lastLandMs < 220) return;

  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;

  lastLandMs = performance.now();
  const t = ctx.currentTime;

  const subOsc = ctx.createOscillator();
  const subGain = ctx.createGain();
  subOsc.type = "sine";
  subOsc.frequency.setValueAtTime(132, t);
  subOsc.frequency.exponentialRampToValueAtTime(42, t + 0.15);
  subGain.gain.setValueAtTime(0.001, t);
  subGain.gain.linearRampToValueAtTime(0.36, t + 0.009);
  subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
  subOsc.connect(subGain).connect(ctx.destination);
  subOsc.start(t);
  subOsc.stop(t + 0.25);

  const tapOsc = ctx.createOscillator();
  const tapGain = ctx.createGain();
  tapOsc.type = "triangle";
  tapOsc.frequency.setValueAtTime(215, t);
  tapOsc.frequency.exponentialRampToValueAtTime(68, t + 0.06);
  tapGain.gain.setValueAtTime(0.18, t);
  tapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
  tapOsc.connect(tapGain).connect(ctx.destination);
  tapOsc.start(t);
  tapOsc.stop(t + 0.09);

  const noise = ctx.createBufferSource();
  noise.buffer = ensureNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(440, t);
  filter.frequency.exponentialRampToValueAtTime(190, t + 0.18);
  filter.Q.value = 0.9;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.001, t);
  noiseGain.gain.linearRampToValueAtTime(0.14, t + 0.015);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.21);

  noise.connect(filter).connect(noiseGain).connect(ctx.destination);
  noise.start(t);
  noise.stop(t + 0.22);
}
