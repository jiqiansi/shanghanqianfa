#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
HOST="${HOST:-127.0.0.1}"
PORT="${PORT:-8765}"
URL="http://${HOST}:${PORT}/qianfa.html"

cd "$ROOT_DIR"
printf 'Serving %s\n' "$ROOT_DIR"
printf 'Open: %s\n' "$URL"

if command -v xdg-open >/dev/null 2>&1; then
  (sleep 1; xdg-open "$URL" >/dev/null 2>&1 || true) &
fi

exec python3 -m http.server "$PORT" --bind "$HOST"
