export interface MemoryItem {
  id: string;
  /** Safe URL-encoded path, e.g., "/memories/converted/IMG_0017.jpg" or "/memories/IMG_0047.MOV" */
  path: string;
  type: 'photo' | 'video';
  /** Full human month label, e.g., "November 2026" */
  month: string;
  /** Sortable month key, e.g., "2026-11" */
  monthKey: string;
  /** Display date, e.g., "Nov 29, 2026" */
  dateLabel: string;
  /** Display time, e.g., "7:45 PM" */
  timeLabel: string;
  /** Editable romantic caption / story */
  description: string;
  /** Editable place name, e.g., "Arihant Hotel, Jabalpur" */
  location: string;
  /** Optional raw ISO timestamp for chronological sorting */
  isoDate?: string;
  /** Original filename in public/memories/ */
  filename?: string;
  /** True only when public/memories/ has no browser-renderable files yet */
  isPlaceholder?: boolean;
}

export interface MonthlyMemoryStack {
  monthKey: string;
  month: string;
  items: MemoryItem[];
  coverItem: MemoryItem;
}

