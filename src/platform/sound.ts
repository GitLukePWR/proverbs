/**
 * Lesson sounds, synthesised with the Web Audio API: no audio files, no
 * licensed assets, nothing to download. Each sound is a few soft sine tones
 * with a quick attack and a gentle fade, kept quiet so it suits a calm app
 * used in quiet places. Sounds are off unless the user turns them on
 * (Settings › Reading & appearance); callers check that preference.
 *
 * Where Web Audio is missing or blocked, every call quietly does nothing.
 * A native app would swap this file for the platform's own audio.
 */

export type SoundName = 'correct' | 'notQuite' | 'reflect' | 'complete';

export interface Tone {
  /** Frequency in hertz. */
  frequency: number;
  /** Seconds after the sound starts. */
  start: number;
  /** Seconds from the start of the tone to silence. */
  duration: number;
  /** Peak gain, 0–1, before the master volume. */
  gain: number;
  /** Optional glide to this frequency over the tone (a falling note for "not quite"). */
  glideTo?: number;
}

/** The loudest any sound gets. Deliberately low: a soft cue, not a jingle. */
export const MASTER_VOLUME = 0.16;

// Note frequencies (equal temperament, A4 = 440 Hz).
const C5 = 523.25;
const E5 = 659.25;
const G5 = 783.99;
const A4 = 440;
const A5 = 880;
const D5 = 587.33;
const C6 = 1046.5;
const G4 = 392;
const E4 = 329.63;

/**
 * What each sound plays.
 * - `correct`: two rising notes, a fourth apart. Bright but brief.
 * - `notQuite`: one low note that dips slightly. Neutral, never a buzzer.
 * - `reflect`: a single warm note for a judgement call (never right or wrong).
 * - `complete`: a gentle rising arpeggio that rings out a little longer.
 */
export const SOUNDS: Readonly<Record<SoundName, readonly Tone[]>> = {
  correct: [
    { frequency: E5, start: 0, duration: 0.22, gain: 0.7 },
    { frequency: A5, start: 0.09, duration: 0.32, gain: 0.6 },
  ],
  notQuite: [{ frequency: G4, start: 0, duration: 0.34, gain: 0.55, glideTo: E4 }],
  reflect: [{ frequency: A4, start: 0, duration: 0.4, gain: 0.5 }],
  complete: [
    { frequency: C5, start: 0, duration: 0.5, gain: 0.55 },
    { frequency: E5, start: 0.12, duration: 0.5, gain: 0.55 },
    { frequency: G5, start: 0.24, duration: 0.6, gain: 0.55 },
    { frequency: C6, start: 0.38, duration: 0.9, gain: 0.5 },
    { frequency: D5, start: 0.38, duration: 0.9, gain: 0.18 },
  ],
};

/** How long a sound lasts, in seconds. */
export const soundLength = (name: SoundName) => Math.max(...SOUNDS[name].map((t) => t.start + t.duration));

/** The parts of an AudioContext used here, so tests can pass a fake. */
export interface AudioContextLike {
  readonly currentTime: number;
  readonly state: string;
  readonly destination: AudioNode;
  resume(): Promise<void>;
  createOscillator(): OscillatorNode;
  createGain(): GainNode;
}

type ContextFactory = () => AudioContextLike | null;

function browserContext(): AudioContextLike | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

let factory: ContextFactory = browserContext;
let context: AudioContextLike | null | undefined;

/** Use a different audio context (tests). Resets the cached one. */
export function setAudioContextFactory(next: ContextFactory | null): void {
  factory = next ?? browserContext;
  context = undefined;
}

/** Whether this browser can play the sounds at all. */
export function soundSupported(): boolean {
  if (factory !== browserContext) return true;
  return typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in window);
}

/** Schedule one tone: a sine with a 10 ms attack and an exponential fade. */
function scheduleTone(ctx: AudioContextLike, tone: Tone, at: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = at + tone.start;
  const end = start + tone.duration;
  const peak = Math.max(0.0001, tone.gain * MASTER_VOLUME);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(tone.frequency, start);
  if (tone.glideTo) osc.frequency.exponentialRampToValueAtTime(tone.glideTo, end);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

/**
 * Play a sound now. Call it from a user action (a tap or key press), which
 * browsers require before audio may start. Never throws.
 */
export function playSound(name: SoundName): void {
  try {
    if (context === undefined) context = factory();
    const ctx = context;
    if (!ctx) return;
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    const at = ctx.currentTime + 0.01;
    for (const tone of SOUNDS[name]) scheduleTone(ctx, tone, at);
  } catch {
    // Audio is a nicety: if the browser refuses, carry on in silence.
  }
}
