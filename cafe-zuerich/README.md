# Café Tannegg (Designkonzept, Zürich)

One-Page-Website nach Auftrag `ZUSAMMENFASSUNG.md`, Punkt 6.1. Name, Adresse, Zeiten, Preise und Texte sind Platzhalter.

**Ansehen:** `cd cafe-zuerich && python3 -m http.server 8765`, dann `http://127.0.0.1:8765` öffnen. Die Schrift kommt von `api.fontshare.com`, dafür braucht der Browser Internet.

## Aufbau

- Hero: Der Titel fährt beim Scrollen buchstabenweise auseinander und gibt einen Satz frei (GSAP, ScrollTrigger).
- Szene: Ein Bild wächst aus der Mitte auf Vollbild, drei Sätze blenden nacheinander ein. Die Sektion ist fixiert, solange das läuft.
- Karte und Besuch: ruhig, ohne Effekte.
- Weiches Scrollen mit Lenis. Bei "reduzierte Bewegung" im Betriebssystem gibt es stattdessen eine statische, vollständige Seite.

## Design in Kurzform

| | |
|---|---|
| Kobalt `#1B3FA6` | Glasur auf Schweizer Tassen, Hero, Besuch, Leiste |
| Porzellan `#F2F3EF` | Karte (kühles Weiss statt Creme) |
| Espresso `#2A1A13` | Text auf hellem Grund |
| Crema `#E3CBA8` | nur Kleintext auf Kobalt |
| Gambetta | einzige Schrift: Light für Titel, Regular für Text |

Bewusst nicht benutzt: Verläufe, Emojis, runde Karten-Raster, Grossbuchstaben-Etiketten, Nummern, einzeln hervorgehobene Wörter, Fade-up auf jedem Abschnitt.

## Dateien

`index.html`, `css/style.css`, `js/main.js`, `vendor/` (GSAP 3.15.1, ScrollTrigger, Lenis 1.3.30 samt Lizenz), `img/` (Unsplash-Platzhalter), `screenshots/`, `LIZENZEN.md` (Lizenzprüfung).
