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
