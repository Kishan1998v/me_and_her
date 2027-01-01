import { useEffect, useState } from 'react';

interface PreloaderProps {
  /** Total time (ms) to hold the beating neon heart before starting the story animation */
  durationMs?: number;
  /** Called right when the fade-out begins so the Prologue intro plays smoothly on reveal */
  onReady: () => void;
}

export function Preloader({ durationMs = 2500, onReady }: PreloaderProps) {
  const [phase, setPhase] = useState<'loading' | 'fading' | 'done'>('loading');

  useEffect(() => {
    const startRevealTimer = window.setTimeout(() => {
      setPhase('fading');
      onReady();
    }, durationMs);

    const unmountTimer = window.setTimeout(() => {
      setPhase('done');
    }, durationMs + 720);

    return () => {
      window.clearTimeout(startRevealTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [durationMs, onReady]);

  if (phase === 'done') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading our 2026 love story"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0B0407] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === 'fading' ? 'pointer-events-none scale-[1.03] opacity-0' : 'opacity-100'
      }`}
    >
      {/* Soft deep neon ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,46,99,0.22)_0%,rgba(200,62,89,0.08)_45%,transparent_72%)] blur-2xl"
      />

      {/* Beating neon heart centerpiece */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        {/* Outward neon pulse ring */}
        <span
          aria-hidden="true"
          className="neon-ring-pulse pointer-events-none absolute h-14 w-14 rounded-full border border-[#FF4B7D]/55"
        />
        <span
          aria-hidden="true"
          className="neon-ring-pulse-delayed pointer-events-none absolute h-14 w-14 rounded-full border border-[#FFD6E0]/30"
        />

        {/* Small crisp neon SVG heart */}
        <svg
          viewBox="0 0 64 64"
          className="neon-heart-beat relative h-12 w-12 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="neonHeartStroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFD6E0" />
              <stop offset="45%" stopColor="#FF4B7D" />
              <stop offset="100%" stopColor="#FF2E63" />
            </linearGradient>
            <filter id="neonHeartGlow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="2.6" result="blur1" />
              <feGaussianBlur stdDeviation="6.5" result="blur2" />
              <feMerge>
                <feMergeNode in="blur2" />
                <feMergeNode in="blur1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d="M32 54.2C32 54.2 9 39.6 9 22.8C9 15.6 14.5 10 21.4 10C25.8 10 29.8 12.4 32 16C34.2 12.4 38.2 10 42.6 10C49.5 10 55 15.6 55 22.8C55 39.6 32 54.2 32 54.2Z"
            fill="rgba(255, 46, 99, 0.16)"
            stroke="url(#neonHeartStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#neonHeartGlow)"
          />
          {/* Tiny bright inner highlight */}
          <path
            d="M32 52C32 52 11 38.2 11 22.8C11 16.7 15.6 12 21.4 12C25.6 12 29.4 14.4 32 18.2C34.6 14.4 38.4 12 42.6 12C48.4 12 53 16.7 53 22.8C53 38.2 32 52 32 52Z"
            fill="none"
            stroke="#FFF0F5"
            strokeOpacity="0.65"
            strokeWidth="0.9"
          />
        </svg>
      </div>

      {/* Subtle loading bar & monogram */}
      <div className="relative mt-6 flex flex-col items-center gap-3">
        <p className="font-script text-2xl tracking-wide text-[#FFD6E0]/90 drop-shadow-[0_0_14px_rgba(255,46,99,0.55)]">
          Kishan &amp; Dipti
        </p>

        <div className="h-[1.5px] w-28 overflow-hidden rounded-full bg-white/10">
          <div
            className="preloader-bar h-full w-full origin-left rounded-full bg-gradient-to-r from-[#FF2E63] via-[#FF85A6] to-[#EDD47C] shadow-[0_0_10px_rgba(255,75,125,0.85)]"
            style={{ animationDuration: `${durationMs}ms` }}
          />
        </div>

        <span className="text-[9px] uppercase tracking-[0.34em] text-[#D98A9C]/75">
          Our 2026
        </span>
      </div>
    </div>
  );
}

