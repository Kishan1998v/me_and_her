/**
 * Extracts an 11-character YouTube video ID from any YouTube or YouTube Music URL,
 * or accepts a raw 11-character ID directly.
 *
 * Supported formats:
 * - https://music.youtube.com/watch?v=450p7goxZqg&si=...
 * - https://www.youtube.com/watch?v=450p7goxZqg
 * - https://youtu.be/450p7goxZqg?t=42
 * - https://www.youtube.com/embed/450p7goxZqg
 * - https://www.youtube.com/shorts/450p7goxZqg
 * - 450p7goxZqg
 */
export function extractYouTubeId(input: string): string | null {
  if (!input) return null;
  const trimmed = input.trim();

  // Raw 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').replace(/^m\./, '');

    if (host === 'youtu.be') {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      return seg && /^[a-zA-Z0-9_-]{11}$/.test(seg) ? seg : null;
    }

    if (host.endsWith('youtube.com')) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }
      const parts = url.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => ['embed', 'shorts', 'live', 'v'].includes(p));
      if (markerIdx >= 0 && parts[markerIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    // Fall back to regex extraction for partial URLs
  }

  const fallback = trimmed.match(/(?:v=|\/embed\/|\/shorts\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return fallback ? fallback[1] : null;
}

/** High-quality thumbnail URL (automatic fallback helper below). */
export function getYouTubeThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

/** Fallback medium-quality thumbnail URL if hqdefault fails to load. */
export function getYouTubeFallbackThumbnail(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}

/** Returns a direct YouTube Music watch link for optional external opening. */
export function getYouTubeMusicLink(videoId: string): string {
  return `https://music.youtube.com/watch?v=${videoId}`;
}

/** Formats optional start time seconds as m:ss (e.g. 68 -> "1:08"). */
export function formatStartTime(seconds?: number): string | null {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

