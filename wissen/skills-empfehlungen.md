# Skills: was es gibt, was installiert ist, was sich lohnt

**Lesehilfe:** ✅ = Repo in diesem Chat gelesen. 🔎 = nur in Suchergebnissen gesehen (Zahlen wie Sterne schwanken, selbst nachsehen). Skills können Code ausführen: **nur aus Quellen installieren, denen du vertraust, und vorher die `SKILL.md` ansehen.**

## Schon in diesem Repo

| Skill | Was | Quelle |
|---|---|---|
| `studio` | Firma → 3D-Website, Video, Mail | eigen |
| `reel` | Reels/Shorts | eigen |
| `frontend-design` | Design mit Haltung, gegen „KI-Look“ | ✅ anthropics/skills, Apache-2.0 |
| ECC-Plugin (`ecc:*`) | über 200 Skills, Helfer und Wächter | ✅ per `.claude/settings.json` |

## Empfehlungen für Design und Verkaufen

1. ✅ **anthropics/skills** (offiziell): `frontend-design` (Design), `web-artifacts-builder` (React/Tailwind/shadcn), `webapp-testing` (Playwright-Tests), `theme-factory` (fertige Farb-/Schriftthemen), `canvas-design` (Plakate/Bilder), `skill-creator` (eigene Skills bauen). Die Dokument-Skills (docx, pdf, pptx, xlsx) sind nicht Apache-lizenziert – Lizenz im Ordner lesen.
2. 🔎 **nextlevelbuilder/ui-ux-pro-max-skill**: sehr beliebter Design-Skill (laut Verzeichnissen zwischen rund 90'000 und 127'000 Sternen, je nach Stand). Beliebtheit ist kein Qualitätsbeweis: erst an einer Test-Seite ausprobieren.
3. 🔎 **Scroll-/Animations-Skills** (z. B. „scroll-experience“, „awwwards-animations“, „cinematic GSAP + Lenis“): Muster für Scroll-Seiten mit GSAP, Lenis und three.js. Lenis und GSAP-ScrollTrigger müssen sauber gekoppelt werden (Lenis `scroll`-Ereignis → `ScrollTrigger.update`, Lenis-Takt über `gsap.ticker`).
4. ✅ **obra/superpowers** (in der Awesome-Liste von travisvn): Arbeitsweise-Skills (planen, testen, aufteilen). Hilft bei grösseren Projekten, spart Fehlstarts.
5. ✅ **zarazhangrui/frontend-slides**: animierte HTML-Präsentationen (gut für Kunden-Pitches).
6. ✅ **lackeyjb/playwright-skill**: Browser automatisch bedienen und testen (wir haben das schon in `studio/qa`).
7. ✅ **yusufkaraaslan/Skill_Seekers**: macht aus Dokumentations-Websites Skills (gut, um Claude schnell in eine Bibliothek einzuarbeiten).

## Sammlungen zum Stöbern

- ✅ travisvn/awesome-claude-skills (klein, Claude-Code-fokussiert)
- ✅ ComposioHQ/awesome-claude-skills (gross, breit)
- ✅ anthropics/skills (offiziell, Vorlage für eigene Skills)

## Deine GitHub-Sterne importieren

Claude kann deine Stern-Liste hier nicht lesen (der Zugriff ist auf das Repo „furki“ beschränkt, die Profilseite ist blockiert). Auf deinem Computer geht es in einer Zeile:

```sh
sh wissen/stars.sh
```

Das schreibt `wissen/stars.md` (Name, Sterne, Beschreibung). Danach sagst du in einem Chat: „Lies `wissen/stars.md` und sag mir, welche meiner Sterne für Design, Video und Geldverdienen taugen und welche Lücken es gibt.“
Voraussetzung: GitHub-CLI `gh` installiert und mit `gh auth login` angemeldet.

## Eigene Skills schreiben (der beste Hebel)

Alles, was du mehr als zweimal erklärst, wird ein Skill (`.claude/skills/<name>/SKILL.md`, ein paar Zeilen). Mit `skill-creator` geht das im Gespräch. So wird aus Erfahrung dauerhaftes Wissen, ohne dass der Chat es jedes Mal neu lesen muss.
