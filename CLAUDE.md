# Firmen-Handbuch (furki)

Dieses Repo ist das gemeinsame Büro. Erklärung für Menschen: `ANLEITUNG.md`. Jeder Chat liest hier, was es gibt, und legt seine Ergebnisse als Dateien ab – so wissen spätere Chats Bescheid. Antworte dem Nutzer auf Deutsch, menschlich und einfach.

## Geschäftszweige und wo sie liegen

| Zweig | Ordner | Wie |
|---|---|---|
| 3D-Websites für Firmen (jede Branche) | `studio/` | Skill `/studio` bzw. `node studio/run.mjs new <website>` – Anleitung `studio/README.md` |
| Kunden (Recherche, Entscheidungen, E-Mail, Bericht) | `studio/out/<kunde>/` | wird von der Engine angelegt |
| Reels/Shorts aus dem 3D-Laden | `studio/out/<kunde>/reel.mp4` | `node studio/run.mjs reel <kunde>` (schnell, günstig) |
| Reels/Shorts als gestalteter Film | `hoodbarber-reel/` als Vorlage | Skill `/reel` (Lemo-Opuscar, aufwendig) |
| Erstes Einzelprojekt Hood Barber 32 | `hoodbarber/` | Handarbeit, Vorbild für die Engine |

## Chef-Management

- `STATUS.md` (Hauptordner): Stand, nächste 3 Schritte, was fehlt. **Am Ende jeder Sitzung aktualisieren**, max. ein Bildschirm.
- Skills: `/start` (Übersicht), `/pruefen` (neues Tool/Video bewerten, Eingang `inbox/`), `/ablauf` (Website, Reel, 3D).
- Tools nur aus `wissen/werkzeugkasten.md`, pro Aufgabe EIN Tool. Installieren nur nach ausdrücklichem «Ja».

## Sparsam arbeiten

- Antworte kurz. Keine Zusammenfassungen, ausser der Nutzer fragt.
- Lies nur Dateien, die die Aufgabe braucht.
- Bei grossen Aufgaben: zuerst kurzer Plan (max. 5 Punkte), dann bauen.
- Keine Erklärungen zu Grundlagen – Fragen stellt der Nutzer im Chat.
- Am Ende: `STATUS.md` aktualisieren, dann fertig.

## Gehirn (`wissen/`)

Vor Design-, Verkaufs-, Rechts- oder Video-Aufgaben zuerst `wissen/README.md` lesen und nur die passende Datei laden (Design: `design-regeln.md` + Skill `frontend-design`; Geld: `geld-ideen.md`; Recht: `recht-checkliste.md`; Gratis-Tools: `gratis-werkzeuge.md`; Skills: `skills-empfehlungen.md`). Neue Erkenntnisse, die mehr als einmal nützlich sind, als kurzen Eintrag dort ergänzen, damit kein Chat bei null anfängt. Vorbilder des Nutzers (Reels/Websites) als Stilkarte in `wissen/stilkarten/` festhalten.

## Regeln, um Tokens zu sparen

1. **Die Engine macht die Arbeit, nicht der Chat.** Für eine neue Firma immer zuerst `node studio/run.mjs new …` laufen lassen, dann nur das Ergebnis prüfen.
2. **Entscheiden statt neu schreiben.** Änderungen nur über `studio/out/<kunde>/overrides.json` (kleines JSON), dann `node studio/run.mjs build <kunde>`. Keine Website-Dateien von Hand ändern – sie werden beim nächsten Build überschrieben.
3. **Neue Branche oder neue Bewegung?** Nur dann Code anfassen: Station in `studio/engine/kits.js` (KITS + ACT), Möbel in `studio/engine/props.js`.
4. Nichts veröffentlichen und keine E-Mails senden, ohne dass der Nutzer es ausdrücklich will. Fremde Firmen-Websites sind Designkonzepte, keine offiziellen Auftritte.

## Cloud-Sitzungen

- Netzwerk: Die Cloud-Umgebung lässt nur freigegebene Websites zu. Für eine neue Kunden-Website muss deren Host freigegeben werden (Umgebung „furki“). Auf dem eigenen Computer gibt es diese Grenze nicht.
- **In der Cloud kein `npm install` in `studio/`** – Playwright und Chromium sind dort schon installiert; eine andere Playwright-Version findet den Browser nicht. Einfach `node studio/run.mjs …` starten.
- Nach Änderungen an der Engine: `cd studio && npm test` (alle 6 Branchen müssen ✓ sein).

## Werkzeuge

- ECC-Plugin ist seit 17.12.2026 **abgeschaltet** (`"ecc@ecc": false` in `.claude/settings.json`), weil es nie genutzt wurde und die Hooks bremsten. Wieder einschalten: Wert auf `true` setzen – nur mit Ja des Nutzers.
- Lemo-Opuscar (Videos aus Code): Anleitung in `hoodbarber-reel/TREATMENT.md` und `build.sh`. Stil-Anleitungen sind nur nicht-kommerziell lizenziert (CC BY-NC 4.0).
