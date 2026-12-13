"""Synthesizes an original, royalty-free soundtrack (music + SFX) and mixes it with the voice-over.

Everything here is generated from math, so there are no third-party audio rights involved.
Reads src/timeline.json and public/audio/vo/*.wav, writes:
  public/audio/music.wav       music bed only
  public/audio/soundtrack.wav  final mix (music ducked under VO + SFX + VO), used by the composition
"""
import json, os, wave
import numpy as np

SR = 48000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
T = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
FPS = T["fps"]; DUR = T["total"] / FPS + 0.5
N = int(DUR * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

def env_adsr(n, a, d, s, r):
    a, d, r = int(a*SR), int(d*SR), int(r*SR)
    e = np.full(n, s, dtype=np.float64)
    e[:a] = np.linspace(0, 1, a, endpoint=False) if a else 1
    if d: e[a:a+d] = np.linspace(1, s, min(d, max(0, n-a)))[:len(e[a:a+d])]
    if r and n > r: e[-r:] *= np.linspace(1, 0, r)
    return e

def note(freq, dur, kind="pluck", vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "pluck":
        w = np.sin(2*np.pi*freq*t) + 0.35*np.sin(2*np.pi*2*freq*t) + 0.12*np.sin(2*np.pi*3*freq*t)
        e = np.exp(-t*5.5) * np.minimum(1, t*400)
    elif kind == "keys":
        w = np.sin(2*np.pi*freq*t + 0.6*np.sin(2*np.pi*freq*t)) * 0.8 + 0.2*np.sin(2*np.pi*2*freq*t)
        e = np.exp(-t*2.2) * np.minimum(1, t*300)
    elif kind == "pad":
        w = sum(np.sin(2*np.pi*freq*(1+dt)*t + ph) for dt, ph in [(0,0),(0.004,1.3),(-0.0035,2.1)]) / 3
        w += 0.25*np.sin(2*np.pi*freq*2*t)
        e = env_adsr(n, 0.8, 0.5, 0.85, 1.0)
    elif kind == "bass":
        w = np.tanh(1.6*np.sin(2*np.pi*freq*t)) * 0.9
        e = env_adsr(n, 0.01, 0.15, 0.7, 0.08)
    return w * e * vel

def put(buf, sig, at):
    i = int(at * SR)
    if i >= len(buf): return
    sig = sig[:len(buf)-i]
    buf[i:i+len(sig)] += sig

def midi(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- MUSIC ----------------
BPM = 100; beat = 60 / BPM; bar = 4 * beat
music = np.zeros(N)
# Progression (A minor -> C major feel): Am F C G | F G Am C ...
prog_story = [[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
prog_up    = [[53,57,60],[55,59,62],[57,60,64],[48,52,55]]
t_drop = T["scenes"][2]["from"]/FPS + 0.2   # discovery: music opens up
t_full = T["scenes"][4]["from"]/FPS         # feature showcase: full groove
t_end  = T["scenes"][9]["from"]/FPS

# pads all the way, brighter later
t = 0.0; i = 0
while t < t_end:
    ch = (prog_story if t < t_drop else prog_up)[i % 4]
    for m in ch:
        put(music, note(midi(m), bar + 1.0, "pad", 0.10 if t < t_drop else 0.085), t)
    t += bar; i += 1
# soft keys motif during story (sparse), arps later
t = 0.0; i = 0
motif = [0, 2, 1, 2]
while t < t_end:
    ch = (prog_story if t < t_drop else prog_up)[i % 4]
    if t < t_drop:
        for k, b in enumerate([0, 1.5, 2.5]):
            put(music, note(midi(ch[motif[k]] + 12), 1.6, "keys", 0.10), t + b*beat)
    else:
        for k in range(8):
            m = ch[[0,1,2,1,2,0,1,2][k]] + (24 if k % 4 == 3 else 12)
            put(music, note(midi(m), 0.5, "pluck", 0.09 if t < t_full else 0.11), t + k*beat/2)
    t += bar; i += 1
# bass + drums from discovery on
def kick():
    n = int(0.35*SR); tt = np.arange(n)/SR
    f = 50 + 110*np.exp(-tt*28)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-tt*9) * 0.9
def hat(open_=False):
    n = int((0.18 if open_ else 0.05)*SR); x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x]))  # crude high-pass
    return x * np.exp(-np.arange(n)/SR*(18 if open_ else 70)) * 0.12
def clap():
    n = int(0.22*SR); x = rng.standard_normal(n); tt = np.arange(n)/SR
    e = np.exp(-tt*22) + 0.6*np.exp(-np.maximum(tt-0.012,0)*30)*(tt>0.012)
    return np.diff(np.concatenate([[0], x])) * e * 0.18
t = t_drop; i = 0
while t < t_end - 0.01:
    ch = prog_up[i % 4]
    full = t >= t_full - 0.01
    for b in range(4):
        put(music, note(midi(ch[0]-24), beat*0.9, "bass", 0.16 if full else 0.11), t + b*beat)
        if full or b in (0,):
            put(music, kick() * (1 if full else 0.7), t + b*beat)
        if full and b in (1, 3): put(music, clap(), t + b*beat)
        put(music, hat(), t + b*beat + beat/2)
        if full: put(music, hat(), t + b*beat)
    t += bar; i += 1
# ending chord (C major add9) with long tail
for m in [48, 55, 60, 64, 67, 74]:
    put(music, note(midi(m), 5.0, "pad", 0.09), t_end)
    put(music, note(midi(m+12), 3.0, "keys", 0.05), t_end + 0.25)

# simple stereo-ish reverb: multi-tap feedback delay
def reverb(x, mix=0.25):
    y = x.copy()
    for d, g in [(0.031,0.5),(0.047,0.45),(0.071,0.4),(0.113,0.33),(0.167,0.25),(0.241,0.18)]:
        k = int(d*SR); z = np.zeros_like(x); z[k:] = x[:-k]*g; y += z*mix
    return y
music = reverb(music, 0.35)
# fade music out at the very end
fade = np.ones(N); fs = int((DUR-1.2)*SR); fade[fs:] = np.linspace(1, 0, N-fs); music *= fade

# ---------------- SFX ----------------
def whoosh(d=0.7):
    n=int(d*SR); x=rng.standard_normal(n); tt=np.arange(n)/SR
    out=np.zeros(n); y=0.0
    a=np.clip(0.02+0.5*np.sin(np.pi*tt/d)**2,0,0.9)   # sweeping low-pass coefficient
    for k in range(n): y=y+a[k]*(x[k]-y); out[k]=y
    return out*np.sin(np.pi*tt/d)**1.5*0.9
def click():
    n=int(0.04*SR); tt=np.arange(n)/SR
    return (np.sin(2*np.pi*2400*tt)*0.5 + rng.standard_normal(n)*0.3)*np.exp(-tt*160)
def pop():
    n=int(0.12*SR); tt=np.arange(n)/SR; f=900*np.exp(-tt*18)+380
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*30)*0.8
def notif():
    a=note(midi(83),0.5,"keys",0.6); b=note(midi(88),0.7,"keys",0.6)
    out=np.zeros(int(0.9*SR)); out[:len(a)]+=a; k=int(0.11*SR); out[k:k+len(b)]+=b[:len(out)-k]; return out
def typing():
    out=np.zeros(int(2.2*SR)); tt=0.0
    while tt<2.0:
        k=int(tt*SR); c=click()*rng.uniform(0.25,0.5); out[k:k+len(c)]+=c[:len(out)-k]; tt+=rng.uniform(0.07,0.16)
    return out
def riser(d=1.2):
    n=int(d*SR); tt=np.arange(n)/SR; f=300+1500*(tt/d)**2
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*0.25 + rng.standard_normal(n)*0.15)*(tt/d)**2
def shimmer():
    out=np.zeros(int(2.4*SR))
    for j,m in enumerate([84,88,91,96]):
        s=note(midi(m),1.8,"keys",0.35); k=int(j*0.07*SR); out[k:k+len(s)]+=s
    return out
def boom():
    n=int(1.6*SR); tt=np.arange(n)/SR; f=38+60*np.exp(-tt*6)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*2.4)
def room():
    n=int(T["scenes"][2]["from"]/FPS*SR); x=rng.standard_normal(n); y=np.zeros(n); v=0.0
    for k in range(n): v=v+0.015*(x[k]-v); y[k]=v
    e=np.ones(n); r=int(0.8*SR); e[:r]=np.linspace(0,1,r); e[-r:]=np.linspace(1,0,r)
    return y/np.abs(y).max()*0.12*e
GEN={"whoosh":whoosh,"click":click,"pop":pop,"notif":notif,"typing":typing,"riser":riser,"shimmer":shimmer,"boom":boom,"room":room}
sfx=np.zeros(N); cache={}
for name, frame, vol in T["sfx"]:
    if name not in cache or name in ("typing","whoosh"): cache[name]=GEN[name]()
    s=cache[name]
    at=frame/FPS - (len(s)/SR*0.55 if name=="whoosh" else len(s)/SR if name=="riser" else 0)
    put(sfx, s*vol, max(0,at))
sfx = reverb(sfx, 0.18)

# ---------------- VOICE ----------------
def read_wav(p):
    w=wave.open(p); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float64)/32768
    if sr!=SR: x=np.interp(np.arange(int(len(x)*SR/sr))*sr/SR, np.arange(len(x)), x)
    return x
vo=np.zeros(N); duck=np.zeros(N)
for sc in T["scenes"]:
    if "vo" not in sc: continue
    x=read_wav(os.path.join(ROOT,"public","audio","vo",sc["vo"]+".wav"))
    at=(sc["from"]+sc["voAt"])/FPS
    # gentle presence EQ: add a touch of high-shelf by mixing the derivative
    x = x + 0.15*np.diff(np.concatenate([[0],x]))*4
    put(vo, x, at)
    i=int(at*SR); duck[i:i+len(x)]=1
# smooth duck envelope (attack/release ~250 ms)
k=int(0.25*SR); ker=np.ones(k)/k; duck=np.clip(np.convolve(duck,ker,mode="same")*1.0,0,1)
music_ducked = music*(1-0.55*duck)

def norm(x, peak): return x/np.abs(x).max()*peak
music_n = norm(music, 0.55)
mix = norm(music,0.55)*(1-0.55*duck) + sfx*0.9 + norm(vo,0.95)*1.0
mix = np.tanh(mix*1.05)/np.tanh(1.05)     # soft limiter, no hard clipping
mix = mix/np.abs(mix).max()*0.94

def write(p, x):
    with wave.open(p,"wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        st=np.stack([x,x],1); w.writeframes((st*32767).astype(np.int16).tobytes())
os.makedirs(os.path.join(ROOT,"public","audio"),exist_ok=True)
write(os.path.join(ROOT,"public","audio","music.wav"), music_n)
write(os.path.join(ROOT,"public","audio","soundtrack.wav"), mix)
print("ok", round(N/SR,2), "s")
