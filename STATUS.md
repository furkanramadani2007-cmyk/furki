# STATUS – Chef-Übersicht

Stand: 17.12.2026 · wird am Ende jeder Sitzung aktualisiert · Befehl `/start` liest diese Datei vor

## Wo ich stehe

| Projekt | Stand | Wo |
|---|---|---|
| Studio-Engine (3D-Websites, jede Branche) | fertig, 6 Branchen-Tests grün | `main` → `studio/` |
| Hood Barber 32 | erste Handarbeit, Vorbild | `main` → `hoodbarber/`, `hoodbarber-reel/` |
| 6 Demo-Kunden der Engine | Beispiele, nicht verkauft | `studio/out/` |
| Café Zürich („Café Tannegg“) | Designkonzept fertig, Platzhalter-Name | Branch `claude/cafe-aslan-1797458731`, **PR #5 offen** |
| Aslan Barbershop Uster | Konzept fertig, geprüft mit Screenshots (17.12.), Handy-Fehler behoben | gleicher Branch, **PR #5 offen** |
| 3D-Löwe für Aslan v2 (`/bild3d`) | `lion.glb` fertig (2 MB), Screenshots gezeigt, **noch nicht eingebaut** | Branch `claude/project-thread-3cldkj` → `aslan-v2/models/` |
| Chef-Management (`/start`, `/pruefen`, `/ablauf`) | neu eingerichtet | `STATUS.md`, `wissen/`, `inbox/` |

Echte zahlende Kunden: **noch keine**.

## Die nächsten 3 Schritte

1. **PR #5 mergen** (Café + Aslan, LIZENZEN.md ist korrigiert): https://github.com/furkanramadani2007-cmyk/furki/pull/5
2. **Aslan Barbershop anfragen:** Konzept zeigen, Okay holen, dazu echte Fotos, 5–8 s Haarschnitt-Video (Hochformat) und Logo. Dann Platzhalter ersetzen.
3. **Erstes echtes Reel mit ffmpeg-skill:** Untertitel, 9:16 und Ton für ein Kunden-Reel (z. B. Aslan), Ablauf `/ablauf reel`.

## Was mir fehlt

- **Kundenmaterial:** Aslan: Okay des Ladens, echte Fotos, Video, Logo. Café: echter Name und echter Kunde.
- **Tools:** claude-video, ffmpeg-skill, Whisper (small), yt-dlp und `/bild3d` (Foto → 3D, braucht `HF_TOKEN`) sind eingerichtet. Auf deinem Computer einmal `python3 werkzeuge/einrichten.py` starten. Videos per Link gehen in der Cloud oft nicht → Bildschirmaufnahme schicken. Stimme und Terminbuchung nur gemerkt.
- **Hardware:** Nur Intel-Grafik, keine NVIDIA. Lokale Video-KI (ComfyUI, Wan 2.2) fällt weg; realistische Clips nur über Handy-Videos oder bezahlte Testzugänge.
- **Wissen:** Verkaufsablauf mit echtem Kunden noch nie durchgespielt; Rechnung mit Schweizer QR-Code ungeklärt.
- **Reel-Repos (17.12.):** `antialgorithm` installiert (Skill gegen Durchschnitts-Ideen). Scrolltide nur gelesen: Scroll-Film-Ideen stehen jetzt in `wissen/design-regeln.md` (wichtig fürs Aslan-Haarschnitt-Video). claude-shorts-skills und 3dviz-pro-max für den Bildungskanal gemerkt.
- **Offene Engine-Ideen (nur mit deinem Ja):** Farben aus Kundenfotos, Untertitel/Ton im Reel, realistische Figuren (Mixamo).
- **Geprüft 18.12. (awesome-skills.com):** gemerkt: Video Shotcraft (Reels), Claude SEO (Google, Standard) und GEO SEO Claude (nur Alternative), Scroll Craft, Taste Skill, Hallmark. Unslop abgelehnt, `antialgorithm` bleibt. Nichts installiert. Details: `wissen/werkzeugkasten.md`.
