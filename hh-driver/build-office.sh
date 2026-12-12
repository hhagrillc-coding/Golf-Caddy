#!/bin/sh
# Generates ../hh-office from the shared driver app source.
set -e
cd "$(dirname "$0")/.."
mkdir -p hh-office
sed -e 's|<title>H&amp;H Agri Driver Log</title>|<title>H\&amp;H Agri Office</title>\n<script>window.HH_MODE="office";</script>|' \
    -e 's|content="H&amp;H Driver"|content="H\&amp;H Office"|' \
    hh-driver/index.html > hh-office/index.html
sed -e 's/hh-driver-v/hh-office-v/' hh-driver/sw.js > hh-office/sw.js
cat > hh-office/manifest.json <<'J'
{
  "id": "/Golf-Caddy/hh-office/",
  "name": "H&H Agri Office",
  "short_name": "H&H Office",
  "description": "Drivers, haul logs and invoices for H&H Agri",
  "start_url": "./",
  "scope": "./",
  "display": "standalone",
  "background_color": "#14281d",
  "theme_color": "#14281d",
  "icons": [
    { "src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
    { "src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
    { "src": "icon-maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
    { "src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" },
    { "src": "apple-touch-icon.png", "sizes": "180x180", "type": "image/png" }
  ]
}
J
