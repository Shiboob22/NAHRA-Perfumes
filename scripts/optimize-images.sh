#!/usr/bin/env bash
# Build the AVIF and WebP widths referenced by Picture.jsx.
# Requires FFmpeg and FFprobe with libsvtav1 and libwebp support.
set -euo pipefail
cd "$(dirname "$0")/../public/assets"

if (($# == 0)); then
  set -- hero-collection*.png scent-0[1-4].png feature-04.png gallery-04-macro.png story-nile.png craft-batch-label.png
fi

for png in "$@"; do
  name="${png%.png}"
  case "$name" in
    scent-0[1-4]) widths=(256 320 400 480 512 640 768 1024 1122) ;;
    hero-collection-portrait) widths=(480 768 941) ;;
    hero-collection) widths=(480 768 1024 1280 1672) ;;
    feature-04|gallery-04-macro|story-nile) widths=(480 768 1024 1280 1536) ;;
    craft-batch-label) widths=(480 768 1024 1122) ;;
    *) printf 'Unknown image %s\n' "$png" >&2; exit 1 ;;
  esac
  width=$(ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 "$png")
  for target in "${widths[@]}"; do
    if ((target > width)); then
      printf 'Image %s is %s px wide and cannot supply the declared %s px variant\n' "$png" "$width" "$target" >&2
      exit 1
    fi
    if [[ ! -f "$name-$target.avif" ]]; then
      ffmpeg -hide_banner -loglevel error -y -i "$png" \
        -vf "scale=$target:-2:flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
        -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 \
        -c:v libsvtav1 -crf 18 -preset 6 -svtav1-params "lp=2:enable-overlays=0" -frames:v 1 "$name-$target.avif"
    fi
    if [[ ! -f "$name-$target.webp" ]]; then
      ffmpeg -hide_banner -loglevel error -y -i "$png" \
        -vf "scale=$target:-2:flags=lanczos" -c:v libwebp -preset photo -quality 92 \
        -compression_level 6 -frames:v 1 "$name-$target.webp"
    fi
  done
done
