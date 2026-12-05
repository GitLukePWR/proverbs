import { describe, expect, it, vi } from 'vitest';
import { isChunkLoadError, withRetry } from './chunkLoad';

const chunkError = () => new TypeError('Failed to fetch dynamically imported module: https://x/assets/a.js');

describe('isChunkLoadError', () => {
  it('recognises the module-load failure each browser reports', () => {
    expect(isChunkLoadError(chunkError())).toBe(true);
    expect(isChunkLoadError(new TypeError('error loading dynamically imported module: https://x/assets/a.js'))).toBe(true);
    expect(isChunkLoadError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(isChunkLoadError(new Error('Unable to preload CSS for /assets/a.css'))).toBe(true);
    expect(isChunkLoadError('Failed to fetch dynamically imported module')).toBe(true);
  });

  it('does not treat other errors as load failures', () => {
    expect(isChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false);
    expect(isChunkLoadError(new TypeError('Failed to fetch'))).toBe(false);
    expect(isChunkLoadError(undefined)).toBe(false);
    expect(isChunkLoadError({ message: 'Failed to fetch dynamically imported module' })).toBe(false);
  });
});

describe('withRetry', () => {
  it('returns the first result without retrying', async () => {
    const load = vi.fn().mockResolvedValue('ok');
    await expect(withRetry(load, 0)()).resolves.toBe('ok');
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('retries a chunk-load failure once', async () => {
    const load = vi.fn().mockRejectedValueOnce(chunkError()).mockResolvedValue('ok');
    await expect(withRetry(load, 0)()).resolves.toBe('ok');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('gives up after one retry', async () => {
    const load = vi.fn().mockRejectedValue(chunkError());
    await expect(withRetry(load, 0)()).rejects.toThrow(/dynamically imported/);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('does not retry other errors', async () => {
    const load = vi.fn().mockRejectedValue(new Error('boom'));
    await expect(withRetry(load, 0)()).rejects.toThrow('boom');
    expect(load).toHaveBeenCalledTimes(1);
  });
});
