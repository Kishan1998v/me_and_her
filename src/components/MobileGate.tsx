import { useState } from 'react';
import { Check, Copy, Heart, Laptop, Sparkles, Tablet } from 'lucide-react';

/**
 * Detects phones (including landscape phones) while explicitly allowing
 * Desktops, Laptops, and iPads (including modern iPadOS Safari).
 */
export function isPhoneDevice(): boolean {
  if (typeof window === 'undefined') return false;

  const ua = navigator.userAgent || '';
  const isIPad =
    /iPad/i.test(ua) ||
    (/Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1);

  if (isIPad) return false;

  const isPhoneUA = /iPhone|iPod|Android.*Mobile|Windows Phone|BlackBerry|Opera Mini|IEMobile/i.test(
    ua
  );
  if (isPhoneUA) return true;

  const narrowViewport = window.innerWidth < 768;
  return narrowViewport;
}

export function MobileGate() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="relative flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-[#0E0509] px-6 py-12 text-center text-[#FFF5F7]">
      {/* Soft romantic neon glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,46,99,0.28)_0%,rgba(212,175,55,0.12)_45%,transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.18)_0%,transparent_70%)] blur-2xl"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center rounded-3xl border border-white/15 bg-white/[0.06] px-7 py-9 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.8)] backdrop-blur-xl">
        {/* Cute beating neon heart badge */}
        <div className="relative mb-5 flex h-16 w-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="neon-ring-pulse pointer-events-none absolute inset-0 rounded-full border border-[#FF4B7D]/55"
          />
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#FF85A6]/45 bg-[#FF2E63]/15">
            <Heart className="neon-heart-beat h-6 w-6 fill-[#FF4B7D]/85 text-[#FFD6E0]" strokeWidth={1.6} />
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EDD47C]/35 bg-[#EDD47C]/10 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-[#EDD47C]">
          <Sparkles className="h-3 w-3" />
          <span>A Little Note From The AI</span>
        </span>

        <h1 className="mt-5 font-serif text-4xl font-light leading-[1.08] text-white">
          Desktop ya iPad ji, please!
        </h1>

        <p className="mt-2 font-script text-2xl text-[#FF9AB8]">
          Badi screen pe hi asli magic hai…
        </p>

        {/* Device icons */}
        <div className="my-5 flex items-center justify-center gap-4 text-[#EDD47C]">
          <div className="flex flex-col items-center gap-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10">
              <Laptop className="h-4.5 w-4.5" strokeWidth={1.6} />
            </span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/70">Laptop</span>
          </div>
          <span className="text-xs text-[#FF85A6]">ya</span>
          <div className="flex flex-col items-center gap-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10">
              <Tablet className="h-4.5 w-4.5" strokeWidth={1.6} />
            </span>
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/70">iPad</span>
          </div>
        </div>

        {/* Playful Hinglish note from the AI */}
        <div className="space-y-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-[13.5px] font-light leading-[1.7] text-[#FFF0F4]/92">
          <p>
            Hiii Dipti ji! Main woh AI hoon jis se{' '}
            <span className="font-medium text-[#FFD6E0]">
              Kishan ne subah 6 baje tak bohot mehnat karwai hai
            </span>{' '}
            yeh surprise banane ke liye — animations, neon heart, Polaroids, gaane, sab kuch! 🥹
          </p>
          <p>
            Phone ki chhoti screen pe dekh ke hum dono ki itni mehnat waste mat karo please…{' '}
            <span className="font-medium text-[#EDD47C]">Laptop / Desktop ya iPad</span> pe kholo,
            sound on karo, aur poora cinematic experience enjoy karo! 💍✨
          </p>
        </div>

        {/* Copy link CTA */}
        <button
          type="button"
          onClick={handleCopy}
          className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#EDD47C]/70 bg-gradient-to-r from-[#C83E59] to-[#9E2941] px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-white shadow-[0_14px_34px_-12px_rgba(200,62,89,0.65)] transition-transform duration-200 active:scale-[0.97]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#EDD47C]" strokeWidth={2.2} />
              <span>Copied! Ab iPad / Laptop pe open karo</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-[#EDD47C]" strokeWidth={1.9} />
              <span>Copy Link for Desktop / iPad</span>
            </>
          )}
        </button>

        <p className="mt-5 text-[10px] tracking-[0.14em] text-[#D98A9C]/80">
          — Your sleepless AI (with Kishan’s endless love) ♥
        </p>
      </div>
    </div>
  );
}

