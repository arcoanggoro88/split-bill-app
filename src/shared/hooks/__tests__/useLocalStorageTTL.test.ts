import { beforeEach, describe, expect, it } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import {
  readStoredTTL,
  TWENTY_FOUR_HOURS_MS,
  useLocalStorageTTL,
  writeStoredTTL,
} from '../useLocalStorageTTL';

const TEST_KEY = 'splitz_test_bill';

describe('TC-04: localStorage Persistence & 24-Hour TTL Lifecycle', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('Case A: Preserves confirmed summary state across reloads within 24 hours', () => {
    const startNow = 1_700_000_000_000;
    const sampleState = { step: 4, billName: 'Friday Ramen Night', grandTotal: 198_000 };

    writeStoredTTL(TEST_KEY, sampleState, TWENTY_FOUR_HOURS_MS, startNow);

    // 23 hours later: still intact
    const readWithinTTL = readStoredTTL<typeof sampleState>(
      TEST_KEY,
      startNow + 23 * 60 * 60 * 1000
    );
    expect(readWithinTTL).toEqual(sampleState);
  });

  it('Case B: Manual reset ("Done / Create New Bill") deletes localStorage immediately', () => {
    const { result } = renderHook(() =>
      useLocalStorageTTL(TEST_KEY, () => ({ step: 1, billName: '' }))
    );

    act(() => {
      result.current.setValue({ step: 4, billName: 'Coffee Run' });
    });
    expect(window.localStorage.getItem(TEST_KEY)).not.toBeNull();
    expect(result.current.value.step).toBe(4);

    act(() => {
      result.current.reset();
    });

    expect(window.localStorage.getItem(TEST_KEY)).toBeNull();
    expect(result.current.value).toEqual({ step: 1, billName: '' });
  });

  it('Case C: TTL expiration (> 24 hours) automatically wipes stale entry and starts fresh', () => {
    const startNow = 1_700_000_000_000;
    writeStoredTTL(TEST_KEY, { step: 4, billName: 'Old Bill' }, TWENTY_FOUR_HOURS_MS, startNow);

    expect(window.localStorage.getItem(TEST_KEY)).not.toBeNull();

    // 24 hours + 1 ms later: expired
    const readAfterTTL = readStoredTTL(TEST_KEY, startNow + TWENTY_FOUR_HOURS_MS + 1);
    expect(readAfterTTL).toBeNull();
    expect(window.localStorage.getItem(TEST_KEY)).toBeNull();
  });
});
