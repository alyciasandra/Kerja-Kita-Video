"""Cut the poses out of "Student Character Expression Sticker Sheet.png" (repo main branch), upscale 4x with
EDSR (opencv-contrib<5, model EDSR_x4.pb from github.com/Saafke/EDSR_Tensorflow) and remove the background with rembg
(isnet-general-use). Run in a folder holding sheet.png and EDSR_x4.pb; writes out/<pose>_cut.png.
Then run scripts/character_sticker.py to add the sticker outline + shadow into public/character/."""
import sys, os, numpy as np, cv2
from PIL import Image, ImageFilter
from rembg import remove, new_session
from scipy import ndimage
src = Image.open("sheet.png").convert("RGB")
B = {
 "stand":   (13, 7, 277, 852),
 "dreamy":  (342, 28, 644, 379),
 "pout":    (668, 41, 937, 379),
 "peace":   (321, 413, 647, 789),
 "shocked": (652, 413, 937, 789),
 "sheepish":(4, 820, 336, 1228),
 "proud":   (340, 820, 659, 1228),
 "giddy":   (673, 828, 937, 1221),
 "think":   (4, 1245, 364, 1668),
 "idea":    (368, 1245, 652, 1668),
 "point":   (656, 1245, 937, 1668),
}
sr = cv2.dnn_superres.DnnSuperResImpl_create(); sr.readModel("EDSR_x4.pb"); sr.setModel("edsr", 4)
sess = new_session("isnet-general-use")
os.makedirs("out", exist_ok=True)
only = sys.argv[1:] or list(B)
for name in only:
    x0,y0,x1,y1 = B[name]
    pad = 6
    crop = src.crop((max(0,x0-pad), max(0,y0-pad), min(src.width,x1+pad), y1 - 2))
    up = sr.upsample(cv2.cvtColor(np.array(crop), cv2.COLOR_RGB2BGR))
    up = Image.fromarray(cv2.cvtColor(up, cv2.COLOR_BGR2RGB))
    up = up.filter(ImageFilter.UnsharpMask(radius=2, percent=40, threshold=2))
    cut = remove(up, session=sess, post_process_mask=True)
    a = np.array(cut.split()[-1])
    # keep largest component only
    lab, n = ndimage.label(a > 20)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(a), lab, range(1, n+1)); keep = 1 + int(np.argmax(sizes))
        a = np.where(lab == keep, a, 0).astype(np.uint8)
    cut.putalpha(Image.fromarray(a))
    cut.save(f"out/{name}_cut.png")
    print(name, cut.size, flush=True)
