---
name: bild3d
description: Macht aus einem Foto automatisch ein 3D-Modell (GLB), gratis über die Hugging-Face-Demo TRELLIS – ohne Spline, ohne NVIDIA. Benutzen bei /bild3d, "mach daraus ein 3D-Modell", "Bild zu 3D", "GLB aus Foto".
---

# /bild3d – Foto zu 3D-Modell (GLB)

Werkzeug: TRELLIS von Microsoft (MIT, kommerziell erlaubt) in der Demo `trellis-community/TRELLIS`, gesteuert mit `gradio_client==2.7.2`. Freisteller dort: rembg/u2net (MIT/Apache) → für Kunden ok. TRELLIS.2 (`--v2`) ist besser, braucht aber Hugging Face PRO. Skript: `werkzeuge/bild3d.py`. Eintrag und Lizenzen: `wissen/werkzeugkasten.md`.

## Vorher prüfen

1. **Bild:** Eigenes Foto, Kundenfoto mit Erlaubnis, oder lizenzfrei (Unsplash-Lizenz, CC0). Quelle und Fotograf notieren. Nichts von Google-Bildersuche.
2. **Motiv:** Ein Objekt, ganz im Bild, nichts abgeschnitten, ruhiger Hintergrund. Dreiviertelansicht klappt am besten.
3. **Freistellen macht die Demo selbst** (rembg/u2net, kommerziell ok). Nur bei `--v2` gilt: ohne transparentes PNG nimmt TRELLIS.2 BRIA RMBG-2.0 = **nur nicht-kommerziell**.
4. **HF_TOKEN** muss gesetzt sein (Gratis-Konto auf huggingface.co, Token-Typ „Read“). Cloud: Umgebungsvariable in den Projekt-Einstellungen. Token nie in den Chat oder ins Repo.
5. **Cloud-Netz:** `trellis-community-trellis.hf.space` und `microsoft-trellis-2.hf.space` sind freigegeben. Andere Demos erst nach «Ja» des Nutzers freigeben.

## Ablauf

```bash
# einmalig auf dem PC: python3 werkzeuge/einrichten.py   (installiert u. a. gradio_client 2.7.2 in .venv-werkzeuge/)
python werkzeuge/bild3d.py inbox/objekt.jpg <projekt>/models/objekt.glb          # ca. 30 s, ca. 2 MB, Textur 1024
node werkzeuge/glb-ansicht.mjs <projekt>/models/objekt.glb <projekt>/models/ansicht          # 3 Screenshots, Original-Farbe
node werkzeuge/glb-ansicht.mjs <projekt>/models/objekt.glb <projekt>/models/ansicht --gold   # dasselbe in Gold
```

- Datei grösser als 3 MB → nochmal mit `--simplify 0.97` oder `--texture 512`.
- Form falsch → anderen `--seed` probieren (jeder Lauf kostet etwa 1–2 Minuten Gratis-GPU-Zeit).
- Fehler „ZeroGPU quota“: Tageskontingent leer → morgen wieder, oder PRO. Fehler „GPU duration larger than allowed“ bei `--v2`: geht nur mit PRO.
- Die Rückseite rät die KI. Für Websites die Kamera so führen, dass vor allem die Fotoseite zu sehen ist.

## Abgabe

1. Die 3 Screenshots dem Nutzer zeigen, **bevor** das Modell eingebaut wird.
2. Im Projektordner eine Zeile in `LIZENZEN.md`: Bildquelle + Fotograf + Lizenz, „3D erzeugt mit TRELLIS (MIT)“.
3. Kunden-Demos bleiben «Designkonzept».
