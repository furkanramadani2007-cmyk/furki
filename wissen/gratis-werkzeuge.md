# Gratis-Werkzeuge statt teurer Abos

**Lesehilfe:** ✅ = in diesem Chat geprüft (Lizenz oder Seite gelesen). ❓ = aus Erfahrung/Wissen, **vor dem Benutzen Lizenz und aktuelle Limits prüfen** (ändern sich oft).

## Das Wichtigste zuerst: Die Engine braucht keine KI

`studio/` (Scout, CEO, Coder, QA, Marketing) läuft als normaler Code auf deinem Computer – **keine Tokens, kein Abo**. Claude brauchst du nur für neue Ideen und Feinschliff.

## Website veröffentlichen (statische Seiten)

- ❓ GitHub Pages, Cloudflare Pages, Netlify: für statische Seiten gibt es Gratis-Pläne. Eigene Domain kostet extra (jährlich).
- Das Studio-Ergebnis (`studio/out/<kunde>/site/`) ist eine statische Seite; es braucht keinen Server.

## 3D und Bewegung

- ✅ **three.js** (MIT) – 3D im Browser, bei uns schon eingebaut (`studio/engine/vendor`).
- ❓ **GSAP** (Animation) und **Lenis** (weiches Scrollen): bei Vibe-Codern der Standard für Scroll-Animationen; GSAP-Lizenz für kommerzielle Nutzung vor dem Einsatz prüfen.
- ❓ **Mixamo** (Adobe, Gratis-Konto), **Quaternius**, **Kenney**, **Poly Haven** (CC0): fertige 3D-Figuren, Modelle, Himmel. Bei Quaternius/Kenney/Poly Haven gilt meist CC0 – trotzdem die jeweilige Lizenzseite lesen.

## Video

Für fotorealistische Menschen und Räume (Video-KI, lokale Modelle, 3D-Menschen) siehe `video-wege.md`.

- ✅ **ffmpeg** – Schneiden, Umwandeln (Teil von `studio/`).
- ✅ **Playwright** – nimmt Browser-Bewegung als Video auf (so entstehen unsere Reels).
- ✅ **Remotion** (Videos mit Code): gratis für Einzelpersonen und Firmen bis 3 Personen, auch kommerziell; darüber kostet es. Die Lizenz soll sich mit Version 5.0 etwas ändern – vor langfristigen Plänen nachlesen.
- ❓ **DaVinci Resolve** (gratis Version), **Blender**, **Motion Canvas**: für Schnitt und Animation, jeweils Lizenz prüfen.
- ⚠️ **Lemo-Opuscar** (Code MIT, Stil-Anleitungen **nur nicht-kommerziell**): für Kundenarbeit vorher anfragen.

## KI ohne teure Abos

- Die Engine zuerst: kein KI-Aufruf nötig.
- ❓ Kostenlose Kontingente anderer Anbieter (z. B. Google AI Studio, Groq, OpenRouter-Gratis-Modelle, Mistral) für einfache Texte/Übersetzungen: Limits und Nutzungsbedingungen ändern sich häufig, prüfen.
- ❓ Lokale Modelle (z. B. mit Ollama) laufen auf dem eigenen Computer ohne Abo, brauchen aber einen starken Rechner und liefern bei Code meist weniger als grosse Modelle.
- Wichtig: Gratis-Kontingente sind oft für Tests gedacht; bei Kundenarbeit die Bedingungen lesen.

## Bilder, Schriften, Musik

- ✅ **Google Fonts** (SIL OFL): frei, auch kommerziell; für Kundenseiten besser **selbst hosten**.
- ✅ **Fontshare** (z. B. Gambetta, ITF Free Font License 2.0): kommerziell frei, Self-Hosting erlaubt. **Aber:** nicht verändern (auch kein Subsetting), nicht weitergeben. Schriftdateien deshalb **nicht ins Repo** (auch nicht ins private); Kunden laden sie selbst herunter. Details in `cafe-zuerich/LIZENZEN.md`.
- ✅ **Bevellier** (schmale Display-Schrift) und **Sentient** (ruhige Serif) von Fontshare: gleiche FFL-2.0 wie Gambetta (Textvergleich geprüft). Gleiche Regeln: nicht verändern, nicht ins Repo.
- ✅ **GSAP** (inkl. ScrollTrigger, Standard-"No Charge"-Lizenz seit 2025) und **Lenis** (MIT): kostenlos auch für Kundenprojekte. GSAP verbietet nur Werkzeuge, die Webflows Animations-Baukasten nachbauen.
- ❓ **Unsplash/Pexels** für Fotos, **Pixabay** u. ä. für Musik: jeweils Lizenz der Seite lesen (Fotos mit erkennbaren Personen/Marken sind heikel).
- Fotos der Kunden: nur mit Zustimmung (siehe `recht-checkliste.md`).

## Skills und Sammlungen

Siehe `skills-empfehlungen.md`.
