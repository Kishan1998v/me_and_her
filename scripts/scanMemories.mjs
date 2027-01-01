import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import exifr from 'exifr';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const MEMORIES_DIR = path.join(ROOT, 'public', 'memories');
const CONVERTED_DIR = path.join(MEMORIES_DIR, 'converted');
const OUTPUT_FILE = path.join(ROOT, 'src', 'data', 'memoriesManifest.json');

const PHOTO_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const HEIC_EXTS = new Set(['.heic', '.heif']);
const VIDEO_EXTS = new Set(['.mp4', '.mov', '.webm']);

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDateFields(date) {
  const year = date.getFullYear();
  const monthIdx = date.getMonth();
  const day = date.getDate();

  const month = `${FULL_MONTHS[monthIdx]} ${year}`;
  const monthKey = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  const dateLabel = `${SHORT_MONTHS[monthIdx]} ${day}, ${year}`;

  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const timeLabel = `${hours}:${minutes} ${ampm}`;

  return { month, monthKey, dateLabel, timeLabel, isoDate: date.toISOString() };
}

function parseSipsDate(raw) {
  const m = raw.match(/creation:\s*(\d{4}):(\d{2}):(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/);
  if (!m) return null;
  const [, y, mo, d, hh, mm, ss] = m;
  const dt = new Date(Number(y), Number(mo) - 1, Number(d), Number(hh), Number(mm), Number(ss));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function parseDateFromFilename(filename) {
  const name = path.basename(filename, path.extname(filename));

  // IMG_20261129_194512 / VID_20261129_194512 / PXL_20261129_194512
  const compact = name.match(
    /(?:^|[^0-9])(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])[_-]?([01]\d|2[0-3])([0-5]\d)([0-5]\d)(?:[^0-9]|$)/
  );
  if (compact) {
    const [, y, m, d, hh, mm, ss] = compact;
    const dt = new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss));
    if (!Number.isNaN(dt.getTime())) return dt;
  }

  // WhatsApp Image 2026-11-29 at 8.00.00 PM
  const waTime = name.match(
    /(20\d{2})[-_.](0[1-9]|1[0-2])[-_.](0[1-9]|[12]\d|3[01])\s+at\s+(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?\s*(AM|PM)?/i
  );
  if (waTime) {
    const [, y, m, d, hStr, minStr, secStr = '0', mer] = waTime;
    let h = Number(hStr);
    if (mer) {
      const upper = mer.toUpperCase();
      if (upper === 'PM' && h < 12) h += 12;
      if (upper === 'AM' && h === 12) h = 0;
    }
    const dt = new Date(Number(y), Number(m) - 1, Number(d), h, Number(minStr), Number(secStr));
    if (!Number.isNaN(dt.getTime())) return dt;
  }

  // 2026-11-29_19-45-12
  const dashed = name.match(
    /(20\d{2})[-_.](0[1-9]|1[0-2])[-_.](0[1-9]|[12]\d|3[01])[\s_-]+([01]\d|2[0-3])[-_.]([0-5]\d)(?:[-_.]([0-5]\d))?/
  );
  if (dashed) {
    const [, y, m, d, hh, mm, ss = '0'] = dashed;
    const dt = new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss));
    if (!Number.isNaN(dt.getTime())) return dt;
  }

  // Date-only 2026-11-29 / IMG-20261129-WA0004
  const dateOnly = name.match(
    /(?:^|[^0-9])(20\d{2})[-_]?(0[1-9]|1[0-2])[-_]?(0[1-9]|[12]\d|3[01])(?:[^0-9]|$)/
  );
  if (dateOnly) {
    const [, y, m, d] = dateOnly;
    const dt = new Date(Number(y), Number(m) - 1, Number(d), 18, 0, 0);
    if (!Number.isNaN(dt.getTime())) return dt;
  }

  return null;
}

async function tryGetMacCreationDate(fullPath, type) {
  if (process.platform !== 'darwin') return null;
  try {
    if (type === 'photo') {
      const { stdout } = await execFileAsync('sips', ['-g', 'creation', fullPath], { timeout: 6000 });
      const parsed = parseSipsDate(stdout);
      if (parsed) return parsed;
    }
    const { stdout } = await execFileAsync('mdls', ['-raw', '-name', 'kMDItemContentCreationDate', fullPath], {
      timeout: 6000,
    });
    const clean = stdout.trim();
    if (clean && clean !== '(null)') {
      const parsed = new Date(clean.replace(' ', 'T').replace(' +', '+').replace(' -', '-'));
      if (!Number.isNaN(parsed.getTime()) && parsed.getFullYear() >= 2000) return parsed;
    }
  } catch {
    // Ignore when command unavailable or restricted
  }
  return null;
}

async function extractCaptureDate(fullPath, filename, type) {
  // 1. EXIF metadata via exifr
  if (type === 'photo') {
    try {
      const exif = await exifr.parse(fullPath, ['DateTimeOriginal', 'CreateDate', 'ModifyDate']);
      const candidate = exif?.DateTimeOriginal ?? exif?.CreateDate ?? exif?.ModifyDate;
      if (candidate instanceof Date && !Number.isNaN(candidate.getTime())) {
        return candidate;
      }
      if (typeof candidate === 'string') {
        const parsed = new Date(candidate);
        if (!Number.isNaN(parsed.getTime())) return parsed;
      }
    } catch {
      // Fall through cleanly (e.g., HEIC in Node without native decoder)
    }
  }

  // 2. macOS native metadata (sips / mdls) — reads real iPhone HEIC & MOV capture dates!
  const macDate = await tryGetMacCreationDate(fullPath, type);
  if (macDate) return macDate;

  // 3. Filename timestamp regex
  const fromName = parseDateFromFilename(filename);
  if (fromName) return fromName;

  // 4. Filesystem birthtime / mtime fallback
  const stats = await fs.stat(fullPath);
  const birth = stats.birthtime;
  if (birth && birth.getFullYear() >= 2000 && birth.getTime() <= Date.now()) {
    return birth;
  }
  return stats.mtime;
}

async function convertHeicIfPossible(srcPath, baseName) {
  if (process.platform !== 'darwin') {
    return { ok: false, outPath: null, relPath: null };
  }
  await fs.mkdir(CONVERTED_DIR, { recursive: true });
  const outName = `${baseName}.jpg`;
  const outPath = path.join(CONVERTED_DIR, outName);
  const relPath = `/memories/converted/${outName}`;

  try {
    const existing = await fs.stat(outPath).catch(() => null);
    if (existing && existing.size > 20000) {
      return { ok: true, outPath, relPath };
    }

    await execFileAsync(
      'sips',
      ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '-Z', '1800', srcPath, '--out', outPath],
      { timeout: 20000 }
    );

    const check = await fs.stat(outPath).catch(() => null);
    if (check && check.size > 20000) {
      return { ok: true, outPath, relPath };
    }
    // Remove tiny/corrupted sandbox fallback output so it can be retried cleanly unsandboxed
    if (check) await fs.unlink(outPath).catch(() => {});
    return { ok: false, outPath: null, relPath: null };
  } catch {
    return { ok: false, outPath: null, relPath: null };
  }
}

const FALLBACK_MEMORIES = [
  {
    id: 'sample-01',
    path: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85',
    type: 'photo',
    month: 'January 2026',
    monthKey: '2026-01',
    dateLabel: 'Jan 12, 2026',
    timeLabel: '9:15 AM',
    description: 'First slow Sunday coffee together.',
    location: 'Our Corner Cafe',
    isoDate: '2026-01-12T09:15:00.000Z',
    filename: 'sample-coffee.jpg',
    isPlaceholder: true,
  },
  {
    id: 'sample-02',
    path: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1200&q=85',
    type: 'photo',
    month: 'February 2026',
    monthKey: '2026-02',
    dateLabel: 'Feb 14, 2026',
    timeLabel: '7:30 PM',
    description: 'Valentine’s smiles & warm desserts.',
    location: 'Valentine’s Evening',
    isoDate: '2026-02-14T19:30:00.000Z',
    filename: 'sample-valentines.jpg',
    isPlaceholder: true,
  },
  {
    id: 'sample-03',
    path: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=85',
    type: 'photo',
    month: 'November 2026',
    monthKey: '2026-11',
    dateLabel: 'Nov 29, 2026',
    timeLabel: '7:45 PM',
    description: 'The evening you said yes and forever began.',
    location: 'Arihant Hotel, Jabalpur',
    isoDate: '2026-11-29T19:45:00.000Z',
    filename: 'sample-nov-29.jpg',
    isPlaceholder: true,
  },
];

async function scan() {
  await fs.mkdir(MEMORIES_DIR, { recursive: true });
  await fs.mkdir(path.dirname(OUTPUT_FILE), { recursive: true });

  const entries = await fs.readdir(MEMORIES_DIR, { withFileTypes: true });
  const items = [];
  const unconvertedHeic = [];
  let convertedCount = 0;

  // Track base filenames that already have a standard JPEG/PNG/WEBP sibling
  const existingPhotoBases = new Set();
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (PHOTO_EXTS.has(ext)) {
      existingPhotoBases.add(path.basename(entry.name, path.extname(entry.name)).toLowerCase());
    }
  }

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const filename = entry.name;
    if (filename.startsWith('.') || filename.toLowerCase() === 'readme.txt') continue;

    // Skip macOS duplicate files like "IMG_2684 copy.MOV" when the original exists
    if (/ copy\./i.test(filename)) {
      const originalName = filename.replace(/ copy(\.[^.]+)$/i, '$1');
      if (entries.some((e) => e.isFile() && e.name.toLowerCase() === originalName.toLowerCase())) {
        continue;
      }
    }

    const ext = path.extname(filename).toLowerCase();
    const baseName = path.basename(filename, path.extname(filename));
    const fullPath = path.join(MEMORIES_DIR, filename);

    // Handle HEIC / HEIF
    if (HEIC_EXTS.has(ext)) {
      if (existingPhotoBases.has(baseName.toLowerCase())) {
        // Sibling .jpg already exists — skip duplicate
        continue;
      }

      const captureDate = await extractCaptureDate(fullPath, filename, 'photo');
      const conv = await convertHeicIfPossible(fullPath, baseName);

      if (conv.ok && conv.relPath) {
        convertedCount += 1;
        const fields = formatDateFields(captureDate);
        items.push({
          id: `mem-${filename.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}`,
          path: encodeURI(conv.relPath),
          type: 'photo',
          ...fields,
          description: '',
          location: '',
          filename,
          isPlaceholder: false,
        });
      } else {
        unconvertedHeic.push(filename);
      }
      continue;
    }

    const type = PHOTO_EXTS.has(ext) ? 'photo' : VIDEO_EXTS.has(ext) ? 'video' : null;
    if (!type) continue;

    const captureDate = await extractCaptureDate(fullPath, filename, type);
    const fields = formatDateFields(captureDate);

    items.push({
      id: `mem-${filename.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}`,
      path: encodeURI(`/memories/${filename}`),
      type,
      ...fields,
      description: '',
      location: '',
      filename,
      isPlaceholder: false,
    });
  }

  // Sort strictly chronologically
  items.sort((a, b) => new Date(a.isoDate).getTime() - new Date(b.isoDate).getTime());

  // Vercel / CI safeguard: if public/memories/ is absent or empty, keep an
  // existing populated manifest (with real non-placeholder entries) untouched!
  if (items.length === 0) {
    try {
      const existingRaw = await fs.readFile(OUTPUT_FILE, 'utf8');
      const existingParsed = JSON.parse(existingRaw);
      if (
        Array.isArray(existingParsed) &&
        existingParsed.length > 0 &&
        existingParsed.some((entry) => entry && entry.isPlaceholder === false)
      ) {
        console.log(
          `[scan:memories] Keeping existing src/data/memoriesManifest.json (${existingParsed.length} real items) — no local media files found in public/memories/.`
        );
        return;
      }
    } catch {
      // No existing real manifest yet -> write fallback samples below
    }
  }

  const finalManifest = items.length > 0 ? items : FALLBACK_MEMORIES;
  await fs.writeFile(OUTPUT_FILE, JSON.stringify(finalManifest, null, 2) + '\n', 'utf8');

  if (items.length > 0) {
    console.log(
      `[scan:memories] Indexed ${items.length} media file(s) (${convertedCount} HEIC->JPG via sips) -> src/data/memoriesManifest.json`
    );
  } else {
    console.log(
      `[scan:memories] No browser-renderable files found — wrote ${FALLBACK_MEMORIES.length} sample placeholder items.`
    );
  }

  if (unconvertedHeic.length > 0) {
    console.warn(
      `\n[scan:memories] WARNING: ${unconvertedHeic.length} .HEIC file(s) could not be auto-converted in this environment.`
    );
    console.warn('  Run `npm run scan:memories` directly in your Mac Terminal so `sips` converts them cleanly:');
    for (const f of unconvertedHeic.slice(0, 12)) {
      console.warn(`   - public/memories/${f}`);
    }
    if (unconvertedHeic.length > 12) {
      console.warn(`   ...and ${unconvertedHeic.length - 12} more.\n`);
    }
  }
}

scan().catch((err) => {
  console.error('[scan:memories] Failed:', err);
  process.exit(1);
});
