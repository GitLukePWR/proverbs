import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { usePremium } from './usePremium';
import { useTrialEnd } from './useTrialEnd';

const START = new Date(2026, 11, 22, 9, 0, 0);
const ended = () => services.setupLog.repository.getSnapshot().events.filter((e) => e.name === 'trial_ended');

describe('the end of the free trial', () => {
  beforeEach(async () => {
    vi.useFakeTimers({ now: START });
    localStorage.clear();
    window.dispatchEvent(new StorageEvent('storage', { key: null }));
    const starting = services.entitlement.startTrial('monthly');
    await vi.advanceTimersByTimeAsync(1000);
    expect((await starting).status).toBe('purchased');
  });
  afterEach(() => void vi.useRealTimers());

  it('comes by itself in an app left open, once, and stays ended', async () => {
    const onEnded = vi.fn();
    const { result } = renderHook(() => (useTrialEnd(onEnded), usePremium()));
    await act(() => vi.advanceTimersByTimeAsync(13.9 * 86_400_000));
    expect(result.current.premium).toBe(true);
    expect(onEnded).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(0.2 * 86_400_000));
    expect(result.current.premium).toBe(false);
    expect(result.current.canUse('unlimitedReview')).toBe(false);
    expect(onEnded).toHaveBeenCalledOnce();
    expect(ended()).toEqual([expect.objectContaining({ how: 'expired' })]);

    // Neither Restore nor another trial brings it back.
    const restoring = services.entitlement.restore();
    await vi.advanceTimersByTimeAsync(1000);
    expect((await restoring).status).toBe('nothing');
    expect(services.entitlement.canStartTrial()).toBe(false);
  });

  it('is noticed on the next visit, however late', async () => {
    vi.setSystemTime(new Date(2027, 2, 1));
    const onEnded = vi.fn();
    renderHook(() => useTrialEnd(onEnded));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(onEnded).toHaveBeenCalledOnce();
    expect(services.entitlement.getEntitlement().premium).toBe(false);
  });

  it('never touches demo Premium, which has no end', async () => {
    services.demoPayments!.end();
    const buying = services.entitlement.purchase('yearly');
    await vi.advanceTimersByTimeAsync(1000);
    await buying;
    const onEnded = vi.fn();
    renderHook(() => useTrialEnd(onEnded));
    await act(() => vi.advanceTimersByTimeAsync(20 * 86_400_000));
    expect(onEnded).not.toHaveBeenCalled();
    expect(services.entitlement.getEntitlement().premium).toBe(true);
  });
});
