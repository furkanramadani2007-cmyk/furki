# PNG-Bilder der Vorrenderung als WebP speichern (der Sockel wird schon beim Rendern ausgeblendet).
# Aufruf: python3 tools/nachbearbeiten.py <eingabeordner> <ausgabeordner> <qualität> [skalierung]
import sys, glob, os
import numpy as np
from PIL import Image
src, dst, q = sys.argv[1], sys.argv[2], int(sys.argv[3]); sc = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
os.makedirs(dst, exist_ok=True)
for f in sorted(glob.glob(src + '/f*.png')):
    im = Image.open(f).convert('RGB')
    a = np.asarray(im, np.float32)
    h = a.shape[0]
    y = np.linspace(0, 1, h)[:, None, None]
    # unteres Drittel (Pfoten und Sockel) weich ins Schwarz ausblenden; Start/Ende per Umgebungsvariable FADE=von,bis (Bruchteil der Bildhöhe)
    f0, f1 = [float(v) for v in os.environ.get('FADE', '0.62,0.9').split(',')]
    t = np.clip((y - f0) / (f1 - f0), 0, 1); a = a * (1 - t * t * (3 - 2 * t))
    out = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    if sc != 1.0: out = out.resize((int(out.width * sc), int(out.height * sc)), Image.LANCZOS)
    out.save(os.path.join(dst, os.path.basename(f).replace('.png', '.webp')), quality=q, method=6)
