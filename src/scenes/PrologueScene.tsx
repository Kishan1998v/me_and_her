import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Heart } from 'lucide-react';
import { STORY_DATA } from '../data/storyData';
import { HeartDivider } from '../components/HeartDivider';

gsap.registerPlugin(ScrollTrigger);

interface PrologueSceneProps {
  onBegin: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  introReady?: boolean;
  isGated?: boolean;
}

export function PrologueScene({
  onBegin,
  introReady = true,
  isGated = false,
}: PrologueSceneProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const topLineRef = useRef<HTMLSpanElement | null>(null);
  const bottomLineRef = useRef<HTMLSpanElement | null>(null);
  const metaRef = useRef<HTMLDivElement | null>(null);
  const hasPlayedIntroRef = useRef(false);
  const [nudgeKey, setNudgeKey] = useState(0);
  const [showTapHint, setShowTapHint] = useState(false);

  // If she tries to scroll on Screen 1 while gated, playfully nudge the button!
  useEffect(() => {
    if (!introReady || !isGated) {
      setShowTapHint(false);
      return;
    }

    let lastNudge = 0;
    const onAttemptScroll = () => {
      const now = Date.now();
      if (now - lastNudge < 1200) return;
      lastNudge = now;
      setShowTapHint(true);
      setNudgeKey((k) => k + 1);
    };

    window.addEventListener('wheel', onAttemptScroll, { passive: true });
    window.addEventListener('touchmove', onAttemptScroll, { passive: true });
    return () => {
      window.removeEventListener('wheel', onAttemptScroll);
      window.removeEventListener('touchmove', onAttemptScroll);
    };
  }, [introReady, isGated]);

  // Wait until the 2.5s neon heart preloader reveals the page, then play a silky staggered
  // entrance using explicit fromTo() so React's effect cleanup can never cancel start states!
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !introReady || hasPlayedIntroRef.current) return;

    const ctx = gsap.context(() => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      hasPlayedIntroRef.current = true;

      if (prefersReduced) {
        gsap.set('.prologue-reveal, .prologue-meta', { opacity: 1, y: 0, scale: 1 });
        return;
      }

      const introTl = gsap.timeline({
        delay: 0.35,
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          ctx.add(() => {
            const scrubTl = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.55,
                invalidateOnRefresh: true,
              },
            });
            scrubTl
              .to(topLineRef.current, { xPercent: -6, y: -34, opacity: 0, ease: 'none' }, 0)
              .to(bottomLineRef.current, { xPercent: 6, y: 26, opacity: 0, ease: 'none' }, 0)
              .to(metaRef.current, { opacity: 0, y: 22, ease: 'none' }, 0);
          });
        },
      });

      introTl
        .fromTo(
          '.prologue-meta',
          { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, clearProps: 'transform' },
          0
        )
        .fromTo(
          '.prologue-eyebrow',
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.75, clearProps: 'transform' },
          0.08
        )
        .fromTo(
          '.prologue-script',
          { opacity: 0, y: 24, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.95, clearProps: 'transform' },
          0.22
        )
        .fromTo(
          '.prologue-headline-line',
          { opacity: 0, y: 38 },
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            stagger: 0.24,
            clearProps: 'transform',
          },
          0.42
        )
        .fromTo(
          '.prologue-fade',
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.13,
            clearProps: 'transform',
          },
          0.85
        );
    }, section);

    return () => ctx.revert();
  }, [introReady]);

  const { prologue, couple } = STORY_DATA;

  return (
    <section
      id="act-prologue"
      ref={sectionRef}
      aria-label="Act I: Prologue"
      className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center overflow-hidden px-6 pb-20 pt-24 text-center md:px-12"
    >
      {/* Subtle corner registration marks (safely padded from HUD) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-24 hidden justify-between text-[10px] uppercase tracking-[0.26em] text-[#8C646D]/70 md:inset-x-10 md:flex"
      >
        <span className="prologue-meta opacity-0">{couple.monogram}</span>
        <span className="prologue-meta opacity-0">{prologue.dateStamp}</span>
      </div>

      <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center">
        {/* Soft blush & champagne radial glow behind typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 -top-12 bottom-0 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(200,62,89,0.1),rgba(212,175,55,0.06)_48%,transparent_72%)] blur-2xl"
        />

        <div className="prologue-eyebrow prologue-reveal relative mb-5 flex items-center gap-2.5 text-[10px] font-medium uppercase tracking-[0.3em] text-[#9E2941] opacity-0 md:text-[11px]">
          <Heart className="h-3 w-3 fill-[#C83E59]/75 text-[#C83E59]" />
          <span>{prologue.eyebrow}</span>
          <Heart className="h-3 w-3 fill-[#C83E59]/75 text-[#C83E59]" />
        </div>

        <p className="prologue-script prologue-reveal relative mb-4 font-script text-[clamp(2.6rem,5.2vw,4.3rem)] leading-tight text-[#C83E59] opacity-0">
          {couple.displayNames}
        </p>

        {/* Clean, crisp two-line headline — zero overlapping characters in Safari/Chrome! */}
        <h1 className="relative flex w-full flex-col items-center font-serif text-[clamp(2.35rem,5.6vw,4.9rem)] font-light leading-[1.12] tracking-[-0.015em] text-[#2B1419]">
          <span
            ref={topLineRef}
            className="prologue-headline-line prologue-reveal block px-2 pb-1 text-balance opacity-0"
          >
            {prologue.headlineLine1}
          </span>
          <span
            ref={bottomLineRef}
            className="prologue-headline-line prologue-reveal mt-1 block px-2 pb-2 font-normal italic text-gold-foil text-balance opacity-0"
          >
            {prologue.headlineLine2}
          </span>
        </h1>

        <div ref={metaRef} className="relative mt-7 flex flex-col items-center">
          <HeartDivider className="prologue-fade prologue-reveal mb-7 opacity-0" size="md" />

          <p className="prologue-fade prologue-reveal max-w-xl text-sm font-light leading-relaxed text-[#5A333B] opacity-0 md:text-[15px]">
            {prologue.subtitle}
          </p>

          <div className="prologue-fade prologue-reveal mt-9 flex flex-col items-center gap-3 opacity-0">
            <div key={nudgeKey} className={`relative inline-flex ${showTapHint ? 'animate-shake' : ''}`}>
              {/* Soft pulsing halo ring inviting click */}
              <span
                aria-hidden="true"
                className="cta-halo-ring pointer-events-none absolute inset-0 rounded-full border border-[#D4AF37]/80"
              />
              <button
                type="button"
                onClick={(e) => onBegin(e)}
                className="cta-inviting group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full border border-[#EDD47C]/85 bg-gradient-to-r from-[#C83E59] via-[#B4324C] to-[#9E2941] px-9 py-4 text-[11px] font-medium uppercase tracking-[0.26em] text-[#FFF5F7] transition-transform duration-300 hover:scale-[1.06] active:scale-[0.97]"
              >
                {/* Gentle sweeping light shimmer across button */}
                <span
                  aria-hidden="true"
                  className="cta-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />
                <Heart
                  className="relative h-3.5 w-3.5 fill-[#EDD47C] text-[#EDD47C] transition-transform duration-300 group-hover:scale-125"
                  strokeWidth={1.6}
                />
                <span className="relative">{prologue.ctaLabel}</span>
                <ArrowDown className="relative h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
              </button>
            </div>
            <span
              className={`text-[10px] uppercase tracking-[0.22em] transition-colors duration-300 ${
                showTapHint ? 'font-medium text-[#C83E59]' : 'text-[#8C646D]'
              }`}
            >
              {showTapHint
                ? 'Tap the glowing button above to begin ♥'
                : isGated
                  ? 'Tap to step inside our year'
                  : prologue.ctaSubtext}
            </span>
          </div>
        </div>
      </div>

      {!isGated && (
        <div
          aria-hidden="true"
          className="prologue-fade prologue-reveal pointer-events-none absolute bottom-10 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 opacity-0 lg:flex"
        >
          <Heart className="heart-pulse h-3 w-3 fill-[#C83E59]/70 text-[#C83E59]" />
          <div className="relative h-10 w-[1px] overflow-hidden bg-[#2B1419]/15">
            <div className="scroll-drop absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#C83E59] to-[#D4AF37]" />
          </div>
        </div>
      )}
    </section>
  );
}
