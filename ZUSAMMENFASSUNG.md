# Zusammenfassung der Sitzung

Stand: 15. Dezember 2026 · Branch `claude/hoodbarber-website-1797200057` · Repo `furkanramadani2007-cmyk/furki`

Diese Datei fasst zusammen, was seit dem Start gebaut wurde, was davon funktioniert und was noch offen ist. Alles ist privat. Nichts wurde öffentlich gemacht, keine E-Mail verschickt, nichts gepostet.

---

## 1. Der Weg in Kurzform

1. **ECC installiert.** `npx ecc-universal@2.2.3 setup` (Projekt-Umfang). Das Repo war leer, deshalb habe ich `main` mit einer README angelegt. Pull Request #1 ist gemergt, `main` ist Standard-Branch.
2. **Hood Barber 32** (`hoodbarber.ch`): erste Website von Hand, als erkundbarer 3D-Laden. Nur privat zum Anschauen.
3. **Reel im Memphis-Diorama-Stil** mit Lemo-Opuscar (`hoodbarber-reel/`).
4. **Studio-Engine** (`studio/`): Aus einer Firmen-Website oder einem Firmennamen entsteht eine begehbare 3D-Seite mit Zeichentrick-Figuren, dazu Demo-Video, Reel, E-Mail-Entwurf, Social-Post und Bericht.
5. **Handbuch und Wissen:** `CLAUDE.md`, `ANLEITUNG.md`, `UEBERSICHT.html` und der Ordner `wissen/` (das «Gehirn»), damit kein neuer Chat bei null anfängt.
6. **Geld, Recht, Werkzeuge:** Ideen mit Preisen und Aufwand, Rechts-Checkliste, Gratis-Werkzeuge, Video-Wege, Auswertung deiner 14 GitHub-Sterne.
7. **Aktuell:** One-Page-Website für ein Café in Zürich (GSAP, ScrollTrigger, Lenis, Fontshare-Serif). Vorbereitung ist erledigt, die Seite selbst ist **noch nicht gebaut**.

---

## 2. Dateien im Repo

| Pfad | Was es ist |
|---|---|
| `CLAUDE.md` | Firmen-Handbuch. Wird in jedem Chat automatisch geladen. |
| `ANLEITUNG.md` | Einfache Erklärung für Menschen. |
| `README.md` | Einstieg mit Links. |
| `UEBERSICHT.html` | Übersichtsseite (auch als privates Artifact veröffentlicht). |
| `hoodbarber/` | Erste handgebaute 3D-Website, Vorbild für die Engine. |
| `hoodbarber-reel/` | Memphis-Diorama-Reel: Quellcode, `TREATMENT.md`, `build.sh`. Gerenderte Videos sind per `.gitignore` ausgeschlossen. |
| `studio/` | Die Engine: `run.mjs`, `departments/` (scout, ceo, coder, qa, marketing, serve, i18n), `engine/` (three.js r170 mitgeliefert, Kits, Figuren, Möbel), `tools/` (Selbsttests), `README.md`. |
| `studio/out/<kunde>/` | Ergebnisse je Kunde: hoodbarber-ch, hotel-alpenblick, iron-gym, trattoria-bella, blumen-mia, treuhand-keller (plus `_selftest-*`, nur für Tests). |
| `.claude/skills/studio`, `reel`, `frontend-design` | Drei Skills. `frontend-design` stammt von Anthropic (Apache-2.0), die Lizenz liegt dabei. |
| `wissen/README.md` | Inhaltsverzeichnis des Gehirns. |
| `wissen/design-regeln.md` | Woran man KI-Optik erkennt, Planungsablauf, ehrliche Schwächen der Engine, Checkliste vor Abgabe. |
| `wissen/stilkarten/` | Vorlage und erste Stilkarte (Hotel-Grundriss-Reel). |
| `wissen/geld-ideen.md`, `geld-uebersicht.html` | Verdienstideen, Rechner, Pakete (490 / 890 / 1490 CHF), 30-Tage-Plan. Auch als privates Artifact veröffentlicht. |
| `wissen/recht-checkliste.md` | Rechtliche Stolpersteine (CH). Keine Rechtsberatung. |
| `wissen/gratis-werkzeuge.md` | Gratis-Tools, mit ✅ geprüft / ❓ unklar markiert. |
| `wissen/skills-empfehlungen.md` | Welche weiteren Skills sich lohnen. |
| `wissen/stars.md`, `stars.sh` | Bewertung deiner 14 Sterne mit Lizenzen. |
| `wissen/video-wege.md` | Warum Code-Videos nach KI aussehen und welche Alternativen es gibt. |

Letzter Commit vor dieser Datei: `51c9d76`. Alles bis dahin ist committed und gepusht. Der Arbeitsbaum war beim Prüfen sauber.

---

## 3. Installiert und eingerichtet

- **ECC-Plugin** (v2.2.3), aktiv über `.claude/settings.json`. Es bringt Agenten, Skills und Hooks mit. Die Hooks («GateGuard») verlangen vor jeder neuen Datei kurze Angaben, bevor sie schreiben lassen. Das ist gewollt.
- **Eigene Skills:** `/studio`, `/reel`, `frontend-design`.
- **Playwright und Chromium** sind in der Cloud schon vorhanden. Kein `npm install` im Ordner `studio/`.
- **ffmpeg:** System-Version 6.1, zusätzlich ffmpeg 9 über imageio-ffmpeg (nur im Arbeitsordner der Sitzung, nicht im Repo).
- **Netzwerk-Freigabe** in der Umgebung «furki»: `hoodbarber.ch`, `www.hoodbarber.ch`, `api.fontshare.com`, `cdn.fontshare.com`. Die beiden Fontshare-Hosts habe ich für das Café-Projekt freigeben lassen.
- **Für das Café vorbereitet** (nur im temporären Arbeitsordner, noch nicht im Repo): `gsap` 3.15.1 mit `ScrollTrigger`, `lenis` 1.3.30. Die Fontshare-Schrift **Gambetta** (Serif) ist jetzt abrufbar.

---

## 4. Was funktioniert

- `node studio/run.mjs new <website>` erzeugt für jede Branche die komplette Kundenmappe. Branchen-Kits: Barbershop, Restaurant, Hotel, Fitnessstudio, Laden, Büro.
- `cd studio && npm test` (Scout-Test und Selbsttest): alle 6 Branchen grün.
- Zusätzliche Funktionen: englische Seiten, SEO-Tags mit schema.org, Reel-Modus (`?reel`), Telefonnummern-Formatierung, Zonen werden automatisch gefüllt.
- Das Memphis-Reel ist gebaut. Der Lesbarkeitstest für die Einblendungen ist bestanden.
- Rechner und Übersichtsseiten sind geprüft (zwei Fehler behoben: doppelte ID, überlappende Beschriftungen).
- Neu: Der Look kommt aus Logo und Fotos (`look.json`). Bei Hood Barber 32 findet die Analyse das Vorhang-Blau und den Holzton, passend zum echten Laden.
- Neu: `scene.figures: "glb"` in `overrides.json` setzt realistische Figuren in den Laden (Beispiel-Modelle per `node studio/tools/getmodels.mjs`, nicht im Repo).

---

## 5. Ehrlich gesagt: Grenzen

- Die Engine zeichnet Figuren und Räume per Code. Das sieht **nach KI aus** und erreicht nicht die Qualität echter Video-KI-Reels (Higgsfield, Kling und ähnliche). ECC ist ein Werkzeugkasten zum Programmieren, kein Video-Generator.
- Bekannte Design-Schwächen der Engine (nummerierte Kreise, Grossbuchstaben-Labels, Karten-Raster, dunkel mit Akzentfarbe) sind in `wissen/design-regeln.md` offen aufgeführt.
- Realistischere Wege stehen in `wissen/video-wege.md`: Wan 2.2 lokal, bezahlte Testzugänge, Mixamo/Blender/MetaHuman, eigene Handy-Clips.
- Preise, Kosten und Einnahmen in `wissen/` sind Annahmen und Herstellerangaben, keine Garantie.
- Lizenzen sind teils unklar. Offen bleibt zum Beispiel: GSAP- und Lenis-Lizenz für Kundenprojekte prüfen, Fontshare-Lizenz für kommerzielle Nutzung prüfen. Lemo-Stilanleitungen sind nur nicht-kommerziell (CC BY-NC).

---

## 6. Offen

**Sofort:**
1. **Café-Website Zürich bauen.** Ordner `cafe-zuerich/` gibt es noch nicht. Auftrag: Hero mit grossem Titel, der beim Scrollen auseinanderfährt; danach fixierte Sektion, in der ein Bild zoomt und Text einblendet; Fontshare-Serif; keine Verläufe, keine Emojis, keine runden Karten-Raster; danach mit Playwright Screenshots prüfen und alles verbessern, was billig aussieht.
2. **PR #2 mergen** (das machst du). Erst dann bekommen neue Chats `CLAUDE.md` und `wissen/`.

**Beantwortet:**
3. Keine NVIDIA-Grafikkarte (nur Intel) → Wan 2.2 lokal fällt weg. Bleiben: bezahlte Testzugänge oder eigene Handy-Clips (`wissen/video-wege.md`).

**Erledigt am 17. Dezember (deine Vorschläge 4 und 6):**
4. Look pro Kunde aus Logo und Fotos (Farben, hell/dunkel, Schrift) – `studio/departments/look.mjs`.
6. Realistische Figuren als Option (`.glb`, Mixamo-Skelett) – `studio/engine/glbfig.js`. Erste Version: läuft in allen 6 Branchen, aber mit nur zwei Beispiel-Modellen, passende Kleidung pro Rolle fehlt noch.

**Vorschläge, noch offen (nur mit deinem Ja):**
5. Untertitel und Ton im Stil von ffmpeg-skill für die Engine-Reels.
7. Passende Skills aus `wissen/skills-empfehlungen.md` installieren (Favoriten aus deinen Sternen: ffmpeg-skill, claude-video, cal.diy, Cap, openwhispr).
8. Bei Lemo-Opuscar nachfragen, ob kommerzielle Nutzung erlaubt ist.

---

## 7. Spielregeln, die gelten

- Nichts veröffentlichen, keine E-Mails senden, nichts posten, ausser du willst es ausdrücklich.
- Kunden-Demos sind «Designkonzept, kein offizieller Auftritt». Fotos und Logos von Kunden nur mit deren Einverständnis.
- Keine Geheimnisse in Umgebungsvariablen. Zugangsdaten nur über den dafür vorgesehenen Weg.
- Sicherheits-Werkzeuge (zum Beispiel Claude-BugHunter) nur mit schriftlicher Erlaubnis des Eigentümers einsetzen. Unbefugter Zugriff ist in der Schweiz strafbar (Art. 143bis StGB). Das ist keine Rechtsberatung.
