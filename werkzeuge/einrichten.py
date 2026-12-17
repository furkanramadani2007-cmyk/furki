"""Richtet Whisper (Untertitel) und yt-dlp (öffentliche Videos holen) ein.

Einmal auf deinem Computer im Repo-Ordner starten:
    python3 werkzeuge/einrichten.py        (Windows: py werkzeuge\\einrichten.py)

Was passiert:
1. Eigener Python-Ordner `.venv-werkzeuge/` im Repo (nichts wird systemweit installiert).
2. Feste Versionen: faster-whisper 1.2.1 (MIT), yt-dlp 2026.12.12 (Unlicense), gradio_client 2.7.2 (Apache-2.0, für /bild3d).
3. Lädt das kleine Whisper-Modell "small" (ca. 480 MB, läuft auf Intel ohne NVIDIA, int8 auf der CPU).
Danach: `FFMPEG_SKILL_ASR_ENGINE=faster-whisper` und `FFMPEG_SKILL_ASR_MODEL=small` setzen
(macht `werkzeuge/env.sh` bzw. das Skript sagt es dir).
"""
import os, subprocess, sys, venv
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VENV = ROOT / ".venv-werkzeuge"
PAKETE = ["faster-whisper==1.2.1", "av==15.1.0", "yt-dlp==2026.12.12", "gradio_client==2.7.2"]  # gradio_client für /bild3d; av 16+ passt nicht zu faster-whisper 1.2.1
MODELL = "small"

def py():
    return VENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")

if not py().exists():
    print("1/3 Lege .venv-werkzeuge an ...")
    venv.create(VENV, with_pip=True)
print("2/3 Installiere", ", ".join(PAKETE), "...")
subprocess.run([str(py()), "-m", "pip", "install", "-q", *PAKETE], check=True)
print(f"3/3 Lade Whisper-Modell '{MODELL}' (einmalig, ca. 480 MB) ...")
subprocess.run([str(py()), "-c",
    f"from faster_whisper import WhisperModel; WhisperModel('{MODELL}', device='cpu', compute_type='int8'); print('Modell bereit')"],
    check=True)
bindir = py().parent
print("\nFertig. Für Claude/ffmpeg-skill diese Werte setzen:")
print(f"  PATH vorne ergänzen: {bindir}")
print(f"  FFMPEG_SKILL_ASR_ENGINE=faster-whisper")
print(f"  FFMPEG_SKILL_ASR_MODEL={MODELL}")
