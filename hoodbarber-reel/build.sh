#!/bin/sh
# Ein Befehl: Hood-Barber-32-Reel (Memphis Diorama, 1080x1920, 30 fps)
# Braucht die Lemo-Opuscar-Bibliothek mit installierten Abhängigkeiten, ffmpeg 7+ und ffprobe im PATH.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemomo-ai/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "LIB auf den Bibliotheksordner setzen"; exit 1; }
cd "$LIB"
mkdir -p "$HERE/out"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" -I "$HERE/music.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/hoodbarber-reel.mp4" 30 0
node core/render/readcheck.mjs "$HERE" --size 1080x1920 > "$HERE/out/readcheck.txt" && echo "readcheck ok" || { tail -20 "$HERE/out/readcheck.txt"; exit 1; }
ffmpeg -v error -y -ss 10.0 -i "$HERE/hoodbarber-reel.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
echo "fertig: $HERE/hoodbarber-reel.mp4"
