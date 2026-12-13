"""Adds the white sticker outline + soft shadow to out/*_cut.png and writes public/character/<pose>.png."""
import numpy as np, glob, os
from PIL import Image
from scipy import ndimage
OUT="/home/user/kerja-kita-video/public/character"
def over(dst,c,al):
    out_a=al+dst[...,3]*(1-al)
    dst[...,:3]=(c*al[...,None]+dst[...,:3]*dst[...,3:4]*(1-al[...,None]))/np.maximum(out_a[...,None],1e-6)
    dst[...,3]=out_a
for p in sorted(glob.glob("out/*_cut.png")):
    name=os.path.basename(p)[:-8]
    im=Image.open(p).convert("RGBA"); a=np.array(im)[:,:,3].astype(float)/255
    core=ndimage.binary_erosion(a>0.5,iterations=3)
    alpha=ndimage.gaussian_filter(core.astype(float),1.0)
    R=18; pad=60; H,W=alpha.shape
    big=np.zeros((H+pad*2,W+pad*2)); big[pad:pad+H,pad:pad+W]=alpha
    yy,xx=np.ogrid[-R:R+1,-R:R+1]; disk=(xx*xx+yy*yy)<=R*R
    outline=ndimage.gaussian_filter(ndimage.binary_dilation(big>0.5,structure=disk).astype(float),1.2)
    shadow=ndimage.gaussian_filter(np.roll(np.roll(outline,18,0),6,1),14)*0.28
    canvas=np.zeros((H+pad*2,W+pad*2,4))
    over(canvas,np.array([46,16,101.]),shadow)
    over(canvas,np.array([255,255,255.]),outline)
    photo=np.zeros((H+pad*2,W+pad*2,3)); photo[pad:pad+H,pad:pad+W]=np.array(im.convert("RGB")).astype(float)
    over(canvas,photo,big)
    canvas[pad+H-1:]=0
    canvas[...,3]*=255
    res=Image.fromarray(np.clip(canvas,0,255).astype(np.uint8),"RGBA")
    res=res.crop(res.getbbox())
    if res.height>1500: res=res.resize((round(res.width*1500/res.height),1500),Image.LANCZOS)
    res.save(f"{OUT}/{name}.png",optimize=True)
    print(name,res.size,os.path.getsize(f"{OUT}/{name}.png")//1024,"KB")
