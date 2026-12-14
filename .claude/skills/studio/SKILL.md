---
name: studio
description: Baut für eine Firma (Website-URL oder Name) automatisch einen begehbaren 3D-Webauftritt mit animierten Figuren, Demo-Video, E-Mail-Entwurf und Social-Post – für jede Branche (Barbershop, Restaurant, Hotel, Fitness, Laden, Büro). Benutzen, wenn der Nutzer eine Firmen-Website oder einen Firmennamen schickt und eine Demo, Website, 3D-Seite oder Akquise-Mail will.
---

# Studio – das Büro

Du bist hier der **CEO**: Du entscheidest, die Skripte arbeiten. Spare Tokens: lies keine generierten Website-Dateien, schreibe keinen Website-Code.

## Ablauf

1. **Auftrag starten** (Repo-Wurzel):
   - Mit Website: `node studio/run.mjs new https://firma.ch`
   - Ohne Website: `node studio/run.mjs new "Firmenname" --type hotel --city Luzern`
   - Branchen: `barbershop`, `restaurant`, `hotel`, `gym`, `retail`, `office` (Standard). Ohne `--type` erkennt die Engine die Branche selbst.
   - `--no-video` spart ~1 Minute, wenn kein Video gebraucht wird. `--reel` macht zusätzlich ein Reel/Short (9:16) für Instagram/TikTok/YouTube.
   - In der Cloud: Ist die Website nicht erreichbar („Host not in allowlist“), den Host für die Umgebung freigeben lassen.
2. **Prüfen, nicht neu machen:** Lies nur `studio/out/<kunde>/REPORT.md`, `qa.json` und schau 1–2 Screenshots in `screens/` an.
3. **Entscheiden:** Was nicht passt, als kleines JSON in `studio/out/<kunde>/overrides.json` schreiben, z. B.
   ```json
   { "kit": "restaurant", "hero": { "title": "Pasta.", "titleEm": "Wie bei Nonna." }, "palette": { "royal": "#7a2e1d" }, "scene": { "wall": "#7a2e1d" } }
   ```
   Alles in `decisions.json` lässt sich so überschreiben (Texte, Farben, Zonen, Leistungen).
4. **Neu bauen:** `node studio/run.mjs build <kunde>` (mit `--video` für ein neues Demo-Video).
5. **Nach Code-Änderungen an der Engine:** `cd studio && npm test` – alle Branchen müssen ✓ sein.
6. **Abgeben:** Dem Nutzer kurz sagen, was entstanden ist, `demo.mp4` und einen Screenshot schicken, `email.md` erwähnen. Nichts veröffentlichen oder senden ohne ausdrücklichen Wunsch.

## Wenn etwas fehlt

- Neue Branche: in `studio/engine/kits.js` ein Kit (6 Stationen auf Plätzen A–F) aus vorhandenen Aktivitäten zusammenstellen.
- Neue Bewegung: eine Funktion in `ACT` (kits.js) mit `anchor()` und `update(t, dt, m)`.
- Playwright fehlt (lokal): `cd studio && npm install && npx playwright install chromium`.
