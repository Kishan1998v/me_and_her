import rawManifest from './memoriesManifest.json';
import type { MemoryItem, MonthlyMemoryStack } from '../types/memory';

/**
 * ============================================================================
 *  EDITABLE MEMORY CAPTIONS & LOCATIONS
 * ============================================================================
 *  Add entries keyed by original `filename` (from `public/memories/`) to give
 *  any photo or video a custom romantic description & location without losing
 *  it when `npm run scan:memories` re-runs automatically!
 *
 *  Example:
 *  'IMG_0017.HEIC': {
 *    description: 'The moment everything glowed golden.',
 *    location: 'Arihant Hotel, Jabalpur',
 *  },
 */
export const MEMORY_OVERRIDES: Record<
  string,
  Partial<Pick<MemoryItem, 'description' | 'location' | 'dateLabel' | 'timeLabel'>>
> = {
  // 'IMG_1507.jpg': {
  //   description: 'The evening you said yes and forever began.',
  //   location: 'Arihant Hotel, Jabalpur',
  // },
};

/**
 * Safely URL-encodes local paths (spaces, parentheses, etc.) without
 * double-encoding already-encoded paths or touching external https:// URLs.
 */
export function resolveMediaSrc(rawPath: string): string {
  if (!rawPath) return '';
  if (/^https?:\/\//i.test(rawPath) || rawPath.startsWith('data:')) {
    return rawPath;
  }
  try {
    return encodeURI(decodeURI(rawPath));
  } catch {
    return encodeURI(rawPath);
  }
}

const manifestItems = rawManifest as MemoryItem[];

export const MEMORIES: MemoryItem[] = manifestItems.map((item) => {
  const override = item.filename ? MEMORY_OVERRIDES[item.filename] : undefined;
  return {
    ...item,
    path: resolveMediaSrc(item.path),
    description: override?.description || item.description || '',
    location: override?.location || item.location || '',
    dateLabel: override?.dateLabel || item.dateLabel,
    timeLabel: override?.timeLabel || item.timeLabel,
  };
});

/**
 * Groups memories chronologically by `monthKey` ("2026-01", "2026-11", ...)
 * for interactive monthly Polaroid stacks.
 */
export function groupMemoriesByMonth(items: MemoryItem[]): MonthlyMemoryStack[] {
  const map = new Map<string, MonthlyMemoryStack>();

  for (const item of items) {
    const existing = map.get(item.monthKey);
    if (existing) {
      existing.items.push(item);
    } else {
      map.set(item.monthKey, {
        monthKey: item.monthKey,
        month: item.month,
        items: [item],
        coverItem: item,
      });
    }
  }

  return Array.from(map.values())
    .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
    .map((stack) => ({
      ...stack,
      // Prefer a photo as the front cover card of a stack if one exists
      coverItem: stack.items.find((i) => i.type === 'photo') ?? stack.items[0],
    }));
}

export const MONTHLY_STACKS: MonthlyMemoryStack[] = groupMemoriesByMonth(MEMORIES);

