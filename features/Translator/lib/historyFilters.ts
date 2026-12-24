import type { TranslationEntry, Language } from '../types';

export interface HistoryFilters {
  searchQuery: string;
  sourceLanguage: Language | 'all';
  targetLanguage: Language | 'all';
  dateRange: 'all' | 'today' | 'week' | 'month';
}

/**
 * Filter translation history based on criteria
 */
export function filterHistory(
  entries: TranslationEntry[],
  filters: HistoryFilters,
): TranslationEntry[] {
  let filtered = [...entries];

  // Search filter (searches in source and translated text)
  if (filters.searchQuery.trim()) {
    const query = filters.searchQuery.toLowerCase();
    filtered = filtered.filter(
      entry =>
        entry.sourceText.toLowerCase().includes(query) ||
        entry.translatedText.toLowerCase().includes(query) ||
        (entry.romanization &&
          entry.romanization.toLowerCase().includes(query)),
    );
  }

  // Source language filter
  if (filters.sourceLanguage !== 'all') {
    filtered = filtered.filter(
      entry => entry.sourceLanguage === filters.sourceLanguage,
    );
  }

  // Target language filter
  if (filters.targetLanguage !== 'all') {
    filtered = filtered.filter(
      entry => entry.targetLanguage === filters.targetLanguage,
    );
  }

  // Date range filter
  if (filters.dateRange !== 'all') {
    const cutoff = getDateRangeCutoff(filters.dateRange, new Date());

    filtered = filtered.filter(entry => entry.timestamp >= cutoff);
  }

  return filtered;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Oldest timestamp a date range still includes.
 * "Today" starts at local midnight, so a translation made yesterday
 * afternoon is not listed under it the next morning. "Week" and "month"
 * are rolling windows of 7 and 30 days.
 */
export function getDateRangeCutoff(
  dateRange: Exclude<HistoryFilters['dateRange'], 'all'>,
  now: Date,
): number {
  if (dateRange === 'today') {
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    return startOfToday.getTime();
  }

  const days = dateRange === 'week' ? 7 : 30;
  return now.getTime() - days * DAY_MS;
}

/**
 * Get default filters
 */
export function getDefaultFilters(): HistoryFilters {
  return {
    searchQuery: '',
    sourceLanguage: 'all',
    targetLanguage: 'all',
    dateRange: 'all',
  };
}

/**
 * Check if any filters are active
 */
export function hasActiveFilters(filters: HistoryFilters): boolean {
  return (
    filters.searchQuery.trim() !== '' ||
    filters.sourceLanguage !== 'all' ||
    filters.targetLanguage !== 'all' ||
    filters.dateRange !== 'all'
  );
}

/**
 * Get filter summary for display
 */
export function getFilterSummary(
  filters: HistoryFilters,
  totalCount: number,
  filteredCount: number,
): string {
  if (!hasActiveFilters(filters)) {
    return `${totalCount} ${totalCount === 1 ? 'translation' : 'translations'}`;
  }

  return `${filteredCount} of ${totalCount} ${totalCount === 1 ? 'translation' : 'translations'}`;
}
