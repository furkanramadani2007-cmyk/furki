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
    out = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    if sc != 1.0: out = out.resize((int(out.width * sc), int(out.height * sc)), Image.LANCZOS)
    out.save(os.path.join(dst, os.path.basename(f).replace('.png', '.webp')), quality=q, method=6)
