import { memo, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Film, Heart, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { MemoryItem, MonthlyMemoryStack } from '../types/memory';
import { getMediaUrl } from '../utils/mediaUrl';
import { useMusic } from '../context/MusicContext';
import { EditorialImage } from './EditorialImage';
import { MonthSwitcher, type MonthNavOption } from './MonthSwitcher';

gsap.registerPlugin(ScrollTrigger);

interface MonthSectionProps {
  stack: MonthlyMemoryStack;
  monthIndex: number;
  monthNavOptions: MonthNavOption[];
  onNavigateMonth: (elementId: string) => void;
  onSelectItem: (stack: MonthlyMemoryStack, itemIndex: number, e: React.MouseEvent<HTMLElement>) => void;
  onHoverHold: (reason: string, active: boolean) => void;
}

interface PolaroidVariant {
  widthClass: string;
  aspectClass: string;
  rotateClass: string;
  offsetClass: string;
  decor: 'tape' | 'pin' | 'tape-right' | 'none';
}

const POLAROID_VARIANTS: PolaroidVariant[] = [
  {
    widthClass: 'w-[255px] md:w-[295px]',
    aspectClass: 'aspect-[3/4]',
    rotateClass: '-rotate-2',
    offsetClass: '-mt-6 md:-mt-8',
    decor: 'tape',
  },
  {
    widthClass: 'w-[305px] md:w-[385px]',
    aspectClass: 'aspect-[4/3]',
    rotateClass: 'rotate-2',
    offsetClass: 'mt-6 md:mt-10',
    decor: 'pin',
  },
  {
    widthClass: 'w-[260px] md:w-[315px]',
    aspectClass: 'aspect-square',
    rotateClass: '-rotate-1',
    offsetClass: 'mt-0',
    decor: 'tape-right',
  },
  {
    widthClass: 'w-[218px] md:w-[248px]',
    aspectClass: 'aspect-[4/5]',
    rotateClass: 'rotate-3',
    offsetClass: '-mt-10 md:-mt-14',
    decor: 'pin',
  },
];

function PolaroidDecoration({ type }: { type: PolaroidVariant['decor'] }) {
  if (type === 'tape') {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 left-1/2 z-20 h-5 w-16 -translate-x-1/2 -rotate-3 rounded-[2px] border border-[#D4AF37]/25 bg-[#F4DCE2]/85 shadow-[0_2px_6px_rgba(43,20,25,0.08)]"
      />
    );
  }
  if (type === 'tape-right') {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-3 right-6 z-20 h-5 w-14 rotate-[8deg] rounded-[2px] border border-[#D4AF37]/30 bg-[#F8ECC8]/82 shadow-[0_2px_6px_rgba(43,20,25,0.08)]"
      />
    );
  }
  if (type === 'pin') {
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-20 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-[#EDD47C]/80 bg-gradient-to-br from-[#E7A8B5] to-[#C83E59] shadow-[0_4px_10px_rgba(158,41,65,0.35)]"
      >
        <Heart className="h-2.5 w-2.5 fill-[#FFF5F7] text-[#FFF5F7]" />
      </span>
    );
  }
  return null;
}

/**
 * Lightweight GPU-composited Polaroid Card (pure CSS transitions instead of 355 Framer Motion instances).
 * Videos ONLY mount their `<video>` tag when approaching the viewport (`rootMargin: 120px 320px`)
 * so opening the site downloads ZERO megabytes of offscreen `.MOV` files!
 */
const PolaroidCard = memo(function PolaroidCard({
  item,
  index,
  monthName,
  isEngagementMonth,
  eagerLoad,
  onClick,
  onHoverHold,
}: {
  item: MemoryItem;
  index: number;
  monthName: string;
  isEngagementMonth: boolean;
  eagerLoad: boolean;
  onClick: (e: React.MouseEvent<HTMLElement>) => void;
  onHoverHold: (reason: string, active: boolean) => void;
}) {
  const variant = POLAROID_VARIANTS[index % POLAROID_VARIANTS.length];
  const [mountVideo, setMountVideo] = useState(false);
  const [unmuted, setUnmuted] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { setVideoDucked } = useMusic();

  // Gate video network requests to viewport proximity only!
  useEffect(() => {
    if (item.type !== 'video') return;
    const el = cardRef.current;
    if (!el) return;

    const mountObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setMountVideo(true);
          } else {
            const v = videoRef.current;
            if (v) {
              v.pause();
              if (!v.muted) {
                v.muted = true;
                setUnmuted(false);
                setVideoDucked(`pol-${item.id}`, false);
              }
            }
          }
        });
      },
      { rootMargin: '120px 300px', threshold: 0.05 }
    );

    mountObserver.observe(el);
    return () => {
      mountObserver.disconnect();
      setVideoDucked(`pol-${item.id}`, false);
    };
  }, [item.id, item.type, setVideoDucked]);

  // Play only when actually visible; pause immediately off-screen
  useEffect(() => {
    if (item.type !== 'video' || !mountVideo) return;
    const el = cardRef.current;
    const v = videoRef.current;
    if (!el || !v) return;

    const playObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { threshold: 0.45 }
    );

    playObserver.observe(el);
    return () => playObserver.disconnect();
  }, [item.type, mountVideo]);

  const toggleMute = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    setUnmuted(!nextMuted);
    setVideoDucked(`pol-${item.id}`, !nextMuted);
    if (!nextMuted) v.play().catch(() => {});
  };

  return (
    <div
      ref={cardRef}
      data-item-idx={index}
      onMouseEnter={() => onHoverHold(`polaroid-${item.id}`, true)}
      onMouseLeave={() => onHoverHold(`polaroid-${item.id}`, false)}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e as unknown as React.MouseEvent<HTMLElement>);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open ${item.type} from ${item.dateLabel} at ${item.timeLabel}`}
      className={`group relative z-10 shrink-0 cursor-pointer snap-center rounded-[3px] bg-[#FFFCF9] p-3 pb-11 transition-[transform,box-shadow] duration-300 ease-out hover:z-30 hover:-translate-y-3 hover:rotate-0 hover:scale-[1.04] sm:pb-12 ${variant.widthClass} ${variant.offsetClass} ${variant.rotateClass} ${
        isEngagementMonth
          ? 'shadow-[0_18px_40px_rgba(43,20,25,0.18),0_0_0_1px_rgba(212,175,55,0.55)] hover:shadow-[0_28px_56px_-14px_rgba(43,20,25,0.3),0_0_0_1px_rgba(212,175,55,0.8)]'
          : 'shadow-[0_14px_32px_rgba(43,20,25,0.15),0_0_0_1px_rgba(217,138,156,0.22)] hover:shadow-[0_26px_52px_-14px_rgba(43,20,25,0.28),0_0_0_1px_rgba(212,175,55,0.45)]'
      }`}
    >
      <PolaroidDecoration type={variant.decor} />

      {/* Pure CSS hover corner heart sparkle */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -top-3 z-30 inline-flex items-center gap-0.5 text-[#C83E59] opacity-0 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:opacity-100"
      >
        <Heart className="h-4 w-4 fill-[#C83E59] text-[#C83E59]" />
        <Sparkles className="h-3 w-3 text-[#D4AF37]" />
      </span>

      <div className={`relative w-full overflow-hidden rounded-[2px] bg-[#2B1419]/10 ${variant.aspectClass}`}>
        {item.type === 'video' ? (
          mountVideo ? (
            <>
              <video
                ref={videoRef}
                src={getMediaUrl(item.path)}
                muted
                loop
                playsInline
                preload="metadata"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={toggleMute}
                aria-label={unmuted ? 'Mute video' : 'Unmute video'}
                className={`absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] transition-colors ${
                  unmuted
                    ? 'border-[#EDD47C] bg-[#C83E59] text-[#FFF5F7]'
                    : 'border-[#FFF5F7]/65 bg-[#2B1419]/78 text-[#FFF5F7] hover:bg-[#C83E59]'
                }`}
              >
                {unmuted ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                <span>{unmuted ? 'On' : 'Unmute'}</span>
              </button>
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#3A1B24] via-[#2B1419] to-[#1D0C11] text-[#FFF5F7]">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#EDD47C]/60 bg-[#C83E59]/75">
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </span>
              <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.22em] text-[#EDD47C]">
                <Film className="h-3 w-3" />
                Video Memory
              </span>
            </div>
          )
        ) : (
          <EditorialImage
            src={item.path}
            alt={item.description || `${monthName} memory`}
            fallbackLabel={item.dateLabel}
            loading={eagerLoad ? 'eager' : 'lazy'}
            fetchPriority={eagerLoad ? 'high' : 'auto'}
            className="h-full w-full"
          />
        )}
      </div>

      <div className="mt-3 flex flex-col gap-0.5 px-0.5">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] tracking-[0.06em] text-[#8C646D]">
          <span className="font-serif text-[13px] italic text-[#9E2941]">
            {item.dateLabel}
            {item.location ? ` • ${item.location}` : ''}
          </span>
          {item.type === 'video' && (
            <span className="rounded-full bg-[#FCE9EE] px-1.5 py-0.5 text-[8px] font-medium uppercase tracking-[0.16em] text-[#C83E59]">
              Film
            </span>
          )}
        </div>
        {item.description ? (
          <p className="line-clamp-2 font-script text-[19px] leading-tight text-[#2B1419]/88">
            {item.description}
          </p>
        ) : (
          <p className="font-serif text-[12px] italic text-[#8C646D]/80">{item.timeLabel}</p>
        )}
      </div>
    </div>
  );
});

export function MonthSection({
  stack,
  monthIndex,
  monthNavOptions,
  onNavigateMonth,
  onSelectItem,
  onHoverHold,
}: MonthSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopPinRef = useRef<HTMLDivElement | null>(null);
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);

  // Zero-re-render DOM refs for buttery 60fps scroll updates (no React setState storm!)
  const desktopBarRef = useRef<HTMLDivElement | null>(null);
  const desktopCounterRef = useRef<HTMLSpanElement | null>(null);
  const mobileBarRef = useRef<HTMLDivElement | null>(null);
  const mobileCounterRef = useRef<HTMLSpanElement | null>(null);
  const lastActiveNumRef = useRef(1);

  const [isActiveInView, setIsActiveInView] = useState(monthIndex === 0);
  const [isNearView, setIsNearView] = useState(monthIndex === 0);

  const isEngagementMonth = stack.monthKey === '2026-11';
  const totalItems = stack.items.length;

  const ambientPhotos = useMemo(
    () => stack.items.filter((i) => i.type === 'photo'),
    [stack.items]
  );

  const [ambientIdx, setAmbientIdx] = useState(0);
  const currentAmbient = ambientPhotos[ambientIdx % Math.max(1, ambientPhotos.length)];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsNearView(entry.isIntersecting);
          if (!entry.isIntersecting) setIsActiveInView(false);
        });
      },
      { rootMargin: '700px 0px', threshold: 0.01 }
    );

    const activeIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setIsActiveInView(entry.isIntersecting));
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    activeIo.observe(el);
    return () => {
      io.disconnect();
      activeIo.disconnect();
    };
  }, []);

  // Cycle random ambient photo ONLY while this month is actively on screen
  useEffect(() => {
    if (!isActiveInView || ambientPhotos.length <= 1) return;

    const interval = window.setInterval(() => {
      setAmbientIdx((prev) => {
        let next = Math.floor(Math.random() * ambientPhotos.length);
        if (next === prev) next = (prev + 1) % ambientPhotos.length;
        return next;
      });
    }, 5800);

    return () => window.clearInterval(interval);
  }, [isActiveInView, ambientPhotos.length]);

  // Desktop GSAP pinned horizontal scroll per month (zero React state updates per frame!)
  useEffect(() => {
    const pinEl = desktopPinRef.current;
    const track = desktopTrackRef.current;
    if (!pinEl || !track) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 180);
      const getEndDistance = () => `+=${Math.max(getScrollAmount() * 1.2, 520)}`;

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: getEndDistance,
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = Math.max(0.04, self.progress);
            if (desktopBarRef.current) {
              desktopBarRef.current.style.transform = `scaleX(${p})`;
            }
            const num = Math.min(
              totalItems,
              Math.max(1, Math.round(self.progress * (totalItems - 1)) + 1)
            );
            if (num !== lastActiveNumRef.current) {
              lastActiveNumRef.current = num;
              if (desktopCounterRef.current) {
                desktopCounterRef.current.textContent = String(num).padStart(2, '0');
              }
            }
          },
        },
      });

      const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 420);

      return () => {
        window.clearTimeout(refreshTimer);
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [totalItems]);

  // Mobile horizontal carousel tracking via refs (zero React re-renders!)
  useEffect(() => {
    const scroller = mobileScrollRef.current;
    if (!scroller) return;

    const handleScroll = () => {
      const max = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
      const p = Math.max(0, Math.min(1, scroller.scrollLeft / max));
      if (mobileBarRef.current) {
        mobileBarRef.current.style.transform = `scaleX(${Math.max(0.05, p)})`;
      }
      const num = Math.min(totalItems, Math.max(1, Math.round(p * (totalItems - 1)) + 1));
      if (mobileCounterRef.current) {
        mobileCounterRef.current.textContent = `${num} / ${totalItems}`;
      }
    };

    scroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', handleScroll);
  }, [totalItems]);

  const sectionDomId = `month-${stack.monthKey}`;

  return (
    <section
      ref={sectionRef}
      id={sectionDomId}
      aria-label={`${stack.month} open Polaroid gallery`}
      className="relative z-10 w-full border-t border-[#D98A9C]/25 bg-[#EDE0E4]"
    >
      {/* ---------------- DESKTOP PINNED 100VH MONTH GALLERY ---------------- */}
      <div
        ref={desktopPinRef}
        className="relative hidden h-svh w-full flex-col justify-center overflow-hidden bg-gradient-to-r from-[#EDE0E4] via-[#F2E4E8] to-[#F7ECEF]/90 md:flex"
      >
        {/* Warm champagne / rose bloom glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-1/2 z-0 h-[90%] w-[58%] -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.24)_0%,rgba(200,62,89,0.16)_45%,transparent_72%)]"
        />

        {/* Right-Half Ambient Photo — lightweight GPU crossfade (no per-frame filter repaint!) */}
        {isNearView && currentAmbient && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 z-0 h-full w-[56%] overflow-hidden"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, black 65%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, black 65%)',
            }}
          >
            <img
              key={`${stack.monthKey}-${currentAmbient.id}`}
              src={getMediaUrl(currentAmbient.path)}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full scale-105 object-cover opacity-60 transition-opacity duration-[1400ms] ease-in-out"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-[#EDE0E4]/88 via-[#F2E4E8]/34 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#EDE0E4]/55 via-transparent to-[#EDE0E4]/45" />
          </div>
        )}

        {/* Editorial Top-Left Month Header + Counter + GPU ScaleX Progress Bar */}
        <div className="pointer-events-none absolute inset-x-0 top-9 z-20 flex flex-col gap-3 px-10 lg:top-10 lg:px-14 xl:px-20">
          <div className="flex flex-wrap items-end justify-between gap-4 pr-10">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-[#9E2941]">
                  <Heart className="h-3 w-3 fill-[#C83E59]/75 text-[#C83E59]" />
                  <span>Month {String(monthIndex + 1).padStart(2, '0')} · Scrapbook</span>
                </span>
                {isEngagementMonth && (
                  <span className="rounded-full border border-[#D4AF37] bg-[#FFFCF9]/95 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9E2941] shadow-sm">
                    The Month You Said Yes 💍
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-serif text-[clamp(2.5rem,4.5vw,4rem)] font-light leading-none text-[#2B1419]">
                {stack.month}
              </h3>
            </div>

            <div className="mt-10 flex items-baseline gap-2 rounded-full border border-[#FFFCF9]/80 bg-[#FFFCF9]/82 px-4 py-1 font-serif italic shadow-sm">
              <span ref={desktopCounterRef} className="text-2xl font-medium text-[#C83E59]">
                01
              </span>
              <span className="text-base text-[#5A333B]">/ {String(totalItems).padStart(2, '0')}</span>
            </div>
          </div>

          <div className="relative h-[2px] w-full max-w-md overflow-hidden rounded-full bg-[#2B1419]/12">
            <div
              ref={desktopBarRef}
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#C83E59] via-[#D98A9C] to-[#D4AF37] will-change-transform"
              style={{ transform: 'scaleX(0.04)' }}
            />
          </div>
        </div>

        {/* Varied-Size Polaroid Horizontal Track (pure GPU translate3d) */}
        <div
          ref={desktopTrackRef}
          style={{ transform: 'translate3d(0,0,0)' }}
          className="relative z-10 flex w-max items-center gap-10 px-12 pb-16 pt-32 will-change-transform lg:gap-12 lg:px-16 xl:px-24"
        >
          {stack.items.map((item, idx) => (
            <PolaroidCard
              key={item.id}
              item={item}
              index={idx}
              monthName={stack.month}
              isEngagementMonth={isEngagementMonth}
              eagerLoad={monthIndex === 0 && idx < 3}
              onClick={(e) => onSelectItem(stack, idx, e)}
              onHoverHold={onHoverHold}
            />
          ))}

          <div className="flex w-28 shrink-0 items-center justify-center pr-8">
            <span className="font-script text-4xl text-[#C83E59]/85 drop-shadow-sm">♥</span>
          </div>
        </div>

        {/* Bottom-Middle Month Switcher Button */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex items-center justify-center">
          <MonthSwitcher
            currentId={sectionDomId}
            options={monthNavOptions}
            onNavigate={onNavigateMonth}
            tone="light"
          />
        </div>

        <div className="pointer-events-none absolute bottom-7 left-10 z-20 hidden items-center gap-3 text-[10px] uppercase tracking-[0.26em] text-[#5A333B] xl:flex xl:left-16">
          <span>Scroll gently through {stack.month}</span>
          <span className="h-[1px] w-10 bg-gradient-to-r from-[#C83E59]/75 to-[#D4AF37]/75" />
        </div>
      </div>

      {/* ---------------- MOBILE OPEN POLAROID SWIPE LAYOUT ---------------- */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#EDE0E4] via-[#F2E4E8] to-[#F7ECEF]/90 py-16 md:hidden">
        {isNearView && currentAmbient && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 z-0 h-full w-[64%] overflow-hidden"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, black 65%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.45) 28%, black 65%)',
            }}
          >
            <img
              src={getMediaUrl(currentAmbient.path)}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full scale-105 object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#EDE0E4]/88 via-[#F2E4E8]/35 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#EDE0E4]/60 via-transparent to-[#EDE0E4]/60" />
          </div>
        )}

        <div className="relative z-10 px-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.26em] text-[#9E2941]">
                <Heart className="h-2.5 w-2.5 fill-[#C83E59]/75 text-[#C83E59]" />
                <span>{totalItems} Moments</span>
              </span>
              <h3 className="mt-1 font-serif text-4xl font-light text-[#2B1419]">
                {stack.month}
              </h3>
              {isEngagementMonth && (
                <span className="mt-1 inline-block rounded-full border border-[#D4AF37] bg-[#FFFCF9]/95 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#9E2941]">
                  The Month You Said Yes 💍
                </span>
              )}
            </div>
            <span ref={mobileCounterRef} className="font-serif text-lg italic text-[#C83E59]">
              1 / {totalItems}
            </span>
          </div>

          <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-[#2B1419]/12">
            <div
              ref={mobileBarRef}
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#C83E59] to-[#D4AF37] will-change-transform"
              style={{ transform: 'scaleX(0.05)' }}
            />
          </div>
        </div>

        <div
          ref={mobileScrollRef}
          className="no-scrollbar relative z-10 mt-8 flex snap-x snap-mandatory items-center gap-7 overflow-x-auto px-8 pb-6 pt-6"
        >
          {stack.items.map((item, idx) => (
            <PolaroidCard
              key={`mob-${item.id}`}
              item={item}
              index={idx}
              monthName={stack.month}
              isEngagementMonth={isEngagementMonth}
              eagerLoad={monthIndex === 0 && idx < 2}
              onClick={(e) => onSelectItem(stack, idx, e)}
              onHoverHold={onHoverHold}
            />
          ))}
        </div>

        <p className="relative z-10 mt-1 px-6 text-center text-[10px] uppercase tracking-[0.24em] text-[#9E2941]">
          Swipe right to flip through {stack.month} →
        </p>

        {/* Mobile Bottom-Middle Month Switcher */}
        <div className="relative z-30 mt-5 flex justify-center px-4">
          <MonthSwitcher
            currentId={sectionDomId}
            options={monthNavOptions}
            onNavigate={onNavigateMonth}
            tone="light"
          />
        </div>
      </div>
    </section>
  );
}
