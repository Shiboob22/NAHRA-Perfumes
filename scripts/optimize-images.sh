#!/usr/bin/env bash
# Builds AVIF + WebP variants of public/assets/*.png for responsive srcset.
# Needs: ffmpeg (with libsvtav1) and cwebp  →  brew install ffmpeg webp
# Output: public/assets/<name>-<width>.avif|webp. Widths must match src/lib/images.js.
set -euo pipefail
cd "$(dirname "$0")/../public/assets"

WIDTHS=(480 768 1024 1280 1672)

for png in *.png; do
  name="${png%.png}"
  w=$(sips -g pixelWidth "$png" | awk '/pixelWidth/ {print $2}')
  for t in "${WIDTHS[@]}"; do
    (( t > w )) && t=$w   # never upscale; largest variant is the original width
    [[ -f "$name-$t.avif" && -f "$name-$t.webp" ]] && continue
    ffmpeg -hide_banner -loglevel error -y -i "$png" \
      -vf "scale=$t:-2:flags=lanczos:out_color_matrix=bt709,format=yuv420p" \
      -color_primaries bt709 -color_trc iec61966-2-1 -colorspace bt709 \
      -c:v libsvtav1 -crf 18 -preset 4 -svtav1-params "enable-overlays=0" -frames:v 1 "$name-$t.avif" 2>/dev/null
    cwebp -quiet -q 92 -sharp_yuv -m 6 -resize "$t" 0 "$png" -o "$name-$t.webp"
    echo "$name-$t"
    (( t == w )) && break
  done
done
