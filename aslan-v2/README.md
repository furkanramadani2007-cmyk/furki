# Aslan Barbershop v2 «Der Löwe» (Designkonzept, nur interne Demo)

Kein offizieller Auftritt. Neue Fassung neben `../aslan-barbershop/` (die bleibt). Nichts davon ist veröffentlicht.

```bash
cd aslan-v2 && python3 -m http.server 8767   # http://127.0.0.1:8767
```

## Richtung (Stand 17.12.2026, Nachtschicht)

Schwarz-Weiss, riesige Grotesk (Cabinet Grotesk, dünn + fett in einer Zeile), Gold nur am Bronze-Löwen und an den Knöpfen. Pro Abschnitt ein kurzer Satz. Vorbilder für die Wirkung (nichts kopiert): Reels «KONKRETE» (Hero-Kamerafahrt, riesige Titel) und «hard part» (Licht folgt dem Objekt, Preisliste mit Nummern, Termin in Schritten).

Ablauf der Seite: Ladeanzeige (Logo zeichnet sich) → Hero-Imagefilm S/W mit «ASLAN» → Bronze-Löwe im dunklen Raum, Licht folgt Maus/Handy-Neigung → «Sieh den Nacken, bevor du sitzt.» (Fade-Raster, Tippen = gross) → Reel läuft mit dem Scrollen → Lounge → Werkzeug → «Jeder Schnitt hat eine Nummer.» (#0–#5, beim Berühren erscheint ein Werkzeug) → Termin (Leistung → Tag → Uhrzeit → Anrufen) → «Auch ohne Termin.» mit Live-Status, Zeiten, Adresse, Route.

## Material (`media/`)

Aus der Bildschirmaufnahme des Instagram-Profils barbershop_aslan (vom Nutzer geliefert), ausgeschnitten mit ffmpeg. Qualität ist begrenzt (Aufnahme 592 px breit). `media/UEBERSICHT.png` zeigt alles.

- `fotos/` Fade-Fotos farbig (Raster-Kacheln, 2x hochskaliert), `clips/` Film und Reel farbig, `stills/` Einzelbilder, `logo-weiss.png` / `logo-linie.png` (aus dem Schluss-Clip freigestellt).
- `sw/` dieselben Dateien in Schwarz-Weiss, nur diese nutzt die Seite. Fotos mit Masken sind nicht in der Seite.
- Namen in der Galerie nur, wo die Beschreibung bei Instagram sie nennt (Taper Fade, Fade). Alle anderen sind nur nummeriert.

## Vor einer Veröffentlichung klären

- Erlaubnis von Aslan für Fotos, Clips, Logo und Löwen-Emblem. Gesichter von Kunden nur in der internen Demo.
- Der Imagefilm stammt vermutlich von einem Videografen (im Material war kurz ein Wasserzeichen «Taniban Films» zu sehen, diese Stelle ist herausgeschnitten). Erlaubnis des Filmers einholen, Originaldateien in hoher Qualität verlangen.
- Echtes Logo (Vektor) von Aslan statt dem aus dem Video freigestellten.
- Löwenmodell: CC BY 4.0, Namensnennung im Footer (siehe `LIZENZEN.md`).

## Ideen für später (gibt es bei Aslan nicht, deshalb nicht eingebaut)

Mitgliedschaften, Gutscheinkarten, Anzahlung/Online-Buchung mit Zahlung, Auswahl des Barbiers mit Namen, Bewertungen. Kann Furki Aslan vorschlagen.

## Technik

- `js/scenes.js` (three.js): Löwe `models/loewe.glb` (Meshopt, 2 MB, per Material bronzefarben). Werkzeug-Szene ist entfernt, die Werkzeuge sind jetzt Bilder und SVG-Objekte.
- Hero-Film und Reel sind kleine MP4 ohne Ton. Das Reel ist eng gesetzt (Schlüsselbild alle 4 Bilder) und wird beim Scrollen vor- und zurückgespult.
- Ladezeit (Handy gedrosselt auf 1,6 Mbit, 150 ms): erstes Bild nach ca. 1,1 s, die Ladeanzeige verschwindet spätestens nach 3,5 s, der Löwe blendet danach ein.
- Bei «reduzierte Bewegung»: statische Seite, Film steht, Reel mit Bedienelementen.
- Unbenutzt und löschbar: `js/tool3d.js`, `img/` (alte Platzhalterfotos von Unsplash).
