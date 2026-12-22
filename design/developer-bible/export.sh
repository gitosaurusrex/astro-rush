#!/bin/sh
set -eu
cd "$(dirname "$0")"
draft=$(mktemp)
trap 'rm -f "$draft"' EXIT
python3 build.py "$draft"
gs -q -dBATCH -dNOPAUSE -sDEVICE=pdfwrite -dCompatibilityLevel=1.7 \
  -dAutoFilterColorImages=false -dColorImageFilter=/DCTEncode -dJPEGQ=94 \
  -dPassThroughJPEGImages=true -dDownsampleColorImages=false \
  -sOutputFile=Astro-Rush-Developer-Bible-02.pdf "$draft"
