# Aslan Barbershop v2 «Der Löwe» (Designkonzept)

Kein offizieller Auftritt. Neue Fassung neben `../aslan-barbershop/` (die bleibt). Echte Daten nur von barbershop-aslan.ch (Adresse, Telefon, Zeiten, Preise).

```bash
cd aslan-v2 && python3 -m http.server 8767   # http://127.0.0.1:8767
```

Szenen: Löwe im Scheinwerfer (folgt Maus/Neigen, Kamerafahrt beim Scrollen, ASLAN füllt sich mit Gold), «Deine Krone.» mit Preisen, Haarschnitt-Story, Schere im Scheinwerfer, Termin (Glas-Karte), Besuch. Anrufen-Button oben immer sichtbar. Bei «reduzierte Bewegung» eine statische Seite.

3D: `js/scenes.js` lädt `models/loewe.glb` (da) und `models/schere.glb`, falls vorhanden (unter 3 MB, Meshopt), sonst Platzhalter aus Grundformen. Lizenz vor dem Einbau in `LIZENZEN.md` eintragen.

Platzhalter: alle Fotos (Unsplash) und die Schere. Der Löwe ist ein echter Scan (CC BY 4.0, Namensnennung im Footer).
