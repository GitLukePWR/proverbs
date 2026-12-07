import { afterEach, describe, expect, it } from 'vitest';
import { MASTER_VOLUME, playSound, setAudioContextFactory, SOUNDS, soundLength, soundSupported, type AudioContextLike, type SoundName } from './sound';

/** A fake AudioContext that records what was scheduled. */
function fakeContext(state = 'running') {
  const log = { oscillators: [] as { frequency: number; glideTo?: number; start: number; stop: number }[], peaks: [] as number[], resumed: 0 };
  const param = (onSet: (v: number) => void, onRamp: (v: number) => void) => ({
    setValueAtTime: (v: number) => onSet(v),
    exponentialRampToValueAtTime: (v: number) => onRamp(v),
  });
  const ctx = {
    currentTime: 10,
    state,
    destination: {} as AudioNode,
    resume: () => {
      log.resumed++;
      return Promise.resolve();
    },
    createOscillator: () => {
      const entry = { frequency: 0, start: 0, stop: 0 } as (typeof log.oscillators)[number];
      log.oscillators.push(entry);
      return {
        type: 'sine',
        frequency: param(
          (v) => (entry.frequency = v),
          (v) => (entry.glideTo = v),
        ),
        connect: () => undefined,
        start: (t: number) => (entry.start = t),
        stop: (t: number) => (entry.stop = t),
      } as unknown as OscillatorNode;
    },
    createGain: () =>
      ({
        gain: param(
          () => undefined,
          (v) => log.peaks.push(v),
        ),
        connect: () => undefined,
      }) as unknown as GainNode,
  } satisfies AudioContextLike;
  return { ctx, log };
}

afterEach(() => setAudioContextFactory(null));

describe('lesson sounds', () => {
  const names = Object.keys(SOUNDS) as SoundName[];

  it('are short, soft and never louder than the master volume', () => {
    for (const name of names) {
      expect(soundLength(name)).toBeLessThanOrEqual(1.3);
      for (const tone of SOUNDS[name]) {
        expect(tone.gain).toBeGreaterThan(0);
        expect(tone.gain).toBeLessThanOrEqual(1);
        expect(tone.frequency).toBeGreaterThan(200);
        expect(tone.frequency).toBeLessThan(2000);
      }
    }
    expect(MASTER_VOLUME).toBeLessThanOrEqual(0.2);
  });

  it('"not quite" falls gently and sits lower than "correct"', () => {
    const [miss] = SOUNDS.notQuite;
    expect(miss?.glideTo).toBeLessThan(miss!.frequency);
    expect(Math.max(...SOUNDS.notQuite.map((t) => t.frequency))).toBeLessThan(Math.min(...SOUNDS.correct.map((t) => t.frequency)));
  });

  it('schedules one oscillator per tone, from the current time, within the master volume', () => {
    const { ctx, log } = fakeContext();
    setAudioContextFactory(() => ctx);
    playSound('complete');
    expect(log.oscillators).toHaveLength(SOUNDS.complete.length);
    expect(log.oscillators[0]?.frequency).toBe(SOUNDS.complete[0]?.frequency);
    expect(Math.min(...log.oscillators.map((o) => o.start))).toBeGreaterThanOrEqual(10);
    expect(Math.max(...log.peaks)).toBeLessThanOrEqual(MASTER_VOLUME);
    playSound('notQuite');
    expect(log.oscillators.at(-1)?.glideTo).toBe(SOUNDS.notQuite[0]?.glideTo);
  });

  it('wakes a suspended context, and reuses one context', () => {
    const { ctx, log } = fakeContext('suspended');
    let made = 0;
    setAudioContextFactory(() => {
      made++;
      return ctx;
    });
    playSound('correct');
    playSound('reflect');
    expect(made).toBe(1);
    expect(log.resumed).toBe(2);
  });

  it('does nothing, without throwing, where audio is missing or broken', () => {
    setAudioContextFactory(() => null);
    expect(() => playSound('correct')).not.toThrow();
    setAudioContextFactory(() => {
      throw new Error('blocked');
    });
    expect(() => playSound('correct')).not.toThrow();
  });

  it('reports no support outside a browser', () => {
    expect(soundSupported()).toBe(false);
  });
});
