'use client';

/**
 * Glass Ting click sound — a bright, glassy ping with subtle resonance.
 * Uses the Web Audio API to synthesize the sound on the fly (no audio files needed).
 *
 * Usage:
 *   import { playClickSound } from '@/lib/useClickSound';
 *   <button onClick={() => { playClickSound(); doStuff(); }}>Click</button>
 *
 * Or use the global provider (ClickSoundProvider) to automatically play the
 * sound on every <button>, role="button", and <a> click app-wide.
 */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new Ctx();
  }
  return audioCtx;
}

export function playClickSound(): void {
  try {
    const ctx = getCtx();
    const t = ctx.currentTime;

    // Three harmonically-related sine tones for a glassy shimmer
    const frequencies = [2400, 4800, 7200];
    const volumes = [0.18, 0.07, 0.025];

    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volumes[i], t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  } catch {
    // Silently fail — audio is non-critical
  }
}
