import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowDown, Heart, Send, Sparkles } from 'lucide-react';
import { MONTHLY_STACKS } from '../data/memoriesData';
import { STORY_DATA, type PersonalQuestion } from '../data/storyData';
import type { MemoryItem, MonthlyMemoryStack } from '../types/memory';
import { HeartDivider } from '../components/HeartDivider';
import { MonthSection } from '../components/MonthSection';
import { SpecialDateSection } from '../components/SpecialDateSection';
import { MemoryLightbox } from '../components/MemoryLightbox';
import type { MonthNavOption } from '../components/MonthSwitcher';

interface MomentsSceneProps {
  onHeartBurst: (clientX: number, clientY: number) => void;
  onModalChange?: (isOpen: boolean) => void;
  onAutoGlideHold?: (reason: string, active: boolean) => void;
  onDarkModeChange?: (isDark: boolean) => void;
  onNavigateToSection?: (target: string | HTMLElement, offset?: number) => void;
}

function isSpecialDateItem(item: MemoryItem): boolean {
  const fn = (item.filename ?? '').toUpperCase();
  const match = fn.match(/^IMG_(\d{4})/);
  if (!match) return false;
  const num = Number(match[1]);
  return num >= 2249 && num <= 2299;
}

function fireHeartConfetti(originX = 0.5, originY = 0.55) {
  try {
    const heart = confetti.shapeFromPath({
      path: 'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z',
    });
    confetti({
      particleCount: 26,
      spread: 68,
      origin: { x: originX, y: originY },
      scalar: 1.35,
      shapes: [heart],
      colors: ['#C83E59', '#D98A9C', '#D4AF37', '#F2CCD4', '#EDD47C'],
      zIndex: 90,
    });
  } catch {
    // Canvas burst provides fallback
  }
}

const RUNAWAY_TAUNTS = [
  'Hehe nope! 😝',
  'Nice try, Dipti ji! 🙈',
  'Option not allowed! 😂',
  'Catch me if you can! 💨',
  'Kishan removed this choice 😉',
];

/** Full-viewport romantic interlude section between months */
function QuestionInterlude({
  question,
  onHeartBurst,
  onAutoGlideHold,
}: {
  question: PersonalQuestion;
  onHeartBurst: (x: number, y: number) => void;
  onAutoGlideHold?: (reason: string, active: boolean) => void;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [selectedWrong, setSelectedWrong] = useState<string | null>(null);
  const [freeInput, setFreeInput] = useState('');
  const [answered, setAnswered] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [runawayOffset, setRunawayOffset] = useState({ x: 0, y: 0 });
  const [runawayCount, setRunawayCount] = useState(0);

  const dodgeButton = (btn: HTMLElement, pointerX?: number, pointerY?: number) => {
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // Push directly opposite the cursor position so it genuinely runs away from pointer
    let dirX = pointerX !== undefined ? cx - pointerX : Math.random() - 0.5;
    let dirY = pointerY !== undefined ? cy - pointerY : Math.random() - 0.5;
    const len = Math.hypot(dirX, dirY);
    if (len < 1) {
      dirX = Math.random() > 0.5 ? 1 : -1;
      dirY = Math.random() > 0.5 ? 0.7 : -0.7;
    } else {
      dirX /= len;
      dirY /= len;
    }

    const jumpX = dirX * (105 + Math.random() * 55) + (Math.random() - 0.5) * 70;
    const jumpY = dirY * (60 + Math.random() * 45) + (Math.random() - 0.5) * 45;

    setRunawayOffset((prev) => {
      let nextX = Math.max(-170, Math.min(170, prev.x + jumpX));
      let nextY = Math.max(-95, Math.min(95, prev.y + jumpY));

      // If pinned against an edge, bounce cleanly across to the opposite side
      if (Math.hypot(nextX - prev.x, nextY - prev.y) < 55) {
        nextX = prev.x >= 0 ? -120 - Math.random() * 40 : 120 + Math.random() * 40;
        nextY = prev.y >= 0 ? -65 - Math.random() * 25 : 65 + Math.random() * 25;
      }

      return { x: nextX, y: nextY };
    });
    setRunawayCount((c) => c + 1);
  };

  const reveal = (triggerEl?: HTMLElement | null) => {
    setAnswered(true);
    setSelectedWrong(null);
    const target = triggerEl ?? cardRef.current;
    if (target) {
      const rect = target.getBoundingClientRect();
      fireHeartConfetti(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );
      onHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
  };

  const handleOption = (opt: string, e: React.MouseEvent<HTMLButtonElement>) => {
    if (answered) return;
    if (question.runawayOption && opt === question.runawayOption) {
      e.preventDefault();
      dodgeButton(e.currentTarget, e.clientX, e.clientY);
      return;
    }
    if (!question.correctAnswer || opt === question.correctAnswer) {
      reveal(e.currentTarget);
    } else {
      setSelectedWrong(opt);
      setShakeKey((k) => k + 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answered) return;
    const trimmed = freeInput.trim();
    if (!trimmed) {
      setShakeKey((k) => k + 1);
      return;
    }
    if (
      !question.correctAnswer ||
      trimmed.toLowerCase().includes(question.correctAnswer.toLowerCase())
    ) {
      reveal(cardRef.current);
    } else {
      setSelectedWrong(trimmed);
      setShakeKey((k) => k + 1);
    }
  };

  return (
    <div className="relative z-10 flex min-h-[78svh] w-full items-center justify-center bg-gradient-to-b from-[#FFF5F7] via-[#FCE9EE]/75 to-[#FFF5F7] px-6 py-20 md:px-12">
      <motion.div
        ref={cardRef}
        onMouseEnter={() => onAutoGlideHold?.(`q-${question.id}`, true)}
        onMouseLeave={() => onAutoGlideHold?.(`q-${question.id}`, false)}
        onFocusCapture={() => onAutoGlideHold?.(`q-${question.id}`, true)}
        onBlurCapture={() => onAutoGlideHold?.(`q-${question.id}`, false)}
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="letter-sheet relative w-full max-w-2xl rounded-2xl border border-[#D4AF37]/50 p-8 text-center sm:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(200,62,89,0.16),transparent_70%)]"
        />
        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D98A9C]/55 bg-[#FFF5F7] px-4 py-1 text-[10px] font-medium uppercase tracking-[0.28em] text-[#C83E59]">
            <Heart className="h-3 w-3 fill-[#C83E59]/75" />
            <span>{question.eyebrow}</span>
          </div>

          <h3 className="font-serif text-3xl font-light leading-snug text-[#2B1419] sm:text-4xl">
            {question.question}
          </h3>

          {!answered ? (
            question.mode === 'options' && question.options ? (
              <div
                key={shakeKey}
                className={`mx-auto mt-7 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2 ${
                  selectedWrong ? 'animate-shake' : ''
                }`}
              >
                {question.options.map((opt) => {
                  const isRunaway = question.runawayOption === opt;
                  if (isRunaway) {
                    return (
                      <motion.button
                        key={opt}
                        type="button"
                        animate={{ x: runawayOffset.x, y: runawayOffset.y }}
                        transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                        onPointerEnter={(e) => dodgeButton(e.currentTarget, e.clientX, e.clientY)}
                        onMouseEnter={(e) => dodgeButton(e.currentTarget, e.clientX, e.clientY)}
                        onClick={(e) => handleOption(opt, e)}
                        className="relative z-20 rounded-xl border border-dashed border-[#D98A9C]/70 bg-[#FFF5F7]/75 px-4 py-3 text-left text-[13px] text-[#8C646D] shadow-sm transition-colors hover:border-[#C83E59]/50"
                      >
                        {opt}
                        {runawayCount > 0 && (
                          <span className="ml-2 text-[11px] italic text-[#C83E59]">
                            {RUNAWAY_TAUNTS[(runawayCount - 1) % RUNAWAY_TAUNTS.length]}
                          </span>
                        )}
                      </motion.button>
                    );
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={(e) => handleOption(opt, e)}
                      className={`cursor-pointer rounded-xl border px-4 py-3 text-left text-[13px] transition-all duration-200 ${
                        selectedWrong === opt
                          ? 'border-[#C83E59] bg-[#C83E59]/12 text-[#2B1419]'
                          : 'border-[#D98A9C]/45 bg-[#FFF5F7]/80 text-[#5A333B] hover:-translate-y-0.5 hover:border-[#C83E59] hover:bg-[#FFFBFC] hover:text-[#2B1419] hover:shadow-md'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <form
                key={shakeKey}
                onSubmit={handleSubmit}
                className={`mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row ${
                  selectedWrong ? 'animate-shake' : ''
                }`}
              >
                <input
                  type="text"
                  value={freeInput}
                  onChange={(e) => setFreeInput(e.target.value)}
                  placeholder={question.placeholder ?? 'Write from your heart...'}
                  className="flex-1 rounded-full border border-[#D98A9C]/60 bg-[#FFF5F7]/85 px-5 py-3 text-sm text-[#2B1419] placeholder:text-[#8C646D]/75 focus:border-[#C83E59] focus:outline-none focus:ring-2 focus:ring-[#C83E59]/20"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#C83E59] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFF5F7] transition-all hover:bg-[#9E2941]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Unlock</span>
                </button>
              </form>
            )
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="mx-auto mt-7 max-w-xl rounded-xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#FFF5F7] via-[#FFFBFC] to-[#FCF3DA]/65 p-6"
            >
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#A6841F]">
                <Sparkles className="h-3.5 w-3.5 text-[#C83E59]" />
                Hidden Note Unlocked
              </span>
              <p className="mt-2.5 font-serif text-xl italic leading-relaxed text-[#2B1419]">
                “{question.sweetRevealNote}”
              </p>
              <p className="mt-3 font-script text-3xl text-[#C83E59]">
                — Always yours, {STORY_DATA.couple.partnerA}
              </p>
            </motion.div>
          )}

          {!answered && selectedWrong && (
            <p className="mt-4 font-serif text-base italic text-[#9E2941]">
              {question.wrongHint}
            </p>
          )}
          {!answered && !selectedWrong && runawayCount > 0 && question.runawayOption && (
            <p className="mt-5 font-serif text-base italic text-[#9E2941]">
              {question.wrongHint}
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export function MomentsScene({
  onHeartBurst,
  onModalChange,
  onAutoGlideHold,
  onDarkModeChange,
  onNavigateToSection,
}: MomentsSceneProps) {
  const { moments, personalQuestions } = STORY_DATA;
  const [lightboxState, setLightboxState] = useState<{
    stack: MonthlyMemoryStack;
    initialIndex: number;
  } | null>(null);

  // Refresh ScrollTrigger once images/layout finish settling so pinned distances never overlap
  useEffect(() => {
    const t1 = window.setTimeout(() => ScrollTrigger.refresh(), 350);
    const t2 = window.setTimeout(() => ScrollTrigger.refresh(), 1100);
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('load', onLoad);
    };
  }, []);

  const handleSelectItem = useCallback(
    (stack: MonthlyMemoryStack, itemIndex: number, e: React.MouseEvent<HTMLElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      fireHeartConfetti(
        (rect.left + rect.width / 2) / window.innerWidth,
        (rect.top + rect.height / 2) / window.innerHeight
      );
      onHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      setLightboxState({ stack, initialIndex: itemIndex });
      onModalChange?.(true);
    },
    [onHeartBurst, onModalChange]
  );

  const handleCloseLightbox = useCallback(() => {
    setLightboxState(null);
    onModalChange?.(false);
  }, [onModalChange]);

  // Split IMG_2249–IMG_2299 out of September 2026 into their own Special Date Dark-Mode section right underneath!
  const flowEntries = useMemo(() => {
    const entries: (
      | { kind: 'month'; stack: MonthlyMemoryStack; monthIdx: number }
      | { kind: 'specialDate'; stack: MonthlyMemoryStack }
      | { kind: 'question'; data: PersonalQuestion }
    )[] = [];

    let qIdx = 0;
    MONTHLY_STACKS.forEach((rawStack, i) => {
      if (rawStack.monthKey === '2026-09') {
        const regularItems = rawStack.items.filter((it) => !isSpecialDateItem(it));
        const specialItems = rawStack.items.filter((it) => isSpecialDateItem(it));

        if (regularItems.length > 0) {
          entries.push({
            kind: 'month',
            stack: {
              ...rawStack,
              items: regularItems,
              coverItem: regularItems.find((x) => x.type === 'photo') ?? regularItems[0],
            },
            monthIdx: i,
          });
        }

        if (specialItems.length > 0) {
          entries.push({
            kind: 'specialDate',
            stack: {
              monthKey: '2026-09-special',
              month: 'Sep 14, 2026 · Special Date',
              items: specialItems,
              coverItem: specialItems.find((x) => x.type === 'photo') ?? specialItems[0],
            },
          });
        }
      } else {
        entries.push({ kind: 'month', stack: rawStack, monthIdx: i });
      }

      if (i < MONTHLY_STACKS.length - 1 && qIdx < personalQuestions.length) {
        entries.push({ kind: 'question', data: personalQuestions[qIdx] });
        qIdx += 1;
      }
    });

    while (qIdx < personalQuestions.length) {
      entries.push({ kind: 'question', data: personalQuestions[qIdx] });
      qIdx += 1;
    }

    return entries;
  }, [personalQuestions]);

  const navigateToSectionId = useCallback(
    (elementId: string) => {
      if (onNavigateToSection) {
        onNavigateToSection(`#${elementId}`);
      } else {
        document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [onNavigateToSection]
  );

  // Ordered options list for the bottom-middle MonthSwitcher inside every month section
  const monthNavOptions = useMemo<MonthNavOption[]>(() => {
    const opts: MonthNavOption[] = [];
    flowEntries.forEach((entry) => {
      if (entry.kind === 'month') {
        const short = entry.stack.month.split(' ')[0] ?? entry.stack.month;
        opts.push({
          id: `month-${entry.stack.monthKey}`,
          label: entry.stack.month,
          shortLabel: short,
          count: entry.stack.items.length,
          isEngagement: entry.stack.monthKey === '2026-11',
        });
      } else if (entry.kind === 'specialDate') {
        opts.push({
          id: 'special-date-sep-14',
          label: 'Sep 14 · Special Date',
          shortLabel: 'Sep 14 ✨',
          count: entry.stack.items.length,
          isSpecial: true,
        });
      }
    });
    return opts;
  }, [flowEntries]);

  return (
    <section id="act-moments" aria-label="Act III: Open Monthly Moments" className="relative z-10 w-full">
      {/* Opening Intro Banner */}
      <div className="relative flex min-h-[58svh] w-full flex-col items-center justify-center bg-gradient-to-b from-transparent via-[#FCE9EE]/50 to-[#FFF5F7] px-6 py-24 text-center md:px-12">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D98A9C]/50 bg-[#FFFBFC]/85 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.3em] text-[#9E2941]">
          <Heart className="h-3 w-3 fill-[#C83E59]/75 text-[#C83E59]" />
          <span>{moments.eyebrow}</span>
        </div>
        <h2 className="font-serif text-[clamp(2.6rem,5.4vw,4.6rem)] font-light leading-[1.04] text-[#2B1419]">
          {moments.heading}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm font-light leading-relaxed text-[#5A333B] md:text-[15px]">
          Every month unfolds side-by-side—scroll gently to glide through all of a month’s photos
          &amp; videos before stepping into the next chapter.
        </p>
        <HeartDivider className="mt-6" size="md" />

        {/* Quick month jump chips */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {MONTHLY_STACKS.map((stack) => (
            <button
              key={stack.monthKey}
              type="button"
              onClick={() => navigateToSectionId(`month-${stack.monthKey}`)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D98A9C]/45 bg-[#FFFBFC]/85 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#5A333B] transition-all hover:border-[#C83E59] hover:bg-[#C83E59] hover:text-[#FFF5F7]"
            >
              <span>{stack.month}</span>
              <span className="text-[10px] opacity-70">({stack.items.length})</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigateToSectionId('special-date-sep-14')}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2B1419]/80 bg-[#1B0B11] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-all hover:scale-[1.03] hover:bg-[#2B1419]"
          >
            <Sparkles className="h-3 w-3 text-white" />
            <span>Sep 14 Special Date</span>
          </button>
        </div>

        <div className="mt-8 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.26em] text-[#C83E59]">
          <span>Scroll into {MONTHLY_STACKS[0]?.month ?? '2026'}</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Dedicated 100vh Open Pinned Month Sections + Interleaved Question Interludes */}
      {flowEntries.map((entry) => {
        if (entry.kind === 'question') {
          return (
            <QuestionInterlude
              key={entry.data.id}
              question={entry.data}
              onHeartBurst={onHeartBurst}
              onAutoGlideHold={onAutoGlideHold}
            />
          );
        }
        if (entry.kind === 'specialDate') {
          return (
            <SpecialDateSection
              key={entry.stack.monthKey}
              stack={entry.stack}
              monthNavOptions={monthNavOptions}
              onNavigateMonth={navigateToSectionId}
              onSelectItem={handleSelectItem}
              onHoverHold={(reason, active) => onAutoGlideHold?.(reason, active)}
              onDarkModeChange={onDarkModeChange}
            />
          );
        }
        return (
          <MonthSection
            key={entry.stack.monthKey}
            stack={entry.stack}
            monthIndex={entry.monthIdx}
            monthNavOptions={monthNavOptions}
            onNavigateMonth={navigateToSectionId}
            onSelectItem={handleSelectItem}
            onHoverHold={(reason, active) => onAutoGlideHold?.(reason, active)}
          />
        );
      })}

      {/* Full-Space Dark Lightbox Popup starting at the exact clicked item */}
      <MemoryLightbox
        stack={lightboxState?.stack ?? null}
        initialIndex={lightboxState?.initialIndex ?? 0}
        onClose={handleCloseLightbox}
      />
    </section>
  );
}
