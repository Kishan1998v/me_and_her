import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { StoryCanvas, type StoryAct, type StoryCanvasHandle } from './components/StoryCanvas';
import { CHAPTERS, StoryHud } from './components/StoryHud';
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

  const handleModalChange = useCallback(
    (isOpen: boolean) => {
      lockScroll(isOpen);
      setAutoGlideHold('modal', isOpen);
    },
    [lockScroll, setAutoGlideHold]
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#FFF5F7] text-[#2B1419]">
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

      {/* Persistent top bar + Auto-Glide toggle + floating music mini-player + 7-stage rail */}
      <StoryHud
        activeAct={activeAct}
        onSelectAct={handleSelectAct}
        autoGlideEnabled={autoGlideEnabled}
        autoGlidePaused={autoGlideTemporarilyPaused}
        onToggleAutoGlide={toggleAutoGlide}
        coupleLabel={STORY_DATA.couple.hudTitle}
      />

      {/* 6-Stage Love-Heart Keepsake Storyline */}
      <main className="relative z-10 w-full max-w-full overflow-x-clip">
        <PrologueScene onBegin={() => scrollToSection('#act-soundtrack')} />

        <SongSelectScene
          onContinue={() => scrollToSection('#act-moments')}
          onHeartBurst={handleHeartBurst}
        />

        <MomentsScene
          onHeartBurst={handleHeartBurst}
          onModalChange={handleModalChange}
          onAutoGlideHold={setAutoGlideHold}
          onDarkModeChange={setDarkDateActive}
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
  return (
    <MusicProvider>
      <StoryShell />
    </MusicProvider>
  );
}
