import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  filterHistory,
  getDateRangeCutoff,
  getDefaultFilters,
} from '../lib/historyFilters';
import type { TranslationEntry } from '../types';

const entryAt = (id: string, date: Date): TranslationEntry => ({
  id,
  sourceText: 'hello',
  translatedText: 'こんにちは',
  sourceLanguage: 'en',
  targetLanguage: 'ja',
  timestamp: date.getTime(),
});

// 10:00 on 15 January 2026, local time
const NOW = new Date(2026, 0, 15, 10, 0, 0);

afterEach(() => {
  vi.useRealTimers();
});

describe('filterHistory date range', () => {
  it('"today" leaves out a translation made yesterday afternoon', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);

    const entries = [
      entryAt('this-morning', new Date(2026, 0, 15, 0, 5, 0)),
      // 19 hours ago, so inside the last 24 hours, but not today
      entryAt('yesterday-afternoon', new Date(2026, 0, 14, 15, 0, 0)),
    ];

    const result = filterHistory(entries, {
      ...getDefaultFilters(),
      dateRange: 'today',
    });

    expect(result.map(entry => entry.id)).toEqual(['this-morning']);
  });

  it('"week" still covers the last seven days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);

    const entries = [
      entryAt('six-days-ago', new Date(2026, 0, 9, 12, 0, 0)),
      entryAt('eight-days-ago', new Date(2026, 0, 7, 12, 0, 0)),
    ];

    const result = filterHistory(entries, {
      ...getDefaultFilters(),
      dateRange: 'week',
    });

    expect(result.map(entry => entry.id)).toEqual(['six-days-ago']);
  });
});

describe('getDateRangeCutoff', () => {
  it('returns local midnight for "today"', () => {
    expect(getDateRangeCutoff('today', NOW)).toBe(
      new Date(2026, 0, 15, 0, 0, 0, 0).getTime(),
    );
  });

  it('returns rolling windows for "week" and "month"', () => {
    const day = 24 * 60 * 60 * 1000;
    expect(getDateRangeCutoff('week', NOW)).toBe(NOW.getTime() - 7 * day);
    expect(getDateRangeCutoff('month', NOW)).toBe(NOW.getTime() - 30 * day);
  });
});
