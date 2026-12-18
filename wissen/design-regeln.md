# Design-Regeln: damit es nicht nach KI aussieht

Quelle der Kernideen: Anthropics offizieller Skill `frontend-design` (Apache-2.0, in `.claude/skills/frontend-design/`), dazu eigene Erfahrungen aus diesem Repo. Bei jeder Seite zuerst diesen Skill benutzen und seine zwei Schritte einhalten: **erst Plan, dann prüfen, dann bauen**.

## Der Ablauf, der den Unterschied macht

1. **Thema festlegen:** Was ist die Firma, wer schaut zu, was ist die eine Hauptaufgabe der Seite (anrufen, reservieren, buchen)?
2. **Mini-Plan schreiben** (vor dem Code): 4–6 Farben mit Hex-Werten, Schriften und ihre Rollen, ein Layout-Gedanke in einem Satz, ein Merksatz, was die Seite einzigartig macht.
3. **Plan gegen die Standardlösung prüfen:** Würde ich das für jede ähnliche Firma so machen? Dann ändern.
4. **Bauen, Screenshot machen, kritisch anschauen, eine Sache weglassen.**

## Woran man „KI-Look“ erkennt (vermeiden, ausser die Firma will genau das)

- Cremefarbener Grund mit Serifenschrift und Terrakotta-Akzent.
- Fast-schwarzer Grund mit einer grellen Akzentfarbe (Neongrün, Orangerot, Gold auf Marine).
- Alles in gleich grosse, runde Karten mit gleichem grauem Schatten gehackt.
- Kleine GROSSBUCHSTABEN-Etiketten über jeder Überschrift; Nummern „01 / 02 / 03“, wo gar keine Reihenfolge ist.
- Ein einzelnes Wort in der Überschrift farbig oder kursiv.
- Jede Sektion blendet beim Scrollen mit „Fade und nach oben“ ein; jede Karte hat einen Hover-Effekt.

## Was stattdessen gut aussieht

- **Die Branche liefert den Look.** Material, Fachwörter, Werkzeuge, Farben der Firma (Fotos der echten Räume!) – daraus kommen die Entscheidungen.
- **Schrift trägt die Persönlichkeit.** Eine oder zwei Schriften, klar unterschiedlich. Zeilen unter 80 Zeichen.
- **Mut an genau einer Stelle.** Ein Element ist das, woran man sich erinnert; alles andere ist ruhig.
- **Eine inszenierte Bewegung** (ein Einstieg, ein Enthüllen) statt vieler kleiner Effekte. Bewegung, die auf eine Handlung des Besuchers antwortet (öffnen, bestätigen), ist willkommen.
- **Echte Inhalte:** echte Preise, Zeiten, Fotos. Nichts erfinden.
- **Qualitätsboden:** funktioniert am Handy, Tastatur-Fokus sichtbar, reduzierte Bewegung respektieren, gute Kontraste.

## Bekannte Schwächen der Studio-Engine (ehrlich)

Die Engine (`studio/engine/`) benutzt selbst einige der oben genannten Muster: nummerierte Kreise, Grossbuchstaben-Etiketten, Karten-Raster, dunkle Grundfarbe mit Akzent. Der 3D-Laden mit Figuren ist der eigene, wiedererkennbare Teil. **Zum Verkaufen sollte pro Kunde Folgendes angepasst werden** (über `overrides.json` oder Engine-Anpassung):
- Farben und Schrift aus dem **echten Auftritt und den Fotos** der Firma ableiten (nicht nur Branchen-Voreinstellung).
- Hell statt dunkel, wenn die Firma hell wirkt (Bäckerei, Blumen, Praxis).
- Nummern nur dort, wo es eine Reihenfolge gibt.
- Eigene Überschrift mit Haltung statt „Willkommen.“ (Texte in `overrides.json`).

## Reels und Shorts (9:16)

- **FESTE REGEL (Furki, 18.12.2026): Nie wieder Poster-Collage-Reels mit freigestellten Köpfen, Papierkanten und Goldkreisen vorschlagen oder bauen.** Sie wirkten tot und nach KI. rembg nur für Werkzeug-Fotos, nicht für Köpfe/Personen.

- **Hook in den ersten 2 Sekunden:** das Eindrücklichste zuerst, nicht das Logo.
- Länge 15–40 Sekunden, ein Gedanke pro Video.
- Grosse Schrift (mindestens ein Drittel der Breite pro Zeile), in der oberen zwei Dritteln, nicht über dem Bedienbereich der App.
- Ein Schnitt oder eine Kamerabewegung alle 2–3 Sekunden; Tempo variieren: schnell, langsam, wieder schnell.
- Ton macht die Hälfte aus: Geräusche zu jeder sichtbaren Aktion, ein bis zwei Momente Stille, Musik mit lizenzfreiem Titel.
- Letzte Sekunde: eine klare Aufforderung (Adresse, „Termin?“, Link).

## Scroll-Film aus Einzelbildern (z. B. Aslan-Haarschnitt)

Ideen aus `patterns/film.md` von scrolltide/ai-studio-skill (MIT, nur gelesen, nicht installiert). Umsetzung mit unserem GSAP + ScrollTrigger + Lenis.

- **Einzelbilder statt `<video>`.** Ein Video beim Scrollen vor- und zurückspulen ruckelt. Ein Bild auf ein `<canvas>` malen geht sofort.
- **Ausgangsmaterial:** eine durchgehende Aufnahme ohne Schnitt, langsame Bewegung, Motiv bleibt im Bild. 12–20 s bei 24 fps (ca. 290–480 Bilder).
- **Zwei Fassungen:** Querformat 1600 px breit und Hochformat 9:16, 720 px breit fürs Handy. WebP, Ziel 15–40 KB pro Bild. Handy lädt nur die Hochformat-Fassung.
  `ffmpeg -i film.mp4 -vf "fps=24,scale=1600:-2" -c:v libwebp -quality 72 frames/d/f%03d.webp`
  `ffmpeg -i film.mp4 -vf "fps=24,crop=ih*9/16:ih:(iw-ih*9/16)*0.5:0,scale=720:-2" -c:v libwebp -quality 70 frames/m/f%03d.webp`
- **Grob nach fein laden:** zuerst Bild 1, dann jedes 32., 16., 8. … Bild, 6 gleichzeitig. Fehlt ein Bild, wird das nächste vorhandene gemalt. So bleibt auch schnelles Scrollen nie leer. `Image`-Objekte behalten, keine `ImageBitmap` (zu viel Speicher auf dem Handy).
- **Halten und fahren:** Scroll-Fortschritt nicht gleichmässig auf die Filmzeit legen, sondern über Taktpunkte `[Fortschritt, Sekunde]`. Zwei Punkte mit gleicher Sekunde = der Film steht still, dort kommt Text oder eine Preis-Karte. Dazwischen weich beschleunigen. Darf nie rückwärts laufen.
- **Motiv sichtbar halten:** Bild wie `object-fit: cover` zuschneiden, aber um einen Brennpunkt (z. B. Schere/Kopf) statt der Mitte. Bei Text daneben den Brennpunkt mitwandern lassen.
- **Ladeanzeige:** erst weg, wenn ca. jedes 16. Bild geladen ist, spätestens nach 6 s. Erstes Bild schon dahinter malen.
- **Prüfen:** schnell ganz durchscrollen (keine leeren oder falschen Bilder), langsam durch jede Pause (Film steht), Netz auf «Fast 3G» drosseln, auf dem Handy lädt die 9:16-Fassung.

## Vor dem Zeigen an einen Kunden

- [ ] Auf dem Handy und am Computer angeschaut
- [ ] Alle Zahlen (Preise, Zeiten, Adresse, Telefon) mit der echten Website verglichen
- [ ] Keine Fotos oder Logos gezeigt, ohne dass der Kunde zugestimmt hat (siehe `recht-checkliste.md`)
- [ ] Vermerk „Designkonzept“ drin, solange es keinen Auftrag gibt

## Muster, die in Konzepten funktioniert haben

- **Ein Motiv aus der Branche, überall als feine Linie** (Barbershop: rot-weisse Stange als 45-Grad-Streifen: Seitenrand, Trennlinie, Schnittkante, Fortschritt). Das hält die Seite zusammen, ohne Dekoration.
- **Titel per Skript auf Spaltenbreite einpassen** (Schrift messen, Grösse setzen), nicht von Hand raten. Spalte mit `minmax(0, 1fr)` fixieren, sonst wächst sie mit dem Titel mit.
- **Scroll-Sequenz als Canvas-Player** (`aslan-barbershop/`): Frames aus `frames/manifest.json`, sonst Platzhalterfotos; zeichnet nur bei Änderung.
- **Zeit-Logik immer in Zürcher Zeit** (`Intl` mit `Europe/Zurich`), nie nach der Uhr des Besuchers. Mit überschriebener Uhr testen: Sonntag, Abend, Samstag kurz vor Ladenschluss.
- **Ehrliche Terminwahl:** Wunsch zusammenstellen, dann anrufen. Kein Buchungssystem vortäuschen.
- **Statische Fassung für „reduzierte Bewegung“ immer einzeln prüfen.** Gestapelte Elemente (Wörter, Overlays) liegen dort sonst übereinander.
- **Elemente, die von der Seite hereingleiten, machen am Handy die Seite breiter** (der Browser zoomt heraus, die Kopfleiste wird abgeschnitten). `overflow-x: clip` an `html` und an der Sektion. Prüfen: auf 390 px direkt an die Stelle springen und `document.documentElement.scrollWidth` messen.
