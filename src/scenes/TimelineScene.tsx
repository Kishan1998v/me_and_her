import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Sparkles } from 'lucide-react';
import { STORY_DATA, type TimelineChapter } from '../data/storyData';
import { EditorialImage } from '../components/EditorialImage';
import { getMediaUrl } from '../utils/mediaUrl';

gsap.registerPlugin(ScrollTrigger);

const DESKTOP_PATH =
  'M 40 300 C 320 120, 620 470, 940 270 S 1540 130, 1880 310 S 2500 480, 2860 250 S 3420 150, 3840 290';

/** Delicate engagement ring emblem for the November 29, 2026 highlight */
function EngagementRingIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="14.2" r="6.1" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 3.2L9.4 6.1L12 8.2L14.6 6.1L12 3.2Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill="rgba(229, 203, 148, 0.35)"
      />
      <path d="M9.6 6.1H14.4" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

/** Smoothly rotating editorial photo frame when a chapter has multiple `images` */
function ChapterMediaFrame({
  chapter,
  className,
}: {
  chapter: TimelineChapter;
  className: string;
}) {
  const slides = chapter.images && chapter.images.length > 0 ? chapter.images : [chapter.image];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % slides.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (slides.length <= 1) {
    return (
      <EditorialImage
        src={chapter.image}
        alt={chapter.imageAlt}
        fallbackLabel={chapter.title}
        className={className}
      />
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#FCEEF1] ${className}`}>
      <AnimatePresence mode="wait">
        <motion.img
          key={slides[idx]}
          src={getMediaUrl(slides[idx])}
          alt={chapter.imageAlt}
          decoding="async"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          className="h-full w-full object-cover"
        />
      </AnimatePresence>

      {/* Delicate clickable gold indicator dots */}
      <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#2B1419]/35 px-2.5 py-1 backdrop-blur-sm">
        {slides.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIdx(i);
            }}
            aria-label={`Show engagement photo ${i + 1} of ${slides.length}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === idx ? 'w-5 bg-[#EDD47C]' : 'w-1.5 bg-[#FFF5F7]/65 hover:bg-[#FFF5F7]'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function TimelineScene() {
  const containerRef = useRef<HTMLElement | null>(null);
  const desktopPinRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const svgPathRef = useRef<SVGPathElement | null>(null);
  const mobileLineRef = useRef<SVGPathElement | null>(null);
  const [progressPct, setProgressPct] = useState(0);

  const { timeline } = STORY_DATA;

  useEffect(() => {
    const container = containerRef.current;
    const pinEl = desktopPinRef.current;
    const track = trackRef.current;
    if (!container || !pinEl || !track) return;

    const mm = gsap.matchMedia();

    // DESKTOP: Pinned horizontal scrollytelling gallery
    mm.add('(min-width: 1024px)', () => {
      const getScrollAmount = () => Math.max(0, track.scrollWidth - window.innerWidth + 60);

      const tween = gsap.to(track, {
        x: () => -getScrollAmount(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${Math.max(getScrollAmount() * 0.85, window.innerHeight * 1.65)}`,
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            setProgressPct(Math.round(self.progress * 100));
          },
        },
      });

      const path = svgPathRef.current;
      if (path) {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: pinEl,
            start: 'top top',
            end: () => `+=${Math.max(getScrollAmount() * 0.85, window.innerHeight * 1.65)}`,
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        });
      }

      const cards = gsap.utils.toArray<HTMLElement>('.timeline-slide');
      cards.forEach((card) => {
        const imgWrap = card.querySelector('.timeline-photo-parallax');
        const numeral = card.querySelector('.timeline-roman-parallax');
        const caption = card.querySelector('.timeline-copy-parallax');

        if (imgWrap) {
          gsap.fromTo(
            imgWrap,
            { y: 26 },
            {
              y: -26,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }

        if (numeral) {
          gsap.fromTo(
            numeral,
            { x: 48 },
            {
              x: -48,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }

        if (caption) {
          gsap.fromTo(
            caption,
            { opacity: 0.48, y: 22 },
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: 'left 85%',
                end: 'left 45%',
                scrub: true,
              },
            }
          );
        }
      });

      return () => {
        tween.kill();
      };
    });

    // MOBILE / TABLET: Vertical scrubbed editorial narrative
    mm.add('(max-width: 1023px)', () => {
      const mPath = mobileLineRef.current;
      if (mPath) {
        const length = mPath.getTotalLength();
        gsap.set(mPath, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(mPath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 70%',
            end: 'bottom 80%',
            scrub: 0.35,
          },
        });
      }

      const items = gsap.utils.toArray<HTMLElement>('.timeline-mobile-card');
      items.forEach((item) => {
        gsap.from(item, {
          opacity: 0,
          y: 36,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: item,
            start: 'top 92%',
            once: true,
          },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="act-timeline"
      ref={containerRef}
      aria-label="Act IV: The 2026 Journey"
      className="relative z-10 w-full overflow-hidden bg-gradient-to-b from-transparent via-[#FCE9EE]/52 to-transparent"
    >
      {/* ---------------- DESKTOP PINNED HORIZONTAL GALLERY ---------------- */}
      <div ref={desktopPinRef} className="relative hidden lg:block">
        <div
          ref={trackRef}
          className="relative flex h-svh w-max items-center will-change-transform"
        >
          {/* Continuous champagne-gold SVG journey line */}
          <svg
            aria-hidden="true"
            viewBox="0 0 3900 560"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-y-0 left-0 h-full w-full opacity-80"
          >
            <path
              d={DESKTOP_PATH}
              fill="none"
              stroke="rgba(201, 138, 146, 0.2)"
              strokeWidth="1.2"
            />
            <path
              ref={svgPathRef}
              d={DESKTOP_PATH}
              fill="none"
              stroke="#D4AF37"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>

          {/* Opening Editorial Title Card */}
          <div className="flex h-full w-[44vw] min-w-[460px] shrink-0 flex-col justify-center pl-16 pr-12 xl:pl-24">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-[1px] w-10 bg-gradient-to-r from-[#D4AF37] to-[#C83E59]" />
              <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#A6841F]">
                {timeline.eyebrow}
              </span>
            </div>
            <h2 className="font-serif text-[clamp(3rem,4.8vw,4.75rem)] font-light leading-[1.03] text-[#2B1419]">
              {timeline.heading}
            </h2>
            <p className="mt-6 max-w-md text-[15px] font-light leading-relaxed text-[#5A333B]">
              {timeline.subheading}
            </p>
            <div className="mt-10 flex items-center gap-4 text-[10px] uppercase tracking-[0.26em] text-[#8C646D]">
              <span>Scroll gently through 2026</span>
              <span className="h-[1px] w-16 bg-gradient-to-r from-[#D4AF37] to-[#C83E59]" />
            </div>
          </div>

          {/* Story Spreads */}
          {timeline.chapters.map((chapter, index) => {
            const isElevated = index % 2 === 0;
            const isEng = Boolean(chapter.isEngagement);
            return (
              <article
                key={chapter.id}
                className={`timeline-slide relative flex h-full shrink-0 items-center justify-center px-10 ${
                  isEng ? 'w-[68vw] max-w-[900px] min-w-[660px]' : 'w-[62vw] max-w-[820px] min-w-[600px]'
                }`}
              >
                {/* Warmer blush ambient lighting halo behind Engagement chapter */}
                {isEng && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 top-1/2 h-[72vh] -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(201,138,146,0.22)_0%,rgba(200,162,88,0.16)_38%,transparent_72%)] blur-2xl"
                  />
                )}

                {/* Giant parallax background Roman numeral */}
                <span
                  aria-hidden="true"
                  className={`timeline-roman-parallax pointer-events-none absolute -top-4 left-6 font-serif text-[13rem] font-light leading-none select-none ${
                    isEng ? 'text-[#C83E59]/20' : 'text-[#D4AF37]/13'
                  }`}
                >
                  {chapter.roman}
                </span>

                <div
                  className={`relative z-10 grid w-full grid-cols-12 items-center gap-8 ${
                    isElevated && !isEng ? '-translate-y-4' : isEng ? 'translate-y-0' : 'translate-y-6'
                  }`}
                >
                  {/* Editorial Photo Frame */}
                  <div
                    className={`timeline-photo-parallax ${
                      chapter.aspect === 'landscape' ? 'col-span-7' : 'col-span-6'
                    }`}
                  >
                    <div
                      className={`p-3 pb-7 transition-all ${
                        isEng ? 'engagement-frame relative rounded-sm' : 'editorial-frame'
                      }`}
                    >
                      {isEng && (
                        <div className="mb-3 flex items-center justify-center gap-2 rounded-full border border-[#D4AF37]/55 bg-gradient-to-r from-[#FDF6EC] via-[#FBF0EF] to-[#FDF6EC] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#A6841F]">
                          <EngagementRingIcon className="h-3.5 w-3.5 text-[#D4AF37]" />
                          <span>{chapter.badgeText ?? 'The Day You Said Yes'}</span>
                          <Sparkles className="h-3 w-3 text-[#C83E59]" />
                        </div>
                      )}

                      <ChapterMediaFrame
                        chapter={chapter}
                        className={
                          chapter.aspect === 'landscape' ? 'aspect-[4/3] w-full' : 'aspect-[4/5] w-full'
                        }
                      />

                      <div className="mt-3 flex items-center justify-between px-1 text-[10px] uppercase tracking-[0.2em] text-[#8C646D]">
                        <span className={isEng ? 'font-medium text-[#9E2941]' : ''}>
                          {chapter.season}
                        </span>
                        <span className="font-script text-xl normal-case tracking-normal text-[#A6841F]">
                          {chapter.signature}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Narrative Copy */}
                  <div
                    className={`timeline-copy-parallax ${
                      chapter.aspect === 'landscape' ? 'col-span-5' : 'col-span-6'
                    }`}
                  >
                    {isEng && (
                      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#C83E59]/45 bg-[#FFF5F7]/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.25em] text-[#9E2941]">
                        <EngagementRingIcon className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>November 29, 2026</span>
                      </div>
                    )}

                    <p
                      className={`font-serif text-xl italic ${
                        isEng ? 'text-[#9E2941]' : 'text-[#A6841F]'
                      }`}
                    >
                      {chapter.dateLabel}
                    </p>
                    <h3 className="mt-1 font-serif text-[clamp(2rem,3.1vw,2.9rem)] font-light leading-[1.08] text-[#2B1419]">
                      {chapter.title}
                    </h3>
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C646D]">
                      <MapPin className="h-3 w-3 text-[#C83E59]" strokeWidth={1.6} />
                      <span>{chapter.location}</span>
                    </div>
                    <div className="gold-rule-left my-5 w-28" />
                    <p className="text-[14px] font-light leading-[1.78] text-[#5A333B]">
                      {chapter.caption}
                    </p>
                    <blockquote
                      className={`mt-5 border-l pl-4 font-serif text-lg italic leading-snug text-[#2B1419]/88 ${
                        isEng ? 'border-[#D4AF37]' : 'border-[#C83E59]/75'
                      }`}
                    >
                      {chapter.quote}
                    </blockquote>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Gentle transition tail */}
          <div className="flex h-full w-[28vw] min-w-[280px] shrink-0 flex-col items-start justify-center pl-8 pr-24">
            <span className="font-script text-4xl text-[#C83E59]">
              Next, a few secrets…
            </span>
            <p className="mt-3 max-w-xs text-xs uppercase tracking-[0.24em] text-[#8C646D]">
              Continue scrolling into Act V: 2026 Calendar
            </p>
            <div className="gold-rule-left mt-5 w-28" />
          </div>
        </div>

        {/* Minimalist pinned progress bar */}
        <div className="pointer-events-none absolute inset-x-16 bottom-8 flex items-center justify-between gap-6">
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#8C646D]">
            Girlfriend → Fiancée
          </span>
          <div className="relative h-[1px] max-w-md flex-1 bg-[#2B1419]/15">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#D4AF37] to-[#C83E59] transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-serif text-sm italic text-[#A6841F]">{progressPct}%</span>
        </div>
      </div>

      {/* ---------------- MOBILE & TABLET VERTICAL FLOW ---------------- */}
      <div className="relative px-6 py-24 md:px-12 lg:hidden">
        <div className="mx-auto max-w-2xl">
          <div className="mb-14 text-center">
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#A6841F]">
              {timeline.eyebrow}
            </span>
            <h2 className="mt-3 font-serif text-[clamp(2.5rem,7vw,3.5rem)] font-light leading-tight text-[#2B1419]">
              {timeline.heading}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm font-light leading-relaxed text-[#5A333B]">
              {timeline.subheading}
            </p>
          </div>

          <div className="relative pl-6 sm:pl-10">
            <svg
              aria-hidden="true"
              viewBox="0 0 12 1000"
              preserveAspectRatio="none"
              className="pointer-events-none absolute bottom-0 left-1 top-0 h-full w-3"
            >
              <path
                d="M 6 0 L 6 1000"
                stroke="rgba(201, 138, 146, 0.22)"
                strokeWidth="1.5"
                fill="none"
              />
              <path
                ref={mobileLineRef}
                d="M 6 0 L 6 1000"
                stroke="#D4AF37"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>

            <div className="flex flex-col gap-16">
              {timeline.chapters.map((chapter) => {
                const isEng = Boolean(chapter.isEngagement);
                return (
                  <article key={chapter.id} className="timeline-mobile-card relative">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[25px] top-3 rounded-full border sm:-left-[41px] ${
                        isEng
                          ? 'engagement-day-glow h-3.5 w-3.5 -translate-x-0.5 border-[#D4AF37] bg-[#D4AF37]'
                          : 'h-2.5 w-2.5 border-[#D4AF37] bg-[#FFF5F7]'
                      }`}
                    />

                    {isEng && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-4 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(201,138,146,0.18),rgba(200,162,88,0.12)_50%,transparent_75%)] blur-xl"
                      />
                    )}

                    <div
                      className={`relative p-2.5 pb-6 ${
                        isEng ? 'engagement-frame rounded-sm' : 'editorial-frame'
                      }`}
                    >
                      {isEng && (
                        <div className="mb-2.5 flex items-center justify-center gap-2 rounded-full border border-[#D4AF37]/55 bg-[#FDF6EC] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-[#A6841F]">
                          <EngagementRingIcon className="h-3.5 w-3.5 text-[#D4AF37]" />
                          <span>{chapter.badgeText ?? 'The Day You Said Yes'}</span>
                        </div>
                      )}

                      <ChapterMediaFrame
                        chapter={chapter}
                        className="aspect-[4/3] w-full"
                      />
                      <div className="mt-4 px-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-serif text-base italic ${
                              isEng ? 'font-medium text-[#9E2941]' : 'text-[#A6841F]'
                            }`}
                          >
                            {chapter.dateLabel}
                          </span>
                          <span className="font-script text-xl text-[#A6841F]">
                            {chapter.signature}
                          </span>
                        </div>
                        <h3 className="mt-1 font-serif text-3xl font-light text-[#2B1419]">
                          {chapter.title}
                        </h3>
                        <div className="mt-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-[#8C646D]">
                          <MapPin className="h-3 w-3 text-[#C83E59]" strokeWidth={1.6} />
                          <span>{chapter.location}</span>
                        </div>
                        <p className="mt-4 text-sm font-light leading-relaxed text-[#5A333B]">
                          {chapter.caption}
                        </p>
                        <blockquote
                          className={`mt-4 border-l pl-3.5 font-serif text-base italic text-[#2B1419]/88 ${
                            isEng ? 'border-[#D4AF37]' : 'border-[#C83E59]/75'
                          }`}
                        >
                          {chapter.quote}
                        </blockquote>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
