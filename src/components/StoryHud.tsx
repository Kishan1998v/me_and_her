import { useEffect, useRef, useState } from 'react';
import { Heart, Music, Pause, Play, SkipBack, SkipForward, Volume2, X } from 'lucide-react';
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
  isModalOpen?: boolean;
  navLocked?: boolean;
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
  isModalOpen = false,
  navLocked = false,
}: StoryHudProps) {
  const current = CHAPTERS[activeAct] ?? CHAPTERS[0];
  const { currentSong, isPlaying, volume, isDucked, togglePlay, nextSong, prevSong, setVolume } =
    useMusic();
  const [glideHovered, setGlideHovered] = useState(false);
  const [playerHovered, setPlayerHovered] = useState(false);
  const [playerPinned, setPlayerPinned] = useState(false);
  const [scrolledDown, setScrolledDown] = useState(false);

  const glideLeaveTimerRef = useRef<number | null>(null);
  const playerLeaveTimerRef = useRef<number | null>(null);

  const playerExpanded = playerHovered || playerPinned;

  const openGlide = () => {
    if (glideLeaveTimerRef.current !== null) {
      window.clearTimeout(glideLeaveTimerRef.current);
      glideLeaveTimerRef.current = null;
    }
    setGlideHovered(true);
  };

  const closeGlide = () => {
    if (glideLeaveTimerRef.current !== null) window.clearTimeout(glideLeaveTimerRef.current);
    glideLeaveTimerRef.current = window.setTimeout(() => {
      setGlideHovered(false);
      glideLeaveTimerRef.current = null;
    }, 180);
  };

  const openPlayer = () => {
    if (playerLeaveTimerRef.current !== null) {
      window.clearTimeout(playerLeaveTimerRef.current);
      playerLeaveTimerRef.current = null;
    }
    setPlayerHovered(true);
  };

  const closePlayer = () => {
    if (playerLeaveTimerRef.current !== null) window.clearTimeout(playerLeaveTimerRef.current);
    playerLeaveTimerRef.current = window.setTimeout(() => {
      setPlayerHovered(false);
      playerLeaveTimerRef.current = null;
    }, 220);
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolledDown(window.scrollY > 70);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (glideLeaveTimerRef.current !== null) window.clearTimeout(glideLeaveTimerRef.current);
      if (playerLeaveTimerRef.current !== null) window.clearTimeout(playerLeaveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      setPlayerHovered(false);
      setPlayerPinned(false);
      setGlideHovered(false);
    }
  }, [isModalOpen]);

  const hideBrand = scrolledDown || activeAct > 0 || isModalOpen;
  const hideNav = isModalOpen || navLocked;

  return (
    <>
      {/* Minimalist fixed top bar */}
      <header
        aria-hidden={isModalOpen || undefined}
        className={`pointer-events-none fixed left-0 right-0 top-0 z-40 flex w-full max-w-[100vw] items-start justify-between gap-2 px-4 py-3.5 transition-opacity duration-500 ease-out md:px-8 md:py-5 ${
          isModalOpen ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectAct(0)}
          className={`group flex min-w-0 items-center gap-2.5 text-left transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none sm:gap-3 ${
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

        {/* Right Controls: 2 calm circles that smoothly unfurl via CSS grid-template-columns (zero snap!) */}
        <div
          className={`flex shrink-0 items-center gap-2.5 transition-opacity duration-500 ${
            hideNav ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'
          }`}
        >
          {/* Circle 1: Auto-Glide Toggle */}
          <button
            type="button"
            onClick={onToggleAutoGlide}
            onMouseEnter={openGlide}
            onMouseLeave={closeGlide}
            onFocus={openGlide}
            onBlur={closeGlide}
            aria-label={
              autoGlideEnabled
                ? 'Turn off Auto-Glide scrolling'
                : 'Turn on Auto-Glide scrolling'
            }
            aria-pressed={autoGlideEnabled}
            className={`flex h-10 items-center rounded-full border p-[2px] backdrop-blur-md transition-[border-color,background-color,box-shadow,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              autoGlideEnabled
                ? 'border-[#C83E59] bg-gradient-to-r from-[#C83E59] to-[#9E2941] text-[#FFF5F7] shadow-[0_10px_24px_-10px_rgba(200,62,89,0.55)]'
                : 'border-[#D98A9C]/55 bg-[#FFFBFC]/92 text-[#5A333B] shadow-[0_8px_22px_-12px_rgba(43,20,25,0.2)] hover:border-[#C83E59] hover:text-[#2B1419]'
            }`}
          >
            {/* Silky grid-column width expansion — zero layout snap */}
            <span
              className="grid overflow-hidden transition-[grid-template-columns,opacity] duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                gridTemplateColumns: glideHovered ? '1fr' : '0fr',
                opacity: glideHovered ? 1 : 0,
              }}
            >
              <span
                className={`overflow-hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.18em] transition-transform duration-[620ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  glideHovered ? 'translate-x-0 pl-3 pr-1.5' : 'translate-x-2 pl-0 pr-0'
                }`}
              >
                {autoGlideEnabled
                  ? autoGlidePaused
                    ? 'Glide Paused'
                    : 'Auto-Glide'
                  : 'Auto-Glide'}
              </span>
            </span>

            {/* Anchor circle icon — never shifts */}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full">
              {autoGlideEnabled ? (
                autoGlidePaused ? (
                  <Pause className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Heart className="h-3.5 w-3.5 heart-pulse fill-[#EDD47C] text-[#EDD47C]" />
                )
              ) : (
                <Play className="ml-0.5 h-3.5 w-3.5 fill-[#C83E59]/75 text-[#C83E59]" />
              )}
            </span>
          </button>

          {/* Circle 2: Music Player (smooth slow grid-template-columns expansion) */}
          <div
            onMouseEnter={openPlayer}
            onMouseLeave={closePlayer}
            className={`relative flex h-10 items-center rounded-full border bg-[#FFFBFC]/92 p-[2px] shadow-[0_10px_28px_-12px_rgba(43,20,25,0.24)] backdrop-blur-md transition-[border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isPlaying
                ? 'border-[#C83E59]/65'
                : 'border-[#D98A9C]/55 hover:border-[#C83E59]'
            }`}
          >
            {/* Expanding Controls Tray */}
            <div
              className="grid overflow-hidden transition-[grid-template-columns,opacity] duration-[680ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                gridTemplateColumns: playerExpanded ? '1fr' : '0fr',
                opacity: playerExpanded ? 1 : 0,
              }}
            >
              <div
                className={`flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap transition-transform duration-[680ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  playerExpanded
                    ? 'pointer-events-auto translate-x-0 pl-2 pr-1.5'
                    : 'pointer-events-none translate-x-3 pl-0 pr-0'
                }`}
              >
                <button
                  type="button"
                  onClick={prevSong}
                  aria-label="Previous track"
                  tabIndex={playerExpanded ? 0 : -1}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#8C646D] transition-colors hover:bg-[#FCE9EE] hover:text-[#C83E59]"
                >
                  <SkipBack className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause music' : 'Play music'}
                  tabIndex={playerExpanded ? 0 : -1}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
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
                  tabIndex={playerExpanded ? 0 : -1}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#8C646D] transition-colors hover:bg-[#FCE9EE] hover:text-[#C83E59]"
                >
                  <SkipForward className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>

                <div className="hidden max-w-[116px] shrink-0 flex-col pl-1 sm:flex">
                  <span className="truncate font-serif text-[13px] font-medium leading-none text-[#2B1419]">
                    {currentSong.title}
                  </span>
                  <span className="mt-0.5 truncate text-[8px] uppercase tracking-[0.2em] text-[#8C646D]">
                    {isDucked ? 'Soft · Video' : isPlaying ? currentSong.artist : 'Paused'}
                  </span>
                </div>

                <div className="hidden shrink-0 items-center gap-1.5 pl-1.5 lg:flex">
                  <Volume2 className="h-3 w-3 shrink-0 text-[#8C646D]" strokeWidth={1.6} />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    tabIndex={playerExpanded ? 0 : -1}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    aria-label="Music volume"
                    className="love-slider w-16"
                  />
                </div>

                {/* Collapse X button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlayerPinned(false);
                    setPlayerHovered(false);
                  }}
                  tabIndex={playerExpanded ? 0 : -1}
                  aria-label="Collapse music player"
                  className="ml-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#8C646D] transition-colors hover:bg-[#FCE9EE] hover:text-[#2B1419]"
                >
                  <X className="h-3 w-3" strokeWidth={1.9} />
                </button>
              </div>
            </div>

            {/* Anchor Music Circle Icon (always fixed cleanly on the right) */}
            <button
              type="button"
              onClick={() => setPlayerPinned((prev) => !prev)}
              aria-label={playerExpanded ? 'Collapse music controls' : 'Expand music controls'}
              aria-expanded={playerExpanded}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                isPlaying
                  ? 'bg-[#C83E59] text-[#FFF5F7]'
                  : 'text-[#C83E59] hover:bg-[#FCE9EE]'
              }`}
            >
              {isPlaying && !playerExpanded ? (
                <div className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span className="eq-bar-1 h-full w-[2px] rounded-full bg-[#FFF5F7]" />
                  <span className="eq-bar-2 h-full w-[2px] rounded-full bg-[#EDD47C]" />
                  <span className="eq-bar-3 h-full w-[2px] rounded-full bg-[#FFF5F7]" />
                </div>
              ) : (
                <Music className="h-3.5 w-3.5" strokeWidth={1.8} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Desktop 6-stage vertical Roman-numeral chapter rail (hidden when lightbox or intro gate is active) */}
      <nav
        aria-label="Story chapters"
        aria-hidden={hideNav || undefined}
        className={`fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:right-7 lg:flex ${
          hideNav ? 'pointer-events-none translate-x-6 opacity-0' : 'opacity-100'
        }`}
      >
        <div className="relative flex flex-col items-center gap-3.5 py-1">
          <div
            aria-hidden="true"
            className="absolute inset-y-2 right-[13.5px] w-[1px] bg-[#2B1419]/12"
          />
          <div
            aria-hidden="true"
            className="absolute right-[13.5px] top-2 w-[1px] bg-gradient-to-b from-[#C83E59] via-[#D98A9C] to-[#D4AF37] transition-all duration-500 ease-out"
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
                tabIndex={isModalOpen ? -1 : 0}
                className="group relative flex h-7 w-7 items-center justify-center focus:outline-none"
                aria-label={`Jump to Act ${chapter.numeral}: ${chapter.title}`}
                aria-current={isActive ? 'step' : undefined}
              >
                <span
                  className={`pointer-events-none absolute right-9 whitespace-nowrap rounded-full px-2 py-0.5 text-[9px] uppercase tracking-[0.22em] transition-all duration-300 ease-out ${
                    isActive
                      ? 'translate-x-0 bg-[#FFF5F7]/75 font-medium text-[#C83E59] opacity-100 backdrop-blur-sm'
                      : 'translate-x-2 text-[#8C646D] opacity-0 group-hover:translate-x-0 group-hover:bg-[#FFF5F7]/75 group-hover:opacity-100 group-hover:backdrop-blur-sm'
                  }`}
                >
                  {chapter.title}
                </span>
                <span
                  className={`relative flex h-7 w-7 items-center justify-center rounded-full border font-serif text-[11px] tracking-wider transition-all duration-300 ${
                    isActive
                      ? 'scale-110 border-[#C83E59] bg-[#C83E59] text-[#FFF5F7] shadow-[0_0_0_4px_rgba(200,62,89,0.16)]'
                      : 'border-transparent bg-[#FFF5F7]/80 text-[#8C646D] hover:border-[#D98A9C] hover:text-[#2B1419]'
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

      {/* Mobile bottom floating 6-stage Roman numeral pill (hidden when lightbox or intro gate is active) */}
      <nav
        aria-label="Story chapters"
        aria-hidden={hideNav || undefined}
        className={`fixed bottom-3.5 left-1/2 z-40 flex max-w-[95vw] -translate-x-1/2 items-center gap-0.5 rounded-full border border-[#D98A9C]/45 bg-[#FFFBFC]/90 px-2 py-1.5 backdrop-blur-md shadow-[0_10px_28px_-12px_rgba(43,20,25,0.22)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          hideNav ? 'pointer-events-none translate-y-6 opacity-0' : 'opacity-100'
        }`}
      >
        {CHAPTERS.map((chapter) => {
          const isActive = activeAct === chapter.act;
          return (
            <button
              key={chapter.numeral}
              type="button"
              onClick={() => onSelectAct(chapter.act)}
              tabIndex={isModalOpen ? -1 : 0}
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
