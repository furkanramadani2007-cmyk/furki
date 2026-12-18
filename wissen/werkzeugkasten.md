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
| Gegen Durchschnitts-Ideen (Look, Namen, Texte) | Skill `antialgorithm` (ergänzt `frontend-design`, deine Regeln gehen vor) | aktiv |
| Programmier-Helfer, Wächter | Plugin ECC | aktiv |
| Reel als gestalteter Film | Remotion (Lemo-Opuscar nicht für Kunden) | gemerkt |
| Video analysieren (für `/pruefen`) | claude-video (`/watch`) | aktiv |
| Reels schneiden, Untertitel, 9:16, Export | ffmpeg-skill | aktiv |
| Sprache zu Text (Untertitel) | faster-whisper, Modell `small` | aktiv |
| Öffentliche Videos holen (nur Analyse) | yt-dlp | aktiv (Regeln unten) |
| Stimme | VoiceStudio | gemerkt |
| Terminbuchung für Kunden | fertiges Tool beim Kunden (cal.diy nur gemerkt) | gemerkt |
| 3D-Figuren | Mixamo | gemerkt |
| 3D-Modelle bauen/erzeugen (Editor) | Spline (MCP) | MERKEN, Nutzer installiert selbst |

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
| `antialgorithm` (v1.1.0, Commit 8e00a8e) | erste, durchschnittliche Idee erkennen und bewusst davon weg | ja | MIT | aktiv | installiert 17.12.2026 nach deinem «Ja». Nur SKILL.md, visuals.md, scripts/. `seed.py` läuft ohne Zusatzpakete; `check.py` bräuchte numpy, Pillow, rsvg-convert (nicht installiert) |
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

## Prüfung Reel-Repos (17.12.2026)

Quelle: Insta-Reel, Profil vermutlich KI-generiert. Geprüft: GitHub-Seite, LICENSE, README, SKILL.md und (bei 1 und 2) die Skripte gelesen, nichts ausgeführt.

| Tool | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| antialgorithm (mankidev, v1.1.0) | zwingt Claude weg von der ersten, durchschnittlichen Idee (Design, Namen, Texte) | ja | MIT | aktiv (`.claude/skills/antialgorithm/`, 17.12.2026 nach deinem «Ja») | echt: 1,6k Sterne, 92 Commits, 7 Mitwirkende, letzter Commit 13.12.2026. Nur Text + 4 Python-Skripte ohne Internet, kein Hook. Ergänzt `frontend-design`, ersetzt es nicht |
| Scrolltide AI Studio (scrolltide/ai-studio-skill) | Scroll-Websites aus fertigen Vorlagen (React/Vite/Tailwind), Bildsequenz-Film | Skill gratis, Vorlagen nur zur Nutzung | Skill MIT, Vorlagen und Bilder © Scrolltide | gemerkt | echt, aber Werbe-Trichter (Bezahl-MCP, Werbezeile im Chat). Nur 4 Commits trotz 1,5k Sternen. Springt bei *jeder* Website-Anfrage an und kollidiert mit `studio`; zweiter Scroll-Stack neben GSAP+Lenis; Bilder kommen von scrolltide.co; will `npx playwright install` (bricht die Cloud). Höchstens `patterns/film.md` als Lesestoff |
| 3dviz-pro-max (viettranx, «Visualize» aus dem Reel) | interaktive 3D-Erklärungen (z. B. drehbares Triebwerk) mit three.js, optional Blender | ja | MIT | gemerkt | für den Bildungskanal später. Laut Nutzer war im Reel ein drehbares 3D-Triebwerk, passt zu diesem Repo (1,8k Sterne). Code vor Installation noch vollständig prüfen. Überschneidung mit three.js (aktiv): baut darauf auf, kein zweites 3D-Tool |
| claude-shorts-skills (fahniazz) | 3D-Cartoon-Shorts mit Stimme und Untertiteln (Remotion + three.js) | ja; Stimme über ElevenLabs kostet | MIT | gemerkt | echt: 844 Sterne, 58 Commits, letzter 15.12.2026, Beispielkanäle verlinkt. Braucht Remotion (eigene Lizenz, gratis bis 3 Personen), Linux ungetestet, 3D-Rendern auf Intel-Grafik langsam. `captions` doppelt sich mit ffmpeg-skill. Für den Bildungskanal später; vor Installation alle Skripte lesen, nur `cartoon-3d-short` nehmen |

## Prüfung awesome-skills.com (18.12.2026)

Quelle: awesome-skills.com (Sterne dort angegeben, nicht selbst nachgezählt; letzte Aktivität nicht geprüft). Geprüft: LICENSE, README, bei Unslop die ganze SKILL.md. Nichts installiert, nichts ausgeführt. Vor jeder Installation: alle Skripte und Hooks lesen.

| Tool | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| Video Shotcraft (Vincentwei1021) | Reels/Produktvideos mit Remotion, 124 Shot-Rezepte, Ton aus Freesound | ja | Apache-2.0 | gemerkt | ca. 26k Sterne. Braucht Remotion (eigene Lizenz, gratis bis 3 Personen, noch nicht installiert) und lädt Sounds aus dem Netz (Freesound-Lizenzen je Sound prüfen). Erst relevant, wenn Remotion-Reels (`ablaeufe/reel.md`) gebraucht werden. Sicherheit: README gelesen, Skripte noch nicht |
| Claude SEO (AgriciDaniel) | SEO-Audits für Kundenseiten bei Google: Schema, Berichte, 19 Teil-Skills | ja; Google-API/DataForSEO optional (DataForSEO kostet) | MIT | gemerkt | ca. 35k Sterne, awesome-skills.com markiert «Caution». Hat Hooks (Schutz für Zugangsdaten, Kosten) und `install.sh`. Wenn später: `install.sh` erst lesen, feste Version (v3.0.0-Tag), keine API-Schlüssel hinterlegen. Das ist das **eine** SEO-Tool |
| GEO SEO Claude (zubair-trabzada) | SEO für KI-Suche (ChatGPT, Perplexity) | ja | MIT | gemerkt, nur Alternative zu Claude SEO | ca. 12k Sterne. Installiert per `curl \| bash` (Warnzeichen, nie so ausführen). Doppelt zu Claude SEO: nur eins davon, Standard ist Claude SEO |
| Unslop (heydamir) | KI-Optik an fertiger Oberfläche finden und beheben, optional Story-Video | ja | CC BY 4.0 (Namensnennung Pflicht) | abgelehnt | Doppelt zu `antialgorithm` + `frontend-design`. Braucht Playwright-Installation (bricht Cloud-Regel) und optional bezahlte Bild-Dienste. SKILL.md ganz gelesen: kein versteckter Netzwerkzugriff, aber Credit-Pflicht im Skill |
| Scroll Craft (nateherkai) | Scroll-Websites mit eigener Scroll-Engine, Qualitätsprüfung | ja | MIT | gemerkt (Überschneidung) | ca. 5,8k Sterne. Eigene Engine neben GSAP+Lenis und `studio`: zweiter Scroll-Stack. Nur als Lesestoff. Nur auf Windows getestet |
| Taste Skill (Leonxlnx) | Design-Skill für Firmen-Websites, echte Fotos, Browser-Prüfung | ja | MIT | gemerkt (Überschneidung) | ca. 127k Sterne. Doppelt zu `frontend-design`. Voller Klon enthält Claude-Stop-Hook; Prüfseiten laufen mit eigenen Skripten (nur vertrauenswürdige Projekte) |
| Hallmark (Nutlope, Together AI) | Anti-KI-Optik-Design, 50 Themes, Prüfung in echtem Browser | ja | MIT | gemerkt (Überschneidung) | ca. 68k Sterne. Doppelt zu `frontend-design`; Prüfregeln (Schein-Formulare, erfundene Fakten) passen zu deinen Regeln, als Lesestoff nützlich. Optionaler Edit-Hook |

**Unslop gegen antialgorithm:** `antialgorithm` bleibt (MIT, schon aktiv, deckt auch Namen, Texte, Ideen ab, kein Playwright nötig). Unslop ist nur für Oberflächen und braucht CC-BY-Credit.
**Hinweis:** Design-Skills (Scroll Craft, Taste, Hallmark): erst vergleichen, wenn `frontend-design` + `antialgorithm` nicht mehr reichen. Dann nur eins, das die anderen ersetzt.
