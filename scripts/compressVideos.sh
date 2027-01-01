#!/usr/bin/env bash
# Shrinks raw iPhone .MOV/.MP4 files into fast-start 720p H.264 web videos
# (typically 8–12x smaller — 5.0 GB -> ~350–500 MB!)
# Automatically skips Apple Spatial Audio (`apple_apac`) and metadata tracks
# so iPhone 17 videos convert cleanly without errors, while keeping the exact
# same filenames for S3 & src/data/memoriesManifest.json.

set -uo pipefail

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg is not installed yet. Install it first with: brew install ffmpeg"
  exit 1
fi

SRC_DIR="public/memories"
OUT_DIR="public/memories_compressed"
mkdir -p "$OUT_DIR"

converted=0
skipped=0
failed=0
failed_files=()

shopt -s nullglob nocaseglob
for file in "$SRC_DIR"/*.mov "$SRC_DIR"/*.mp4 "$SRC_DIR"/*.webm; do
  name="$(basename "$file")"
  out="$OUT_DIR/$name"

  # Skip if already cleanly converted
  if [ -f "$out" ] && [ "$(stat -f%z "$out" 2>/dev/null || echo 0)" -gt 50000 ]; then
    echo "Skipping (already done): $name"
    skipped=$((skipped + 1))
    continue
  fi

  # Pick the first decodable audio stream (prefer aac, skip apple_apac!)
  audio_idx="$(ffprobe -v error -select_streams a -show_entries stream=index,codec_name -of csv=p=0 "$file" 2>/dev/null | awk -F, '$2 != "apple_apac" { print $1; exit }')"

  echo "Compressing $name ..."
  if [ -n "$audio_idx" ]; then
    ffmpeg -y -hide_banner -loglevel error -stats -i "$file" \
      -map 0:v:0 -map "0:${audio_idx}" \
      -vf "scale='min(1280,iw)':-2" \
      -c:v libx264 -preset fast -crf 27 -pix_fmt yuv420p \
      -c:a aac -b:a 96k -ac 2 \
      -f mp4 -movflags +faststart \
      "$out" </dev/null
  else
    ffmpeg -y -hide_banner -loglevel error -stats -i "$file" \
      -map 0:v:0 -an \
      -vf "scale='min(1280,iw)':-2" \
      -c:v libx264 -preset fast -crf 27 -pix_fmt yuv420p \
      -f mp4 -movflags +faststart \
      "$out" </dev/null
  fi

  if [ $? -eq 0 ] && [ -f "$out" ] && [ "$(stat -f%z "$out" 2>/dev/null || echo 0)" -gt 10000 ]; then
    converted=$((converted + 1))
  else
    echo "WARNING: Failed to compress $name"
    rm -f "$out"
    failed=$((failed + 1))
    failed_files+=("$name")
  fi
done

echo ""
echo "Summary: $converted compressed, $skipped skipped, $failed failed."
if [ "$failed" -gt 0 ]; then
  echo "Failed files: ${failed_files[*]}"
fi
echo ""
echo "Next step — upload compressed videos to S3 (overwriting originals):"
echo "  aws s3 cp public/memories_compressed/ s3://amzn-private-files/memories/ --recursive --content-type video/mp4"
