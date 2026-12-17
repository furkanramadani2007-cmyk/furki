# Lizenzprüfung: GSAP, Lenis, Gambetta

Geprüft am 15. Dezember 2026 an den Originaltexten (GSAP-Lizenzseite, `LICENSE` im Lenis-Paket, `FFL.txt` im Fontshare-Download). Das ist eine sorgfältige Lesung, **keine Rechtsberatung**.

## Ergebnis auf einen Blick

| Baustein | Version | Lizenz | Kommerziell für Kundenseiten? |
|---|---|---|---|
| GSAP und ScrollTrigger | 3.15.1 | GSAP Standard "No Charge" License (Webflow) | Ja, kostenlos |
| Lenis | 1.3.30 | MIT | Ja, Copyright-Hinweis beibehalten |
| Gambetta (Fontshare) | Download vom 15.12.2026 | ITF Free Font License (FFL) 2.0 | Ja, mit Auflagen (siehe unten) |

## GSAP (inklusive ScrollTrigger)

- Seit der Übernahme durch Webflow ist ganz GSAP kostenlos, **auch für kommerzielle Projekte**. Die Lizenzseite sagt das wörtlich in ihrer FAQ ("Commercial usage is covered under the standard license"). Die früher kostenpflichtigen Plugins (SplitText, MorphSVG und so weiter) sind eingeschlossen.
- **Verboten** ist nur die Verwendung in Werkzeugen, mit denen Nutzer **ohne Code visuelle Animationen bauen** und die damit Webflows Animations-Baukasten Konkurrenz machen. Eine Kunden-Website ist davon nicht betroffen. Von KI erzeugter GSAP-Code ist laut FAQ ausdrücklich erlaubt.
- Pflichten: Lizenz- und Markenhinweise in den Dateien nicht entfernen (sie stehen im Kopf von `gsap.min.js` und `ScrollTrigger.min.js`, nicht verändern). Kein Reverse Engineering, um Konkurrenzprodukte zu bauen.
- Vorbehalt: Webflow darf die Lizenz ändern. Bei Änderung dürfen ältere Versionen unter den früheren Bedingungen weiter genutzt werden. Die Version 3.15.1 deshalb mit der Seite zusammen aufbewahren. Stand der Lizenz: gültig ab 30. April 2025, zuletzt geändert 30. Mai 2025.
- Das npm-Paket verweist nur per Link auf die Lizenz. Der Text steht nicht im Paket, darum hier die Quelle: gsap.com/standard-license.

## Lenis

- MIT-Lizenz (Copyright 2024 darkroom.engineering). Kommerzielle Nutzung, Änderung und Weitergabe erlaubt.
- Pflicht: Copyright-Hinweis und Lizenztext mitliefern. Das ist erledigt: `vendor/LICENSE-lenis.txt`.

## Gambetta (Fontshare, ITF Free Font License 2.0, Stand 17. Aug 2026)

Erlaubt:
- Nutzung für **private und kommerzielle Zwecke**, kostenlos und unbefristet, in Web, Print, Apps, Social Media, Video.
- **Selbst hosten** auf eigenen Servern per `@font-face` (die Lizenz nennt das "permitted and recommended"). Die Fontshare-API ist freiwillig.
- Nennung von Fontshare ist erlaubt, aber nicht verlangt.

Nicht erlaubt (wichtig für unsere Arbeitsweise):
1. **Verändern**: auch **Subsetting** (Zeichen herauskürzen) und **Formatumwandlung** zählen als Veränderung. Nur die Originaldateien von Fontshare benutzen, nicht kleinrechnen.
2. **Weitergeben**: nicht per Repository, "öffentlich zugängliche Server", E-Mail und so weiter. Selbst hosten auf der **eigenen** Website ist ausdrücklich ausgenommen.
3. **Nicht an Dritte liefern**: Kunden, Agenturen oder Drucker dürfen die Dateien nicht von uns bekommen. Jeder lädt sie selbst bei Fontshare herunter.
4. Nicht als wählbare Schrift in einem Editor, Baukasten oder SaaS für Dritte anbieten.

**Folgen für dieses Repo (`furki` ist privat auf GitHub; die Regeln gelten trotzdem, denn die Lizenz verbietet Weitergabe per Repository allgemein, auch privat):**
- Die Schriftdateien liegen **nicht** im Repo. Die Seite lädt Gambetta über die Fontshare-API (`api.fontshare.com`), das ist laut Lizenz zulässig.
- Datenschutz: Dabei sieht Fontshare die IP-Adresse der Besucher. Für eine echte Kundenseite in der Schweiz besser selbst hosten (Kunde oder wir laden die Originaldateien bei Fontshare, legen sie auf den **Server des Kunden**, nicht ins Repo) und das in der Datenschutzerklärung berücksichtigen.
- Lizenz bei Fontshare gilt pro Download und ist mit Version 2.0 neu gefasst. Den Text des Downloads bei Auslieferung erneut ansehen.

## Weitere Bausteine dieser Seite

- **Fotos** (Unsplash): Unsplash-Lizenz erlaubt kommerzielle Nutzung ohne Nennung. Die Bilder sind nur Platzhalter. Für einen echten Kunden die Fotos des echten Cafés nehmen (Einverständnis, siehe `wissen/recht-checkliste.md`).
- **Name und Inhalte** "Café Tannegg", Adresse, Preise, Zeiten: erfunden, auf der Seite als Platzhalter gekennzeichnet.
