#!/usr/bin/env bash
# Optimizes direct large JPG/JPEG/PNG images in public/memories/ to crisp
# web-ready 1400px JPEGs (quality 82) with exact same filenames so S3 &
# memoriesManifest.json work with zero changes. Leaves originals untouched.

set -uo pipefail

SRC_DIR="public/memories"
OUT_DIR="public/memories_images_compressed"
mkdir -p "$OUT_DIR"

count=0
shopt -s nullglob nocaseglob
for file in "$SRC_DIR"/*.jpg "$SRC_DIR"/*.jpeg "$SRC_DIR"/*.png; do
  name="$(basename "$file")"
  out="$OUT_DIR/$name"

  # Skip tiny files (< 300 KB) — copy as-is so we never re-compress small photos
  size=$(stat -f%z "$file" 2>/dev/null || echo 0)
  if [ "$size" -lt 307200 ]; then
    cp "$file" "$out"
    count=$((count + 1))
    continue
  fi

  sips -s format jpeg -s formatOptions 82 -Z 1400 "$file" --out "$out" >/dev/null 2>&1
  count=$((count + 1))
done

echo "Done! Optimized $count image(s) into $OUT_DIR/"
du -sh "$OUT_DIR"

