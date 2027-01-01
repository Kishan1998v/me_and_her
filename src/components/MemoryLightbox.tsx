import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Film,
  Heart,
  MapPin,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { MemoryItem, MonthlyMemoryStack } from '../types/memory';
import { getMediaUrl } from '../utils/mediaUrl';
import { useMusic } from '../context/MusicContext';

interface MemoryLightboxProps {
  stack: MonthlyMemoryStack | null;
  initialIndex?: number;
  onClose: () => void;
}

function fireHeartConfetti() {
  try {
    const heart = confetti.shapeFromPath({
      path: 'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z',
    });

    confetti({
      particleCount: 28,
      spread: 72,
      origin: { y: 0.72 },
      scalar: 1.5,
      shapes: [heart],
      colors: ['#C83E59', '#D98A9C', '#D4AF37', '#F2CCD4', '#EDD47C'],
      zIndex: 100,
    });
  } catch {
    confetti({
      particleCount: 24,
      spread: 65,
      origin: { y: 0.72 },
      colors: ['#C83E59', '#D98A9C', '#D4AF37'],
      zIndex: 100,
    });
  }
}

export function MemoryLightbox({ stack, initialIndex = 0, onClose }: MemoryLightboxProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const [videoMuted, setVideoMuted] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const { setVideoDucked } = useMusic();

  const items = stack?.items ?? [];
  const current: MemoryItem | undefined = items[activeIndex];

  useEffect(() => {
    setActiveIndex(initialIndex);
    setDirection(0);
    setVideoMuted(true);
    setImgError(false);
    setLikeCount(0);
  }, [stack, initialIndex]);

  // Duck background music when a video plays unmuted inside the lightbox
  useEffect(() => {
    if (!current || current.type !== 'video') {
      setVideoDucked('lightbox-video', false);
      return;
    }
    setVideoDucked('lightbox-video', !videoMuted);
    return () => {
      setVideoDucked('lightbox-video', false);
    };
  }, [current, videoMuted, setVideoDucked]);

  // Scroll active thumbnail into center of the filmstrip
  useEffect(() => {
    if (!stripRef.current) return;
    const activeThumb = stripRef.current.querySelector<HTMLElement>(
      `[data-thumb-idx="${activeIndex}"]`
    );
    activeThumb?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [activeIndex]);

  const go = useCallback(
    (delta: -1 | 1) => {
      if (items.length <= 1) return;
      setDirection(delta);
      setImgError(false);
      setVideoMuted(true);
      setActiveIndex((prev) => (prev + delta + items.length) % items.length);
    },
    [items.length]
  );

  useEffect(() => {
    if (!stack) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stack, go, onClose]);

  const handleHeartReaction = () => {
    setLikeCount((c) => c + 1);
    fireHeartConfetti();
  };

  const toggleVideoMute = () => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    setVideoMuted(nextMuted);
    if (!nextMuted) {
      v.play().catch(() => {});
    }
  };

  const lightboxContent = (
    <AnimatePresence>
      {stack && current && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${stack.month} memory viewer`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-[#12070A]/96 px-4 py-4 text-[#FFF5F7] backdrop-blur-xl sm:px-8 sm:py-6"
        >
          {/* Subtle romantic radial glow behind dark canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_45%,rgba(200,62,89,0.16),rgba(212,175,55,0.06)_45%,transparent_75%)]"
          />

          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex items-center justify-between gap-4"
          >
            <div className="flex flex-col">
              <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.28em] text-[#D98A9C]">
                <Heart className="h-3 w-3 fill-[#C83E59] text-[#C83E59]" />
                <span>{stack.month}</span>
                <span className="h-1 w-1 rounded-full bg-[#D4AF37]" />
                <span>
                  {activeIndex + 1} / {items.length}
                </span>
              </div>
              <p className="mt-0.5 font-serif text-lg italic text-[#FFF5F7]/90 sm:text-xl">
                {current.dateLabel} • {current.timeLabel}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Heart confetti reaction button */}
              <motion.button
                whileTap={{ scale: 0.88 }}
                whileHover={{ scale: 1.06 }}
                type="button"
                onClick={handleHeartReaction}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C83E59]/60 bg-[#C83E59]/20 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFF5F7] backdrop-blur-md transition-colors hover:bg-[#C83E59]/45"
                aria-label="Send love hearts"
              >
                <Heart className="h-3.5 w-3.5 fill-[#C83E59] text-[#EDD47C]" />
                <span>{likeCount > 0 ? likeCount : 'Love'}</span>
              </motion.button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                title="Close (Esc)"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FFF5F7]/45 bg-[#FFF5F7]/15 text-[#FFF5F7] shadow-[0_6px_20px_-6px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:border-[#EDD47C] hover:bg-[#C83E59] sm:h-11 sm:w-11"
              >
                <X className="h-5 w-5" strokeWidth={2.2} />
              </button>
            </div>
          </div>

          {/* Center Full-Space Media Stage */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 my-3 flex min-h-0 flex-1 items-center justify-center"
          >
            {/* Prev Arrow */}
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous memory"
                className="absolute left-0 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#FFF5F7]/30 bg-[#12070A]/80 text-[#FFF5F7] shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-[#D4AF37] hover:bg-[#C83E59]/75 sm:left-2"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
              </button>
            )}

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ opacity: 0, x: direction >= 0 ? 44 : -44, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction >= 0 ? -44 : 44, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="relative flex max-h-full max-w-full flex-col items-center justify-center"
              >
                {current.type === 'video' ? (
                  <div className="relative overflow-hidden rounded-lg border border-[#D98A9C]/25 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)]">
                    <video
                      ref={videoRef}
                      src={getMediaUrl(current.path)}
                      autoPlay
                      loop
                      muted={videoMuted}
                      playsInline
                      controls
                      className="max-h-[62svh] max-w-[90vw] rounded-lg bg-black object-contain sm:max-h-[64svh]"
                    />
                    <button
                      type="button"
                      onClick={toggleVideoMute}
                      className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] backdrop-blur-md transition-all ${
                        videoMuted
                          ? 'border-[#FFF5F7]/35 bg-black/55 text-[#FFF5F7]'
                          : 'border-[#EDD47C] bg-[#C83E59] text-[#FFF5F7]'
                      }`}
                    >
                      {videoMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      <span>{videoMuted ? 'Unmute' : 'Sound On'}</span>
                    </button>
                  </div>
                ) : !imgError ? (
                  <img
                    src={getMediaUrl(current.path)}
                    alt={current.description || `${current.dateLabel} memory`}
                    decoding="async"
                    onError={() => setImgError(true)}
                    className="max-h-[62svh] max-w-[90vw] rounded-lg border border-[#FFF5F7]/15 object-contain shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)] sm:max-h-[64svh]"
                  />
                ) : (
                  <div className="flex h-[48svh] w-[72vw] max-w-lg flex-col items-center justify-center gap-3 rounded-lg border border-[#D98A9C]/30 bg-[#231015] text-center">
                    <Heart className="h-8 w-8 text-[#C83E59]" strokeWidth={1.4} />
                    <p className="font-serif text-2xl italic text-[#FFF5F7]">
                      {current.dateLabel}
                    </p>
                    <p className="max-w-xs text-xs text-[#D98A9C]">
                      Could not load this image preview ({current.filename}). If it is a .HEIC file, run `npm run scan:memories` on your Mac.
                    </p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Next Arrow */}
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next memory"
                className="absolute right-0 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-[#FFF5F7]/30 bg-[#12070A]/80 text-[#FFF5F7] shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-[#D4AF37] hover:bg-[#C83E59]/75 sm:right-2"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
              </button>
            )}
          </div>

          {/* Bottom Caption & Filmstrip */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center gap-3"
          >
            {/* Description & Location Card */}
            {(current.description || current.location) && (
              <div className="flex max-w-2xl flex-col items-center gap-1 text-center">
                {current.description && (
                  <p className="font-serif text-xl italic leading-snug text-[#FFF5F7] sm:text-2xl">
                    “{current.description}”
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] uppercase tracking-[0.2em] text-[#D98A9C]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-[#D4AF37]" />
                    {current.dateLabel}
                  </span>
                  {current.location && (
                    <>
                      <span className="h-1 w-1 rounded-full bg-[#D4AF37]/70" />
                      <span className="inline-flex items-center gap-1 text-[#EDD47C]">
                        <MapPin className="h-3 w-3" />
                        {current.location}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Thumbnail Filmstrip */}
            {items.length > 1 && (
              <div
                ref={stripRef}
                className="no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto px-2 py-1"
              >
                {items.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      data-thumb-idx={idx}
                      type="button"
                      onClick={() => {
                        setDirection(idx >= activeIndex ? 1 : -1);
                        setImgError(false);
                        setVideoMuted(true);
                        setActiveIndex(idx);
                      }}
                      aria-label={`View memory ${idx + 1}: ${item.dateLabel}`}
                      className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-md border transition-all duration-200 sm:h-14 sm:w-14 ${
                        isActive
                          ? 'scale-105 border-[#D4AF37] ring-2 ring-[#C83E59]/75'
                          : 'border-[#FFF5F7]/15 opacity-55 hover:opacity-95'
                      }`}
                    >
                      {item.type === 'video' ? (
                        <div className="flex h-full w-full items-center justify-center bg-[#2A1118] text-[#EDD47C]">
                          <Film className="h-4 w-4" />
                        </div>
                      ) : (
                        <img
                          src={getMediaUrl(item.path)}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(lightboxContent, document.body);
}

