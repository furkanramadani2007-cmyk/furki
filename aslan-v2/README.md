# Aslan Barbershop v2 «Der Löwe» (Designkonzept, nur interne Demo)

Kein offizieller Auftritt. Neue Fassung neben `../aslan-barbershop/` (die bleibt). Nichts davon ist veröffentlicht.

```bash
cd aslan-v2 && python3 -m http.server 8767   # http://127.0.0.1:8767
```

## Richtung (Stand 17.12.2026, Nachtschicht)

Riesige Grotesk (Cabinet Grotesk, dünn + fett in einer Zeile), warmer Kino-Look in Farbe (ein Filter für alle Fotos und Videos), Gold nur an den Knöpfen, Bronze nur am Löwen. Die erste Fassung war Schwarz-Weiss, Furki wollte danach wieder Farbe. Pro Abschnitt ein kurzer Satz. Vorbilder für die Wirkung (nichts kopiert): Reels «KONKRETE» (Hero-Kamerafahrt, riesige Titel) und «hard part» (Licht folgt dem Objekt, Preisliste mit Nummern, Termin in Schritten).

Ablauf der Seite: Ladeanzeige (Logo zeichnet sich) → Hero-Imagefilm S/W mit «ASLAN» → vorgerendeter Bronze-Löwe (Kamerafahrt als Bildfolge, vom Scrollen gesteuert), Lichtkegel folgt Maus/Handy-Neigung → «Sieh den Nacken, bevor du sitzt.» (Fade-Raster, Tippen = gross) → Reel läuft mit dem Scrollen → Lounge → Werkzeug → «Jeder Schnitt hat eine Nummer.» (#0–#5, beim Berühren erscheint ein Werkzeug) → Termin (Leistung → Tag → Uhrzeit → Anrufen) → «Auch ohne Termin.» mit Live-Status, Zeiten, Adresse, Route.

## Material (`media/`)

Aus der Bildschirmaufnahme des Instagram-Profils barbershop_aslan (vom Nutzer geliefert), ausgeschnitten mit ffmpeg. Qualität ist begrenzt (Aufnahme 592 px breit). `media/UEBERSICHT.png` zeigt alles.

- `fotos/` Fade-Fotos farbig (Raster-Kacheln, 2x hochskaliert), `clips/` Film und Reel farbig, `stills/` Einzelbilder, `logo-weiss.png` / `logo-linie.png` (aus dem Schluss-Clip freigestellt).
- `farbe/` dieselben Dateien mit dem warmen Kino-Look (Filter siehe unten), nur diese nutzt die Seite. `sw/` ist die frühere Schwarz-Weiss-Fassung. `farbe/werkzeug/` Nahaufnahmen für die Preisliste (rembg-Freistellen war wegen der Bildqualität nicht möglich, deshalb Fotos statt Freisteller). Fotos mit Masken sind nicht in der Seite.
- Farblook (ffmpeg): `curves=all='0/0 0.05/0.028 0.5/0.5 0.92/0.9 1/0.97',eq=contrast=1.07:saturation=0.86:gamma=1.02,colorbalance=rs=-0.015:bs=0.02:rm=0.04:gm=0.01:bm=-0.045:rh=0.06:gh=0.02:bh=-0.08`. Die Nachtszene wird vorher aufgehellt.
- `loewe/desktop` (90 Bilder, 1280x720) und `loewe/handy` (60 Bilder, 432x768): Kamerafahrt um den Löwen, erzeugt mit `python3 -m http.server 8767` und `node tools/render-lion.js desktop 90 /tmp/ordner`, danach `python3 tools/nachbearbeiten.py`. Einstellungen (Metall 0.9, Rauheit 0.45, Patina, Licht) stehen in `tools/render-lion.html`.
- Namen in der Galerie nur, wo die Beschreibung bei Instagram sie nennt (Taper Fade, Fade). Alle anderen sind nur nummeriert.

## Vor einer Veröffentlichung klären

- Erlaubnis von Aslan für Fotos, Clips, Logo und Löwen-Emblem. Gesichter von Kunden nur in der internen Demo.
- Der Imagefilm stammt vermutlich von einem Videografen (im Material war kurz ein Wasserzeichen «Taniban Films» zu sehen, diese Stelle ist herausgeschnitten). Erlaubnis des Filmers einholen, Originaldateien in hoher Qualität verlangen.
- Echtes Logo (Vektor) von Aslan statt dem aus dem Video freigestellten.
- Löwenmodell: CC BY 4.0, Namensnennung im Footer (siehe `LIZENZEN.md`).

## Ideen für später (gibt es bei Aslan nicht, deshalb nicht eingebaut)

Mitgliedschaften, Gutscheinkarten, Anzahlung/Online-Buchung mit Zahlung, Auswahl des Barbiers mit Namen, Bewertungen. Kann Furki Aslan vorschlagen.

## Technik

- Der Löwe läuft nicht mehr live in three.js, sondern als Bildfolge auf einem Canvas (`js/main.js`, Funktion `lionSeq`). Die Seite lädt dadurch kein three.js und kein GLB mehr. `js/scenes.js` ist leer, `models/loewe.glb` ist nur noch die Quelle fürs Rendern.
- Hero-Film und Reel sind kleine MP4 ohne Ton. Das Reel ist eng gesetzt (Schlüsselbild alle 4 Bilder) und wird beim Scrollen vor- und zurückgespult.
- Ladezeit: erstes Bild nach ca. 1 s, die Ladeanzeige verschwindet spätestens nach 3,5 s. Der Löwe lädt das erste Bild sofort, die restlichen Bilder der Folge nach und nach.
- Bei «reduzierte Bewegung»: statische Seite, Film steht, Reel mit Bedienelementen.
- Unbenutzt und löschbar: `js/tool3d.js`, `js/scenes.js`, `img/`, `vendor/three*` und `vendor/GLTFLoader.js` (nur das Render-Werkzeug braucht sie).

## Runde «Pflicht und Zusatz» (18.12.)

Aus dem Vergleich mit barbershop-aslan.ch übernommen: `impressum.html` und `datenschutz.html` (Platzhalter mit den Daten der offiziellen Seite, keine Rechtsberatung), Google-Karte mit Route (lädt erst nach Tippen auf «Karte laden»), Link «Bewertungen auf Google ansehen» (keine erfundenen Bewertungen).

Zusätzlich: Dock am unteren Rand auf dem Handy (Anrufen + WhatsApp, `wa.me/41786010101`), Instagram-Wand mit 6 Fades und Link, Platzhalter «Online-Termin buchen (bald)».

Offen, von Aslan zu klären:
- Gründungsjahr: offizielle Seite 2017, Instagram 2018. Auf der Seite steht neutral «Gentlemen's Barber Lounge in Uster».
- Impressum der offiziellen Seite nennt «8134 Zürich», der Laden ist in Uster.
- Instagram-Name: Material kam von `barbershop_aslan`, das offizielle Impressum verlinkt `aslanbarbershop_ch`. Link in `index.html` prüfen.
- Hat 078 601 01 01 WhatsApp?
- Schriften später selbst hosten, dann entfällt der Fontshare-Hinweis im Datenschutz.
