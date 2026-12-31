import { Heart } from 'lucide-react';

interface HeartDividerProps {
  className?: string;
  size?: 'sm' | 'md';
}

export function HeartDivider({ className = '', size = 'sm' }: HeartDividerProps) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span
        className={`h-[1px] bg-gradient-to-r from-transparent via-[#D98A9C] to-[#D4AF37] ${
          size === 'md' ? 'w-16 sm:w-24' : 'w-10 sm:w-14'
        }`}
      />
      <Heart
        className={`fill-[#C83E59]/80 text-[#C83E59] ${size === 'md' ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5'}`}
        strokeWidth={1.6}
      />
      <span
        className={`h-[1px] bg-gradient-to-l from-transparent via-[#D98A9C] to-[#D4AF37] ${
          size === 'md' ? 'w-16 sm:w-24' : 'w-10 sm:w-14'
        }`}
      />
    </div>
  );
}

