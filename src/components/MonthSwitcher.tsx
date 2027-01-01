import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export interface MonthNavOption {
  id: string;
  label: string;
  shortLabel: string;
  count: number;
  isSpecial?: boolean;
  isEngagement?: boolean;
}

interface MonthSwitcherProps {
  currentId: string;
  options: MonthNavOption[];
  onNavigate: (elementId: string) => void;
  tone?: 'light' | 'dark';
  className?: string;
}

export function MonthSwitcher({
  currentId,
  options,
  onNavigate,
  tone = 'light',
  className = '',
}: MonthSwitcherProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const currentIdx = Math.max(
    0,
    options.findIndex((o) => o.id === currentId)
  );
  const current = options[currentIdx];
  const prev = currentIdx > 0 ? options[currentIdx - 1] : null;
  const next = currentIdx < options.length - 1 ? options[currentIdx + 1] : null;

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  if (!current || options.length <= 1) return null;

  const isDark = tone === 'dark';

  return (
    <div
      ref={wrapperRef}
      className={`pointer-events-auto relative flex items-center justify-center ${className}`}
    >
      {/* Floating upward month picker popover */}
      <div
        role="menu"
        aria-label="Jump to month"
        className={`absolute bottom-full left-1/2 mb-2.5 w-60 -translate-x-1/2 overflow-hidden rounded-2xl border p-1.5 shadow-[0_22px_50px_-18px_rgba(12,4,8,0.45)] backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-2 scale-95 opacity-0'
        } ${
          isDark
            ? 'border-white/20 bg-[#14070C]/94 text-white'
            : 'border-[#D98A9C]/45 bg-[#FFFBFC]/95 text-[#2B1419]'
        }`}
      >
        <div className="max-h-64 overflow-y-auto py-0.5">
          {options.map((opt) => {
            const active = opt.id === currentId;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onNavigate(opt.id);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors duration-200 ${
                  active
                    ? isDark
                      ? 'bg-white/18 font-medium text-white'
                      : 'bg-[#C83E59] font-medium text-[#FFF5F7]'
                    : isDark
                      ? 'text-white/80 hover:bg-white/10 hover:text-white'
                      : 'text-[#5A333B] hover:bg-[#FCE9EE] hover:text-[#2B1419]'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  {opt.isSpecial && <Sparkles className="h-3 w-3 shrink-0" />}
                  <span className="truncate">{opt.label}</span>
                  {opt.isEngagement && <span aria-hidden="true">💍</span>}
                </span>
                <span
                  className={`shrink-0 text-[10px] ${
                    active ? 'opacity-85' : 'opacity-55'
                  }`}
                >
                  {opt.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom-middle pill bar */}
      <div
        className={`flex items-center gap-1 rounded-full border p-1 shadow-[0_12px_32px_-12px_rgba(20,8,12,0.28)] backdrop-blur-md transition-colors duration-300 ${
          isDark
            ? 'border-white/25 bg-black/55 text-white'
            : 'border-[#D98A9C]/55 bg-[#FFFBFC]/90 text-[#2B1419]'
        }`}
      >
        <button
          type="button"
          disabled={!prev}
          onClick={() => prev && onNavigate(prev.id)}
          aria-label={prev ? `Go to ${prev.label}` : 'First month'}
          title={prev ? prev.label : undefined}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 ${
            !prev
              ? 'cursor-not-allowed opacity-30'
              : isDark
                ? 'text-white/85 hover:bg-white/15 hover:text-white'
                : 'text-[#9E2941] hover:bg-[#FCE9EE]'
          }`}
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-haspopup="menu"
          className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-200 ${
            isDark
              ? 'text-white hover:bg-white/12'
              : 'text-[#2B1419] hover:bg-[#FCE9EE]'
          }`}
        >
          <span className="max-w-[140px] truncate">{current.shortLabel}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-300 ${
              open ? 'rotate-180' : ''
            } ${isDark ? 'text-white/75' : 'text-[#C83E59]'}`}
            strokeWidth={1.8}
          />
        </button>

        <button
          type="button"
          disabled={!next}
          onClick={() => next && onNavigate(next.id)}
          aria-label={next ? `Go to ${next.label}` : 'Last month'}
          title={next ? next.label : undefined}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 ${
            !next
              ? 'cursor-not-allowed opacity-30'
              : isDark
                ? 'text-white/85 hover:bg-white/15 hover:text-white'
                : 'text-[#9E2941] hover:bg-[#FCE9EE]'
          }`}
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.8} />
        </button>
      </div>
    </div>
  );
}

