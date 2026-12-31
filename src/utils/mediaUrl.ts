/**
 * Resolves a photo or video path to either your AWS S3 / CDN base URL
 * (`VITE_CDN_BASE_URL`) or local `/memories/...` during development.
 *
 * External URLs (`https://`, `http://`, `data:`) and curated repo assets under
 * `/photos/...` are preserved untouched so they keep loading cleanly on Vercel.
 */
export function getMediaUrl(pathOrFilename: string): string {
  if (!pathOrFilename) return '';

  const trimmed = pathOrFilename.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
    return trimmed;
  }

  // Safely decode first so we never double-encode already-encoded spaces (%20 -> %2520)
  let decoded = trimmed;
  try {
    decoded = decodeURI(trimmed);
  } catch {
    decoded = trimmed;
  }

  // Keep curated committed photos under public/photos/ served directly from app origin
  if (decoded.startsWith('/photos/') || decoded.startsWith('photos/')) {
    return encodeURI(decoded.startsWith('/') ? decoded : `/${decoded}`);
  }

  // Strip leading `/memories/` or `/` to get the clean S3 object subpath
  const cleanPath = decoded.replace(/^\/?memories\//, '').replace(/^\/+/, '');
  const encodedPath = encodeURI(cleanPath);

  const rawBase = (import.meta.env.VITE_CDN_BASE_URL ?? '').trim();
  const baseUrl = rawBase.replace(/\/+$/, '');

  if (baseUrl) {
    return `${baseUrl}/${encodedPath}`;
  }

  return `/memories/${encodedPath}`;
}

