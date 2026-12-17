#!/usr/bin/env bash
# Wandelt ein Video in die Frames für die Haarschnitt-Sequenz um und schreibt manifest.json.
# Aufruf:  ./make-frames.sh schnitt.mp4 [Bilder pro Sekunde] [Breite in Pixeln]
# Beispiel: ./make-frames.sh ~/Downloads/schnitt.mp4 24 1080
set -euo pipefail

video="${1:?Bitte ein Video angeben, z. B. ./make-frames.sh schnitt.mp4}"
video="$(cd "$(dirname "$video")" && pwd)/$(basename "$video")"   # Pfad vor dem Wechsel auflösen
fps="${2:-24}"
breite="${3:-1080}"

cd "$(dirname "$0")"
find . -maxdepth 1 -type f -name 'f_*.jpg' -delete     # nur alte Frames in diesem Ordner

# Hochformat 4:5 wird empfohlen. Die Seite füllt den Rahmen und beschneidet bei Bedarf.
ffmpeg -hide_banner -loglevel error -y -i "$video" \
  -vf "fps=${fps},scale=${breite}:-2" -q:v 4 f_%04d.jpg

anzahl=$(find . -maxdepth 1 -type f -name 'f_*.jpg' | wc -l | tr -d ' ')
printf '{"count": %s, "pattern": "frames/f_%%04d.jpg", "start": 1}\n' "$anzahl" > manifest.json
echo "$anzahl Frames geschrieben, manifest.json aktualisiert."
