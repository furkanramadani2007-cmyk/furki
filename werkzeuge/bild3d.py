#!/usr/bin/env python3
"""/bild3d – aus einem Foto automatisch ein 3D-Modell (GLB) machen. Gratis, ohne NVIDIA, ohne Spline.

Wie: steuert die öffentliche Hugging-Face-Demo TRELLIS.2 (Microsoft, MIT-Lizenz) mit gradio_client 2.7.2.

Aufruf:
    python werkzeuge/bild3d.py BILD.png ZIEL.glb
    python werkzeuge/bild3d.py BILD.png ZIEL.glb --faces 60000 --texture 1024 --seed 7

Wichtig:
- HF_TOKEN (Gratis-Konto, Token-Typ "Read") als Umgebungsvariable setzen, sonst ist das Gratis-GPU-Kontingent oft leer.
- Bild am besten als PNG MIT transparentem Hintergrund. Sonst entfernt die Demo den Hintergrund mit
  BRIA RMBG-2.0, und das ist nur NICHT-kommerziell erlaubt (CC BY-NC 4.0). Für Kundenarbeit: Freisteller selbst machen.
- Unter 3 MB bleiben: --faces und --texture klein halten (Standard 80000 / 1024).
"""
import argparse, os, shutil, sys, time
from gradio_client import Client, handle_file

p = argparse.ArgumentParser(description="Bild -> 3D-Modell (GLB) über TRELLIS.2")
p.add_argument("bild"); p.add_argument("ziel")
p.add_argument("--seed", type=int, default=0)
p.add_argument("--faces", type=int, default=80000, help="Ziel-Dreiecke (weniger = kleinere Datei)")
p.add_argument("--texture", type=int, default=1024, choices=[512, 1024, 2048])
p.add_argument("--resolution", default="1024", choices=["512", "1024", "1536"])
p.add_argument("--space", default="microsoft/TRELLIS.2")
p.add_argument("--max-mb", type=float, default=3.0)
p.add_argument("--nc-ok", action="store_true",
               help="Bild ohne Transparenz erlauben (Hintergrund-Entfernung BRIA RMBG-2.0, nur nicht-kommerziell)")
a = p.parse_args()

def hat_transparenz(pfad):
    try:
        from PIL import Image
        im = Image.open(pfad)
        return im.mode in ("RGBA", "LA") and im.getextrema()[-1][0] < 255
    except ImportError:
        return pfad.lower().endswith(".png")

if not hat_transparenz(a.bild) and not a.nc_ok:
    sys.exit("Stopp: Bild hat keinen transparenten Hintergrund. Dann nutzt die Demo BRIA RMBG-2.0 (nur nicht-kommerziell).\n"
             "Entweder Freisteller-PNG verwenden oder bewusst --nc-ok setzen (nur für interne Tests).")

t = time.time()
token = os.environ.get("HF_TOKEN")
if not token:
    print("Hinweis: kein HF_TOKEN gesetzt – Gratis-Kontingent ohne Konto ist oft schon leer.")
c = Client(a.space, token=token, verbose=False)
c.predict(api_name="/start_session")
vorbereitet = c.predict(handle_file(a.bild), api_name="/preprocess_image")
print("1/2 Bild vorbereitet")
glb = c.predict(handle_file(vorbereitet), a.seed, a.resolution,
                decimation_target=a.faces, texture_size=a.texture, api_name="/generate_glb")
pfad = glb if isinstance(glb, str) else (glb.get("value") or glb.get("path"))
os.makedirs(os.path.dirname(os.path.abspath(a.ziel)) or ".", exist_ok=True)
shutil.copy(pfad, a.ziel)
mb = os.path.getsize(a.ziel) / 1e6
print(f"2/2 fertig: {a.ziel}  {mb:.2f} MB  in {time.time()-t:.0f} s")
if mb > a.max_mb:
    print(f"Zu gross (> {a.max_mb} MB). Nochmal mit --faces {a.faces//2} oder --texture 512.")
    sys.exit(2)
