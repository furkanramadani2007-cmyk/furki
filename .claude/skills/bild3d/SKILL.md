---
name: bild3d
description: Macht aus einem Foto automatisch ein 3D-Modell (GLB), gratis über die Hugging-Face-Demo TRELLIS.2 – ohne Spline, ohne NVIDIA. Benutzen bei /bild3d, "mach daraus ein 3D-Modell", "Bild zu 3D", "GLB aus Foto".
---

# /bild3d – Foto zu 3D-Modell (GLB)

Werkzeug: TRELLIS.2 von Microsoft (MIT, kommerziell erlaubt), gesteuert mit `gradio_client==2.7.2`. Skript: `werkzeuge/bild3d.py`. Eintrag und Lizenzen: `wissen/werkzeugkasten.md`.

## Vorher prüfen

1. **Bild:** Eigenes Foto, Kundenfoto mit Erlaubnis, oder lizenzfrei (Unsplash-Lizenz, CC0). Quelle und Fotograf notieren. Nichts von Google-Bildersuche.
2. **Motiv:** Ein Objekt, ganz im Bild, nichts abgeschnitten, ruhiger Hintergrund. Dreiviertelansicht klappt am besten.
3. **Hintergrund freistellen (PNG mit Transparenz).** Ohne Transparenz nimmt die Demo BRIA RMBG-2.0, das ist **nur nicht-kommerziell** (CC BY-NC 4.0). Für Kunden also immer selbst freistellen. `--nc-ok` nur für interne Tests.
4. **HF_TOKEN** muss gesetzt sein (Gratis-Konto auf huggingface.co, Token-Typ „Read“). Cloud: Umgebungsvariable in den Projekt-Einstellungen. Token nie in den Chat oder ins Repo.
5. **Cloud-Netz:** `microsoft-trellis-2.hf.space` (und als Ersatz `trellis-community-trellis.hf.space`) sind freigegeben. Andere Demos erst nach «Ja» des Nutzers freigeben.

## Ablauf

```bash
# einmalig auf dem PC: python3 werkzeuge/einrichten.py   (installiert u. a. gradio_client 2.7.2 in .venv-werkzeuge/)
python werkzeuge/bild3d.py inbox/objekt.png <projekt>/models/objekt.glb          # Standard: 80 000 Dreiecke, Textur 1024
node werkzeuge/glb-ansicht.mjs <projekt>/models/objekt.glb <projekt>/models/ansicht   # 3 Screenshots
```

- Datei grösser als 3 MB → nochmal mit `--faces 40000` oder `--texture 512`.
- Form falsch → anderen `--seed` probieren (jeder Lauf kostet etwa 1–2 Minuten Gratis-GPU-Zeit).
- Läuft die Demo nicht (`RUNTIME_ERROR`, Warteschlange): `--space trellis-community/TRELLIS` geht nicht 1:1 (andere Schnittstelle) → dem Nutzer melden statt basteln.

## Abgabe

1. Die 3 Screenshots dem Nutzer zeigen, **bevor** das Modell eingebaut wird.
2. Im Projektordner eine Zeile in `LIZENZEN.md`: Bildquelle + Fotograf + Lizenz, „3D erzeugt mit TRELLIS.2 (MIT)“.
3. Kunden-Demos bleiben «Designkonzept».
