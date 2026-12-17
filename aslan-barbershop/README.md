# Aslan Barbershop, Uster (Designkonzept)

**Kein offizieller Auftritt.** Dies ist ein Designkonzept auf Grundlage der öffentlichen Website barbershop-aslan.ch. Es wurde nichts veröffentlicht, nichts versendet, und es gibt keinen Kontakt zum Kunden. Der Hinweis steht im Footer der Seite, dazu `noindex` im Kopf.

## Ansehen

```bash
cd aslan-barbershop
python3 -m http.server 8766        # dann http://127.0.0.1:8766 öffnen
```

Kein Build, keine Installation. Die Schriften kommen von `api.fontshare.com`, dafür braucht der Browser Internet. Beim Aufruf von `frames/manifest.json` erscheint ein 404 in der Konsole, solange noch keine echten Frames da sind. Das ist gewollt (siehe unten).

## Echte Daten und Quelle

Alles stammt von **barbershop-aslan.ch**, Stand **16. Dezember 2026**. Nichts erfunden: keine Bewertungen, keine Teamnamen, keine Marken.

| Angabe | Wert |
|---|---|
| Adresse | Freiestrasse 12, 8610 Uster |
| Telefon | +41 44 940 00 50 |
| Seit | 2017 |
| Öffnungszeiten | Mo bis Fr 10:00 bis 19:00, Sa 09:00 bis 16:00, So geschlossen |
| Preise | Haarschnitt ab 30.–, Bartrasur ab 17.–, Kinder (bis 12) 25.–, Waxing 10.–, Peeling 10.–, Waschen 5.– |
| Texte | «Klassische Schnitte und moderne Styles», Termin telefonisch oder spontan: sinngemäss von der Seite |

**Abweichung auf der bestehenden Seite:** Die Meta-Beschreibung nennt «Zürich», die Adresse ist aber Uster. Wir nehmen Uster.

**Annahmen im Konzept** (mit dem Kunden klären): Die Terminwahl rechnet im **30-Minuten-Takt**, die letzte Zeit ist 30 Minuten vor Ladenschluss. Die echte Termindauer pro Leistung und Feiertagszeiten kennen wir nicht.

## Gestaltung

| | |
|---|---|
| Papier `#EAE8E2` | gebrochenes Weiss, kühl statt Creme |
| Tiefschwarz `#050505` | Sequenz, Fuss, Text |
| Ochsenblut `#5B0E14` | Anruf-Button, Termin-Bereich, Stange |
| Bevellier | Titel, sehr gross und schmal |
| Sentient | Fliesstext, ruhige Serif |

**Wiederkehrendes Motiv: die Barber-Stange.** Rot-weisser 45-Grad-Streifen als: feiner Rand links (dreht beim Scrollen mit), Trennlinie, Schnittkante in der Sequenz, Fortschrittsbalken, Markierung für den heutigen Tag, Rahmen des Ergebnisses. Dazu die rote Linie unter dem Preis beim Hover.

Bewusst nicht benutzt: Verläufe, Emojis, runde Karten-Raster, nummerierte Kreise, Grossbuchstaben-Etiketten, einzeln hervorgehobene Wörter, Neon.

## Bewegung (GSAP, ScrollTrigger, Lenis)

1. **Hero:** `ASLAN` erscheint Buchstabe für Buchstabe und bleibt stehen. Darunter der Telefon-Button.
2. **Haarschnitt-Sequenz:** fixierte Sektion, Canvas-Player. Eine Schnittkante läuft von oben nach unten, dazu Waschen, Schneiden, Fade, Fertig.
3. **Preise:** grosse Liste, Zeilen gleiten beim Scrollen herein, beim Hover (am Handy beim Einblenden) zieht sich die rote Linie unter den Preis.
4. **Termin:** Leistung, Tag, Uhrzeit nach den echten Öffnungszeiten. Am Ende «Termin per Telefon bestätigen» mit Anruf-Button. Es wird nichts gebucht, gespeichert oder gesendet.
5. **Desktop:** magnetische Buttons, Bilder neigen sich leicht zur Maus. **Handy:** sanftes Parallax beim Scrollen, kein Gyroskop.
6. **Öffnungszeiten:** «Jetzt geöffnet / geschlossen» nach Zürcher Zeit, egal wo der Besucher sitzt. Der heutige Tag ist markiert.
7. **Reduzierte Bewegung:** Wer sie im Betriebssystem eingestellt hat, bekommt eine vollständige, statische Seite ohne Lenis, Pin und Animation. Die Zeit-Logik und die Terminauswahl laufen weiter.

## Echte Videoframes in die Sequenz einsetzen

Die Sequenz ist ein Canvas-Player. Solange `frames/manifest.json` fehlt, zeigt sie zwei **Platzhalterfotos** (Unsplash) mit Schnittkante. Sobald das Manifest da ist, spielt sie die Frames Bild für Bild ab, gesteuert vom Scrollen.

```bash
# Video (am besten Hochformat 4:5, 5 bis 8 Sekunden) in Frames umwandeln:
./frames/make-frames.sh /pfad/zu/schnitt.mp4 24 1080
```

Das Skript ruft im Kern diesen ffmpeg-Befehl auf und schreibt das Manifest:

```bash
ffmpeg -i schnitt.mp4 -vf "fps=24,scale=1080:-2" -q:v 4 frames/f_%04d.jpg
echo '{"count": 144, "pattern": "frames/f_%04d.jpg", "start": 1}' > frames/manifest.json
```

Richtwerte: 24 Bilder pro Sekunde, 1080 Pixel Breite, `-q:v 4` ergibt etwa 60 bis 100 KB pro Frame. Für Handys reichen 5 Sekunden (120 Frames). Mehr Frames sind schöner, kosten aber Daten. Mit echten Frames entfällt die Schnittkante, weil dann das Video selbst den Schnitt zeigt. Die vier Wörter laufen bei 22 %, 55 % und 88 % des Weges. Das lässt sich im `render()` in `js/main.js` anpassen.

## Lizenzen (geprüft am 15./16. Dezember 2026, keine Rechtsberatung)

| Baustein | Lizenz | Kommerziell? |
|---|---|---|
| GSAP 3.15.1 und ScrollTrigger | GSAP Standard "No Charge" License (Webflow), Text gelesen auf gsap.com/standard-license | Ja, kostenlos. Verboten nur in Werkzeugen, die ohne Code visuelle Animationen bauen und Webflow konkurrieren. Lizenzhinweise in den Dateien nicht entfernen. |
| Lenis 1.3.30 | MIT, Text in `vendor/LICENSE-lenis.txt` | Ja, Hinweis mitliefern (erledigt). |
| Bevellier und Sentient (Fontshare) | ITF Free Font License 2.0, Text aus dem Download gelesen (identisch mit Gambetta) | Ja, kostenlos auch kommerziell. **Nicht verändern** (auch kein Subsetting oder Umwandeln), **nicht weitergeben** (auch nicht über ein Repository). Selbst hosten auf der eigenen Website ist erlaubt. |
| Fotos | Unsplash-Lizenz | Platzhalter. Für den Kunden werden echte Fotos genommen. |

Die Schriftdateien liegen deshalb **nicht** im Repo. Die Seite lädt sie über die Fontshare-API, das erlaubt die Lizenz. Dabei sieht Fontshare die IP-Adresse der Besucher. Für die echte Seite: Originaldateien bei Fontshare laden und auf dem Server des Kunden selbst hosten (nicht ins Repo, nicht per Mail an den Kunden), und in der Datenschutzerklärung berücksichtigen. Details zum GSAP- und Fontshare-Wortlaut: `../cafe-zuerich/LIZENZEN.md`.

## Qualität und Technik

- Handy zuerst gebaut, getestet bei 390 × 844 und 1440 × 900, ohne Überlauf nach rechts.
- Bilder als WebP: Hero in zwei Grössen (`srcset`), Sequenz in 1080 × 1350. Zusammen etwa 0,5 MB Bilder, dazu etwa 0,15 MB Skripte.
- Flüssigkeit: Es wird nur gezeichnet, wenn sich etwas ändert. Der Canvas hat höchstens doppelte Pixeldichte. Bewegt werden nur `transform` und `opacity`. Das Filmkorn ist ein winziges Kachelbild, kein Filter. Auf dem Handy nutzt Lenis das normale Touch-Scrollen.
- Tastatur: sichtbarer Fokus, Terminauswahl mit echten Radio-Schaltern (Pfeiltasten), Sprunglink zu den Preisen.
- Kontrast: Papier auf Tiefschwarz und Ochsenblut sowie Tiefschwarz auf Papier liegen deutlich über 7:1.

## Dateien

`index.html`, `css/style.css`, `js/main.js`, `vendor/` (GSAP, ScrollTrigger, Lenis samt Lizenz), `img/` (Platzhalter), `frames/` (für das Video, Skript `make-frames.sh`), `screenshots/`.

## Das brauchen wir vom Kunden

1. **Erlaubnis**, dass wir die Seite neu gestalten, und seine Zustimmung, bevor etwas öffentlich geht.
2. **Echte Fotos** von Laden, Stühlen, Werkzeug, Fassade, Arbeit am Kunden. Querformat und Hochformat, mindestens 2000 Pixel Seitenlänge. Dazu die Einwilligung der abgebildeten Personen.
3. **Ein Video** vom Haarschnitt für die Sequenz: Hochformat, 5 bis 8 Sekunden, ruhige Kamera, gutes Licht, vom Waschen bis zum fertigen Fade. Am besten mit Einwilligung des Kunden im Bild.
4. **Logo** in Vektorform, falls es verwendet werden soll.
5. **Bestätigung der Daten:** Adresse, Telefon, Öffnungszeiten (auch Feiertage und Ferien), Preise. Ist es Uster oder Zürich in der Beschreibung?
6. **Termine:** Wie lange dauert ein Haarschnitt, Bartrasur und so weiter? Gibt es ein Buchungssystem, oder bleibt es beim Anruf? Gibt es WhatsApp?
7. **Texte:** Soll das Team genannt werden (nur mit Namen, die er freigibt)? Welche Marken (nur auf Wunsch)? Echte Kundenstimmen nur mit Erlaubnis der Personen.
8. **Impressum und Datenschutz:** bestehende Texte, und die Entscheidung zum Selbst-Hosting der Schrift.
9. **Domain und Hosting:** wohin die Seite soll und wer sie betreut. Die bestehende Seite stammt laut Fusszeile von einer Agentur. Das ist vorher zu klären.

## Screenshots (17. Dezember 2026)

`screenshots/` enthält Handy (390 × 844) und Desktop (1440 × 900), je 6 Stellen, dazu `uebersicht.png` und `uebersicht-vorher.png`. Neu erzeugen (Server auf Port 8766 muss laufen):

```bash
node screenshots/shoot.js /tmp/shots && node screenshots/sheet.js /tmp/shots screenshots/uebersicht.png "Titel" 2
```

Verbessert nach der Prüfung:
- **Fehler am Handy:** Die Preiszeilen gleiten von rechts herein und machten die Seite kurz breiter. Das Handy zoomte heraus, «Anrufen» oben rechts war abgeschnitten. Jetzt mit `overflow-x: clip` an `html` und `.prices` behoben.
- **Desktop-Sequenz:** Die linke Hälfte war leer. Jetzt stehen dort alle vier Schritte, der aktuelle mit Stangen-Marke.
- **Desktop-Besuch:** Zeiten rechts neben dem Titel statt einer leeren Ecke, grössere Schrift.
- **Desktop-Preise:** Zeilen etwas kleiner, damit mehr auf einen Blick passt.
