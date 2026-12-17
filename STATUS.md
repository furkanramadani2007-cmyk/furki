# STATUS – Chef-Übersicht

Stand: 17.12.2026 · wird am Ende jeder Sitzung aktualisiert · Befehl `/start` liest diese Datei vor

## Wo ich stehe

| Projekt | Stand | Wo |
|---|---|---|
| Studio-Engine (3D-Websites, jede Branche) | fertig, 6 Branchen-Tests grün | `main` → `studio/` |
| Hood Barber 32 | erste Handarbeit, Vorbild | `main` → `hoodbarber/`, `hoodbarber-reel/` |
| 6 Demo-Kunden der Engine | Beispiele, nicht verkauft | `studio/out/` |
| Café Zürich („Café Tannegg“) | Designkonzept fertig, Platzhalter-Name | nur Branch `claude/cafe-aslan-1797458731`, **kein PR** |
| Aslan Barbershop Uster | Konzept fertig, echte Daten von der Website | gleicher Branch, **kein PR** |
| 3D-Löwe für Aslan v2 (`/bild3d`) | `lion.glb` fertig (2 MB), Screenshots gezeigt, **noch nicht eingebaut** | Branch `claude/project-thread-3cldkj` → `aslan-v2/models/` |
| Chef-Management (`/start`, `/pruefen`, `/ablauf`) | neu eingerichtet | `STATUS.md`, `wissen/`, `inbox/` |

Echte zahlende Kunden: **noch keine**.

## Die nächsten 3 Schritte

1. **Café und Aslan nach `main` holen:** Pull Request für den Branch `claude/cafe-aslan-1797458731` öffnen und mergen. Dabei in `cafe-zuerich/LIZENZEN.md` korrigieren: Das Repo ist **privat**, nicht öffentlich.
2. **Aslan Barbershop anfragen:** Konzept zeigen, Okay holen, dazu echte Fotos, 5–8 s Haarschnitt-Video (Hochformat) und Logo. Dann Platzhalter ersetzen.
3. **Erstes echtes Reel mit ffmpeg-skill:** Untertitel, 9:16 und Ton für ein Kunden-Reel (z. B. Aslan), Ablauf `/ablauf reel`.

## Was mir fehlt

- **Kundenmaterial:** Aslan: Okay des Ladens, echte Fotos, Video, Logo. Café: echter Name und echter Kunde.
- **Tools:** claude-video, ffmpeg-skill, Whisper (small), yt-dlp und `/bild3d` (Foto → 3D, braucht `HF_TOKEN`) sind eingerichtet. Auf deinem Computer einmal `python3 werkzeuge/einrichten.py` starten. Videos per Link gehen in der Cloud oft nicht → Bildschirmaufnahme schicken. Stimme und Terminbuchung nur gemerkt.
- **Hardware:** Nur Intel-Grafik, keine NVIDIA. Lokale Video-KI (ComfyUI, Wan 2.2) fällt weg; realistische Clips nur über Handy-Videos oder bezahlte Testzugänge.
- **Wissen:** Verkaufsablauf mit echtem Kunden noch nie durchgespielt; Rechnung mit Schweizer QR-Code ungeklärt.
- **Offene Engine-Ideen (nur mit deinem Ja):** Farben aus Kundenfotos, Untertitel/Ton im Reel, realistische Figuren (Mixamo).
