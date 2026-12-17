# Ablauf: Website für einen Kunden

Vom Kunden finden bis zur Übergabe. Werkzeuge: Studio-Engine oder GSAP + Lenis, Playwright für Screenshots.
Vorbilder: `aslan-barbershop/` und `cafe-zuerich/` (Branch `claude/cafe-aslan-1797458731`), Regeln in `wissen/design-regeln.md`.

## 1. Kunden finden
- **Was du tust:** Eine Firma aussuchen, deren Website alt oder schwach ist (z. B. Coiffeur, Café, Hotel in deiner Nähe). Link oder Name an Claude schicken.
- **Was Claude macht:** Schaut die alte Seite an und sagt in 3 Sätzen, was man besser machen kann und welches Paket passt (`wissen/geld-ideen.md`).

## 2. Echte Daten holen
- **Was du tust:** Nichts, ausser die Website-Adresse in der Cloud freigeben lassen, falls Claude „Host not in allowlist“ meldet.
- **Was Claude macht:** `node studio/run.mjs new <website>` liest Name, Adresse, Telefon, Öffnungszeiten, Preise, Farben. Nur echte Daten, nichts erfinden.

## 3. Stil-Referenzen sammeln
- **Was du tust:** 1–3 Websites oder Reels, die dir gefallen, als Link, Screenshot oder Bildschirmvideo in `inbox/` legen.
- **Was Claude macht:** Mit `/pruefen` Schrift, Bewegung und Technik erkennen und eine Stilkarte in `wissen/stilkarten/` schreiben.

## 4. Bauen mit GSAP und Lenis
- **Was du tust:** Sagen, ob Engine-3D-Laden (schnell) oder eigene Scroll-Seite (schöner).
- **Was Claude macht:** Engine: Anpassungen nur über `overrides.json`. Eigene Seite: One-Page mit GSAP ScrollTrigger + Lenis, Schrift von Fontshare, Daten aus Schritt 2. Im Footer: „Designkonzept, kein offizieller Auftritt“.

## 5. Screenshots prüfen
- **Was du tust:** Nichts.
- **Was Claude macht:** Mit Playwright Screenshots auf Handy und Desktop, auch mit „reduzierter Bewegung“. Checkliste aus `design-regeln.md` durchgehen.

## 6. Verbessern
- **Was du tust:** Screenshots ansehen und sagen, was dir nicht gefällt (ein Satz reicht).
- **Was Claude macht:** Alles verbessern, was billig oder nach KI aussieht, und neue Screenshots machen. Maximal 2 Runden, sonst wird es teuer.

## 7. Demo zeigen
- **Was du tust:** Dem Kunden die Demo zeigen (Video, Link oder vor Ort auf dem Handy). Mail und Veröffentlichung nur, wenn du es ausdrücklich willst.
- **Was Claude macht:** Demo-Video und E-Mail-Entwurf aus der Engine bereitstellen. Nichts senden.

## 8. Übergabe
- **Was du tust:** Okay, echte Fotos, Logo und Freigabe der Daten vom Kunden holen. Preis abmachen.
- **Was Claude macht:** Platzhalter ersetzen, Schriften selbst hosten (Fontshare-Regeln), Impressum/Datenschutz nach `recht-checkliste.md`, Dateien für den Server des Kunden zusammenpacken. `STATUS.md` aktualisieren.
