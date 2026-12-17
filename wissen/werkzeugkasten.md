# Werkzeugkasten

Alle Werkzeuge an einem Ort. Geprüft am 17.12.2026 in `.claude/`, `.claude/settings.json`, `studio/package.json`, `hoodbarber/package.json`, `vendor/`-Ordnern und `wissen/stars.md`.
Neue Tools trägt `/pruefen` hier ein. Installiert wird nur nach deinem ausdrücklichen «Ja».

**Status:** aktiv = installiert und in Gebrauch · gemerkt = interessant, nicht installiert · abgelehnt = bewusst nicht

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
| Reel als gestalteter Film | Remotion (gemerkt; Lemo-Opuscar nur nicht-kommerziell) | gemerkt |
| Untertitel, 9:16, Lautstärke | ffmpeg-skill | gemerkt |
| Stimme | VoiceStudio | gemerkt |
| Terminbuchung für Kunden | cal.diy | gemerkt |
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

## Deine 14 GitHub-Sterne (aus `stars.md`)

| Repo | Wofür | Gratis | Lizenz | Status | Grund |
|---|---|---|---|---|---|
| kajisho5/ffmpeg-skill | Untertitel, 9:16, Ton für Reels | ja | MIT | gemerkt | grösster Gewinn für Reels, Kandidat Nr. 1 |
| bradautomates/claude-video (`/watch`) | Claude schaut Videos an | ja | MIT | gemerkt | `/pruefen` macht das schon mit ffmpeg; nur nehmen, wenn es mehr kann |
| mrdoob/three.js | 3D im Browser | ja | MIT | aktiv | in der Engine |
| calcom/cal.diy | Terminbuchung | ja | MIT | gemerkt | erst bei einem Kunden, der Online-Termine will |
| pingdotgg/t3code | Claude vom Handy steuern | ja | MIT | gemerkt | Claude-App kann das schon |
| OpenWhispr/openwhispr | Sprache zu Text | ja | MIT | gemerkt | nützlich, aber nicht nötig fürs Geschäft |
| CapSoftware/Cap | Bildschirmvideos (Loom-Ersatz) | ja | gemischt | gemerkt | für persönliche Demo-Videos an Kunden |
| AppFlowy-IO/AppFlowy | Notizen, Kundenliste | ja | AGPL-3.0 | abgelehnt | `STATUS.md` und Repo reichen; ein Tool weniger |
| Comfy-Org/ComfyUI | Bilder/Videos lokal mit KI | ja | GPL-3.0 | abgelehnt | braucht NVIDIA-Grafik, du hast nur Intel |
| debpalash/VoiceStudio | lokale Stimme | ja | AGPL-3.0 | gemerkt | Stimmen nur mit Einwilligung; Leistung auf Intel prüfen |
| chatwoot/chatwoot | Live-Chat für Kunden-Websites | teils | MIT + Enterprise | gemerkt | erst für grössere Kunden |
| opf/openproject | Projektverwaltung | ja | GPL-3.0 | abgelehnt | für eine Person zu gross |
| open-jarvis/OpenJarvis | persönliche KI | ja | Apache-2.0 | gemerkt | unklar, was es kann; erst mit `/pruefen` ansehen |
| lemomo-ai/lemo-opuscar | Film-Stile aus Code | ja | Code MIT, Stile CC BY-NC | aktiv (nur intern) | siehe oben |
| elementalsouls/Claude-BugHunter | Sicherheits-Tests | ja | MIT | abgelehnt | nicht dein Geschäft; fremde Systeme testen ist strafbar |
