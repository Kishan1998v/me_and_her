import rawManifest from './memoriesManifest.json';
import type { MemoryItem, MonthlyMemoryStack } from '../types/memory';
import { getMediaUrl } from '../utils/mediaUrl';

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
 * Backwards-compatible alias forwarding to `getMediaUrl` so all components
 * automatically resolve local `/memories/...` or AWS S3 `VITE_CDN_BASE_URL`.
 */
export function resolveMediaSrc(rawPath: string): string {
  return getMediaUrl(rawPath);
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

