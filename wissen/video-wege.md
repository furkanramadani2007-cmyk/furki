# Warum unsere Videos nach „KI“ aussehen, und welche Wege es gibt

Stand der Recherche: Dezember 2026. Vieles stammt aus Anbieter-Blogs (eigene Interessen): Preise und Gratis-Mengen **immer auf der Anbieter-Seite prüfen**.

## Der Kernpunkt

- **ECC** ist ein Werkzeugkasten für **Programmier-Arbeit** (Skills = Rezepte, Agents = Spezialisten, Hooks = Wächter). Er kann Code schreiben, prüfen, testen, planen. Er enthält **keine Video-KI** und keine fotorealistischen Menschen.
- **Claude** schreibt Text und Code. Alles, was wir bisher gebaut haben, ist **aus Code gezeichnet** (three.js, Kapseln und Kugeln). Daher der Cartoon-Look.
- Die schönen Reels mit „echten“ Menschen und Räumen benutzen meist **Bild-/Video-KI** (Higgsfield, Kling, Veo, Wan, Seedance, Runway …) für die Aufnahmen und **Code (Claude)** für Seite, Bedienung und Schnitt. Das Hotel-Reel des Nutzers trug im Titel „Opus 5.5 + Higgsfield“: genau diese Mischung.

## Zwei Welten

| | A: Video-KI | B: Code + 3D (unsere Engine) |
|---|---|---|
| Look | fotorealistisch, Kino, echte Menschen | Cartoon/Spielzeug, sauber |
| Kosten | Credits/Abo, Fehlversuche kosten auch | gratis |
| Genauigkeit | Texte, Hände, Logos können falsch sein | Preise, Zeiten, Adresse exakt |
| Kontrolle | schwer (Prompt-Lotterie) | vollständig |
| Interaktiv | nein (nur Video) | ja (anklickbar) |

**Das Rezept der guten Reels:** A für die **2–5 Schlüsselbilder** (Hook, Atmosphäre, Menschen), B für alles Exakte (Preise, Seite, Bedienung), ffmpeg-skill für Untertitel, Tempo, Ton.

## Wege nach Kosten

1. **Gratis lokal (braucht starke NVIDIA-Grafikkarte; beim Nutzer nicht möglich, er hat nur Intel-Grafik → fällt weg):** Wan 2.2 in ComfyUI (ComfyUI hast du schon als Stern). Laut Community-Anleitungen läuft die kleine 5B-Version mit ca. 6–8 GB Grafikspeicher, die gute 14B-Version braucht 24 GB oder mehr (ungefähre Angaben). Wan 2.2 steht unter Apache 2.0 (kommerziell erlaubt, Lizenztext prüfen). LTX hat eine Community-Lizenz mit Umsatzgrenze (ca. 10 Mio. $; prüfen).
2. **Günstig/Probe:** Anbieter mit Gratis-Kontingent oder Einzelmodell-Abos ausprobieren (Kling, Hailuo, Runway, Luma u. a.). Higgsfield selbst: Einstieg laut Artikeln ca. 19 $/Monat (Starter), 59 $/Monat (Plus). Fehlgeschlagene Clips verbrauchen Credits. Gratis-Mengen wechseln oft.
3. **Menschen in 3D, gratis:** **Mixamo** (Adobe-Konto gratis; Forum-Antworten sagen, kommerzielle Nutzung sei ok, **Weitergabe der Rohdateien und KI-Training damit verboten**: auf der offiziellen FAQ prüfen), **Blender** (gratis), **MetaHuman** (frei unter 1 Mio. $ Umsatz, aber grosse Unreal-Engine-Technik). Diese `.glb`-Figuren kann die Engine laden: realistischer als unsere Kapsel-Figuren.
4. **Eigene Fotos und echte Videoclips** vom Kunden (Handy): kostet nichts und ist oft das Beste: echte Menschen, echter Laden. Mit Engine-UI, Untertiteln und Ton kombinieren.

## Regeln

- KI-Videos von **echten Personen** oder erkennbaren Marken nur mit Einwilligung. Bei Kundenarbeit KI-Anteil offenlegen, wenn gefragt.
- Die **kommerziellen Rechte an KI-Clips** hängen vom Tarif des Anbieters ab: vor dem Verkauf in den Bedingungen prüfen.
- Keine Gesichter klonen, keine Stimmen ohne Zustimmung.

## Quellen

- Higgsfield-Alternativen-Übersichten (u. a. wavespeed.ai, heygen.com, higgsfield.ai/blog): Anbieter-Texte.
- Wan 2.2 / LTX lokal: Anleitungen von thundercompute.com, nvidia.com (LTX-2 in ComfyUI), kdnuggets.com.
- Mixamo/MetaHuman: Adobe-Community-Beiträge, metahuman.com/license.
