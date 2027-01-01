import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, MapPin, Sparkles, X } from 'lucide-react';
import { STORY_DATA, type CalendarMilestone } from '../data/storyData';
import { MEMORIES } from '../data/memoriesData';
import type { MemoryItem, MonthlyMemoryStack } from '../types/memory';
import { EditorialImage } from '../components/EditorialImage';
import { MemoryLightbox } from '../components/MemoryLightbox';

gsap.registerPlugin(ScrollTrigger);

interface MemoryCalendarSceneProps {
  onModalChange: (isOpen: boolean) => void;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Sculpted engagement ring SVG icon for November 29, 2026 centerpiece */
function EngagementRingIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="14.4" r="5.9" stroke="currentColor" strokeWidth="1.55" />
      <path
        d="M12 3.1L9.2 6.2L12 8.5L14.8 6.2L12 3.1Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        fill="rgba(229, 203, 148, 0.45)"
      />
      <path d="M9.4 6.2H14.6" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function formatIsoDate(year: number, monthIdx: number, day: number) {
  return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatReadableDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${d}, ${y}`;
}

/** Parses `item.dateLabel` (e.g., "Jun 6, 2026") into "2026-06-06" so calendar dates always match Polaroids identically */
function dateKeyFromMemory(item: MemoryItem): string | null {
  const match = item.dateLabel.match(/^([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4})$/);
  if (match) {
    const [, mon, day, yr] = match;
    const mIdx = SHORT_MONTHS.findIndex((m) => m.toLowerCase() === mon.toLowerCase());
    if (mIdx >= 0) {
      return `${yr}-${String(mIdx + 1).padStart(2, '0')}-${String(Number(day)).padStart(2, '0')}`;
    }
  }
  if (item.isoDate) {
    const d = new Date(item.isoDate);
    if (!Number.isNaN(d.getTime())) {
      return formatIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
    }
  }
  return null;
}

function summarizeMedia(items: MemoryItem[]): string {
  const photos = items.filter((i) => i.type === 'photo').length;
  const videos = items.filter((i) => i.type === 'video').length;
  const parts: string[] = [];
  if (photos > 0) parts.push(`${photos} photo${photos === 1 ? '' : 's'}`);
  if (videos > 0) parts.push(`${videos} video${videos === 1 ? '' : 's'}`);
  return parts.join(' · ');
}

export function MemoryCalendarScene({ onModalChange }: MemoryCalendarSceneProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);

  const { calendar } = STORY_DATA;
  const year = calendar.year;

  // Group real photos & videos from `public/memories/` by exact capture date
  const realMemoriesByDate = useMemo(() => {
    const map = new Map<string, MemoryItem[]>();
    for (const item of MEMORIES) {
      if (item.isPlaceholder) continue;
      const key = dateKeyFromMemory(item);
      if (!key) continue;
      const list = map.get(key);
      if (list) list.push(item);
      else map.set(key, [item]);
    }
    return map;
  }, []);

  // Curated milestone dates (keep key real-life story dates like Nov 29 & Dec 31!)
  const curatedByDate = useMemo(() => {
    const map = new Map<string, CalendarMilestone>();
    for (const m of calendar.milestones) {
      // Only keep curated story dates when they either have no real media OR are our special Engagement/NYE centerpieces
      if (m.isEngagement || m.date === '2026-12-31' || !realMemoriesByDate.has(m.date)) {
        map.set(m.date, m);
      }
    }
    return map;
  }, [calendar.milestones, realMemoriesByDate]);

  // Combined unique highlighted dates across real captures + curated milestones
  const allHighlightedDates = useMemo(() => {
    const set = new Set<string>();
    realMemoriesByDate.forEach((_, k) => set.add(k));
    curatedByDate.forEach((_, k) => set.add(k));
    return Array.from(set).sort();
  }, [realMemoriesByDate, curatedByDate]);

  const curatedList = useMemo(
    () =>
      Array.from(curatedByDate.values()).sort((a, b) => a.date.localeCompare(b.date)),
    [curatedByDate]
  );

  // Months that contain real photos/videos OR curated milestones
  const monthsWithEntries = useMemo(() => {
    const set = new Set<number>();
    allHighlightedDates.forEach((iso) => {
      const [y, m] = iso.split('-').map(Number);
      if (y === year) set.add(m - 1);
    });
    return set;
  }, [allHighlightedDates, year]);

  const engagementMonth = useMemo(() => {
    const found = curatedList.find((m) => m.isEngagement);
    return found ? Number(found.date.split('-')[1]) - 1 : 10;
  }, [curatedList]);

  // Start on November 2026 so the engagement centerpiece shines immediately
  const [activeMonth, setActiveMonth] = useState(calendar.defaultMonthIndex);
  const [selectedCuratedIdx, setSelectedCuratedIdx] = useState<number | null>(null);
  const [activeDayStack, setActiveDayStack] = useState<MonthlyMemoryStack | null>(null);

  const monthEntries = useMemo(() => {
    const prefix = `${year}-${String(activeMonth + 1).padStart(2, '0')}-`;
    return allHighlightedDates
      .filter((iso) => iso.startsWith(prefix))
      .map((iso) => {
        const media = realMemoriesByDate.get(iso) ?? [];
        const curated = curatedByDate.get(iso) ?? null;
        return { iso, day: Number(iso.split('-')[2]), media, curated };
      });
  }, [activeMonth, allHighlightedDates, curatedByDate, realMemoriesByDate, year]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, activeMonth, 1).getDay();
    const daysInMonth = new Date(year, activeMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [activeMonth, year]);

  const totalRealMoments = useMemo(
    () => MEMORIES.filter((m) => !m.isPlaceholder).length,
    []
  );

  // Sync scroll lock when either lightbox is open
  useEffect(() => {
    const isOpen = selectedCuratedIdx !== null || activeDayStack !== null;
    onModalChange(isOpen);
    return () => {
      if (isOpen) onModalChange(false);
    };
  }, [selectedCuratedIdx, activeDayStack, onModalChange]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from('.cal-reveal', {
        opacity: 0,
        y: 20,
        duration: 0.55,
        stagger: 0.05,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!gridRef.current) return;
    gsap.fromTo(
      gridRef.current,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }
    );
  }, [activeMonth]);

  useEffect(() => {
    if (selectedCuratedIdx === null || !lightboxRef.current) return;
    gsap.fromTo(
      lightboxRef.current,
      { opacity: 0, y: 20, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' }
    );
  }, [selectedCuratedIdx]);

  useEffect(() => {
    if (selectedCuratedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCuratedIdx(null);
      if (e.key === 'ArrowRight') {
        setSelectedCuratedIdx((prev) =>
          prev === null ? 0 : (prev + 1) % curatedList.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setSelectedCuratedIdx((prev) =>
          prev === null ? 0 : (prev - 1 + curatedList.length) % curatedList.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCuratedIdx, curatedList.length]);

  const handleDayClick = (iso: string) => {
    const media = realMemoriesByDate.get(iso);
    const curated = curatedByDate.get(iso);

    // Real photo/video day -> open full-space dark MemoryLightbox with every capture from that exact day!
    if (media && media.length > 0 && !curated?.isEngagement) {
      setActiveDayStack({
        monthKey: iso.slice(0, 7),
        month: formatReadableDate(iso),
        items: media,
        coverItem: media[0],
      });
      return;
    }

    if (curated) {
      const idx = curatedList.findIndex((c) => c.date === iso);
      if (idx >= 0) setSelectedCuratedIdx(idx);
    }
  };

  const activeMilestone =
    selectedCuratedIdx !== null ? curatedList[selectedCuratedIdx] : null;

  const navigateLightbox = (dir: -1 | 1) => {
    setSelectedCuratedIdx((prev) => {
      if (prev === null) return 0;
      const next = (prev + dir + curatedList.length) % curatedList.length;
      const nextMonth = Number(curatedList[next].date.split('-')[1]) - 1;
      setActiveMonth(nextMonth);
      return next;
    });
  };

  return (
    <section
      id="act-calendar"
      ref={sectionRef}
      aria-label="Act V: 2026 Calendar"
      className="relative z-10 min-h-svh w-full overflow-hidden px-6 py-24 md:px-12 md:py-32"
    >
      <div className="mx-auto max-w-5xl">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="cal-reveal mb-4 flex items-center justify-center gap-3">
            <span className="h-[1px] w-8 bg-[#D4AF37]/75" />
            <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#A6841F] md:text-[11px]">
              {calendar.eyebrow}
            </span>
            <span className="h-[1px] w-8 bg-[#C83E59]/75" />
          </div>
          <h2 className="cal-reveal font-serif text-[clamp(2.6rem,5.2vw,4.5rem)] font-light leading-[1.05] text-[#2B1419]">
            {calendar.heading}
          </h2>
          <p className="cal-reveal mx-auto mt-5 max-w-xl text-sm font-light leading-relaxed text-[#5A333B] md:text-[15px]">
            Synced directly with your real photo &amp; video capture dates—tap any glowing date to
            revisit every moment from that day.
          </p>
        </div>

        {/* 12-Month Quick Strip */}
        <div className="cal-reveal no-scrollbar mt-12 flex items-center gap-1.5 overflow-x-auto pb-2 sm:justify-center">
          {SHORT_MONTHS.map((m, idx) => {
            const isSelected = activeMonth === idx;
            const hasMemory = monthsWithEntries.has(idx);
            const isEngMonth = idx === engagementMonth;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setActiveMonth(idx)}
                className={`relative shrink-0 rounded-full px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] transition-all duration-300 ${
                  isSelected
                    ? isEngMonth
                      ? 'bg-gradient-to-r from-[#C83E59] to-[#D4AF37] text-[#FFF5F7] shadow-[0_6px_18px_-6px_rgba(200,62,89,0.6)]'
                      : 'bg-[#2B1419] text-[#FFF5F7] shadow-sm'
                    : isEngMonth
                      ? 'border border-[#D4AF37]/55 bg-[#FDF5EA] text-[#A6841F] hover:bg-[#D4AF37]/15'
                      : 'text-[#8C646D] hover:bg-[#F5EBE4] hover:text-[#2B1419]'
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {m}
                  {isEngMonth && <Sparkles className="h-2.5 w-2.5" strokeWidth={1.8} />}
                </span>
                {hasMemory && !isEngMonth && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${
                      isSelected ? 'bg-[#EDD47C]' : 'bg-[#C83E59]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Editorial Calendar Sheet */}
        <div className="cal-reveal editorial-frame mt-6 rounded-sm bg-[#FFFCFB]/94 p-6 backdrop-blur-sm sm:p-10 md:p-12">
          {/* Month Header & Controls */}
          <div className="flex items-center justify-between border-b border-[#D4AF37]/22 pb-6">
            <button
              type="button"
              onClick={() => setActiveMonth((m) => (m + 11) % 12)}
              aria-label="Previous month"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#2B1419]/12 text-[#5A333B] transition-all duration-300 hover:border-[#C83E59] hover:text-[#A6841F]"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <div className="text-center">
              <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#A6841F]">
                {year} · Month {String(activeMonth + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-1 font-serif text-4xl font-light text-[#2B1419] sm:text-5xl">
                {MONTH_NAMES[activeMonth]}
              </h3>
              {activeMonth === engagementMonth && (
                <p className="mt-1 font-script text-2xl text-[#C83E59]">
                  The month you said yes
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveMonth((m) => (m + 1) % 12)}
              aria-label="Next month"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#2B1419]/12 text-[#5A333B] transition-all duration-300 hover:border-[#C83E59] hover:text-[#A6841F]"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="mt-7 grid grid-cols-7 gap-2 text-center">
            {WEEKDAYS.map((wd) => (
              <span
                key={wd}
                className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C646D]"
              >
                {wd}
              </span>
            ))}
          </div>

          {/* Animated Days Grid */}
          <div ref={gridRef} className="mt-4 grid grid-cols-7 gap-2 sm:gap-3">
            {calendarCells.map((day, i) => {
              if (day === null) {
                return <div key={`empty-${i}`} className="aspect-square" />;
              }

              const iso = formatIsoDate(year, activeMonth, day);
              const media = realMemoriesByDate.get(iso) ?? [];
              const curated = curatedByDate.get(iso);

              if (curated?.isEngagement) {
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => handleDayClick(iso)}
                    aria-label={`Engagement centerpiece on ${formatReadableDate(iso)}: ${curated.title}`}
                    className="engagement-day-glow group relative flex aspect-square flex-col items-center justify-center rounded-full border-2 border-[#D4AF37] bg-gradient-to-br from-[#FFF4F6] via-[#FFE6EC] to-[#FCF0D2] text-[#2B1419] transition-all duration-300 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C83E59]"
                  >
                    <span
                      aria-hidden="true"
                      className="milestone-pulse-fast pointer-events-none absolute -inset-1 rounded-full border border-[#D4AF37]/80"
                    />
                    <span
                      aria-hidden="true"
                      className="milestone-pulse pointer-events-none absolute -inset-2 rounded-full border border-[#C83E59]/55"
                    />
                    <EngagementRingIcon className="h-3.5 w-3.5 text-[#A6841F] transition-transform duration-300 group-hover:scale-110 sm:h-4 sm:w-4" />
                    <span className="font-serif text-base font-semibold leading-none text-[#2B1419] sm:text-xl">
                      {day}
                    </span>
                  </button>
                );
              }

              if (media.length > 0) {
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => handleDayClick(iso)}
                    aria-label={`View ${media.length} captured moment(s) on ${formatReadableDate(iso)}`}
                    className="group relative flex aspect-square flex-col items-center justify-center rounded-full border border-[#C83E59]/75 bg-[#FCEEF2] text-[#2B1419] transition-all duration-300 hover:scale-105 hover:bg-[#C83E59] hover:text-[#FFF5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C83E59]"
                  >
                    <span
                      aria-hidden="true"
                      className="milestone-pulse pointer-events-none absolute inset-0 rounded-full border border-[#D4AF37]/55"
                    />
                    <span className="font-serif text-lg font-medium leading-none sm:text-xl">
                      {day}
                    </span>
                    <span className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.1em] text-[#9E2941] transition-colors group-hover:text-[#EDD47C] sm:text-[9px]">
                      {media.length} {media.length === 1 ? 'pic' : 'pics'}
                    </span>
                  </button>
                );
              }

              if (curated) {
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => handleDayClick(iso)}
                    aria-label={`View memory on ${formatReadableDate(iso)}: ${curated.title}`}
                    className="group relative flex aspect-square flex-col items-center justify-center rounded-full border border-[#D4AF37] bg-[#FCF4EE] text-[#2B1419] transition-all duration-300 hover:scale-105 hover:bg-[#D4AF37] hover:text-[#FFFCFB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                  >
                    <span
                      aria-hidden="true"
                      className="milestone-pulse pointer-events-none absolute inset-0 rounded-full border border-[#C83E59]/70"
                    />
                    <span className="font-serif text-lg font-medium leading-none sm:text-xl">
                      {day}
                    </span>
                    <Sparkles
                      className="mt-0.5 hidden h-2.5 w-2.5 text-[#D4AF37] transition-colors group-hover:text-[#FFFCFB] sm:block"
                      strokeWidth={1.8}
                    />
                  </button>
                );
              }

              return (
                <div
                  key={iso}
                  className="flex aspect-square items-center justify-center rounded-full font-serif text-base text-[#8C646D]/70 sm:text-lg"
                >
                  {day}
                </div>
              );
            })}
          </div>

          {/* Highlighted Dates for Active Month */}
          <div className="mt-10 border-t border-[#D4AF37]/20 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[10px] uppercase tracking-[0.26em] text-[#8C646D]">
                Captured in {MONTH_NAMES[activeMonth]}
              </span>
              <span className="font-serif text-sm italic text-[#A6841F]">
                {allHighlightedDates.length} dates synced · {totalRealMoments} real moments
              </span>
            </div>

            {monthEntries.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2.5">
                {monthEntries.map(({ iso, day, media, curated }) => (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => handleDayClick(iso)}
                    className={`group flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-left transition-all duration-300 ${
                      curated?.isEngagement
                        ? 'border-[#D4AF37] bg-gradient-to-r from-[#FDF5EA] via-[#FBF0EF] to-[#FDF5EA] shadow-[0_6px_20px_-8px_rgba(200,162,88,0.5)] hover:scale-[1.02]'
                        : 'border-[#D98A9C]/50 bg-[#FFF5F7] hover:border-[#C83E59] hover:bg-[#FFFCFB]'
                    }`}
                  >
                    {curated?.isEngagement ? (
                      <EngagementRingIcon className="h-4 w-4 text-[#D4AF37]" />
                    ) : (
                      <span className="font-serif text-base font-medium italic text-[#C83E59]">
                        {day}
                      </span>
                    )}
                    <span className="h-3 w-[1px] bg-[#D4AF37]/40" />
                    <span className="text-xs font-medium text-[#2B1419] group-hover:text-[#9E2941]">
                      {curated?.isEngagement
                        ? `Nov 29 · ${curated.title}`
                        : media.length > 0
                          ? summarizeMedia(media)
                          : curated?.title}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 font-serif text-base italic text-[#8C646D]">
                A quiet month — tap a glowing dotted month above to jump into captured days.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ---------------- REAL PHOTOS DAY LIGHTBOX (ALL CAPTURES FROM THAT DAY) ---------------- */}
      <MemoryLightbox
        stack={activeDayStack}
        initialIndex={0}
        onClose={() => setActiveDayStack(null)}
      />

      {/* ---------------- CURATED MILESTONE LIGHTBOX (E.G. NOV 29 & DEC 31) ---------------- */}
      {activeMilestone &&
        selectedCuratedIdx !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-lightbox-title"
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#2B1419]/68 p-4 backdrop-blur-sm sm:p-6"
            onClick={() => setSelectedCuratedIdx(null)}
          >
            <div
              ref={lightboxRef}
              onClick={(e) => e.stopPropagation()}
              className={`relative flex max-h-[90svh] w-full max-w-4xl flex-col overflow-hidden rounded-sm md:grid md:grid-cols-12 ${
                activeMilestone.isEngagement ? 'engagement-frame' : 'letter-sheet'
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedCuratedIdx(null)}
                aria-label="Close memory lightbox"
                title="Close (Esc)"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#2B1419]/25 bg-[#FFF5F7]/95 text-[#2B1419] shadow-md backdrop-blur-sm transition-all hover:scale-105 hover:border-[#C83E59] hover:bg-[#C83E59] hover:text-[#FFF5F7]"
              >
                <X className="h-4.5 w-4.5" strokeWidth={2} />
              </button>

              <div className="shrink-0 md:col-span-6">
                <EditorialImage
                  src={activeMilestone.image}
                  alt={activeMilestone.imageAlt}
                  fallbackLabel={activeMilestone.title}
                  className="aspect-[16/10] w-full md:aspect-auto md:h-full"
                />
              </div>

              <div className="flex flex-col justify-between overflow-y-auto p-6 sm:p-9 md:col-span-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-medium uppercase tracking-[0.28em] text-[#A6841F]">
                    {activeMilestone.isEngagement && (
                      <EngagementRingIcon className="h-4 w-4 text-[#D4AF37]" />
                    )}
                    <span>{activeMilestone.shortTag}</span>
                    <span className="h-1 w-1 rounded-full bg-[#C83E59]" />
                    <span>
                      {selectedCuratedIdx + 1} / {curatedList.length}
                    </span>
                  </div>

                  <p className="mt-4 font-serif text-lg italic text-[#9E2941]">
                    {formatReadableDate(activeMilestone.date)}
                  </p>
                  <h3
                    id="calendar-lightbox-title"
                    className="mt-1 font-serif text-3xl font-light leading-tight text-[#2B1419] sm:text-4xl"
                  >
                    {activeMilestone.title}
                  </h3>

                  {activeMilestone.isEngagement && (
                    <p className="mt-2 font-script text-2xl text-[#D4AF37]">
                      Girlfriend to Fiancée
                    </p>
                  )}

                  <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#8C646D]">
                    <MapPin className="h-3.5 w-3.5 text-[#C83E59]" strokeWidth={1.6} />
                    <span>{activeMilestone.location}</span>
                  </div>

                  <div className="gold-rule-left my-5 w-24" />
                  <p className="text-[14px] font-light leading-[1.82] text-[#5A333B]">
                    {activeMilestone.story}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#D4AF37]/22 pt-5">
                  <button
                    type="button"
                    onClick={() => navigateLightbox(-1)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#5A333B] transition-colors hover:text-[#A6841F]"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
                    <span>Previous</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateLightbox(1)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#5A333B] transition-colors hover:text-[#A6841F]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
