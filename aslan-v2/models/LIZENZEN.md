# Lizenzen 3D-Modelle (aslan-v2)

## lion.glb (17.12.2026)

- **Foto:** Bronzener Löwe vor dem Holstentor, Lübeck. Foto von Marek Studzinski (@jccards) auf Unsplash,
  https://unsplash.com/de/fotos/bronzene-lowenstatue-vor-dem-historischen-holsten-tor-gebaude-OrPwWrq6r1A
  Unsplash-Lizenz: gratis, auch kommerziell, keine Namensnennung nötig (wir nennen ihn trotzdem).
- **3D erzeugt mit:** TRELLIS (Microsoft, MIT) in der Hugging-Face-Demo `trellis-community/TRELLIS`, Freisteller rembg/u2net (MIT/Apache-2.0). Befehl `/bild3d`.
- **Datei:** 2,80 MB, ca. 60 000 Dreiecke (`--simplify 0.9`), Textur 1024 px. Rückseite von der KI geraten.
- Nur als Teil des Designkonzepts verwenden. Gold-Farbe kommt im Code (Material), nicht aus der Datei.

## loewe.glb (echter Scan, 17.12.2026) – dieser wird eingebaut

- **Modell:** "Seated Lion" (https://skfb.ly/69Ksx) von Rigsters, Lizenz **CC BY 4.0** (http://creativecommons.org/licenses/by/4.0/). Bronzelöwe von A.-L. Barye (Glyptothek Kopenhagen).
- **Pflicht:** Namensnennung im Footer, z. B. «Löwe: "Seated Lion" von Rigsters, CC BY 4.0».
- **Datei:** 2,0 MB, Texturen 2048 WebP, Meshopt-komprimiert → `GLTFLoader` braucht `MeshoptDecoder` (`studio/engine/vendor/MeshoptDecoder.js`).
- **Beste Ansicht:** Löwe blickt schräg zur Kamera (Modell-Vorderseite zeigt zu +X; im Vorschau-Skript `--vorne=75`).
- `lion.glb` (KI-Version, TRELLIS) bleibt als Ersatz.
