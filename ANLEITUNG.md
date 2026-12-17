# Deine Anleitung – einfach erklärt

## Was ist das hier?

Stell dir eine **kleine Firma in deinem Computer** vor. Darin arbeiten Roboter-Mitarbeiter:

| Mitarbeiter | Was er macht |
|---|---|
| 🔎 **Scout** | Geht auf die Website einer Firma und schreibt alles auf: Name, Adresse, Telefon, Öffnungszeiten, Preise, Fotos |
| 👔 **CEO** | Entscheidet: Ist das ein Barbershop, Restaurant, Hotel, Fitnessstudio, Laden oder Büro? Welche Farben, welche Schrift, welche Texte? |
| 💻 **Coder** | Baut daraus eine Website, auf der der Laden als **3D-Spielzeugmodell** zu sehen ist – mit kleinen Figuren, die Haare schneiden, kochen, trainieren … |
| ✅ **QA** | Prüft die Website am Computer und am Handy und macht Fotos davon |
| 📣 **Marketing** | Dreht ein Demo-Video, ein Reel fürs Handy, schreibt eine E-Mail an die Firma und einen Instagram-Post |

Du sagst nur: **„Mach das für diese Firma.“** Die Roboter machen den Rest – in 1–2 Minuten.

## So benutzt du es

In einem Claude-Code-Chat mit dem Repo **furki** schreibst du:

- **`/studio https://firma.ch`** – alles für eine Firma mit Website
- **`/studio Hotel Sonne in Luzern`** – auch ohne Website
- **`/reel`** – ein Video fürs Handy (Instagram, TikTok, YouTube Shorts)

Ergebnis liegt in `studio/out/<firma>/`: Website, `demo.mp4`, `reel.mp4`, `email.md`, `social.md`, `REPORT.md`.

Etwas gefällt dir nicht? Sag es einfach („Überschrift lustiger“, „Wände rot“). Claude schreibt dann nur eine winzige Änderung in `overrides.json` und baut neu – das kostet fast nichts.

**Wichtig:** Damit *jeder* neue Chat das Büro kennt, muss der Pull Request nach `main` gemergt sein (auf GitHub: Pull requests → „Studio-Engine“ → Merge).

## Usage schlau benutzen (weniger verbrauchen)

1. **Die Engine arbeiten lassen.** Ein Auftrag mit `/studio` kostet wenig, weil Skripte die Arbeit machen – nicht die KI. Teuer ist, Claude alles neu schreiben zu lassen.
2. **Ein Chat pro Aufgabe.** Für jede neue Firma oder jedes neue Thema einen neuen Chat starten. Lange Chats werden mit jeder Nachricht teurer, weil alles Bisherige mitgelesen wird.
3. **Kurz und genau fragen.** „Mach die Überschrift beim Hotel Sonne grösser“ ist billiger als „Schau dir alles nochmal an“.
4. **Kleineres Modell für einfache Sachen.** Mit `/model` kannst du für Routinearbeit ein günstigeres Modell (z. B. Sonnet) wählen; das starke Modell nur für Neues und Schwieriges.
5. **Mehrere Wünsche in eine Nachricht.** Drei Änderungen auf einmal statt drei Nachrichten nacheinander.
6. **Videos nur wenn nötig.** `--no-video` spart Zeit; Videos erst machen, wenn die Website passt.
7. **Grosse Filme (Lemo-Opuscar) sparsam.** Ein gestalteter Film kostet ein Vielfaches eines Engine-Reels – nur für wichtige Kunden.
8. **`/compact`** fasst einen langen Chat zusammen, wenn du doch weitermachen willst.

## Skills, die dir noch helfen können

ECC ist seit 17.12.2026 abgeschaltet (wurde nie genutzt). Die `ecc:`-Skills unten gehen erst wieder, wenn du ECC in `.claude/settings.json` auf `true` stellst:

| Skill | Wofür |
|---|---|
| `ecc:seo` | Websites bei Google besser finden lassen |
| `ecc:accessibility` | Websites für alle bedienbar machen (wichtig für Firmenkunden) |
| `ecc:browser-qa` | Websites nach dem Livegang automatisch prüfen |
| `ecc:lead-intelligence` | Passende Firmen als Kunden finden und priorisieren |
| `ecc:market-research` | Konkurrenz und Preise in deiner Region anschauen |
| `ecc:content-engine` | Viele Posts für Instagram/TikTok/LinkedIn auf einmal planen |
| `ecc:crosspost` / `ecc:social-publisher` | Einen Post für mehrere Plattformen anpassen (nur mit deiner Freigabe posten) |
| `ecc:brand-voice` | Texte im Stil einer Marke schreiben |
| `ecc:remotion-video-creation` | Videos aus Code mit React (Alternative zu Lemo-Opuscar) |
| `ecc:short-video-distribution` | Fertige Shorts auf TikTok, Reels, YouTube verteilen |
| `design:ux-copy` | Knöpfe, Überschriften und Texte auf Websites verbessern |
| `anthropic-skills:pdf` | Angebote als PDF für Kunden erstellen |

Später sinnvoll, wenn das Geschäft läuft:
- **Hosting** (z. B. GitHub Pages, Netlify, Vercel), um Demos per Link zu verschicken – erst, wenn du das willst.
- **Fertige 3D-Figuren** (Quaternius, Mixamo) für noch detailliertere Figuren.

## Wo was liegt

| Ordner | Inhalt |
|---|---|
| `studio/` | die Engine (Website-Fabrik) – Anleitung in `studio/README.md` |
| `studio/out/` | alle Kunden |
| `hoodbarber/` | die erste, handgebaute Hood-Barber-Website |
| `hoodbarber-reel/` | Vorlage für gestaltete Reels (Lemo-Opuscar) |
| `CLAUDE.md` | das Handbuch, das jeder Claude-Chat automatisch liest |
