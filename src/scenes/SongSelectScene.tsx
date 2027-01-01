import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ExternalLink, Heart, Music, Pause, Play } from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { STORY_DATA, type YTMusicTrack } from '../data/storyData';
import {
  extractYouTubeId,
  formatStartTime,
  getYouTubeFallbackThumbnail,
  getYouTubeMusicLink,
  getYouTubeThumbnail,
} from '../utils/youtube';
import { HeartDivider } from '../components/HeartDivider';

interface SongSelectSceneProps {
  onContinue: (e?: React.MouseEvent<HTMLButtonElement>) => void;
  onHeartBurst: (clientX: number, clientY: number) => void;
  isGated?: boolean;
}

const CARD_GRADIENTS = [
  'from-[#C83E59]/25 via-[#F8D8DF]/75 to-[#FFF5F7]',
  'from-[#D4AF37]/25 via-[#FCF1D2]/70 to-[#FFF5F7]',
  'from-[#D98A9C]/28 via-[#F8E2E7]/75 to-[#FFF5F7]',
  'from-[#E9A3B2]/28 via-[#FDE6EC]/75 to-[#FFF5F7]',
  'from-[#C83E59]/20 via-[#F5DEC8]/70 to-[#FFF5F7]',
];

function YouTubeTrackCard({
  song,
  idx,
  isSelected,
  isThisPlaying,
  onSelect,
}: {
  song: YTMusicTrack;
  idx: number;
  isSelected: boolean;
  isThisPlaying: boolean;
  onSelect: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const videoId = extractYouTubeId(song.ytUrl);
  const [thumbSrc, setThumbSrc] = useState<string>(() =>
    videoId ? getYouTubeThumbnail(videoId) : ''
  );
  const [thumbFailed, setThumbFailed] = useState(false);

  useEffect(() => {
    setThumbFailed(false);
    setThumbSrc(videoId ? getYouTubeThumbnail(videoId) : '');
  }, [videoId]);

  const handleThumbError = () => {
    if (videoId && thumbSrc !== getYouTubeFallbackThumbnail(videoId)) {
      setThumbSrc(getYouTubeFallbackThumbnail(videoId));
    } else {
      setThumbFailed(true);
    }
  };

  const startLabel = formatStartTime(song.startTime);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-300 ${
        isSelected
          ? 'song-active-glow border-[#C83E59] bg-[#FFFBFC]'
          : 'border-[#D98A9C]/35 bg-[#FFFBFC]/85 backdrop-blur-sm hover:-translate-y-1 hover:border-[#C83E59]/70 hover:shadow-[0_18px_36px_-18px_rgba(200,62,89,0.28)]'
      }`}
    >
      {/* Clickable Cover Art + Play Overlay */}
      <button
        type="button"
        onClick={onSelect}
        aria-label={isThisPlaying ? `Pause ${song.title}` : `Play ${song.title} by ${song.artist}`}
        className={`relative aspect-square w-full cursor-pointer overflow-hidden rounded-xl bg-gradient-to-br focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C83E59] ${
          CARD_GRADIENTS[idx % CARD_GRADIENTS.length]
        }`}
      >
        {!thumbFailed && thumbSrc ? (
          <img
            src={thumbSrc}
            alt={`${song.title} — ${song.artist}`}
            decoding="async"
            onError={handleThumbError}
            className={`h-full w-full object-cover transition-transform duration-500 ${
              isThisPlaying ? 'scale-105' : 'group-hover:scale-105'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#C83E59]">
            <Music className="h-7 w-7 opacity-75" />
            <span className="font-serif text-sm italic">{song.artist}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#2B1419]/60 via-[#C83E59]/10 to-transparent" />

        {/* Central Play / Pause button */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${
            isSelected ? 'opacity-100' : 'opacity-90 group-hover:opacity-100'
          }`}
        >
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:scale-110 ${
              isThisPlaying
                ? 'border-[#EDD47C] bg-[#C83E59] text-[#FFF5F7]'
                : 'border-[#FFF5F7]/70 bg-[#2B1419]/48 text-[#FFF5F7]'
            }`}
          >
            {isThisPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </span>
        </div>

        {/* Heart Status Pill */}
        <span
          className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition-all ${
            isSelected ? 'bg-[#C83E59] text-[#FFF5F7] shadow-sm' : 'bg-[#FFF5F7]/85 text-[#C83E59]'
          }`}
        >
          <Heart
            className={`h-3.5 w-3.5 ${
              isThisPlaying ? 'heart-pulse fill-current' : isSelected ? 'fill-current' : ''
            }`}
            strokeWidth={1.7}
          />
        </span>

        {/* Chorus start badge if startTime configured */}
        {startLabel && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full border border-[#FFF5F7]/40 bg-[#2B1419]/65 px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.16em] text-[#EDD47C] backdrop-blur-sm">
            From {startLabel}
          </span>
        )}
      </button>

      {/* Metadata */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between px-0.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[10px] font-medium uppercase tracking-[0.2em] text-[#9E2941]">
              {song.artist}
            </span>
            {isThisPlaying && (
              <div className="flex h-2.5 shrink-0 items-end gap-[2px]" aria-hidden="true">
                <span className="eq-bar-1 h-full w-[2px] rounded-full bg-[#C83E59]" />
                <span className="eq-bar-2 h-full w-[2px] rounded-full bg-[#D4AF37]" />
                <span className="eq-bar-3 h-full w-[2px] rounded-full bg-[#C83E59]" />
              </div>
            )}
          </div>
          <h3 className="mt-1 font-serif text-xl font-medium leading-snug text-[#2B1419]">
            {song.title}
          </h3>
          <p className="mt-1 text-[12px] font-light leading-relaxed text-[#8C646D]">
            {song.subtitle}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onSelect}
            className={`text-[10px] font-medium uppercase tracking-[0.2em] ${
              isSelected ? 'text-[#C83E59]' : 'text-[#A6841F] hover:text-[#C83E59]'
            }`}
          >
            {isThisPlaying ? 'Now Playing ♥' : isSelected ? 'Paused · Play' : 'Tap to Play'}
          </button>

          {videoId && (
            <a
              href={getYouTubeMusicLink(videoId)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${song.title} in YouTube Music`}
              className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.16em] text-[#8C646D] transition-colors hover:text-[#C83E59]"
            >
              <span>YT Music</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function SongSelectScene({
  onContinue,
  onHeartBurst,
  isGated = false,
}: SongSelectSceneProps) {
  const { songs, currentIndex, isPlaying, hasChosenSong, embedError, selectSong, togglePlay } =
    useMusic();
  const [nudgeKey, setNudgeKey] = useState(0);
  const [showPickHint, setShowPickHint] = useState(false);

  // If she tries to scroll past Act II before selecting a song & pressing Continue, show a gentle hint
  useEffect(() => {
    if (!isGated) {
      setShowPickHint(false);
      return;
    }

    let lastNudge = 0;
    const onAttemptScroll = () => {
      const now = Date.now();
      if (now - lastNudge < 1200) return;
      lastNudge = now;
      setShowPickHint(true);
      setNudgeKey((k) => k + 1);
    };

    window.addEventListener('wheel', onAttemptScroll, { passive: true });
    window.addEventListener('touchmove', onAttemptScroll, { passive: true });
    return () => {
      window.removeEventListener('wheel', onAttemptScroll);
      window.removeEventListener('touchmove', onAttemptScroll);
    };
  }, [isGated]);

  const handleCardSelect = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    setShowPickHint(false);

    if (hasChosenSong && currentIndex === idx) {
      togglePlay();
    } else {
      selectSong(idx);
    }
  };

  const handleContinueClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isGated && !hasChosenSong) {
      setShowPickHint(true);
      setNudgeKey((k) => k + 1);
      return;
    }
    onContinue(e);
  };

  return (
    <section
      id="act-soundtrack"
      aria-label="Act II: Our Soundtrack"
      className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-transparent via-[#FCE9EE]/50 to-transparent px-6 py-24 md:px-12 md:py-28"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <div className="song-reveal mb-4 inline-flex items-center gap-2 rounded-full border border-[#D98A9C]/45 bg-[#FFFBFC]/80 px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.28em] text-[#9E2941] backdrop-blur-sm">
            <Music className="h-3 w-3 text-[#C83E59]" strokeWidth={1.7} />
            <span>{STORY_DATA.soundtrack.eyebrow}</span>
          </div>

          <h2 className="song-reveal font-serif text-[clamp(2.5rem,5.4vw,4.4rem)] font-light leading-[1.05] text-[#2B1419]">
            {STORY_DATA.soundtrack.heading}
          </h2>

          <p className="song-reveal mt-4 font-serif text-xl italic text-[#C83E59] sm:text-2xl">
            {STORY_DATA.soundtrack.prompt}
          </p>

          <HeartDivider className="song-reveal mt-6" size="md" />
        </div>

        {/* 5 YouTube Music Cards */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {songs.map((song, idx) => {
            const isSelected = hasChosenSong && currentIndex === idx;
            const isThisPlaying = isSelected && isPlaying;
            return (
              <YouTubeTrackCard
                key={song.id}
                song={song}
                idx={idx}
                isSelected={isSelected}
                isThisPlaying={isThisPlaying}
                onSelect={(e) => handleCardSelect(idx, e)}
              />
            );
          })}
        </div>

        {embedError && (
          <p className="mx-auto mt-6 max-w-lg rounded-full border border-[#C83E59]/40 bg-[#FFFBFC]/90 px-4 py-2 text-center text-xs text-[#9E2941]">
            {embedError}
          </p>
        )}

        <div className="mt-12 flex flex-col items-center justify-center gap-3 text-center">
          <div key={nudgeKey} className={`relative inline-flex ${showPickHint ? 'animate-shake' : ''}`}>
            {hasChosenSong && (
              <span
                aria-hidden="true"
                className="cta-halo-ring pointer-events-none absolute inset-0 rounded-full border border-[#D4AF37]/80"
              />
            )}
            <button
              type="button"
              onClick={handleContinueClick}
              aria-disabled={isGated && !hasChosenSong}
              className={`group relative inline-flex items-center gap-3 overflow-hidden rounded-full border px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.26em] transition-all duration-500 ${
                hasChosenSong
                  ? 'cta-inviting cursor-pointer border-[#EDD47C]/85 bg-gradient-to-r from-[#C83E59] via-[#B4324C] to-[#9E2941] text-[#FFF5F7] opacity-100 hover:scale-[1.05] active:scale-[0.97]'
                  : 'cursor-pointer border-[#D98A9C]/55 bg-[#FFFBFC]/75 text-[#8C646D] opacity-80 hover:border-[#C83E59]/70'
              }`}
            >
              {hasChosenSong && (
                <span
                  aria-hidden="true"
                  className="cta-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />
              )}
              <Heart
                className={`relative h-3.5 w-3.5 ${
                  hasChosenSong ? 'fill-[#EDD47C] text-[#EDD47C]' : 'text-[#C83E59]/65'
                }`}
                strokeWidth={1.6}
              />
              <span className="relative">{STORY_DATA.soundtrack.continueLabel}</span>
              <ArrowDown className="relative h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-y-0.5" />
            </button>
          </div>
          <span
            className={`text-[10px] uppercase tracking-[0.22em] transition-colors duration-300 ${
              showPickHint && !hasChosenSong ? 'font-medium text-[#C83E59]' : 'text-[#8C646D]'
            }`}
          >
            {hasChosenSong
              ? 'Tap Continue to unlock the full journey ♥'
              : showPickHint
                ? 'First, pick a song above to set our mood ♥'
                : 'Choose a song above to unlock our story'}
          </span>
        </div>
      </div>
    </section>
  );
}
