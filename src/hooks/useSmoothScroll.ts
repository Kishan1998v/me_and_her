import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useSmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const velocityRef = useRef(0);

  const [autoGlideEnabled, setAutoGlideEnabled] = useState(false);
  const [autoGlideTemporarilyPaused, setAutoGlideTemporarilyPaused] = useState(false);

  const holdReasonsRef = useRef<Set<string>>(new Set());
  const tempPauseTimerRef = useRef<number | null>(null);
  const glideEnabledRef = useRef(false);
  const tempPausedRef = useRef(false);
  const lockedRef = useRef(false);

  useEffect(() => {
    glideEnabledRef.current = autoGlideEnabled;
  }, [autoGlideEnabled]);

  useEffect(() => {
    tempPausedRef.current = autoGlideTemporarilyPaused;
  }, [autoGlideTemporarilyPaused]);

  const triggerManualPause = useCallback((durationMs = 2500) => {
    if (!glideEnabledRef.current) return;
    setAutoGlideTemporarilyPaused(true);
    tempPausedRef.current = true;
    if (tempPauseTimerRef.current !== null) {
      window.clearTimeout(tempPauseTimerRef.current);
    }
    tempPauseTimerRef.current = window.setTimeout(() => {
      if (holdReasonsRef.current.size === 0) {
        setAutoGlideTemporarilyPaused(false);
        tempPausedRef.current = false;
      }
      tempPauseTimerRef.current = null;
    }, durationMs);
  }, []);

  const setAutoGlideHold = useCallback((reason: string, active: boolean) => {
    if (active) {
      holdReasonsRef.current.add(reason);
      setAutoGlideTemporarilyPaused(true);
      tempPausedRef.current = true;
    } else {
      holdReasonsRef.current.delete(reason);
      if (holdReasonsRef.current.size === 0 && tempPauseTimerRef.current === null) {
        setAutoGlideTemporarilyPaused(false);
        tempPausedRef.current = false;
      }
    }
  }, []);

  const toggleAutoGlide = useCallback(() => {
    setAutoGlideEnabled((prev) => {
      const next = !prev;
      glideEnabledRef.current = next;
      if (next) {
        holdReasonsRef.current.clear();
        if (tempPauseTimerRef.current !== null) {
          window.clearTimeout(tempPauseTimerRef.current);
          tempPauseTimerRef.current = null;
        }
        setAutoGlideTemporarilyPaused(false);
        tempPausedRef.current = false;
      } else {
        setAutoGlideTemporarilyPaused(false);
        tempPausedRef.current = false;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      duration: prefersReduced ? 0.45 : 1.2,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.15,
      smoothWheel: !prefersReduced,
      easing: (t) => 1 - Math.pow(1 - t, 3),
    });

    lenisRef.current = lenis;

    const handleScroll = (e: Lenis) => {
      velocityRef.current = e.velocity;
      ScrollTrigger.update();
    };

    lenis.on('scroll', handleScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Pause Auto-Glide on manual user wheel / touch / keyboard scroll
    const onUserScroll = () => triggerManualPause(2500);
    const onUserKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        triggerManualPause(2500);
      }
    };

    window.addEventListener('wheel', onUserScroll, { passive: true });
    window.addEventListener('touchstart', onUserScroll, { passive: true });
    window.addEventListener('keydown', onUserKey);

    // Gentle romantic Auto-Glide loop (~0.52px / frame synced with Lenis)
    let glideRaf = 0;
    const glideStep = () => {
      if (
        glideEnabledRef.current &&
        !tempPausedRef.current &&
        !lockedRef.current &&
        holdReasonsRef.current.size === 0 &&
        lenisRef.current
      ) {
        const l = lenisRef.current;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        if (l.scroll < maxScroll - 2) {
          l.scrollTo(l.scroll + 0.52, { immediate: true });
          ScrollTrigger.update();
        } else {
          setAutoGlideEnabled(false);
          glideEnabledRef.current = false;
        }
      }
      glideRaf = window.requestAnimationFrame(glideStep);
    };
    glideRaf = window.requestAnimationFrame(glideStep);

    const handleFontsReady = () => {
      ScrollTrigger.refresh();
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(handleFontsReady).catch(() => {});
    }

    return () => {
      window.cancelAnimationFrame(glideRaf);
      if (tempPauseTimerRef.current !== null) window.clearTimeout(tempPauseTimerRef.current);
      window.removeEventListener('wheel', onUserScroll);
      window.removeEventListener('touchstart', onUserScroll);
      window.removeEventListener('keydown', onUserKey);
      lenis.off('scroll', handleScroll);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [triggerManualPause]);

  const scrollToSection = useCallback((target: string | HTMLElement, offset = 0) => {
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {
        offset,
        duration: 1.25,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const lockScroll = useCallback((locked: boolean) => {
    lockedRef.current = locked;
    if (!lenisRef.current) return;
    if (locked) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, []);

  return {
    lenisRef,
    velocityRef,
    scrollToSection,
    lockScroll,
    autoGlideEnabled,
    autoGlideTemporarilyPaused,
    toggleAutoGlide,
    setAutoGlideHold,
    triggerManualPause,
  };
}
