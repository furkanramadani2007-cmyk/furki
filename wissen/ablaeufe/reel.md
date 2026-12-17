# Ablauf: Reel / Short (9:16)

Idee → Skript → Stimme → Animation → Untertitel → Export.
Schneller Weg ohne Stimme: `node studio/run.mjs reel <kunde>` (siehe Skill `reel`). Dieser Ablauf ist der ausführliche Weg.

## 1. Idee
- **Was du tust:** Sagen, für wen und was das Reel zeigen soll (z. B. „Aslan: vom Waschen bis zum Fade“). Gern ein Vorbild in `inbox/`.
- **Was Claude macht:** 3 Ideen mit starkem Einstieg in den ersten 2 Sekunden vorschlagen. Vorbild mit `/pruefen` auswerten.

## 2. Skript
- **Was du tust:** Eine Idee wählen.
- **Was Claude macht:** Skript für 20–40 Sekunden: Einstieg, 3–5 Szenen, Schluss mit Aufforderung („Termin unter …“). Jede Szene mit Bild, Text und Dauer.

## 3. Stimme
- **Was du tust:** Text selbst einsprechen (Handy reicht, ruhiger Raum) und die Datei in `inbox/` legen. Oder sagen: ohne Stimme, nur Musik.
- **Was Claude macht:** Ton säubern und auf -14 LUFS bringen (ffmpeg). Fremde Stimmen nie ohne Einwilligung klonen. Ein Stimmen-Tool erst nach `/pruefen` und deinem Ja.

## 4. Animation (Remotion)
- **Was du tust:** Einmal Ja sagen, dass Remotion installiert werden darf (steht im Werkzeugkasten auf „gemerkt“). Echte Clips vom Kunden liefern, wenn möglich.
- **Was Claude macht:** Szenen mit Remotion bauen, 1080×1920, 30 fps. Echte Fotos/Clips zuerst, gezeichnete Teile nur für Text und Preise.

## 5. Untertitel
- **Was du tust:** Untertitel kurz gegenlesen (Namen, Preise).
- **Was Claude macht:** Untertitel aus dem Skript, gross, gut lesbar, im sicheren Bereich (nicht unten, wo Instagram die Knöpfe hat).

## 6. Export 9:16
- **Was du tust:** Video auf dem Handy ansehen. Musik in Instagram/TikTok aus der App wählen. Posten nur durch dich.
- **Was Claude macht:** MP4 (H.264, 1080×1920) und ein Titelbild exportieren, Datei in `studio/out/<kunde>/` ablegen.
