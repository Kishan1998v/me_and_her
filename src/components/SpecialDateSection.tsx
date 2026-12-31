import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, Heart, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { MemoryItem, MonthlyMemoryStack } from '../types/memory';
import { resolveMediaSrc } from '../data/memoriesData';
import { useMusic } from '../context/MusicContext';
import { EditorialImage } from './EditorialImage';

gsap.registerPlugin(ScrollTrigger);

interface SpecialDateSectionProps {
  stack: MonthlyMemoryStack;
  onSelectItem: (stack: MonthlyMemoryStack, itemIndex: number, e: React.MouseEvent<HTMLElement>) => void;
  onHoverHold: (reason: string, active: boolean) => void;
  onDarkModeChange?: (isDark: boolean) => void;
}

const WHITE_WORDS = ['love', 'forever', 'always', 'you & me', 'Dipti', 'Kishan'];

/** Dedicated moonlit white-love HTML5 canvas: floating pure white hearts, pearls & faint "love" script whispers */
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

    const hearts = Array.from({ length: width < 768 ? 22 : 38 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(0.28 + Math.random() * 0.46),
      vx: (Math.random() - 0.5) * 0.25,
      size: 4 + Math.random() * 9,
      alpha: 0.14 + Math.random() * 0.3,
      rot: (Math.random() - 0.5) * 0.7,
      vRot: (Math.random() - 0.5) * 0.008,
      phase: Math.random() * Math.PI * 2,
    }));

    const pearls = Array.from({ length: width < 768 ? 26 : 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.8,
      alpha: 0.18 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.02,
    }));

    const whispers = Array.from({ length: width < 768 ? 5 : 9 }, (_, i) => ({
      text: WHITE_WORDS[i % WHITE_WORDS.length],
      x: Math.random() * width,
      y: Math.random() * height,
      vy: -(0.16 + Math.random() * 0.2),
      size: 22 + Math.random() * 18,
      alpha: 0.08 + Math.random() * 0.09,
      phase: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Soft twinkling white stardust pearls
      for (const p of pearls) {
        p.phase += p.speed;
        const tw = 0.55 + Math.sin(p.phase) * 0.45;
        ctx.fillStyle = `rgba(255, 255, 255, ${(p.alpha * tw).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Faint drifting "love" calligraphy whispers in white
      ctx.textAlign = 'center';
      for (const w of whispers) {
        w.phase += 0.008;
        w.x += Math.sin(w.phase) * 0.25;
        w.y += w.vy;
        if (w.y < -40) {
          w.y = height + 40;
          w.x = Math.random() * width;
        }
        ctx.font = `${w.size}px "Great Vibes", Georgia, serif`;
        ctx.fillStyle = `rgba(255, 255, 255, ${w.alpha.toFixed(3)})`;
        ctx.fillText(w.text, w.x, w.y);
      }

      // Pure white floating hearts with soft luminous glow
      for (const h of hearts) {
        h.phase += 0.012;
        h.rot += h.vRot;
        h.x += h.vx + Math.sin(h.phase) * 0.3;
        h.y += h.vy;
        if (h.y < -28) {
          h.y = height + 24;
          h.x = Math.random() * width;
        }
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${h.alpha.toFixed(3)})`;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.55)';
        ctx.shadowBlur = h.size > 9 ? 14 : 6;
        drawHeart(h.x, h.y, h.size, h.rot);
        ctx.restore();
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
  { w: 'w-[250px] md:w-[290px]', aspect: 'aspect-[3/4]', rot: -2, offset: '-mt-6 md:-mt-8' },
  { w: 'w-[300px] md:w-[375px]', aspect: 'aspect-[4/3]', rot: 2, offset: 'mt-6 md:mt-10' },
  { w: 'w-[255px] md:w-[310px]', aspect: 'aspect-square', rot: -1, offset: 'mt-0' },
  { w: 'w-[220px] md:w-[250px]', aspect: 'aspect-[4/5]', rot: 3, offset: '-mt-10 md:-mt-12' },
];

function DarkPolaroidCard({
  item,
  index,
  eagerLoad,
  onClick,
  onHoverHold,
}: {
  item: MemoryItem;
  index: number;
  eagerLoad: boolean;
  onClick: (e: React.MouseEvent<HTMLElement>) => void;
  onHoverHold: (reason: string, active: boolean) => void;
}) {
  const variant = DARK_VARIANTS[index % DARK_VARIANTS.length];
  const [hovered, setHovered] = useState(false);
  const [unmuted, setUnmuted] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { setVideoDucked } = useMusic();

  useEffect(() => {
    if (item.type !== 'video') return;
    const el = cardRef.current;
    const v = videoRef.current;
    if (!el || !v) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            v.play().catch(() => {});
          } else {
            v.pause();
            if (!v.muted) {
              v.muted = true;
              setUnmuted(false);
              setVideoDucked(`sd-${item.id}`, false);
            }
          }
        });
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      setVideoDucked(`sd-${item.id}`, false);
    };
  }, [item.id, item.type, setVideoDucked]);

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
    <motion.div
      ref={cardRef}
      onMouseEnter={() => {
        setHovered(true);
        onHoverHold(`sd-pol-${item.id}`, true);
      }}
      onMouseLeave={() => {
        setHovered(false);
        onHoverHold(`sd-pol-${item.id}`, false);
      }}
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
      animate={{
        rotate: hovered ? 0 : variant.rot,
        y: hovered ? -12 : 0,
        scale: hovered ? 1.05 : 1,
      }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className={`relative shrink-0 cursor-pointer snap-center rounded-[3px] bg-[#FFFDFB] p-2.5 pb-10 sm:p-3 sm:pb-11 ${variant.w} ${variant.offset} ${
        hovered
          ? 'z-30 shadow-[0_26px_70px_-10px_rgba(255,255,255,0.28),0_0_0_1px_rgba(255,255,255,0.8)]'
          : 'z-10 shadow-[0_20px_50px_-16px_rgba(0,0,0,0.68),0_0_0_1px_rgba(255,255,255,0.3)]'
      }`}
    >
      {/* Tiny glowing white heart pin */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-1/2 z-30 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-white/80 bg-[#1B0B11] shadow-[0_0_12px_rgba(255,255,255,0.65)]"
      >
        <Heart className="h-2.5 w-2.5 fill-white text-white" />
      </span>

      <div className={`relative w-full overflow-hidden rounded-[2px] bg-[#16080D] ${variant.aspect}`}>
        {item.type === 'video' ? (
          <>
            <video
              ref={videoRef}
              src={resolveMediaSrc(item.path)}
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
              className={`absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.18em] backdrop-blur-md transition-all ${
                unmuted
                  ? 'border-white bg-white text-[#1B0B11]'
                  : 'border-white/50 bg-black/55 text-white hover:bg-white/25'
              }`}
            >
              {unmuted ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
              <span>{unmuted ? 'On' : 'Unmute'}</span>
            </button>
          </>
        ) : (
          <EditorialImage
            src={item.path}
            alt={item.description || `Sep 14 special date memory`}
            fallbackLabel={item.dateLabel}
            loading={eagerLoad ? 'eager' : 'lazy'}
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
    </motion.div>
  );
}

/**
 * Special Date Dark-Mode Cinematic Section (IMG_2249 – IMG_2299 · September 14, 2026)
 * - Smooth transition from blush-silk light mode -> deep midnight velvet -> back to blush
 * - Ambient full-bleed background video cycling smoothly through the real Sep 14 videos
 * - Luminous white floating hearts & faint "love" script whispers canvas
 * - Pinned horizontal Polaroid gallery (desktop) / native swipe carousel (mobile)
 */
export function SpecialDateSection({
  stack,
  onSelectItem,
  onHoverHold,
  onDarkModeChange,
}: SpecialDateSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopPinRef = useRef<HTMLDivElement | null>(null);
  const desktopTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileScrollRef = useRef<HTMLDivElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);

  const [inView, setInView] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeItemNum, setActiveItemNum] = useState(1);

  const videos = useMemo(() => stack.items.filter((i) => i.type === 'video'), [stack.items]);
  const [bgVidIdx, setBgVidIdx] = useState(0);
  const currentBgVideo = videos[bgVidIdx % Math.max(1, videos.length)];
  const totalItems = stack.items.length;

  // Trigger dark-mode white hearts on global StoryCanvas while visible
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting);
          onDarkModeChange?.(entry.isIntersecting);
        });
      },
      { threshold: 0.12 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      onDarkModeChange?.(false);
    };
  }, [onDarkModeChange]);

  // Play/pause ambient background video cleanly with viewport visibility
  useEffect(() => {
    const v = bgVideoRef.current;
    if (!v) return;
    if (inView) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [inView, currentBgVideo?.id]);

  // Desktop GSAP pinned horizontal scroll
  useEffect(() => {
    const pinEl = desktopPinRef.current;
    const track = desktopTrackRef.current;
    if (!pinEl || !track) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 768px)', () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 180);
      const getEndDistance = () => `+=${Math.max(getScrollAmount(), 420)}`;

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: getEndDistance,
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            setInView(self.isActive);
            onDarkModeChange?.(self.isActive);
          },
          onUpdate: (self) => {
            const p = self.progress;
            setProgress(p);
            setActiveItemNum(Math.min(totalItems, Math.max(1, Math.round(p * (totalItems - 1)) + 1)));
          },
        },
      });

      const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 350);
      return () => {
        window.clearTimeout(refreshTimer);
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [totalItems, onDarkModeChange]);

  // Mobile horizontal carousel progress
  useEffect(() => {
    const scroller = mobileScrollRef.current;
    if (!scroller) return;

    const onScroll = () => {
      const max = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
      const p = Math.max(0, Math.min(1, scroller.scrollLeft / max));
      setProgress(p);
      setActiveItemNum(Math.min(totalItems, Math.max(1, Math.round(p * (totalItems - 1)) + 1)));
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, [totalItems]);

  const progressPct = Math.round(progress * 100);

  return (
    <section
      ref={sectionRef}
      id="special-date-sep-14"
      aria-label="Special Date: September 14, 2026"
      className="relative z-10 w-full overflow-hidden bg-[#0E0509] text-white"
    >
      {/* Smooth Light -> Dark entrance blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-28 bg-gradient-to-b from-[#EDE0E4] via-[#4A2630]/55 to-transparent"
      />
      {/* Smooth Dark -> Light exit blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28 bg-gradient-to-t from-[#EDE0E4] via-[#4A2630]/55 to-transparent"
      />

      {/* ---------------- DESKTOP PINNED 100VH DARK CINEMA REEL ---------------- */}
      <div
        ref={desktopPinRef}
        className="relative hidden h-svh w-full flex-col justify-center overflow-hidden bg-gradient-to-br from-[#0B0407] via-[#170910] to-[#0D0508] md:flex"
      >
        {/* Ambient Full-Bleed Playing Background Video */}
        {currentBgVideo && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.video
                key={currentBgVideo.id}
                ref={bgVideoRef}
                src={resolveMediaSrc(currentBgVideo.path)}
                muted
                playsInline
                autoPlay
                preload="auto"
                onEnded={() => setBgVidIdx((prev) => (prev + 1) % videos.length)}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 0.44, scale: 1.02 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: 'easeInOut' }}
                className="h-full w-full object-cover blur-[2px] brightness-90 saturate-110"
              />
            </AnimatePresence>
            {/* Rich velvet dark vignette keeping white text & Polaroids luminous */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,8,14,0.35)_0%,rgba(10,4,7,0.82)_80%)]" />
          </div>
        )}

        {/* Luminous White Hearts & "love" Script Canvas */}
        <WhiteLoveCanvas active={inView} />

        {/* Dark Cinema Top Header */}
        <div className="pointer-events-none absolute inset-x-0 top-10 z-20 flex flex-col gap-3 px-10 lg:px-14 xl:px-20">
          <div className="flex flex-wrap items-end justify-between gap-4 pr-10">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.28em] text-white backdrop-blur-md">
                  <Sparkles className="h-3 w-3 text-white" />
                  <span>Special Date · Sep 14, 2026</span>
                </span>
                <span className="font-script text-2xl text-white/90">Kishan &amp; Dipti</span>
              </div>
              <h3 className="mt-2 font-serif text-[clamp(2.4rem,4.5vw,4rem)] font-light italic leading-none text-white drop-shadow-[0_4px_24px_rgba(255,255,255,0.28)]">
                Our Midnight Date Reel
              </h3>
            </div>

            <div className="mt-10 flex items-baseline gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1 font-serif italic backdrop-blur-md">
              <span className="text-2xl font-medium text-white">
                {String(activeItemNum).padStart(2, '0')}
              </span>
              <span className="text-base text-white/70">/ {String(totalItems).padStart(2, '0')}</span>
            </div>
          </div>

          <div className="relative h-[2px] w-full max-w-md overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-white via-[#F2CCD4] to-white transition-[width] duration-75"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Open Horizontal Dark Polaroid Track */}
        <div
          ref={desktopTrackRef}
          className="relative z-10 flex w-max items-center gap-10 px-12 pb-8 pt-36 will-change-transform lg:gap-12 lg:px-16 xl:px-24"
        >
          {stack.items.map((item, idx) => (
            <DarkPolaroidCard
              key={item.id}
              item={item}
              index={idx}
              eagerLoad={idx < 8}
              onClick={(e) => onSelectItem(stack, idx, e)}
              onHoverHold={onHoverHold}
            />
          ))}

          <div className="flex w-32 shrink-0 items-center justify-center pr-10">
            <span className="font-script text-5xl text-white/85 drop-shadow-[0_0_18px_rgba(255,255,255,0.5)]">
              love
            </span>
          </div>
        </div>

        {/* Ambient Video Reel Selector Dots */}
        {videos.length > 1 && (
          <div className="pointer-events-auto absolute bottom-6 right-12 z-20 flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-3 py-1.5 backdrop-blur-md">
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

        <div className="pointer-events-none absolute bottom-6 left-10 z-20 flex items-center gap-3 text-[10px] uppercase tracking-[0.26em] text-white/75 lg:left-14 xl:left-20">
          <Heart className="h-3 w-3 fill-white text-white" />
          <span>32 photos · 6 videos · IMG 2249 — 2299</span>
        </div>
      </div>

      {/* ---------------- MOBILE DARK CINEMA SWIPE CAROUSEL ---------------- */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0B0407] via-[#170910] to-[#0D0508] py-20 md:hidden">
        {currentBgVideo && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            <video
              key={`mob-bg-${currentBgVideo.id}`}
              src={resolveMediaSrc(currentBgVideo.path)}
              muted
              loop
              playsInline
              autoPlay
              className="h-full w-full object-cover opacity-38 blur-[2px]"
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,8,14,0.38)_0%,rgba(10,4,7,0.86)_85%)]" />
          </div>
        )}

        <WhiteLoveCanvas active={inView} />

        <div className="relative z-10 px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-white backdrop-blur-md">
            <Sparkles className="h-3 w-3" />
            Special Date · Sep 14, 2026
          </span>
          <div className="mt-2 flex items-end justify-between gap-2">
            <h3 className="font-serif text-4xl font-light italic text-white">
              Our Midnight Date Reel
            </h3>
            <span className="font-serif text-lg italic text-white/85">
              {activeItemNum} / {totalItems}
            </span>
          </div>
          <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-[width] duration-100"
              style={{ width: `${Math.max(5, progressPct)}%` }}
            />
          </div>
        </div>

        <div
          ref={mobileScrollRef}
          className="no-scrollbar relative z-10 mt-8 flex snap-x snap-mandatory items-center gap-6 overflow-x-auto px-8 pb-8 pt-6"
        >
          {stack.items.map((item, idx) => (
            <DarkPolaroidCard
              key={`mob-sd-${item.id}`}
              item={item}
              index={idx}
              eagerLoad={idx < 4}
              onClick={(e) => onSelectItem(stack, idx, e)}
              onHoverHold={onHoverHold}
            />
          ))}
        </div>

        <p className="relative z-10 mt-1 px-6 text-[10px] uppercase tracking-[0.24em] text-white/75">
          Swipe right to relive Sep 14 →
        </p>
      </div>
    </section>
  );
}
