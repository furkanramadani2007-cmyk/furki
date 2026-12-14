---
name: reel
description: Macht ein Reel/Short (Instagram, TikTok, YouTube Shorts) für eine Firma oder ein Thema. Zwei Wege – schnell aus dem 3D-Laden der Studio-Engine, oder aufwendig als gestalteter Film im Lemo-Opuscar-Stil (Memphis Diorama u. a.). Benutzen, wenn der Nutzer ein Reel, Short, TikTok oder kurzes Werbevideo will.
---

# Reels & Shorts

## Weg 1 – schnell und günstig (Standard)

Gibt es den Kunden schon in der Studio-Engine (`node studio/run.mjs list`)?
- Ja: `node studio/run.mjs reel <kunde>` → `studio/out/<kunde>/reel.mp4` (1080×1920, ~40 s, Kameraflug mit grossen Einblendungen, ohne Ton).
- Nein: `node studio/run.mjs new <website> --reel`.
Ton fehlt absichtlich: In Instagram/TikTok einen lizenzfreien Song aus der App darunterlegen.

## Weg 2 – gestalteter Film (Lemo-Opuscar)

Nur wenn der Nutzer ausdrücklich einen „richtigen“ Film mit Musik will. Dauert 30–60 Minuten und viele Tokens – vorher in einem Satz sagen.
Lizenz: Die Stil-Anleitungen sind CC BY-NC 4.0 (nicht kommerziell). Für Werbung eines Kunden vorher bei LemoLab nachfragen; der Engine-Code ist MIT.

Vorlage: `hoodbarber-reel/` (TREATMENT.md, main.js, music.py, build.sh, CREDITS) – Hochformat-Anpassung der Memphis-Diorama-Engine.

Einrichtung in einer Cloud-Sitzung (einmal):
```sh
# Bibliothek holen (öffentlich, nur lesen)
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/lemomo-ai/lemo-opuscar /home/user/lemomo-ai/lemo-opuscar
cd /home/user/lemomo-ai/lemo-opuscar && npm install
python3 -m venv .venv && .venv/bin/python -m pip install -r requirements.txt imageio-ffmpeg
# ffmpeg 7+ aus imageio-ffmpeg nach vorne in den PATH, Browser der Cloud benutzen
mkdir -p /tmp/ffbin && ln -sf "$(.venv/bin/python -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')" /tmp/ffbin/ffmpeg
export PATH=/tmp/ffbin:$PATH PLAYWRIGHT_CHROME=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1)
```
Dann: Vorlage in einen neuen Ordner kopieren, `TREATMENT.md` zuerst neu schreiben (Lemo-Regel), `main.js`/`music.py` anpassen, `LIB=/home/user/lemomo-ai/lemo-opuscar sh build.sh`. Rendern ohne GPU: ~12 min für 20 s.

## Abgeben

Video mit `SendUserFile` schicken, Ordner nennen. Nichts posten oder veröffentlichen ohne ausdrücklichen Wunsch.
