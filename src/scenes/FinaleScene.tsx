import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw, Sparkles } from 'lucide-react';
import { STORY_DATA } from '../data/storyData';

gsap.registerPlugin(ScrollTrigger);

interface FinaleSceneProps {
  onOpenCelebration: () => void;
  onSparkleBurst: (clientX: number, clientY: number) => void;
  onLaunchWish: () => void;
  onResetCelebration: () => void;
}

export function FinaleScene({
  onOpenCelebration,
  onSparkleBurst,
  onLaunchWish,
  onResetCelebration,
}: FinaleSceneProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const sealRef = useRef<HTMLButtonElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const pocketLetterRef = useRef<HTMLDivElement | null>(null);
  const fullLetterRef = useRef<HTMLDivElement | null>(null);
  const envelopeStageRef = useRef<HTMLDivElement | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const [isOpening, setIsOpening] = useState(false);
  const [isOpened, setIsOpened] = useState(false);

  const { finale, couple } = STORY_DATA;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from('.finale-intro', {
        opacity: 0,
        y: 22,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: section,
          start: 'top 90%',
          once: true,
        },
      });
    }, section);

    return () => {
      ctx.revert();
      tlRef.current?.kill();
    };
  }, []);

  useEffect(() => {
    if (!isOpened || !fullLetterRef.current) return;

    fullLetterRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const ctx = gsap.context(() => {
      gsap.fromTo(
        fullLetterRef.current,
        { opacity: 0, y: 28, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' }
      );

      gsap.from('.letter-stagger', {
        opacity: 0,
        y: 12,
        duration: 0.55,
        stagger: 0.045,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }, fullLetterRef);

    return () => ctx.revert();
  }, [isOpened]);

  const handleBreakSeal = () => {
    if (isOpening || isOpened) return;
    setIsOpening(true);

    if (sealRef.current) {
      const rect = sealRef.current.getBoundingClientRect();
      onSparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setIsOpened(true);
        setIsOpening(false);
        onOpenCelebration();
      },
    });
    tlRef.current = tl;

    if (sealRef.current) {
      tl.to(
        sealRef.current,
        {
          scale: 1.24,
          rotation: -8,
          duration: 0.34,
          ease: 'power2.out',
        },
        0
      ).to(
        sealRef.current,
        {
          scale: 0.4,
          opacity: 0,
          y: -18,
          duration: 0.42,
          ease: 'back.in(1.4)',
        },
        0.3
      );
    }

    if (flapRef.current) {
      tl.to(
        flapRef.current,
        {
          rotateX: 180,
          duration: 0.9,
          ease: 'power3.inOut',
        },
        0.48
      ).set(flapRef.current, { zIndex: 4 }, 0.93);
    }

    if (pocketLetterRef.current) {
      tl.to(
        pocketLetterRef.current,
        {
          yPercent: -52,
          duration: 0.95,
          ease: 'power3.out',
        },
        0.95
      );
    }

    if (envelopeStageRef.current) {
      tl.to(
        envelopeStageRef.current,
        {
          opacity: 0,
          scale: 0.96,
          duration: 0.55,
          ease: 'power2.inOut',
        },
        1.75
      );
    }
  };

  const handleReseal = () => {
    setIsOpened(false);
    setIsOpening(false);
    onResetCelebration();
  };

  return (
    <section
      id="act-finale"
      ref={sectionRef}
      aria-label="Act VI: Midnight Promise"
      className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-transparent via-[#FCE6EC]/62 to-[#F7DCE4]/75 px-6 pb-28 pt-24 md:px-12 md:py-32"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        {/* Heading */}
        <div className="text-center">
          <div className="finale-intro mb-4 flex items-center justify-center gap-3">
            <span className="h-[1px] w-8 bg-[#D4AF37]/75" />
            <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-[#A6841F] md:text-[11px]">
              {finale.eyebrow}
            </span>
            <span className="h-[1px] w-8 bg-[#C83E59]/75" />
          </div>
          <h2 className="finale-intro font-serif text-[clamp(2.5rem,5.4vw,4.6rem)] font-light leading-[1.06] text-[#2B1419]">
            {finale.heading}
          </h2>
          {!isOpened && (
            <p className="finale-intro mx-auto mt-4 max-w-md font-serif text-lg italic text-[#5A333B]">
              {finale.invitation}
            </p>
          )}
        </div>

        {/* ---------------- SEALED ENVELOPE STAGE ---------------- */}
        {!isOpened ? (
          <div
            ref={envelopeStageRef}
            className="finale-intro envelope-stage relative mt-14 flex w-full max-w-[468px] flex-col items-center sm:mt-16"
          >
            {/* Soft warm blush & champagne halo beneath envelope */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-8 h-28 w-4/5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(201,138,146,0.28),rgba(200,162,88,0.2)_55%,transparent_75%)] blur-2xl"
            />

            <div className="relative aspect-[1.52/1] w-full select-none">
              {/* Envelope back lining */}
              <div className="absolute inset-0 z-[1] rounded-[3px] border border-[#D4AF37]/38 bg-[#F0E1DD] shadow-[0_32px_72px_-28px_rgba(35,27,26,0.34)]" />

              {/* Rising inner letter card preview */}
              <div
                ref={pocketLetterRef}
                className="letter-sheet absolute inset-x-5 bottom-4 top-5 z-[6] flex flex-col items-center justify-center rounded-[2px] border border-[#D4AF37]/35 p-6 text-center"
              >
                <span className="text-[9px] uppercase tracking-[0.3em] text-[#A6841F]">
                  {finale.letterDate}
                </span>
                <p className="mt-2 font-script text-3xl text-[#2B1419]">
                  {finale.salutation}
                </p>
                <div className="gold-rule mt-3 w-24" />
              </div>

              {/* Envelope front pocket */}
              <svg
                aria-hidden="true"
                viewBox="0 0 460 302"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-[10] h-full w-full drop-shadow-[0_-4px_12px_rgba(35,27,26,0.06)]"
              >
                <polygon points="0,0 230,162 0,302" fill="#FBF2EE" stroke="#E5D0CA" strokeWidth="1" />
                <polygon points="460,0 230,162 460,302" fill="#F8ECE8" stroke="#E5D0CA" strokeWidth="1" />
                <polygon points="0,302 230,148 460,302" fill="#FDF7F4" stroke="#D4AF37" strokeOpacity="0.32" strokeWidth="1" />
              </svg>

              {/* Engraved handwritten couple monogram */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-4 left-1/2 z-[11] -translate-x-1/2 font-script text-xl tracking-wide text-[#A6841F]/85"
              >
                {couple.displayNames}
              </span>

              {/* Top folding triangular flap */}
              <div
                ref={flapRef}
                className="envelope-flap pointer-events-none absolute inset-x-0 top-0 z-[15] h-[56%] w-full"
              >
                <svg
                  viewBox="0 0 460 170"
                  preserveAspectRatio="none"
                  className="h-full w-full drop-shadow-[0_12px_18px_rgba(35,27,26,0.12)]"
                >
                  <polygon
                    points="0,0 460,0 230,168"
                    fill="#FFFAF7"
                    stroke="#D4AF37"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>

              {/* Sculpted Crimson & Gold Wax Seal Crest: Forever • 2027 */}
              <button
                ref={sealRef}
                type="button"
                onClick={handleBreakSeal}
                disabled={isOpening}
                aria-label="Press the Forever 2027 wax seal to open the midnight letter"
                className="wax-seal-crimson group absolute left-1/2 top-[52%] z-[20] flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center rounded-full text-[#FFF5F7] transition-transform duration-300 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C83E59] focus-visible:ring-offset-4 sm:h-[122px] sm:w-[122px]"
              >
                <span className="relative z-10 font-script text-2xl leading-none sm:text-[26px]">
                  {finale.sealTextTop}
                </span>
                <span className="relative z-10 mt-0.5 font-serif text-[11px] font-medium tracking-[0.22em] opacity-95 sm:text-xs">
                  {finale.sealTextBottom}
                </span>
              </button>
            </div>
          </div>
        ) : (
          /* ---------------- OPENED READING LETTER SHEET ---------------- */
          <div
            ref={fullLetterRef}
            className="letter-sheet relative mt-10 w-full max-w-2xl scroll-mt-20 rounded-sm px-7 py-12 sm:px-14 sm:py-16"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 border border-[#D4AF37]/28"
            />

            <div className="relative z-10">
              <div className="letter-stagger flex items-center justify-between gap-4 border-b border-[#D4AF37]/22 pb-5">
                <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#A6841F]">
                  {finale.letterDate}
                </span>
                <span className="font-script text-xl text-[#C83E59]">
                  {couple.yearLabel}
                </span>
              </div>

              <h3 className="letter-stagger mt-9 font-script text-[2.6rem] leading-tight text-[#2B1419] sm:text-5xl">
                {finale.salutation}
              </h3>

              <div className="mt-6 space-y-5 text-[15px] font-light leading-[1.92] text-[#5A333B]">
                {finale.paragraphs.map((p, idx) => {
                  const isBoldHeading = p.startsWith('**') && p.endsWith('**');
                  if (isBoldHeading) {
                    const headingText = p.slice(2, -2);
                    return (
                      <div key={idx} className="letter-stagger pt-4">
                        <div className="gold-rule-left mb-4 w-20" />
                        <h4 className="font-serif text-2xl font-medium italic leading-snug text-[#9E2941]">
                          {headingText}
                        </h4>
                      </div>
                    );
                  }
                  return (
                    <p key={idx} className="letter-stagger">
                      {p}
                    </p>
                  );
                })}
              </div>

              <p className="letter-stagger mt-9 font-serif text-2xl italic leading-snug text-[#2B1419]">
                {finale.closingLine}
              </p>

              <div className="letter-stagger mt-6">
                <p className="font-serif text-lg italic text-[#8C646D]">
                  {finale.signatureLead}
                </p>
                <p className="font-script text-5xl leading-tight text-[#A6841F]">
                  {finale.signatureName}
                </p>
              </div>

              <div className="letter-stagger mt-11 flex flex-wrap items-center justify-between gap-4 border-t border-[#D4AF37]/22 pt-7">
                <button
                  type="button"
                  onClick={onLaunchWish}
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/80 bg-gradient-to-r from-[#C83E59] to-[#9E2941] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.24em] text-[#FFF5F7] shadow-[0_14px_30px_-12px_rgba(200,62,89,0.5)] transition-all duration-300 hover:scale-[1.03]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#EDD47C]" />
                  <span>{finale.wishButtonLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReseal}
                  className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.22em] text-[#8C646D] transition-colors hover:text-[#2B1419]"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Seal again</span>
                </button>
              </div>

              <p className="letter-stagger mt-6 text-center text-[10px] uppercase tracking-[0.26em] text-[#8C646D]">
                {finale.postscript}
              </p>
            </div>
          </div>
        )}

        {/* Romantic Colophon */}
        <footer className="mt-20 flex flex-col items-center gap-1 text-center">
          <span className="font-script text-3xl text-[#C83E59]">
            {couple.displayNames}
          </span>
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#8C646D]/80">
            Engaged November 29, 2026 · Forever Starts Here
          </span>
        </footer>
      </div>
    </section>
  );
}
