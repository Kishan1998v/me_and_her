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

interface SpecialDateSectionProps {
  stack: MonthlyMemoryStack;
  monthNavOptions: MonthNavOption[];
  onNavigateMonth: (elementId: string) => void;
  onSelectItem: (stack: MonthlyMemoryStack, itemIndex: number, e: React.MouseEvent<HTMLElement>) => void;
  onHoverHold: (reason: string, active: boolean) => void;
  onDarkModeChange?: (isDark: boolean) => void;
}

const WHITE_WORDS = ['love', 'forever', 'always', 'you & me', 'Dipti', 'Kishan'];

/** Moonlit white-love canvas — runs ONLY when this section is actively visible */
function WhiteLoveCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.offsetWidth || window.innerWidth;
    let height = canvas.offsetHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.offsetWidth || window.innerWidth;
      height = canvas.offsetHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const drawHeart = (x: number, y: number, s: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      const top = s * 0.3;
      ctx.moveTo(0, top);
      ctx.bezierCurveTo(0, 0, -s, 0, -s, top);
      ctx.bezierCurveTo(-s, s * 0.78, 0, s * 1.15, 0, s * 1.4);
      ctx.bezierCurveTo(0, s * 1.15, s, s * 0.78, s, top);
      ctx.bezierCurveTo(s, 0, 0, 0, 0, top);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const hearts = Array.from({ length: width < 768 ? 16 : 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(0.32 + Math.random() * 0.45),
      vx: (Math.random() - 0.5) * 0.24,
      size: 4.5 + Math.random() * 8.5,
      alpha: 0.24 + Math.random() * 0.34,
      rot: (Math.random() - 0.5) * 0.7,
      vRot: (Math.random() - 0.5) * 0.008,
      phase: Math.random() * Math.PI * 2,
    }));

    const pearls = Array.from({ length: width < 768 ? 18 : 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.7,
      alpha: 0.28 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.02,
    }));

    const whispers = Array.from({ length: width < 768 ? 5 : 9 }, (_, i) => ({
      text: WHITE_WORDS[i % WHITE_WORDS.length],
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(0.18 + Math.random() * 0.22),
      size: 24 + Math.random() * 18,
      alpha: 0.14 + Math.random() * 0.12,
      phase: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of pearls) {
        p.phase += p.speed;
        const tw = 0.55 + Math.sin(p.phase) * 0.45;
        ctx.fillStyle = `rgba(255, 255, 255, ${(p.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.textAlign = 'center';
      for (const w of whispers) {
        w.phase += 0.008;
        w.x += Math.sin(w.phase) * 0.22;
        w.y += w.vy;
        if (w.y < -40) {
          w.y = height + 40;
          w.x = Math.random() * width;
        }
        ctx.font = `${w.size}px "Great Vibes", Georgia, serif`;
        ctx.fillStyle = `rgba(255, 255, 255, ${w.alpha.toFixed(3)})`;
        ctx.fillText(w.text, w.x, w.y);
      }

      for (const h of hearts) {
        h.phase += 0.012;
        h.rot += h.vRot;
        h.x += h.vx + Math.sin(h.phase) * 0.26;
        h.y += h.vy;
        if (h.y < -28) {
          h.y = height + 24;
          h.x = Math.random() * width;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${h.alpha.toFixed(3)})`;
        drawHeart(h.x, h.y, h.size, h.rot);
      }

      raf = window.requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    raf = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}

const DARK_VARIANTS = [
  { w: 'w-[250px] md:w-[290px]', aspect: 'aspect-[3/4]', rot: '-rotate-2', offset: '-mt-6 md:-mt-8' },
  { w: 'w-[300px] md:w-[375px]', aspect: 'aspect-[4/3]', rot: 'rotate-2', offset: 'mt-6 md:mt-10' },
  { w: 'w-[255px] md:w-[310px]', aspect: 'aspect-square', rot: '-rotate-1', offset: 'mt-0' },
  { w: 'w-[220px] md:w-[250px]', aspect: 'aspect-[4/5]', rot: 'rotate-3', offset: '-mt-10 md:-mt-12' },
];

const DarkPolaroidCard = memo(function DarkPolaroidCard({
  item,
  index,
  onClick,
  onHoverHold,
}: {
  item: MemoryItem;
  index: number;
  onClick: (e: React.MouseEvent<HTMLElement>) => void;
  onHoverHold: (reason: string, active: boolean) => void;
}) {
  const variant = DARK_VARIANTS[index % DARK_VARIANTS.length];
  const [mountVideo, setMountVideo] = useState(false);
  const [unmuted, setUnmuted] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { setVideoDucked } = useMusic();

  // Only mount heavy `.MOV` video elements when near viewport
  useEffect(() => {
    if (item.type !== 'video') return;
    const el = cardRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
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
                setVideoDucked(`sd-${item.id}`, false);
              }
            }
          }
        });
      },
      { rootMargin: '120px 260px', threshold: 0.05 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      setVideoDucked(`sd-${item.id}`, false);
    };
  }, [item.id, item.type, setVideoDucked]);

  useEffect(() => {
    if (item.type !== 'video' || !mountVideo) return;
    const el = cardRef.current;
    const v = videoRef.current;
    if (!el || !v) return;

    const playIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) v.play().catch(() => {});
          else v.pause();
        });
      },
      { threshold: 0.45 }
    );
    playIo.observe(el);
    return () => playIo.disconnect();
  }, [item.type, mountVideo]);

  const toggleMute = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    setUnmuted(!nextMuted);
    setVideoDucked(`sd-${item.id}`, !nextMuted);
    if (!nextMuted) v.play().catch(() => {});
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => onHoverHold(`sd-pol-${item.id}`, true)}
      onMouseLeave={() => onHoverHold(`sd-pol-${item.id}`, false)}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(e as unknown as React.MouseEvent<HTMLElement>);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open special date ${item.type}: ${item.dateLabel} at ${item.timeLabel}`}
      className={`relative z-10 shrink-0 cursor-pointer snap-center rounded-[3px] bg-[#FFFDFB] p-2.5 pb-10 shadow-[0_18px_46px_-14px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.3)] transition-[transform,box-shadow] duration-300 ease-out hover:z-30 hover:-translate-y-3 hover:rotate-0 hover:scale-[1.04] hover:shadow-[0_26px_64px_-10px_rgba(255,255,255,0.28),0_0_0_1px_rgba(255,255,255,0.85)] sm:p-3 sm:pb-11 ${variant.w} ${variant.offset} ${variant.rot}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-20 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-white/80 bg-[#1B0B11] shadow-[0_0_10px_rgba(255,255,255,0.55)]"
      >
        <Heart className="h-2.5 w-2.5 fill-white text-white" />
      </span>

      <div className={`relative w-full overflow-hidden rounded-[2px] bg-[#16080D] ${variant.aspect}`}>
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
                    ? 'border-white bg-white text-[#1B0B11]'
                    : 'border-white/50 bg-black/75 text-white hover:bg-white/25'
                }`}
              >
                {unmuted ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                <span>{unmuted ? 'On' : 'Unmute'}</span>
              </button>
            </>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2B1019] via-[#1B0B11] to-[#0D0508] text-white">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/12">
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              </span>
              <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.22em] text-white/80">
                <Film className="h-3 w-3" />
                Date Reel
              </span>
            </div>
          )
        ) : (
          <EditorialImage
            src={item.path}
            alt={item.description || 'Sep 14 special date memory'}
            fallbackLabel={item.dateLabel}
            loading="lazy"
            className="h-full w-full"
          />
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
        <span className="font-serif text-[13px] italic text-[#5A333B]">
          {item.dateLabel} • {item.timeLabel}
        </span>
        {item.type === 'video' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#2B1419] px-1.5 py-0.5 text-[8px] font-medium uppercase tracking-[0.16em] text-white">
            <Film className="h-2.5 w-2.5" />
            Reel
          </span>
        )}
      </div>
    </div>
  );
});

export function SpecialDateSection({
  stack,
  monthNavOptions,
  onNavigateMonth,
  onSelectItem,
  onHoverHold,
  onDarkModeChange,
}: SpecialDateSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopPinRef = useRef<HTMLDivElement | null>(null);
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);

  // Zero-re-render DOM refs for buttery 60fps scroll updates
  const desktopBarRef = useRef<HTMLDivElement | null>(null);
  const desktopCounterRef = useRef<HTMLSpanElement | null>(null);
  const mobileBarRef = useRef<HTMLDivElement | null>(null);
  const mobileCounterRef = useRef<HTMLSpanElement | null>(null);
  const lastActiveNumRef = useRef(1);

  const [inView, setInView] = useState(false);
  const [nearView, setNearView] = useState(false);

  const videos = useMemo(() => stack.items.filter((i) => i.type === 'video'), [stack.items]);
  const [bgVidIdx, setBgVidIdx] = useState(0);
  const currentBgVideo = videos[bgVidIdx % Math.max(1, videos.length)];
  const totalItems = stack.items.length;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const nearIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setNearView(entry.isIntersecting));
      },
      { rootMargin: '700px 0px', threshold: 0 }
    );

    // IMPORTANT: threshold MUST be 0 on a tall GSAP-pinned section!
    // (threshold: 0.12 on a 7000px pin-spacer never becomes true on a laptop screen!)
    const activeIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting);
          onDarkModeChange?.(entry.isIntersecting);
        });
      },
      { rootMargin: '80px 0px', threshold: 0 }
    );

    nearIo.observe(el);
    activeIo.observe(el);
    return () => {
      nearIo.disconnect();
      activeIo.disconnect();
      onDarkModeChange?.(false);
    };
  }, [onDarkModeChange]);

  useEffect(() => {
    const v = bgVideoRef.current;
    if (!v) return;
    if (inView) {
      v.muted = true;
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [inView, currentBgVideo?.id, nearView]);

  useEffect(() => {
    const pinEl = desktopPinRef.current;
    const track = desktopTrackRef.current;
    if (!pinEl || !track) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 180);
      const getEndDistance = () => `+=${Math.max(getScrollAmount(), 480)}`;

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: getEndDistance,
          pin: true,
          scrub: 0.5,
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

      const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 450);
      return () => {
        window.clearTimeout(refreshTimer);
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [totalItems]);

  useEffect(() => {
    const scroller = mobileScrollRef.current;
    if (!scroller) return;

    const onScroll = () => {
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
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [totalItems]);

  return (
    <section
      ref={sectionRef}
      id="special-date-sep-14"
      aria-label="Special Date: September 14, 2026"
      className="relative z-10 w-full bg-[#0E0509] text-white"
    >
      {/* Long cinematic light → dusk → midnight entry curtain so arrival feels dramatic */}
      <div
        aria-hidden="true"
        className="relative z-[5] flex h-[48svh] w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#EDE0E4_0%,#C8AAB5_22%,#7A5260_48%,#351722_74%,#0B0407_100%)] px-6 text-center"
      >
        <div className="flex flex-col items-center gap-3">
          <span className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.34em] text-white/85 drop-shadow-sm">
            <Sparkles className="h-3 w-3 text-white/90" />
            <span>September 14, 2026</span>
            <Sparkles className="h-3 w-3 text-white/90" />
          </span>
          <p className="font-script text-[clamp(2.2rem,4.5vw,3.8rem)] leading-tight text-white/95 drop-shadow-[0_4px_24px_rgba(255,255,255,0.28)]">
            As evening turned into magic…
          </p>
          <span className="h-12 w-[1px] bg-gradient-to-b from-white/75 to-transparent" />
        </div>
      </div>

      {/* ---------------- DESKTOP PINNED 100VH DARK CINEMA REEL ---------------- */}
      <div
        ref={desktopPinRef}
        className="relative hidden h-svh w-full flex-col justify-center overflow-hidden bg-gradient-to-br from-[#0B0407] via-[#170910] to-[#0D0508] md:flex"
      >
        {/* Soft inner top/bottom blend inside pinned frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-20 bg-gradient-to-b from-[#0B0407] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-20 bg-gradient-to-t from-[#0D0508] to-transparent"
        />
        {/* Ambient background video ONLY mounts when user scrolls near Sep 14 */}
        {nearView && currentBgVideo && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <video
              key={currentBgVideo.id}
              ref={bgVideoRef}
              src={getMediaUrl(currentBgVideo.path)}
              muted
              playsInline
              autoPlay
              loop={videos.length <= 1}
              preload="auto"
              onCanPlay={(e) => {
                if (inView) e.currentTarget.play().catch(() => {});
              }}
              onEnded={() => setBgVidIdx((prev) => (prev + 1) % videos.length)}
              className="h-full w-full object-cover opacity-48 brightness-95"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,8,14,0.34)_0%,rgba(10,4,7,0.82)_82%)]" />
          </div>
        )}

        <WhiteLoveCanvas active={inView} />

        <div className="pointer-events-none absolute inset-x-0 top-10 z-20 flex flex-col gap-3 px-10 lg:px-14 xl:px-20">
          <div className="flex flex-wrap items-end justify-between gap-4 pr-10">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/12 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.28em] text-white">
                  <Sparkles className="h-3 w-3 text-white" />
                  <span>Special Date · Sep 14, 2026</span>
                </span>
                <span className="font-script text-2xl text-white/90">Kishan &amp; Dipti</span>
              </div>
              <h3 className="mt-2 font-serif text-[clamp(2.4rem,4.5vw,4rem)] font-light italic leading-none text-white">
                Our Midnight Date Reel
              </h3>
            </div>

            <div className="mt-10 flex items-baseline gap-2 rounded-full border border-white/25 bg-black/40 px-4 py-1 font-serif italic">
              <span ref={desktopCounterRef} className="text-2xl font-medium text-white">
                01
              </span>
              <span className="text-base text-white/70">/ {String(totalItems).padStart(2, '0')}</span>
            </div>
          </div>

          <div className="relative h-[2px] w-full max-w-md overflow-hidden rounded-full bg-white/20">
            <div
              ref={desktopBarRef}
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-white via-[#F2CCD4] to-white will-change-transform"
              style={{ transform: 'scaleX(0.04)' }}
            />
          </div>
        </div>

        <div
          ref={desktopTrackRef}
          style={{ transform: 'translate3d(0,0,0)' }}
          className="relative z-10 flex w-max items-center gap-10 px-12 pb-16 pt-36 will-change-transform lg:gap-12 lg:px-16 xl:px-24"
        >
          {stack.items.map((item, idx) => (
            <DarkPolaroidCard
              key={item.id}
              item={item}
              index={idx}
              onClick={(e) => onSelectItem(stack, idx, e)}
              onHoverHold={onHoverHold}
            />
          ))}

          <div className="flex w-32 shrink-0 items-center justify-center pr-10">
            <span className="font-script text-5xl text-white/85">love</span>
          </div>
        </div>

        {/* Bottom-Middle Month Switcher */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex items-center justify-center">
          <MonthSwitcher
            currentId="special-date-sep-14"
            options={monthNavOptions}
            onNavigate={onNavigateMonth}
            tone="dark"
          />
        </div>

        {videos.length > 1 && (
          <div className="pointer-events-auto absolute bottom-6 right-12 z-20 flex items-center gap-2 rounded-full border border-white/20 bg-black/55 px-3 py-1.5">
            <Film className="h-3 w-3 text-white/75" />
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/75">Reel</span>
            {videos.map((v, i) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setBgVidIdx(i)}
                aria-label={`Switch ambient background video ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === bgVidIdx % videos.length ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        )}

        <div className="pointer-events-none absolute bottom-7 left-10 z-20 hidden items-center gap-3 text-[10px] uppercase tracking-[0.26em] text-white/75 xl:flex xl:left-16">
          <Heart className="h-3 w-3 fill-white text-white" />
          <span>IMG 2249 — 2299</span>
        </div>
      </div>

      {/* ---------------- MOBILE DARK CINEMA SWIPE CAROUSEL ---------------- */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0B0407] via-[#170910] to-[#0D0508] py-20 md:hidden">
        {nearView && currentBgVideo && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <video
              key={`mob-bg-${currentBgVideo.id}`}
              src={getMediaUrl(currentBgVideo.path)}
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
              className="h-full w-full object-cover opacity-36"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,8,14,0.4)_0%,rgba(10,4,7,0.88)_85%)]" />
          </div>
        )}

        <WhiteLoveCanvas active={inView} />

        <div className="relative z-10 px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/12 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-white">
            <Sparkles className="h-3 w-3" />
            Special Date · Sep 14, 2026
          </span>
          <div className="mt-2 flex items-end justify-between gap-2">
            <h3 className="font-serif text-4xl font-light italic text-white">
              Our Midnight Date Reel
            </h3>
            <span ref={mobileCounterRef} className="font-serif text-lg italic text-white/85">
              1 / {totalItems}
            </span>
          </div>
          <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/20">
            <div
              ref={mobileBarRef}
              className="h-full w-full origin-left rounded-full bg-white will-change-transform"
              style={{ transform: 'scaleX(0.05)' }}
            />
          </div>
        </div>

        <div
          ref={mobileScrollRef}
          className="no-scrollbar relative z-10 mt-8 flex snap-x snap-mandatory items-center gap-6 overflow-x-auto px-8 pb-6 pt-6"
        >
          {stack.items.map((item, idx) => (
            <DarkPolaroidCard
              key={`mob-sd-${item.id}`}
              item={item}
              index={idx}
              onClick={(e) => onSelectItem(stack, idx, e)}
              onHoverHold={onHoverHold}
            />
          ))}
        </div>

        <p className="relative z-10 mt-1 px-6 text-center text-[10px] uppercase tracking-[0.24em] text-white/75">
          Swipe right to relive Sep 14 →
        </p>

        {/* Mobile Bottom-Middle Month Switcher */}
        <div className="relative z-30 mt-5 flex justify-center px-4">
          <MonthSwitcher
            currentId="special-date-sep-14"
            options={monthNavOptions}
            onNavigate={onNavigateMonth}
            tone="dark"
          />
        </div>
      </div>

      {/* Long cinematic midnight → dusk → blush exit curtain back into light months */}
      <div
        aria-hidden="true"
        className="relative z-[5] flex h-[40svh] w-full flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#0D0508_0%,#351722_28%,#7A5260_56%,#C8AAB5_80%,#EDE0E4_100%)] px-6 text-center"
      >
        <div className="flex flex-col items-center gap-3">
          <span className="h-10 w-[1px] bg-gradient-to-b from-transparent to-white/75" />
          <p className="font-script text-[clamp(2rem,4vw,3.2rem)] leading-tight text-white/90 drop-shadow-[0_4px_20px_rgba(255,255,255,0.22)]">
            Into the next chapter…
          </p>
        </div>
      </div>
    </section>
  );
}
