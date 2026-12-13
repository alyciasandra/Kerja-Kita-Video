"""Turns out/<pose>_cut.png (see character_cutout.py) into public/character/<pose>.png: clean feathered matte,
warm grade to match the room light of the user's clips, soft light-wrap on the edges. No sticker outline."""
import numpy as np, glob, os, sys
from PIL import Image
from scipy import ndimage
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "character")
src = sys.argv[1] if len(sys.argv) > 1 else "out"
for p in sorted(glob.glob(f"{src}/*_cut.png")):
    name = os.path.basename(p)[:-8]
    im = Image.open(p).convert("RGBA")
    arr = np.array(im).astype(float)
    a = arr[..., 3] / 255
    core = ndimage.binary_erosion(a > 0.5, iterations=4)
    alpha = ndimage.gaussian_filter(core.astype(float), 1.6)
    rgb = arr[..., :3] / 255
    # warm, slightly softer grade (cream room, lamp light)
    rgb = rgb * np.array([1.03, 0.995, 0.93]) + np.array([0.02, 0.012, 0.0])
    rgb = 0.5 + (rgb - 0.5) * 0.94
    # light wrap: warm cream bleeding into the edge
    edge = np.clip(ndimage.gaussian_filter(alpha, 6) * (1 - ndimage.gaussian_filter(core.astype(float), 10)), 0, 1)[..., None]
    rgb = rgb * (1 - edge * 0.35) + np.array([0.98, 0.93, 0.85]) * edge * 0.35
    out = np.dstack([np.clip(rgb, 0, 1) * 255, alpha * 255]).astype(np.uint8)
    res = Image.fromarray(out, "RGBA")
    res = res.crop(res.getbbox())
    if res.height > 1500:
        res = res.resize((round(res.width * 1500 / res.height), 1500), Image.LANCZOS)
    res.save(f"{OUT}/{name}.png", optimize=True)
    print(name, res.size)
