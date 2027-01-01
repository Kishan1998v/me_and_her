import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { StoryCanvas, type StoryAct, type StoryCanvasHandle } from './components/StoryCanvas';
import { CHAPTERS, StoryHud } from './components/StoryHud';
import { Preloader } from './components/Preloader';
import { MobileGate, isPhoneDevice } from './components/MobileGate';
import { MusicProvider } from './context/MusicContext';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { STORY_DATA } from './data/storyData';
import { PrologueScene } from './scenes/PrologueScene';
import { SongSelectScene } from './scenes/SongSelectScene';
import { MomentsScene } from './scenes/MomentsScene';
import { TimelineScene } from './scenes/TimelineScene';
import { MemoryCalendarScene } from './scenes/MemoryCalendarScene';
import { FinaleScene } from './scenes/FinaleScene';

gsap.registerPlugin(ScrollTrigger);

function StoryShell() {
  const canvasRef = useRef<StoryCanvasHandle | null>(null);
  const {
    velocityRef,
    scrollToSection,
    lockScroll,
    autoGlideEnabled,
    autoGlideTemporarilyPaused,
    toggleAutoGlide,
    setAutoGlideHold,
  } = useSmoothScroll();

  const [activeAct, setActiveAct] = useState<StoryAct>(0);
  const [finaleActive, setFinaleActive] = useState(false);
  const [darkDateActive, setDarkDateActive] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  // Guided 2-step opening: Screen 1 button -> Screen 2 song + Continue -> full free scroll!
  const [gateStep, setGateStep] = useState<'prologue' | 'soundtrack' | 'unlocked'>('prologue');

  // Start cleanly at the top and keep scroll locked during preloader + Screens 1 & 2
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    lockScroll(true);

    // Pre-calculate ScrollTrigger layout while the preloader covers the page
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 1700);

    return () => window.clearTimeout(refreshTimer);
  }, [lockScroll]);

  // Keep scroll locked until BOTH the preloader has lifted AND she passes both intro screens (and no modal is open)
  useEffect(() => {
    const shouldLock = !introReady || gateStep !== 'unlocked' || isModalOpen;
    lockScroll(shouldLock);
    setAutoGlideHold('intro-gate', gateStep !== 'unlocked' || !introReady);
  }, [introReady, gateStep, isModalOpen, lockScroll, setAutoGlideHold]);

  const handlePreloaderReady = useCallback(() => {
    window.scrollTo(0, 0);
    setIntroReady(true);
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      CHAPTERS.forEach((chapter) => {
        const el = document.querySelector<HTMLElement>(chapter.sectionId);
        if (!el) return;

        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => setActiveAct(chapter.act),
          onEnterBack: () => setActiveAct(chapter.act),
        });
      });
    });

    return () => ctx.revert();
  }, []);

  const handleSelectAct = useCallback(
    (act: StoryAct) => {
      const target = CHAPTERS[act]?.sectionId;
      if (target) {
        scrollToSection(target);
      }
    },
    [scrollToSection]
  );

  const handleHeartBurst = useCallback((clientX: number, clientY: number) => {
    canvasRef.current?.triggerSparkleBurst(clientX, clientY);
  }, []);

  const handleOpenCelebration = useCallback(() => {
    setFinaleActive(true);
    canvasRef.current?.startCelebration();
  }, []);

  const handleLaunchWish = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvasRef.current?.launchFirework(w * 0.28, h * 0.24);
    window.setTimeout(() => canvasRef.current?.launchFirework(w * 0.72, h * 0.22), 200);
    window.setTimeout(() => canvasRef.current?.launchFirework(w * 0.5, h * 0.17), 440);
  }, []);

  const handleResetCelebration = useCallback(() => {
    setFinaleActive(false);
  }, []);

  const handleBeginFromPrologue = useCallback(
    (e?: React.MouseEvent<HTMLButtonElement>) => {
      if (e) {
        const rect = e.currentTarget.getBoundingClientRect();
        handleHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
      setGateStep('soundtrack');
      scrollToSection('#act-soundtrack', 0, true);
    },
    [handleHeartBurst, scrollToSection]
  );

  const handleContinueFromSoundtrack = useCallback(
    (e?: React.MouseEvent<HTMLButtonElement>) => {
      if (e) {
        const rect = e.currentTarget.getBoundingClientRect();
        handleHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
      setGateStep('unlocked');
      // Give Lenis/overflow one frame to unlock, then glide smoothly into Moments
      window.requestAnimationFrame(() => {
        scrollToSection('#act-moments', 0, true);
      });
    },
    [handleHeartBurst, scrollToSection]
  );

  const handleModalChange = useCallback(
    (isOpen: boolean) => {
      setIsModalOpen(isOpen);
      setAutoGlideHold('modal', isOpen);
    },
    [setAutoGlideHold]
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#FFF5F7] text-[#2B1419]">
      {/* 2.5s beating neon heart preloader so fonts & layout settle before animations start */}
      <Preloader durationMs={2500} onReady={handlePreloaderReady} />

      {/* Scene-aware Love-Heart HTML5 Canvas backdrop */}
      <StoryCanvas
        ref={canvasRef}
        activeAct={activeAct}
        scrollVelocityRef={velocityRef}
        finaleActive={finaleActive}
        darkMood={darkDateActive}
      />

      {/* Ambient blush vignette & silk-paper grain overlay */}
      <div className="warm-vignette" aria-hidden="true" />
      <div className="paper-grain" aria-hidden="true" />

      {/* Persistent top bar + Auto-Glide toggle + floating music mini-player + 6-stage rail */}
      <StoryHud
        activeAct={activeAct}
        onSelectAct={handleSelectAct}
        autoGlideEnabled={autoGlideEnabled}
        autoGlidePaused={autoGlideTemporarilyPaused}
        onToggleAutoGlide={toggleAutoGlide}
        coupleLabel={STORY_DATA.couple.hudTitle}
        isModalOpen={isModalOpen}
        navLocked={gateStep !== 'unlocked'}
      />

      {/* 6-Stage Love-Heart Keepsake Storyline */}
      <main className="relative z-10 w-full max-w-full overflow-x-clip">
        <PrologueScene
          introReady={introReady}
          isGated={gateStep === 'prologue'}
          onBegin={handleBeginFromPrologue}
        />

        <SongSelectScene
          isGated={gateStep === 'soundtrack'}
          onContinue={handleContinueFromSoundtrack}
          onHeartBurst={handleHeartBurst}
        />

        <MomentsScene
          onHeartBurst={handleHeartBurst}
          onModalChange={handleModalChange}
          onAutoGlideHold={setAutoGlideHold}
          onDarkModeChange={setDarkDateActive}
          onNavigateToSection={scrollToSection}
        />

        <TimelineScene />

        <MemoryCalendarScene onModalChange={handleModalChange} />

        <FinaleScene
          onOpenCelebration={handleOpenCelebration}
          onSparkleBurst={handleHeartBurst}
          onLaunchWish={handleLaunchWish}
          onResetCelebration={handleResetCelebration}
        />
      </main>
    </div>
  );
}

export default function App() {
  const [isPhone, setIsPhone] = useState(() => isPhoneDevice());

  useEffect(() => {
    const onResize = () => setIsPhone(isPhoneDevice());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (isPhone) {
    return <MobileGate />;
  }

  return (
    <MusicProvider>
      <StoryShell />
    </MusicProvider>
  );
}
