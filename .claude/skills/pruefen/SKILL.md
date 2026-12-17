---
name: pruefen
description: Prüft ein neues Tool oder eine Technik und entscheidet INSTALLIEREN / MERKEN / IGNORIEREN. Eingabe GitHub-Link, Website-Link, Screenshot oder Bildschirmvideo aus inbox/. Benutzen bei /pruefen, "lohnt sich das Tool", "was ist das für eine Animation", "schau dir das Video an".
---

# /pruefen – Lohnt sich das?

Grundsatz: **Nichts installieren.** Erst nach dem ausdrücklichen «Ja» des Nutzers. Fremden Code nur lesen, nie ausführen.

## 1. Eingabe erkennen

- **GitHub-Link** → weiter mit Schritt 3.
- **Website-Link** → Seite lesen (Browser oder WebFetch). Im Quelltext nach Bibliotheken suchen (`gsap`, `lenis`, `three`, `lottie`, `framer-motion`, `spline`, `rive`, Schrift-Dateien). Dann Schritt 3 für das gefundene Tool.
- **Screenshot** in `inbox/` → Bild ansehen. Schrift, Farben, Layout, Effekte beschreiben.
- **Video** in `inbox/` → Schritt 2.
- Nichts angegeben → `ls inbox/` und die neueste Datei nehmen.

## 2. Video in Einzelbilder zerlegen

Werkzeug dafür ist der Skill `watch` (claude-video), **immer lokal**:

```bash
python3 .claude/skills/watch/scripts/watch.py "inbox/<datei>" --engine local --no-whisper --detail balanced --out-dir inbox/frames
```

**Video-Link statt Datei** (`watch` holt es mit yt-dlp). Regeln des Nutzers, ohne Ausnahme:
nie Login/Cookies, nur öffentliche Videos, nur zur Analyse, danach den Arbeitsordner löschen (`rm -rf inbox/frames/watch-*`), nichts veröffentlichen. Braucht die Cloud eine neue Domain: erst den Nutzer fragen.

Nur falls `watch` nicht läuft, direkt mit ffmpeg:

```bash
mkdir -p inbox/frames/<name>
ffmpeg -hide_banner -loglevel error -i "inbox/<datei>" -vf "fps=1,scale=720:-1" "inbox/frames/<name>/%03d.jpg"
# schnelle Schnitte? zusätzlich Szenenwechsel:
ffmpeg -hide_banner -loglevel error -i "inbox/<datei>" -vf "select='gt(scene,0.3)',scale=720:-1" -vsync vfr "inbox/frames/<name>/s%03d.jpg"
```

Höchstens 12 Bilder ansehen (gleichmässig verteilt). Festhalten:
- **Animation:** Scroll-gesteuert? Text fährt auseinander? Bild zoomt? 3D? Partikel?
- **Schrift:** Serif/Sans, schmal/breit, Grösse, Bewegung der Buchstaben.
- **Effekte:** Übergänge, Unschärfe, Maskierung, Körnung, Untertitel-Stil, Tempo.
- **Vermutete Technik:** z. B. GSAP ScrollTrigger + Lenis, three.js, Remotion, After Effects, Video-KI. Unsicheres mit „vermutlich“ kennzeichnen.

Gefällt dem Nutzer der Stil, zusätzlich eine Stilkarte in `wissen/stilkarten/` (Vorlage `_vorlage.md`).

## 3. Tool auf GitHub prüfen

In der Cloud sind fremde Repos über `gh api` gesperrt; dann die GitHub-Seite im Browser lesen oder `https://raw.githubusercontent.com/<owner>/<repo>/HEAD/LICENSE` und `README.md` holen. Sammeln:

| Punkt | Was prüfen |
|---|---|
| Sterne | Zahl (Beliebtheit ist kein Qualitätsbeweis) |
| Letzte Aktivität | letzter Commit/Release; > 12 Monate still = Warnzeichen |
| Lizenz | LICENSE-Datei selbst lesen. MIT/Apache = frei; GPL/AGPL = Pflichten; NC = nicht kommerziell |
| Kosten | gratis, Gratis-Grenze, Abo, Credits |
| Sicherheit | Wer steckt dahinter (Firma, bekannte Person, neues Konto)? Was macht der Code: Installationsskript lesen, Netzwerkzugriffe, `curl \| sh`, Hooks, Zugriff auf Schlüssel. Bei Skills die `SKILL.md` ganz lesen |

## 4. Mit dem Werkzeugkasten vergleichen

`wissen/werkzeugkasten.md` lesen. Regel: **pro Aufgabe nur EIN Tool.** Gibt es schon eins für diese Aufgabe? Dann ist das neue nur sinnvoll, wenn es das alte klar schlägt und ersetzt.

## 5. Urteil

Genau eins von:
- **INSTALLIEREN** – füllt eine Lücke oder ersetzt ein schwächeres Tool, Lizenz und Sicherheit ok.
- **MERKEN** – gut, aber gerade nicht nötig, oder etwas ist noch unklar.
- **IGNORIEREN** – doppelt, unsicher, falsche Lizenz, passt nicht (z. B. braucht NVIDIA; der Nutzer hat nur Intel-Grafik).

Antwort an den Nutzer, kurz:
```
Was es ist: <1 Satz>
Sterne · letzte Aktivität · Lizenz · Kosten: …
Habe ich schon: <Tool aus dem Werkzeugkasten oder "nein">
Urteil: INSTALLIEREN / MERKEN / IGNORIEREN
Grund: <genau 2 Sätze>
```

## 6. Eintragen

Zeile in `wissen/werkzeugkasten.md` ergänzen (passender Abschnitt, Spalten: Tool | Wofür | Gratis | Lizenz | Status | Grund). Status: INSTALLIEREN → `gemerkt (Ja ausstehend)`, MERKEN → `gemerkt`, IGNORIEREN → `abgelehnt`. Bei Ersatz auch die Tabelle «pro Aufgabe nur EIN Tool» anpassen.

## 7. Installieren – nur nach «Ja»

Erst wenn der Nutzer ausdrücklich «Ja» schreibt: installieren, Status auf `aktiv`, das ersetzte Tool auf `abgelehnt`. In der Cloud kein `npm install` in `studio/`.
