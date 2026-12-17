#!/usr/bin/env python3
"""/bild3d – aus einem Foto automatisch ein 3D-Modell (GLB) machen. Gratis, ohne NVIDIA, ohne Spline.

Wie: steuert eine öffentliche Hugging-Face-Demo mit gradio_client 2.7.2.
  Standard  trellis-community/TRELLIS  (Modell Microsoft TRELLIS, MIT; Freisteller rembg/u2net, MIT/Apache) -> kommerziell ok
  --v2      microsoft/TRELLIS.2        (MIT, bessere Qualität, braucht aber Hugging Face PRO: Lauf dauert länger
                                         als das Gratis-Limit; Freisteller dort BRIA RMBG-2.0 = nur nicht-kommerziell,
                                         ausser das Bild ist schon ein PNG mit transparentem Hintergrund)

Aufruf:
    python werkzeuge/bild3d.py BILD.jpg ZIEL.glb
    python werkzeuge/bild3d.py BILD.jpg ZIEL.glb --seed 7 --simplify 0.95 --texture 1024

Vorher: HF_TOKEN setzen (Gratis-Konto auf huggingface.co, Token-Typ "Read").
"""
import argparse, os, shutil, sys, time
from gradio_client import Client, handle_file

p = argparse.ArgumentParser(description="Bild -> 3D-Modell (GLB)")
p.add_argument("bild"); p.add_argument("ziel")
p.add_argument("--seed", type=int, default=0)
p.add_argument("--simplify", type=float, default=0.95, help="TRELLIS: Anteil Dreiecke, die wegfallen (0.9-0.98)")
p.add_argument("--texture", type=int, default=1024, choices=[512, 1024, 2048])
p.add_argument("--max-mb", type=float, default=3.0)
p.add_argument("--v2", action="store_true", help="TRELLIS.2 nutzen (braucht HF PRO)")
p.add_argument("--nc-ok", action="store_true", help="nur --v2: Bild ohne Transparenz erlauben (Freisteller nicht-kommerziell)")
a = p.parse_args()

token = os.environ.get("HF_TOKEN")
if not token:
    print("Hinweis: kein HF_TOKEN gesetzt – ohne Konto ist das Gratis-Kontingent meist leer.")
os.makedirs(os.path.dirname(os.path.abspath(a.ziel)) or ".", exist_ok=True)
t = time.time()

if not a.v2:
    c = Client("trellis-community/TRELLIS", token=token, verbose=False)
    c.predict(api_name="/start_session")
    vor = c.predict(handle_file(a.bild), api_name="/preprocess_image")
    shutil.copy(vor, os.path.splitext(a.ziel)[0] + "-freigestellt.png")
    print("1/2 Bild freigestellt (rembg/u2net)")
    _, glb, _ = c.predict(image=handle_file(vor), multiimages=[], seed=a.seed,
                          ss_guidance_strength=7.5, ss_sampling_steps=12,
                          slat_guidance_strength=3, slat_sampling_steps=12,
                          multiimage_algo="stochastic", mesh_simplify=a.simplify,
                          texture_size=a.texture, api_name="/generate_and_extract_glb")
else:
    def transparent(pfad):
        try:
            from PIL import Image
            im = Image.open(pfad)
            return im.mode in ("RGBA", "LA") and im.getextrema()[-1][0] < 255
        except ImportError:
            return pfad.lower().endswith(".png")
    if not transparent(a.bild) and not a.nc_ok:
        sys.exit("Stopp: TRELLIS.2 würde mit BRIA RMBG-2.0 freistellen (nur nicht-kommerziell). "
                 "PNG mit transparentem Hintergrund nehmen oder --nc-ok (nur interne Tests).")
    c = Client("microsoft/TRELLIS.2", token=token, verbose=False)
    c.predict(api_name="/start_session")
    vor = c.predict(handle_file(a.bild), api_name="/preprocess_image")
    print("1/2 Bild vorbereitet")
    glb = c.predict(handle_file(vor), a.seed, "1024", decimation_target=100000,
                    texture_size=a.texture, api_name="/generate_glb")

pfad = glb if isinstance(glb, str) else (glb.get("value") or glb.get("path"))
shutil.copy(pfad, a.ziel)
mb = os.path.getsize(a.ziel) / 1e6
print(f"2/2 fertig: {a.ziel}  {mb:.2f} MB  in {time.time()-t:.0f} s")
if mb > a.max_mb:
    sys.exit(f"Zu gross (> {a.max_mb} MB). Nochmal mit --simplify 0.97 oder --texture 512.")
