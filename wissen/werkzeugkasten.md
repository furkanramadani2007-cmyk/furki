# Werkzeugkasten

Alle Werkzeuge an einem Ort. Geprüft am 17.12.2026 in `.claude/`, `.claude/settings.json`, `studio/package.json`, `hoodbarber/package.json`, `vendor/`-Ordnern und `wissen/stars.md`.
Neue Tools trägt `/pruefen` hier ein. Installiert wird nur nach deinem ausdrücklichen «Ja».

**Status:** aktiv = installiert und in Gebrauch · jetzt nutzen = soll rein, wartet auf dein «Ja» · gemerkt = später · abgelehnt = bewusst nicht

## Die Regel: pro Aufgabe nur EIN Tool

Kommt ein neues Tool für eine Aufgabe, die schon belegt ist, muss es das alte **ersetzen** (dann altes auf «abgelehnt»). Zwei Tools für dieselbe Aufgabe gibt es nicht.

| Aufgabe | Das eine Tool | Status |
|---|---|---|
| 3D im Browser | three.js | aktiv |
| Scroll-Animation | GSAP + ScrollTrigger (mit Lenis fürs weiche Scrollen, ein Paar) | aktiv |
| Browser steuern, Screenshots, Demo-Video aufnehmen | Playwright | aktiv |
| Video schneiden, umwandeln, Einzelbilder | ffmpeg | aktiv |
| Website für eine Firma bauen | Skill `studio` | aktiv |
| Reel/Short | Skill `reel` (Studio-Engine) | aktiv |
| Design-Regeln | Skill `frontend-design` | aktiv |
| Programmier-Helfer, Wächter | Plugin ECC | aktiv |
| Reel als gestalteter Film | Remotion (Lemo-Opuscar nicht für Kunden) | gemerkt |
| Video analysieren (für `/pruefen`) | claude-video (`/watch`) | aktiv |
| Reels schneiden, Untertitel, 9:16, Export | ffmpeg-skill | aktiv |
| Sprache zu Text (Untertitel) | faster-whisper, Modell `small` | aktiv |
| Öffentliche Videos holen (nur Analyse) | yt-dlp | aktiv (Regeln unten) |
| Stimme | VoiceStudio | gemerkt |
| Terminbuchung für Kunden | fertiges Tool beim Kunden (cal.diy nur gemerkt) | gemerkt |
| 3D-Figuren | Mixamo | gemerkt |
| 3D-Szenen visuell bearbeiten (Editor) | Spline (MCP) | MERKEN, Nutzer installiert selbst |
| 3D-Modell (GLB) aus einem Foto erzeugen | TRELLIS (Microsoft) über Skill `/bild3d` (gradio_client 2.7.2) | aktiv |

## Plugins

| Tool | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| ECC (`ecc@ecc`, affaan-m/ECC) | über 200 Skills, Agenten, Hooks (GateGuard) fürs Programmieren | ja | MIT ❓prüfen | aktiv | in `.claude/settings.json` eingeschaltet. Macht keine Videos |

## Skills im Repo (`.claude/skills/`)

| Tool | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| `studio` | Firma → 3D-Website, Video, Mail, Post | ja | eigen | aktiv | Kern des Geschäfts |
| `reel` | Reels/Shorts | ja | eigen | aktiv | schnell aus der Engine |
| `frontend-design` | Design ohne „KI-Look“ | ja | Apache-2.0 (anthropics/skills) | aktiv | Lizenz liegt im Ordner |
| `start` | Chef-Übersicht anzeigen | ja | eigen | aktiv | liest `STATUS.md` |
| `pruefen` | neues Tool/Video/Screenshot bewerten | ja | eigen | aktiv | füllt diese Datei |
| `ablauf` | Schritt-für-Schritt-Anleitungen | ja | eigen | aktiv | `wissen/ablaeufe/` |
| `bild3d` | Foto → 3D-Modell (GLB), 3 Screenshots | ja (Gratis-GPU von Hugging Face, Token nötig) | eigen; nutzt TRELLIS (MIT) + rembg/u2net (MIT/Apache) | aktiv | 17.12.2026 auf deinen Wunsch. Siehe «Prüfung Bild zu 3D» unten |
| `watch` (claude-video 0.3.2) | Video in Einzelbilder + Text zerlegen | ja | MIT | aktiv | installiert 17.12.2026 nach deinem «Ja» |
| `ffmpeg-skill` (4.40.17) | Schneiden, Untertitel, 9:16, Lautstärke, Export | ja | MIT | aktiv | installiert 17.12.2026 nach deinem «Ja» |

## MCP-Server

| Tool | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| Spline (`https://mcp.spline.design/mcp`, `--scope user`) | Claude baut 3D-Szenen in Spline, erzeugt 3D-Modelle mit KI | teils: Free 20 Aufrufe/Tag, Wasserzeichen, keine KI, kein Code-Export. KI ab Hobby 12–15 $/Mt. | proprietär (Spline-AGB) | MERKEN – auf deinem PC selbst installiert (17.12.2026) | Siehe Prüfung unten. Nicht im Repo, nicht in der Cloud |

Im Repo selbst ist **kein** MCP-Server eingetragen (keine `.mcp.json`). Verbindungen wie Cloudflare, SketchUp oder Claude Docs hängen am Claude-Konto, nicht am Repo, und werden hier nicht gebraucht.

## npm-Pakete und mitgelieferte Bibliotheken

| Tool | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| playwright (`studio/package.json`) | Screenshots, Demo-Videos, Tests | ja | Apache-2.0 | aktiv | in der Cloud schon da, **kein `npm install`** |
| three.js (`hoodbarber/package.json`, `studio/engine/vendor/`) | 3D im Browser | ja | MIT | aktiv | Engine baut darauf |
| GSAP + ScrollTrigger (`vendor/` in Café/Aslan) | Scroll-Animation | ja | GSAP „No Charge“ seit 2025, kommerziell ok | aktiv | nur auf Branch `claude/cafe-aslan-1797458731` |
| Lenis (`vendor/` in Café/Aslan) | weiches Scrollen | ja | MIT | aktiv | gehört zu GSAP |

## Programme auf dem System

| Tool | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| faster-whisper 1.2.1 + Modell `small` | Untertitel aus Sprache (für ffmpeg-skill) | ja | MIT (Modell: OpenAI Whisper, MIT) | aktiv | dein «Ja» 17.12.2026. Kleines Modell, läuft auf Intel-CPU (int8), keine NVIDIA nötig. Audio bleibt auf dem Computer |
| yt-dlp 2026.12.12 | öffentliche Videos zur Analyse holen (für `watch`) | ja | Unlicense | aktiv | dein «Ja» 17.12.2026, nur mit den Regeln unten |
| ffmpeg | Video schneiden, Einzelbilder (`/pruefen`) | ja | LGPL/GPL | aktiv | Cloud: Version 6.1. Auf deinem Computer prüfen |
| Node.js | Engine starten | ja | MIT | aktiv | Version 22 |
| gradio_client 2.7.2 | steuert Hugging-Face-Demos aus Python (für `/bild3d`) | ja | Apache-2.0 | aktiv | dein Auftrag 17.12.2026. Feste Version, steckt in `werkzeuge/einrichten.py`. Cloud: nur in einer eigenen venv, nie systemweit |
| Remotion | Videos mit Code (Reels mit Untertiteln) | ja bis 3 Personen | eigene Remotion-Lizenz | gemerkt | in `ablaeufe/reel.md` vorgesehen, noch nicht installiert |
| Lemo-Opuscar | Film-Stile aus Code | ja | Code MIT, Stile **CC BY-NC** | aktiv (nur intern) | für Kunden erst LemoLab fragen |
| Mixamo | fertige animierte 3D-Figuren | ja (Adobe-Konto) | Adobe-Bedingungen ❓ | gemerkt | für `ablaeufe/3d.md` |
| Blender | 3D-Figuren bauen | ja | GPL | gemerkt | nur falls Mixamo nicht reicht |

## Deine 14 GitHub-Sterne (deine Bewertung vom 17.12.2026)

| Repo | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| bradautomates/claude-video (`/watch`) | Videos analysieren, für `/pruefen` | ja | MIT | aktiv | v0.3.2 fest in `.claude/skills/watch/`, immer `--engine local` |
| kajisho5/ffmpeg-skill | Reels schneiden, Untertitel, 9:16, Export | ja | MIT | aktiv | v4.40.17 fest in `.claude/skills/ffmpeg-skill/` (ohne Installer und MCP-Server) |
| mrdoob/three.js | 3D im Browser | ja | MIT | gemerkt | schon in der Engine eingebaut, nichts zu installieren |
| debpalash/VoiceStudio | Stimme für Reels | ja | AGPL-3.0 | gemerkt | ohne NVIDIA evtl. langsam; nur die eigene Stimme verwenden |
| chatwoot/chatwoot | Live-Chat als Zusatzverkauf | teils | MIT + Enterprise | gemerkt | braucht einen eigenen Server |
| calcom/cal.diy | Terminbuchung | ja | MIT | gemerkt | für Kunden lieber ein fertiges Tool |
| CapSoftware/Cap | Bildschirmvideos (Loom-Ersatz) | ja | gemischt | gemerkt | von dir noch nicht bewertet |
| Comfy-Org/ComfyUI | Bilder/Videos mit KI | ja | GPL-3.0 | abgelehnt | braucht NVIDIA |
| pingdotgg/t3code | Claude vom Handy steuern | ja | MIT | abgelehnt | nicht nötig |
| opf/openproject | Projektverwaltung | ja | GPL-3.0 | abgelehnt | zu gross, `STATUS.md` reicht |
| AppFlowy-IO/AppFlowy | Notizen, Kundenliste | ja | AGPL-3.0 | abgelehnt | zu gross, `STATUS.md` reicht |
| open-jarvis/OpenJarvis | persönliche KI | ja | Apache-2.0 | abgelehnt | vielleicht später neu prüfen |
| OpenWhispr/openwhispr | Sprache zu Text | ja | MIT | abgelehnt | nicht nötig |
| lemomo-ai/lemo-opuscar | Film-Stile aus Code | ja | Code MIT, Stile CC BY-NC | abgelehnt (für Kunden) | nur nicht-kommerziell; bleibt nur als interne Vorlage in `hoodbarber-reel/` |
| elementalsouls/Claude-BugHunter | Hacking-Tools | ja | MIT | abgelehnt | nicht verwenden |

## Sicherheitscheck (17.12.2026)

Gelesen: LICENSE, README, SKILL.md, Plugin-Dateien, Hooks und die Python-Skripte (claude-video) bzw. das npm-Paket 4.40.17 (ffmpeg-skill). Nichts ausgeführt.

**claude-video** – Bradley Bonanno (bradautomates), MIT, 23.8k Sterne, letzte Version 0.3.2 vom 25.09.2026.
- Code: reines Python ohne Zusatzpakete; ruft ffmpeg und yt-dlp auf. Kein `eval`, keine versteckten Downloads.
- Rechte: Bash, Dateien lesen. Ein SessionStart-Hook prüft bei jedem Start nur, ob Python/ffmpeg da sind (5 s, nur Hinweistext).
- Aufpassen: Mit `GEMINI_API_KEY` lädt es Videos zu Google hoch. **Keinen Key setzen, immer `--engine local`** (Kundenvideos bleiben auf dem Computer). `setup.py` kann ffmpeg/yt-dlp/uv nachinstallieren: nur nach Rückfrage. Läuft nur in Claude Code (nicht im Chat oder Cowork).

**ffmpeg-skill** – kajisho5, MIT, 17.3k Sterne, sehr aktiv (letzter Commit 17.12.2026, 340 Versionen seit Sept. 2026).
- Code: Python-Standardbibliothek, laut SECURITY.md und eigener Prüfung **keine Netzwerk-Zugriffe** in `scripts/` und `mcp/`, kein `shell=True`. ffmpeg darf nur lokale Dateien öffnen. Kein `postinstall`-Skript.
- Rechte: liest/schreibt nur die genannten Dateien, startet ffmpeg/ffprobe.
- Aufpassen: `npx ffmpeg-skill setup` würde ffmpeg per Paketmanager installieren → mit `--no-ffmpeg` oder nur `npx ffmpeg-skill`. Wegen der vielen Updates eine feste Version installieren. Optional `FFMPEG_SKILL_ROOTS` auf den Projektordner setzen.

**Installiert am 17.12.2026** (nach deinem «Ja»), als Ordner im Repo, damit jede Sitzung dieselbe Version hat:
- `.claude/skills/watch/` = claude-video v0.3.2 (Tag). Ohne Start-Hook und ohne Gemini-Key. Test: Testvideo lokal in Einzelbilder zerlegt ✓. Für Links braucht es zusätzlich `yt-dlp` (nicht installiert); lokale Dateien gehen ohne.
- `.claude/skills/ffmpeg-skill/` = npm-Paket 4.40.17 ohne `bin/` (Installer) und `mcp/` (Server). Test: `doctor` ✓ (0 Pflicht-Teile fehlen), Testvideo auf 9:16 gebracht ✓. Untertitel aus Sprache bräuchten noch eine Whisper-Engine (nicht installiert).
- Update nur über `/pruefen` und dein «Ja»: neue Version lesen, Ordner ersetzen.

## Regeln für yt-dlp (vom Nutzer, 17.12.2026)

1. **Nie mit Login oder Cookies** (kein `--cookies`, kein `--cookies-from-browser`, kein Konto).
2. **Nur öffentliche Videos.** Fragt eine Seite nach Login oder Alter: abbrechen.
3. **Nur zur Analyse** (Technik, Stil, Schrift erkennen), nie als Material verwenden.
4. **Nach der Analyse löschen:** Download- und Arbeitsordner von `watch` sofort entfernen.
5. **Nichts davon veröffentlichen.**
6. Muss in der Cloud eine neue Domain freigegeben werden: **vorher den Nutzer fragen.**

## Whisper und yt-dlp einrichten

- **Auf deinem Computer:** einmal `python3 werkzeuge/einrichten.py` im Repo-Ordner. Legt `.venv-werkzeuge/` an (nicht im Git), installiert beide in fester Version und lädt das Modell `small` (ca. 480 MB). Danach ffmpeg-skill mit dem Python aus `.venv-werkzeuge` starten und `FFMPEG_SKILL_ASR_ENGINE=faster-whisper`, `FFMPEG_SKILL_ASR_MODEL=small` setzen.
- **Cloud (getestet 17.12.2026):** Freigegeben nach deinem Okay: Hugging Face (`huggingface.co`, `cas-bridge.xethub.hf.co`, `cas-server.xethub.hf.co`, `us.aws.cdn.hf.co`, `cdn-lfs.hf.co`) sowie YouTube, Instagram, TikTok (Hauptseiten). Modell `small` lädt und läuft ✓. Wichtig: `av==15.1.0` festhalten, neuere Versionen brechen faster-whisper 1.2.1.
- **Videos per Link in der Cloud:** yt-dlp liest Titel und Länge ✓, aber die Videodateien selbst liegen auf wechselnden Servern (z. B. `*.googlevideo.com`), die sich nicht einzeln freigeben lassen. Dann meldet Claude «Link blockiert», und du schickst eine Bildschirmaufnahme in `inbox/`. Auf deinem Computer gibt es diese Grenze nicht.
- Untertitel für `watch` (claude-video) laufen über die Original-Untertitel der Videos; eine zweite Whisper-Variante (WhisperX) wird nicht installiert (ein Tool pro Aufgabe).

## Prüfung Spline-MCP (17.12.2026)

- **Wer:** Spline Inc. selbst betreibt den Server (offizielle Doku docs.spline.design). Kein fremder Code auf deinem PC: der Server läuft bei Spline, Claude ruft ihn übers Internet auf.
- **Rechte:** Anmeldung per OAuth (Claude sieht nie dein Passwort, nur ein Token). Darf Spline-Dateien **lesen und ändern**, Code in Szenen ausführen, KI-Modelle erzeugen und **veröffentlichen** (laut Doku nur auf Wunsch). Mit `--scope user` gilt er in allen deinen Projekten. Entfernen: `claude mcp remove spline`.
- **Kosten:** Free = 20 Aufrufe/Tag, Web-Export mit Spline-Wasserzeichen, keine KI, kein Code-Export. Hobby 12 $/Mt. (jährlich) bzw. 15 $: KI-3D, 2000 Credits, ohne Logo. Code-Export erst ab Pro (25–30 $).
- **Realistischer Löwenkopf:** Nur mit bezahltem Plan (KI «Text/Bild zu 3D», Modelle u. a. Hunyuan 3.1). Organische Formen gehen laut Spline gut, aber die Doku warnt vor Fehlern; Ergebnis eher «gutes Spielmodell» als fotoecht. Rechte an KI-Modellen für Kundenarbeit stehen nicht in der Doku → vor Verkauf prüfen.
- **Sketchfab-Modell importieren:** Ja, Spline nimmt GLB, GLTF, FBX, OBJ, STL. Aber: Jedes Sketchfab-Modell hat eigene Lizenz (CC BY = Namensnennung, CC BY-NC = nicht für Kunden, «Standard» = gekauft). Vor dem Download Lizenz lesen und in `aslan-v2` notieren.
- **Ein Tool pro Aufgabe:** Ein Sketchfab-GLB kann die Engine auch **ohne Spline** direkt mit three.js laden (GLTFLoader). Spline lohnt sich nur, wenn du das Modell visuell bearbeiten oder per KI erzeugen willst.
- **Urteil: MERKEN.** Sicher und offiziell, aber gratis kaum nutzbar (Wasserzeichen, keine KI); für den Löwenkopf reicht ein lizenzfreies Sketchfab-GLB direkt in three.js.

## Prüfung Bild zu 3D (17.12.2026)

Gesucht: gratis, ohne Spline, ohne NVIDIA, GLB-Export. Geprüft über die Hugging-Face-API (Status, Hardware, Lizenz).

| Demo (Space) | Läuft? | Lizenz Modell | Kommerziell | GLB | Urteil |
|---|---|---|---|---|---|
| **trellis-community/TRELLIS** | ja (ZeroGPU) | MIT, Freisteller rembg/u2net (MIT/Apache) | ja | ja, mit Textur | **genommen** – läuft mit Gratis-Konto, ca. 30 s, ca. 2 MB |
| microsoft/TRELLIS.2 | ja (ZeroGPU) | MIT, aber Freisteller BRIA RMBG-2.0 = CC BY-NC | nur mit eigenem PNG-Freisteller | ja | gemerkt: bessere Qualität, Lauf braucht mehr GPU-Zeit als gratis erlaubt → nur mit HF PRO (9 $/Mt.), Option `--v2` |
| stabilityai/stable-fast-3d | ja (ZeroGPU) | Stability Community License | nur unter 1 Mio. $ Umsatz/Jahr, Anmeldung bei Stability nötig | ja | gemerkt |
| stabilityai/TripoSR | **nein** (Laufzeitfehler) | MIT | ja | ja | fällt weg |
| tencent/Hunyuan3D-2 / 2.1 | ja | Tencent Community License (gilt nicht in EU, UK, Südkorea; eigene Regeln) | heikel | ja | gemerkt, Lizenz zu unklar für Kunden |
| microsoft/TRELLIS | nein (Konfig-Fehler) | MIT | ja | – | fällt weg |

Wichtig für `/bild3d`:
- **Gratis-GPU:** ZeroGPU teilt ein Tageskontingent. Ohne Konto ist es in der Cloud meist leer (viele Nutzer, eine Adresse). Mit Gratis-Konto und Token (`HF_TOKEN`, Typ „Read“) geht es; PRO (9 $/Mt.) nur falls es öfter nicht reicht.
- **Hintergrund-Falle (nur TRELLIS.2):** Die TRELLIS.2-Demo entfernt Hintergründe mit **BRIA RMBG-2.0 = CC BY-NC 4.0 (nicht kommerziell)**; mit transparentem PNG wird das übersprungen (in `app.py` geprüft). Die TRELLIS-Demo nutzt rembg mit u2net (in `trellis_image_to_3d.py` geprüft) → kommerziell ok.
- **Getestet 17.12.2026:** Löwe vom Holstentor (Unsplash) → `lion.glb` 2,06 MB, 29 917 Dreiecke, 29 s. Vorderseite gut erkennbar, Rückseite geraten, Mähne etwas weich.
- **Cloud-Netz:** freigegeben nach deinem Okay am 17.12.2026: `microsoft-trellis-2.hf.space`, `trellis-community-trellis.hf.space`.
- **Daten:** Das Foto geht an Hugging Face (öffentliche Demo). Keine privaten Kundenfotos ohne Erlaubnis hochladen.
- **Screenshots:** `node werkzeuge/glb-ansicht.mjs modell.glb ordner` (Playwright + three.js r171, `GLTFLoader` liegt jetzt in `studio/engine/vendor/`).
- **Bühnen-Vorschau:** `node werkzeuge/glb-buehne.mjs modell.glb ordner --vorne=GRAD` = schwarzer Raum, harter Spot von oben, goldenes Rim-Licht, Nebel, Kamera vorne und +15°. `--test` macht 8 Bilder rundherum, um die Vorderseite zu finden.
- **Ehrliche Grenze von TRELLIS (17.12.2026):** Oberfläche bleibt leicht eckig, Mähne weich. Nutzer fand es «nach KI aussehend». Für Hauptmotive besser echte 3D-Scans (siehe unten).

## Echte 3D-Scans (Sketchfab), 17.12.2026

- Suche ohne Konto über `api.sketchfab.com/v3/search?...&downloadable=true` (Cloud-Browser). **Download braucht ein Sketchfab-Konto** → der Nutzer lädt herunter und legt die Datei in `inbox/`.
- Kandidaten Löwe: «Seated Lion» von Barye, Bronze, Glyptotek Kopenhagen, Scan von Rigsters, **CC BY** (Namensnennung), GLB 33 MB (8k-Texturen, 100 000 Dreiecke) – sketchfab.com/3d-models/e7e957b26c4b480ab2daf47fe93beede. «Lion Statue – optimized», Sandstein, Nationalbibliothek Wien, **CC0**, GLB 7,3 MB – sketchfab.com/3d-models/62662d27c94d4994b2479b8de3a66ca7. CC BY-NC-Modelle (z. B. Canova-Löwe) nicht für Kunden.
- Grosse Scans auf unter 3 MB bringen braucht ein Komprimier-Werkzeug (Kandidat gltf-transform, MIT) → nur nach «Ja».
