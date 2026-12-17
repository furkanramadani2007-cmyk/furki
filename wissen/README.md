# Das Gehirn (wissen/)

Hier steht, was Claude in diesem Repo **schon weiss**, damit es nicht jedes Mal bei null anfängt. Jeder Chat liest zuerst `CLAUDE.md`, und das verweist hierher.

## Wann welche Datei lesen

| Aufgabe | Datei |
|---|---|
| Website oder Seite gestalten, „sieht nach KI aus“ vermeiden | `design-regeln.md` und der Skill `frontend-design` |
| Eine gute Vorlage nachbauen (Reel, Website, Animation) | `stilkarten/` – eine Karte pro Vorbild, Vorlage in `stilkarten/_vorlage.md` |
| Geld verdienen, Angebote, Preise, Kunden finden | `geld-ideen.md` (Text) und `geld-uebersicht.html` (Diagramm, Rechner, Pakete, 30-Tage-Plan) |
| Rechtliches: Nutzungsbedingungen, Schweiz, Bilder, Werbe-Mails | `recht-checkliste.md` |
| Gratis-Werkzeuge statt Abos (Hosting, Video, 3D, KI) | `gratis-werkzeuge.md` |
| Warum Videos nach KI aussehen; Video-KI, gratis/günstig, echte 3D-Menschen | `video-wege.md` |
| Welche Skills es gibt, was installiert ist | `skills-empfehlungen.md` |
| Deine GitHub-Sterne mit Lizenz und Bewertung | `stars.md` |
| Welche Tools aktiv/gemerkt/abgelehnt sind (pro Aufgabe ein Tool) | `werkzeugkasten.md` |
| Schritt-für-Schritt: Website, Reel, 3D-Figur | `ablaeufe/` (Skill `/ablauf`) |

## So lernt das Gehirn dazu

1. Du siehst ein Reel oder eine Website, die dir gefällt.
2. Du schickst Claude eine **Bildschirmaufnahme** oder Screenshots (Instagram selbst kann Claude hier nicht öffnen).
3. Claude schaut Bild für Bild hin und schreibt eine **Stilkarte** in `stilkarten/`: Aufbau, Farben, Schrift, Bewegung, Tempo.
4. Ab da gilt die Karte für alle Chats. Neue Aufträge können sagen: „Mach es im Stil von `stilkarten/<name>`“.

## Regeln für dieses Gehirn

- Nur Fakten aufschreiben, die geprüft sind. Unsicheres mit „prüfen“ markieren.
- Kurz bleiben. Lieber eine Zeile mit Quelle als ein Absatz ohne.
- Nichts Persönliches von Kunden hier speichern.
