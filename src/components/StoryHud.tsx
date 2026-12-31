import { useEffect, useState } from 'react';
import { Heart, Pause, Play, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import type { StoryAct } from './StoryCanvas';
import { useMusic } from '../context/MusicContext';
import { STORY_DATA } from '../data/storyData';

interface StoryHudProps {
  activeAct: StoryAct;
  onSelectAct: (act: StoryAct) => void;
  autoGlideEnabled: boolean;
  autoGlidePaused: boolean;
  onToggleAutoGlide: () => void;
  coupleLabel?: string;
}

const CHAPTERS: { act: StoryAct; numeral: string; title: string; sectionId: string }[] = [
  { act: 0, numeral: 'I', title: 'Prologue', sectionId: '#act-prologue' },
  { act: 1, numeral: 'II', title: 'Our Soundtrack', sectionId: '#act-soundtrack' },
  { act: 2, numeral: 'III', title: 'Moments', sectionId: '#act-moments' },
  { act: 3, numeral: 'IV', title: 'The 2026 Journey', sectionId: '#act-timeline' },
  { act: 4, numeral: 'V', title: '2026 Calendar', sectionId: '#act-calendar' },
  { act: 5, numeral: 'VI', title: 'Midnight Promise', sectionId: '#act-finale' },
];

export { CHAPTERS };

export function StoryHud({
  activeAct,
  onSelectAct,
  autoGlideEnabled,
  autoGlidePaused,
  onToggleAutoGlide,
  coupleLabel = STORY_DATA.couple.hudTitle,
}: StoryHudProps) {
  const current = CHAPTERS[activeAct] ?? CHAPTERS[0];
  const { currentSong, isPlaying, volume, isDucked, togglePlay, nextSong, prevSong, setVolume } =
    useMusic();
  const [playerExpanded, setPlayerExpanded] = useState(false);
  const [scrolledDown, setScrolledDown] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolledDown(window.scrollY > 70);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hideBrand = scrolledDown || activeAct > 0;

  return (
    <>
      {/* Minimalist fixed top bar */}
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-40 flex w-full max-w-[100vw] items-center justify-between gap-2 overflow-hidden px-4 py-3.5 md:px-8 md:py-5">
        <button
          type="button"
          onClick={() => onSelectAct(0)}
          className={`group flex min-w-0 items-center gap-2.5 text-left transition-all duration-500 ease-out focus:outline-none sm:gap-3 ${
            hideBrand
              ? 'pointer-events-none -translate-y-4 opacity-0'
              : 'pointer-events-auto translate-y-0 opacity-100'
          }`}
          aria-label="Return to Prologue"
          aria-hidden={hideBrand}
          tabIndex={hideBrand ? -1 : 0}
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D98A9C]/55 bg-[#FFF5F7]/85 text-[#C83E59] backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
            <Heart className="h-3.5 w-3.5 fill-[#C83E59]/75" strokeWidth={1.6} />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-serif text-[15px] font-medium italic leading-none tracking-wide text-[#2B1419] sm:text-xl md:text-2xl">
              {coupleLabel}
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-[#8C646D] sm:text-[10px]">
              <span className="font-script text-[13px] normal-case tracking-normal text-[#C83E59]">
                {STORY_DATA.couple.displayNames}
              </span>
              <span className="hidden h-0.5 w-0.5 rounded-full bg-[#D4AF37] sm:inline-block" />
              <span className="hidden sm:inline">
                {current.numeral} · {current.title}
              </span>
            </span>
          </div>
        </button>

        {/* Right Controls: Auto-Glide Toggle + Floating Music Mini-Player */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          {/* Auto-Glide Toggle */}
          <button
            type="button"
            onClick={onToggleAutoGlide}
            aria-label={autoGlideEnabled ? 'Turn off Auto-Glide scrolling' : 'Turn on Auto-Glide scrolling'}
            aria-pressed={autoGlideEnabled}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] backdrop-blur-md transition-all duration-300 ${
              autoGlideEnabled
                ? 'border-[#C83E59] bg-gradient-to-r from-[#C83E59] to-[#9E2941] text-[#FFF5F7] shadow-[0_10px_24px_-10px_rgba(200,62,89,0.55)]'
                : 'border-[#D98A9C]/50 bg-[#FFFBFC]/88 text-[#5A333B] hover:border-[#C83E59] hover:text-[#2B1419]'
            }`}
          >
            {autoGlideEnabled ? (
              autoGlidePaused ? (
                <Pause className="h-3 w-3 fill-current" />
              ) : (
                <Heart className="h-3 w-3 heart-pulse fill-[#EDD47C] text-[#EDD47C]" />
              )
            ) : (
              <Play className="h-3 w-3 fill-[#C83E59]/70 text-[#C83E59]" />
            )}
            <span className="hidden sm:inline">
              {autoGlideEnabled ? (autoGlidePaused ? 'Glide Paused' : 'Auto-Glide') : 'Auto-Glide'}
            </span>
          </button>

          {/* Upgraded Floating Mini-Player */}
          <div
            onMouseEnter={() => setPlayerExpanded(true)}
            onMouseLeave={() => setPlayerExpanded(false)}
            className="flex items-center gap-1.5 rounded-full border border-[#D98A9C]/50 bg-[#FFFBFC]/88 px-2 py-1.5 shadow-[0_12px_28px_-14px_rgba(43,20,25,0.22)] backdrop-blur-md transition-all duration-300 sm:gap-2 sm:px-3"
          >
            <button
              type="button"
              onClick={prevSong}
              aria-label="Previous track"
              className="hidden h-7 w-7 items-center justify-center rounded-full text-[#8C646D] transition-colors hover:bg-[#FCE9EE] hover:text-[#C83E59] sm:flex"
            >
              <SkipBack className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-300 ${
                isPlaying
                  ? 'bg-[#C83E59] text-[#FFF5F7] shadow-sm'
                  : 'bg-[#FCE9EE] text-[#C83E59] hover:bg-[#C83E59] hover:text-[#FFF5F7]'
              }`}
            >
              {isPlaying ? (
                <Pause className="h-3 w-3 fill-current" />
              ) : (
                <Play className="ml-0.5 h-3 w-3 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={nextSong}
              aria-label="Next track"
              className="hidden h-7 w-7 items-center justify-center rounded-full text-[#8C646D] transition-colors hover:bg-[#FCE9EE] hover:text-[#C83E59] sm:flex"
            >
              <SkipForward className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>

            <div className="flex items-center gap-2 pl-0.5 pr-1">
              {isPlaying ? (
                <div className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span className="eq-bar-1 h-full w-[2px] rounded-full bg-[#C83E59]" />
                  <span className="eq-bar-2 h-full w-[2px] rounded-full bg-[#D4AF37]" />
                  <span className="eq-bar-3 h-full w-[2px] rounded-full bg-[#C83E59]" />
                  <span className="eq-bar-4 h-full w-[2px] rounded-full bg-[#D98A9C]" />
                </div>
              ) : (
                <Heart className="h-3 w-3 text-[#D98A9C]" strokeWidth={1.7} />
              )}
              <div className="hidden max-w-[116px] flex-col md:flex">
                <span className="truncate font-serif text-[13px] font-medium leading-none text-[#2B1419]">
                  {currentSong.title}
                </span>
                <span className="mt-0.5 text-[8px] uppercase tracking-[0.2em] text-[#8C646D]">
                  {isDucked ? 'Soft · Video Audio' : isPlaying ? currentSong.artist : 'Paused'}
                </span>
              </div>
            </div>

            <div
              className={`hidden items-center gap-1.5 overflow-hidden transition-all duration-300 lg:flex ${
                playerExpanded ? 'w-24 pr-1 opacity-100' : 'w-0 opacity-0'
              }`}
            >
              <Volume2 className="h-3 w-3 shrink-0 text-[#8C646D]" strokeWidth={1.6} />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Music volume"
                className="love-slider w-16"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Desktop 7-stage vertical Roman-numeral chapter rail */}
      <nav
        aria-label="Story chapters"
        className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end md:right-7 lg:flex"
      >
        <div className="relative flex flex-col items-center gap-3.5 py-1">
          <div
            aria-hidden="true"
            className="absolute inset-y-2 right-[13px] w-[1px] bg-[#2B1419]/12"
          />
          <div
            aria-hidden="true"
            className="absolute right-[13px] top-2 w-[1px] bg-gradient-to-b from-[#C83E59] via-[#D98A9C] to-[#D4AF37] transition-all duration-500 ease-out"
            style={{
              height:
                activeAct === 0
                  ? '0px'
                  : `calc(${(activeAct / (CHAPTERS.length - 1)) * 100}% - 10px)`,
              maxHeight: 'calc(100% - 16px)',
            }}
          />

          {CHAPTERS.map((chapter) => {
            const isActive = activeAct === chapter.act;
            return (
              <button
                key={chapter.numeral}
                type="button"
                onClick={() => onSelectAct(chapter.act)}
                className="group relative flex items-center gap-2.5 focus:outline-none"
                aria-label={`Jump to Act ${chapter.numeral}: ${chapter.title}`}
                aria-current={isActive ? 'step' : undefined}
              >
                <span
                  className={`pointer-events-none text-[9px] uppercase tracking-[0.22em] transition-all duration-200 ${
                    isActive
                      ? 'translate-x-0 font-medium text-[#C83E59] opacity-100'
                      : 'translate-x-2 text-[#8C646D] opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                  }`}
                >
                  {chapter.title}
                </span>
                <span
                  className={`relative flex h-7 w-7 items-center justify-center rounded-full border font-serif text-[11px] tracking-wider transition-all duration-300 ${
                    isActive
                      ? 'scale-110 border-[#C83E59] bg-[#C83E59] text-[#FFF5F7] shadow-[0_0_0_4px_rgba(200,62,89,0.16)]'
                      : 'border-transparent bg-[#FFF5F7]/70 text-[#8C646D] hover:border-[#D98A9C] hover:text-[#2B1419]'
                  }`}
                >
                  {isActive ? (
                    <Heart className="h-3 w-3 fill-[#EDD47C] text-[#EDD47C]" strokeWidth={1.6} />
                  ) : (
                    chapter.numeral
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile bottom floating 7-stage Roman numeral pill */}
      <nav
        aria-label="Story chapters"
        className="fixed bottom-3.5 left-1/2 z-40 flex max-w-[95vw] -translate-x-1/2 items-center gap-0.5 rounded-full border border-[#D98A9C]/45 bg-[#FFFBFC]/90 px-2 py-1.5 backdrop-blur-md shadow-[0_10px_28px_-12px_rgba(43,20,25,0.22)] lg:hidden"
      >
        {CHAPTERS.map((chapter) => {
          const isActive = activeAct === chapter.act;
          return (
            <button
              key={chapter.numeral}
              type="button"
              onClick={() => onSelectAct(chapter.act)}
              aria-label={`Jump to Act ${chapter.numeral}: ${chapter.title}`}
              className={`flex h-7 min-w-[30px] items-center justify-center rounded-full px-1.5 font-serif text-[11px] tracking-wider transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-[#C83E59] to-[#D4AF37] text-[#FFF5F7] shadow-sm'
                  : 'text-[#8C646D] hover:text-[#2B1419]'
              }`}
            >
              {isActive ? <Heart className="h-2.5 w-2.5 fill-current" /> : chapter.numeral}
            </button>
          );
        })}
      </nav>
    </>
  );
}
