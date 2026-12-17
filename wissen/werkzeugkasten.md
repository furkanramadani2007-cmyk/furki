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
| Video analysieren (für `/pruefen`) | claude-video (`/watch`) | jetzt nutzen |
| Reels schneiden, Untertitel, 9:16, Export | ffmpeg-skill | jetzt nutzen |
| Stimme | VoiceStudio | gemerkt |
| Terminbuchung für Kunden | fertiges Tool beim Kunden (cal.diy nur gemerkt) | gemerkt |
| 3D-Figuren | Mixamo | gemerkt |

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

## MCP-Server

Im Repo ist **kein** MCP-Server eingetragen (keine `.mcp.json`). Verbindungen wie Cloudflare, SketchUp oder Claude Docs hängen am Claude-Konto, nicht am Repo, und werden hier nicht gebraucht.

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
| ffmpeg | Video schneiden, Einzelbilder (`/pruefen`) | ja | LGPL/GPL | aktiv | Cloud: Version 6.1. Auf deinem Computer prüfen |
| Node.js | Engine starten | ja | MIT | aktiv | Version 22 |
| Remotion | Videos mit Code (Reels mit Untertiteln) | ja bis 3 Personen | eigene Remotion-Lizenz | gemerkt | in `ablaeufe/reel.md` vorgesehen, noch nicht installiert |
| Lemo-Opuscar | Film-Stile aus Code | ja | Code MIT, Stile **CC BY-NC** | aktiv (nur intern) | für Kunden erst LemoLab fragen |
| Mixamo | fertige animierte 3D-Figuren | ja (Adobe-Konto) | Adobe-Bedingungen ❓ | gemerkt | für `ablaeufe/3d.md` |
| Blender | 3D-Figuren bauen | ja | GPL | gemerkt | nur falls Mixamo nicht reicht |

## Deine 14 GitHub-Sterne (deine Bewertung vom 17.12.2026)

| Repo | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| bradautomates/claude-video (`/watch`) | Videos analysieren, für `/pruefen` | ja | MIT | jetzt nutzen | Sicherheitscheck ok (siehe unten), wartet auf dein «Ja» |
| kajisho5/ffmpeg-skill | Reels schneiden, Untertitel, 9:16, Export | ja | MIT | jetzt nutzen | Sicherheitscheck ok (siehe unten), wartet auf dein «Ja» |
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
