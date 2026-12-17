# Studio-Engine

Aus einer Firmen-Website wird in ein bis zwei Minuten:
- eine **begehbare 3D-Website** (der Laden als Modell mit animierten Figuren, Hotspots, Preisen, Öffnungszeiten),
- ein **Demo-Video** fürs Handy,
- ein **E-Mail-Entwurf** an die Firma und ein **Social-Post**,
- ein **Bericht** mit Screenshots und Test-Ergebnis.

## Das Büro

| Abteilung | Datei | Was sie tut |
|---|---|---|
| Scout | `departments/scout.mjs` | liest die Website: Name, Adresse, Telefon, Zeiten, Preise, Bilder, Logo, Farben |
| CEO + Design | `departments/ceo.mjs` | erkennt die Branche, wählt Farben, Schrift, Texte, Bereiche → `decisions.json` |
| Coder | `departments/coder.mjs` | baut die Website aus der Engine (`engine/`) |
| QA | `departments/qa.mjs` | testet im Browser, Screenshots Desktop + Handy |
| Marketing | `departments/marketing.mjs` | Demo-Video, Reel/Short (9:16), E-Mail, Social-Post, Bericht |

Branchen: **Barbershop, Restaurant/Café, Hotel, Fitness, Laden, Büro/Agentur** (allgemein).

## Benutzen

```sh
node studio/run.mjs new https://firma.ch                       # alles automatisch
node studio/run.mjs new "Hotel Sonne" --type hotel --city Luzern  # ohne Website
node studio/run.mjs serve <kunde>                               # Website im Browser ansehen
node studio/run.mjs build <kunde> --video                       # nach Änderungen neu bauen
node studio/run.mjs reel <kunde>                                # Reel/Short 9:16 mit Einblendungen
node studio/run.mjs new https://firma.ch --reel                 # alles + Reel
node studio/run.mjs list                                        # alle Kunden
```

Änderungen immer in `out/<kunde>/overrides.json` – die gewinnen gegen die automatischen Entscheidungen.

## Look pro Kunde (aus Logo und Fotos)

Vor den Entscheidungen liest `departments/look.mjs` das Logo und die Fotos des Kunden (`out/<kunde>/assets/`) im Browser aus und schreibt `look.json`: Markenfarbe, zweite Farbe, hell/dunkel, warm/kühl. Der CEO nimmt daraus die Wandfarbe (dunkel genug für lesbaren Text), das Gold/Metall und einen Hauch Markenfarbe in den Hintergründen.
Reihenfolge der Markenfarbe: `theme-color` der Website, dann Logo, dann Fotos, sonst die Branchen-Vorgabe. Haut-, Holz- und Lederfarben zählen auf Fotos schwächer, weil sie fast überall vorkommen.
Die Schrift kommt aus der Website (Google-Fonts-Link oder Überschriften-CSS), wenn sie in der Liste in `ceo.mjs` steht; sonst wird nur die Art übernommen (mit/ohne Serifen).
Neu auswerten: `node studio/run.mjs build <kunde> --relook`. Alles lässt sich in `overrides.json` überschreiben.

## Realistische Figuren (optional)

Statt der gezeichneten Figuren können echte, geriggte Menschen-Modelle (`.glb`, Mixamo-Skelett) in den Laden. Die Stationen bleiben gleich, die Arme und Beine werden per IK an die Knochen gelegt (`engine/glbfig.js`).

```sh
node studio/tools/getmodels.mjs        # lädt zwei Beispiel-Figuren nach engine/models/ (nicht im Repo)
```
Dann in `out/<kunde>/overrides.json`: `{ "scene": { "figures": "glb" } }` und `node studio/run.mjs build <kunde>`.
Eigene Figuren: auf mixamo.com (kostenlos mit Adobe-Konto) einen Charakter wählen, als FBX laden, z. B. mit Blender als `.glb` exportieren, nach `engine/models/` legen und in `scene.models` eintragen. Es entscheidet die Reihenfolge, wer welches Modell bekommt.
Grenzen: die Kleidung passt nicht automatisch zur Rolle (Barber, Kunde …), Haut-/Haarfarbe aus der Station werden ignoriert, und bei einzelnen Stationen (z. B. Hantelbank) sitzen die Arme noch nicht perfekt. Die Mixamo-Lizenz vor dem öffentlichen Einsatz prüfen.

## Prüfen, dass nichts kaputt ist

```sh
cd studio && npm test          # Recherche-Test + alle 6 Branchen im Browser
node studio/tools/contact.mjs <kunde>   # Fotos von jeder Station (screens/stations/)
```

## Einmalig einrichten (eigener Computer)

```sh
cd studio && npm install && npx playwright install chromium
```
Für das Demo-Video zusätzlich **ffmpeg** installieren. Node 20+ nötig.
