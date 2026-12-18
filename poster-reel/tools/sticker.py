# Freisteller-PNG (rembg) -> Sticker mit weissem Papierrand.
# python3 sticker.py <rembg.png> <ausgabe.png> <anzeigebreite_px> [rand_px=8]
# Behält nur das grösste Teil, skaliert auf Anzeigebreite, setzt weissen Rand dran.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, out, W = sys.argv[1], sys.argv[2], int(sys.argv[3]); B = int(sys.argv[4]) if len(sys.argv) > 4 else 8
im = Image.open(src).convert('RGBA'); a = np.array(im)
m = a[..., 3] > 128; lab, n = ndi.label(m)
if n > 1: m = lab == 1 + int(np.argmax(ndi.sum(m, lab, range(1, n + 1))))
m = ndi.binary_fill_holes(m)
m = ndi.binary_opening(m, structure=np.ones((3, 3)), iterations=6)   # dünne Ausreisser (Fragmente) weg
m = ndi.binary_erosion(m, iterations=1)
a[..., 3] = (ndi.gaussian_filter(m.astype(float), .8) * 255).astype(np.uint8)
im = Image.fromarray(a); im = im.crop(im.getbbox())
im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
pad = B + 4; canvas = Image.new('RGBA', (im.width + 2 * pad, im.height + 2 * pad), (0, 0, 0, 0)); canvas.paste(im, (pad, pad))
al = np.array(canvas)[..., 3] > 100
dist = ndi.distance_transform_edt(~al)
edge = np.clip(B + .5 - dist, 0, 1)                       # weicher Aussenrand
outline = Image.new('RGBA', canvas.size, (246, 243, 237, 0)); outline.putalpha(Image.fromarray((edge * 255).astype(np.uint8)))
res = Image.alpha_composite(outline, canvas); res.save(out); print(out, res.size)
