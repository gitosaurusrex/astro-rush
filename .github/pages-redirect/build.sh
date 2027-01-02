#!/usr/bin/env bash
# Builds the forwarding site for GitHub Pages: bash .github/pages-redirect/build.sh <out-dir>
# Pages can't send real HTTP redirects, so every page the game had there becomes a small
# page that forwards to the same path on Vercel, keeping the ?query and #section.
# 404.html does the same for every other path. The banner stays, because link previews
# that other sites saved still point at it.
set -euo pipefail
cd "$(dirname "$0")/../.."
out=${1:?usage: build.sh <out-dir>}
HOME_URL=https://astro-rush.vercel.app
BASE=/astro-rush

page() { # page <file> <path on the new site>
  mkdir -p "$(dirname "$out/$1")"
  cat > "$out/$1" <<HTML
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Astro Rush has moved</title>
<link rel="canonical" href="$HOME_URL$2">
<meta property="og:title" content="Astro Rush">
<meta property="og:description" content="An outrun space game in neon 3D that plays in your browser.">
<meta property="og:url" content="$HOME_URL$2">
<meta property="og:image" content="$HOME_URL/assets/banner.png">
<meta name="twitter:card" content="summary_large_image">
<script>
var p=location.pathname;if(p.indexOf('$BASE/')===0)p=p.slice(${#BASE});else p='/';
location.replace('$HOME_URL'+p+location.search+location.hash);
</script>
<noscript><meta http-equiv="refresh" content="0; url=$HOME_URL$2"></noscript>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0418;color:#fff;font:18px/1.5 system-ui,sans-serif;text-align:center}a{color:#3ad8ff}</style>
</head>
<body>
<p>Astro Rush has moved to <a href="$HOME_URL$2">astro-rush.vercel.app</a>.</p>
</body>
</html>
HTML
}

page index.html /
page 404.html /
page manual/index.html /manual/
for f in manual/*.html tools/*.html; do
  case "$f" in
    manual/index.html) ;;
    tools/sfx.html) mkdir -p "$out/tools"; cp .github/pages-redirect/workbench.html "$out/$f" ;;
    *) page "$f" "/$f" ;;
  esac
done
mkdir -p "$out/assets"
cp assets/banner.png "$out/assets/"
