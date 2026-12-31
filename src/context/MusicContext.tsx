import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import YouTube, { type YouTubeEvent, type YouTubePlayer, type YouTubeProps } from 'react-youtube';
import { STORY_DATA, type YTMusicTrack } from '../data/storyData';
import { extractYouTubeId } from '../utils/youtube';

interface MusicContextValue {
  songs: YTMusicTrack[];
  currentIndex: number;
  currentSong: YTMusicTrack;
  currentVideoId: string | null;
  isPlaying: boolean;
  hasChosenSong: boolean;
  isPlayerReady: boolean;
  embedError: string | null;
  volume: number;
  isDucked: boolean;
  selectSong: (index: number) => void;
  togglePlay: () => void;
  nextSong: () => void;
  prevSong: () => void;
  setVolume: (vol: number) => void;
  setVideoDucked: (sourceId: string, ducked: boolean) => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const songs = STORY_DATA.songs;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasChosenSong, setHasChosenSong] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [embedError, setEmbedError] = useState<string | null>(null);
  const [volume, setVolumeState] = useState(0.72);
  const [duckSources, setDuckSources] = useState<string[]>([]);

  const playerRef = useRef<YouTubePlayer | null>(null);
  const pendingPlayRef = useRef<{ videoId: string; startSeconds: number } | null>(null);
  const volumeFadeRef = useRef<number | null>(null);
  const displayedVolRef = useRef<number>(72);
  const currentIndexRef = useRef(0);

  const isDucked = duckSources.length > 0;
  const effectiveVolumePct = Math.round((isDucked ? volume * 0.15 : volume) * 100);

  const currentSong = songs[currentIndex] ?? songs[0];
  const currentVideoId = useMemo(() => extractYouTubeId(currentSong.ytUrl), [currentSong.ytUrl]);

  // Keep latest index in ref for YouTube event callbacks
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  // Smooth YouTube player volume ramping (supports smart 15% video ducking)
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isPlayerReady) return;

    if (volumeFadeRef.current !== null) {
      window.cancelAnimationFrame(volumeFadeRef.current);
    }

    const startVol = displayedVolRef.current;
    const targetVol = Math.max(0, Math.min(100, effectiveVolumePct));
    const startTime = performance.now();
    const duration = 380;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(startVol + (targetVol - startVol) * eased);
      displayedVolRef.current = next;
      try {
        player.setVolume(next);
      } catch {
        // Player temporarily transitioning
      }
      if (t < 1) {
        volumeFadeRef.current = window.requestAnimationFrame(tick);
      } else {
        volumeFadeRef.current = null;
      }
    };

    volumeFadeRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (volumeFadeRef.current !== null) {
        window.cancelAnimationFrame(volumeFadeRef.current);
        volumeFadeRef.current = null;
      }
    };
  }, [effectiveVolumePct, isPlayerReady]);

  const loadAndPlay = useCallback(
    (index: number) => {
      const safeIdx = ((index % songs.length) + songs.length) % songs.length;
      const track = songs[safeIdx];
      const videoId = extractYouTubeId(track.ytUrl);

      setCurrentIndex(safeIdx);
      currentIndexRef.current = safeIdx;
      setHasChosenSong(true);
      setEmbedError(null);

      if (!videoId) {
        setEmbedError('Invalid YouTube URL for this track.');
        setIsPlaying(false);
        return;
      }

      const startSeconds = track.startTime && track.startTime > 0 ? track.startTime : 0;
      const player = playerRef.current;

      if (!player || !isPlayerReady) {
        // Queue until the YouTube IFrame Player fires onReady
        pendingPlayRef.current = { videoId, startSeconds };
        setIsPlaying(true);
        return;
      }

      try {
        player.setVolume(Math.max(0, Math.min(100, effectiveVolumePct)));
        displayedVolRef.current = effectiveVolumePct;
        player.loadVideoById({ videoId, startSeconds });
        player.playVideo();
        setIsPlaying(true);
      } catch {
        pendingPlayRef.current = { videoId, startSeconds };
      }
    },
    [effectiveVolumePct, isPlayerReady, songs]
  );

  const selectSong = useCallback(
    (index: number) => {
      loadAndPlay(index);
    },
    [loadAndPlay]
  );

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!hasChosenSong) {
      loadAndPlay(currentIndexRef.current);
      return;
    }

    if (!player || !isPlayerReady) {
      loadAndPlay(currentIndexRef.current);
      return;
    }

    try {
      if (isPlaying) {
        player.pauseVideo();
        setIsPlaying(false);
      } else {
        player.playVideo();
        setIsPlaying(true);
      }
    } catch {
      loadAndPlay(currentIndexRef.current);
    }
  }, [hasChosenSong, isPlayerReady, isPlaying, loadAndPlay]);

  const nextSong = useCallback(() => {
    loadAndPlay(currentIndexRef.current + 1);
  }, [loadAndPlay]);

  const prevSong = useCallback(() => {
    loadAndPlay(currentIndexRef.current - 1);
  }, [loadAndPlay]);

  const setVolume = useCallback((vol: number) => {
    setVolumeState(Math.max(0, Math.min(1, vol)));
  }, []);

  const setVideoDucked = useCallback((sourceId: string, ducked: boolean) => {
    setDuckSources((prev) => {
      if (ducked) {
        return prev.includes(sourceId) ? prev : [...prev, sourceId];
      }
      return prev.filter((id) => id !== sourceId);
    });
  }, []);

  const handleReady = useCallback(
    (event: YouTubeEvent) => {
      const player = event.target;
      playerRef.current = player;
      setIsPlayerReady(true);

      try {
        player.setVolume(Math.max(0, Math.min(100, effectiveVolumePct)));
        displayedVolRef.current = effectiveVolumePct;
      } catch {
        // Ignore
      }

      if (pendingPlayRef.current) {
        const { videoId, startSeconds } = pendingPlayRef.current;
        pendingPlayRef.current = null;
        try {
          player.loadVideoById({ videoId, startSeconds });
          player.playVideo();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    },
    [effectiveVolumePct]
  );

  const handleStateChange = useCallback(
    (event: YouTubeEvent<number>) => {
      // YouTube Player States: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
      if (event.data === 1) {
        setIsPlaying(true);
        setEmbedError(null);
      } else if (event.data === 2) {
        setIsPlaying(false);
      } else if (event.data === 0) {
        // Auto-play next track when finished
        loadAndPlay(currentIndexRef.current + 1);
      }
    },
    [loadAndPlay]
  );

  const handleError = useCallback((event: YouTubeEvent<number>) => {
    // 101 / 150 means the track owner disabled embedded playback
    const code = event.data;
    if (code === 101 || code === 150) {
      setEmbedError('This track blocks embedded play — open it in YouTube Music or swap the link.');
    } else {
      setEmbedError('Could not load this YouTube track right now.');
    }
    setIsPlaying(false);
  }, []);

  const initialVideoId = useMemo(
    () => extractYouTubeId(songs[0]?.ytUrl ?? '') ?? '2Vv-BfVoq4g',
    [songs]
  );

  const ytOpts = useMemo<YouTubeProps['opts']>(
    () => ({
      width: '200',
      height: '200',
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        origin: typeof window !== 'undefined' ? window.location.origin : undefined,
      },
    }),
    []
  );

  const value = useMemo<MusicContextValue>(
    () => ({
      songs,
      currentIndex,
      currentSong,
      currentVideoId,
      isPlaying,
      hasChosenSong,
      isPlayerReady,
      embedError,
      volume,
      isDucked,
      selectSong,
      togglePlay,
      nextSong,
      prevSong,
      setVolume,
      setVideoDucked,
    }),
    [
      songs,
      currentIndex,
      currentSong,
      currentVideoId,
      isPlaying,
      hasChosenSong,
      isPlayerReady,
      embedError,
      volume,
      isDucked,
      selectSong,
      togglePlay,
      nextSong,
      prevSong,
      setVolume,
      setVideoDucked,
    ]
  );

  return (
    <MusicContext.Provider value={value}>
      {children}

      {/* Persistent hidden YouTube IFrame Player (stays alive across all 7 scenes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 z-[-1] h-[1px] w-[1px] overflow-hidden opacity-[0.001]"
      >
        <YouTube
          videoId={initialVideoId}
          opts={ytOpts}
          onReady={handleReady}
          onStateChange={handleStateChange}
          onError={handleError}
        />
      </div>
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used inside <MusicProvider>');
  return ctx;
}
