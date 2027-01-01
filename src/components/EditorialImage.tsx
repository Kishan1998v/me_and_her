import { useEffect, useRef, useState } from 'react';
import { Heart } from 'lucide-react';
import { getMediaUrl } from '../utils/mediaUrl';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackLabel?: string;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  fetchPriority = 'auto',
  fallbackLabel,
}: EditorialImageProps) {
  const safeSrc = getMediaUrl(src);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [safeSrc]);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#FCEEF1] via-[#F8E0E6] to-[#F4DFCB]/70 ${className}`}
    >
      {!errored && safeSrc ? (
        <img
          ref={imgRef}
          src={safeSrc}
          alt={alt}
          loading={loading}
          decoding="async"
          fetchPriority={fetchPriority}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover transition-opacity duration-300 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-[#C83E59]">
          <Heart className="h-5 w-5 fill-[#C83E59]/25 opacity-80" strokeWidth={1.5} />
          <span className="font-serif text-base italic tracking-wide text-[#5A333B]">
            {fallbackLabel ?? alt}
          </span>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#8C646D]">
            Memory preview unavailable
          </span>
        </div>
      )}

      {!errored && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B1419]/12 via-transparent to-[#C83E59]/6 mix-blend-multiply"
        />
      )}
    </div>
  );
}
