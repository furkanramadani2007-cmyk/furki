#!/usr/bin/env bash
# Aslan-Reel v2 neu bauen. Braucht den Branch mit aslan-v2/media (PR 7), ffmpeg, Playwright, Schrift Cabinet Grotesk 800 (woff2, Fontshare, nicht im Repo).
# Aufruf: bash build.sh <pfad-zu-aslan-v2/media> <arbeitsordner mit fonts/cabinet800.woff2>
set -e
M=$1; D=$2; cd "$D"; cp "$(dirname "$0")/reel.html" v2.html; cp "$M/logo-weiss.png" logo.png
LOOK="curves=all='0/0 0.05/0.028 0.5/0.5 0.92/0.9 1/0.97',eq=contrast=1.07:saturation=0.86:gamma=1.02,colorbalance=rs=-0.015:bs=0.02:rm=0.04:gm=0.01:bm=-0.045:rh=0.06:gh=0.02:bh=-0.08"
ext(){ mkdir -p v2/$1; ffmpeg -v error -y -ss $2 -t $3 -i "$M/clips/reel-fade.mp4" -vf "setpts=PTS/$4,fps=30,scale=-2:1920:flags=lanczos,$LOOK,unsharp=5:5:0.6,noise=alls=6:allf=t" -q:v 2 v2/$1/%04d.jpg; }
ext A 0.0 1.8 1.0; ext C 4.4 1.8 1.0; ext D 8.4 1.6 0.89
mkdir -p v2/E; ffmpeg -v error -y -loop 1 -t 2.0 -framerate 30 -i "$M/farbe/fotos/reel-2.webp" -vf "scale=-2:1920:flags=lanczos,unsharp=5:5:0.6,noise=alls=6:allf=t,fps=30" -q:v 2 v2/E/%04d.jpg
echo "Jetzt: (cd $D && python3 -m http.server 8790 &) ; PAGE=v2.html node render.cjs aslan-reel-stumm.mp4 30"
echo "Ton: Maschinen-Summen ca. 115 Hz + Obertöne, leise (siehe README), dann ffmpeg -i stumm.mp4 -i hum.wav -af volume=1.6 -c:v copy -c:a aac out.mp4"
