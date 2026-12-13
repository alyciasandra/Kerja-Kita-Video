"""Synthesizes an original, royalty-free soundtrack (music + SFX) and mixes it with the voice-over.

Everything here is generated from math, so there are no third-party audio rights involved.
Reads src/timeline.json and the user's voice-over public/audio/vo/voiceover-user.mp3 (placed at
timeline.voOffset frames, never edited or time-stretched), writes:
  public/audio/music.wav       music bed only
  public/audio/soundtrack.wav  final mix (music ducked under VO + SFX + VO), used by the composition
"""
import json, os, subprocess, wave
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
SC = {x["id"]: x for x in T["scenes"]}
t_wait = SC["discovery"]["from"]/FPS                     # "Tunggu." -> music holds its breath
t_drop = (round(19.49*FPS)+T["voOffset"]-4)/FPS          # "Kenalan sama KerjaKita!" -> music opens up
t_full = SC["search"]["from"]/FPS         # feature showcase: full groove
t_end  = SC["ending"]["from"]/FPS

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
# hold-your-breath dip between "Tunggu." and the reveal
g = np.ones(N)
a, b = int(t_wait*SR), int(t_drop*SR)
g[a:b] = 0.18
k = int(0.12*SR); g = np.convolve(g, np.ones(k)/k, mode="same")
music *= g
# fade music out at the very end
fade = np.ones(N); fs = int((DUR-1.2)*SR); fade[fs:] = np.linspace(1, 0, N-fs); music *= fade

# ---------------- SFX (all synthesized, each cue its own sound) ----------------
def lp_noise(n, a):
    """one-pole low-passed noise with a time-varying coefficient a (array or float)"""
    x = rng.standard_normal(n); out = np.zeros(n); y = 0.0
    a = np.broadcast_to(a, (n,))
    for k in range(n): y = y + a[k]*(x[k]-y); out[k] = y
    return out
def whooshSoft():
    d=0.6; n=int(d*SR); tt=np.arange(n)/SR
    return lp_noise(n, 0.01+0.12*np.sin(np.pi*tt/d)**2)*np.sin(np.pi*tt/d)**2*2.2
def whooshAir():
    d=0.45; n=int(d*SR); tt=np.arange(n)/SR
    x = lp_noise(n, 0.05+0.5*(tt/d))           # brighter, rising
    return x*np.sin(np.pi*tt/d)**1.2*1.1
def whooshBig():
    d=1.1; n=int(d*SR); tt=np.arange(n)/SR
    body = lp_noise(n, 0.01+0.3*np.sin(np.pi*tt/d)**3)*np.sin(np.pi*tt/d)**1.6*1.6
    sub = np.sin(2*np.pi*np.cumsum(60+50*tt/d)/SR)*np.sin(np.pi*tt/d)**2*0.35
    return body+sub
def click():
    n=int(0.035*SR); tt=np.arange(n)/SR
    return (np.sin(2*np.pi*2100*tt)*0.5 + rng.standard_normal(n)*0.25)*np.exp(-tt*170)
def tick():
    n=int(0.05*SR); tt=np.arange(n)/SR
    return np.sin(2*np.pi*3200*tt)*np.exp(-tt*120)*0.5
def pop():
    n=int(0.12*SR); tt=np.arange(n)/SR; f=900*np.exp(-tt*18)+380
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*30)*0.8
def bookmark():
    n=int(0.35*SR); tt=np.arange(n)/SR; f=520+700*(1-np.exp(-tt*30))
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*12) + 0.4*np.sin(2*np.pi*np.cumsum(f*2)/SR)*np.exp(-tt*20))*0.7
def slide():
    d=0.28; n=int(d*SR); tt=np.arange(n)/SR
    return lp_noise(n, 0.25)*np.sin(np.pi*tt/d)**2*0.5
def notif():
    a=note(midi(83),0.5,"keys",0.6); b=note(midi(88),0.7,"keys",0.6)
    out=np.zeros(int(0.9*SR)); out[:len(a)]+=a; k=int(0.11*SR); out[k:k+len(b)]+=b[:len(out)-k]; return out
def buzz():
    out=np.zeros(int(0.7*SR))
    for st in (0.0, 0.32):
        n=int(0.22*SR); tt=np.arange(n)/SR
        z=np.tanh(3*np.sin(2*np.pi*150*tt))*np.sin(np.pi*tt/0.22)*0.45
        k=int(st*SR); out[k:k+n]+=z
    return out
def error():
    out=np.zeros(int(0.45*SR))
    for j,m in enumerate([64,60]):
        s=note(midi(m),0.25,"keys",0.5); k=int(j*0.12*SR); out[k:k+len(s)]+=s[:len(out)-k]
    return out
def confirm():
    out=np.zeros(int(1.3*SR))
    for j,m in enumerate([72,76,79,84]):
        s=note(midi(m),0.9,"keys",0.45); k=int(j*0.075*SR); out[k:k+len(s)]+=s[:len(out)-k]
    return out
def shield():
    out=np.zeros(int(1.8*SR))
    for m in [60,67,72,76]:
        s=note(midi(m),1.6,"pad",0.35); out[:len(s)]+=s
    return out
def typing():
    out=np.zeros(int(2.2*SR)); tt=0.0
    while tt<2.0:
        k=int(tt*SR); c=click()*rng.uniform(0.2,0.45); out[k:k+len(c)]+=c[:len(out)-k]; tt+=rng.uniform(0.07,0.17)
    return out
def riser(d=1.2):
    n=int(d*SR); tt=np.arange(n)/SR; f=300+1500*(tt/d)**2
    return (np.sin(2*np.pi*np.cumsum(f)/SR)*0.25 + rng.standard_normal(n)*0.12)*(tt/d)**2
def sparkle():
    out=np.zeros(int(2.4*SR))
    for j,m in enumerate([84,88,91,96]):
        s=note(midi(m),1.8,"keys",0.35); k=int(j*0.07*SR); out[k:k+len(s)]+=s
    return out
def boom():
    n=int(1.6*SR); tt=np.arange(n)/SR; f=38+60*np.exp(-tt*6)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*2.4)
def room():
    n=int(SC["discovery"]["from"]/FPS*SR); y=lp_noise(n, 0.015)
    e=np.ones(n); r=int(0.8*SR); e[:r]=np.linspace(0,1,r); e[-r:]=np.linspace(1,0,r)
    return y/np.abs(y).max()*0.12*e
def marimba(m):
    f=midi(m); n=int(0.9*SR); tt=np.arange(n)/SR
    return (np.sin(2*np.pi*f*tt)*np.exp(-tt*6) + 0.35*np.sin(2*np.pi*3.93*f*tt)*np.exp(-tt*28))*np.minimum(1,tt*800)*0.7
def thump():
    n=int(0.4*SR); tt=np.arange(n)/SR; f=55+70*np.exp(-tt*25)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*10)*0.9
def heartbeat():
    out=np.zeros(int(0.8*SR)); h=thump()*0.8
    for st,g in ((0,1.0),(0.22,0.7)):
        k=int(st*SR); out[k:k+len(h)]+=h[:len(out)-k]*g
    return out
def paper():
    d=0.35; n=int(d*SR); tt=np.arange(n)/SR
    x=np.diff(np.concatenate([[0],rng.standard_normal(n)]))      # bright, crinkly
    grain=(rng.random(n)<0.004).astype(float); grain=np.convolve(grain,np.exp(-np.arange(200)/40),mode="same")
    return (x*0.25+grain*rng.standard_normal(n)*0.6)*np.sin(np.pi*tt/d)**1.5*0.7
def swipe():
    d=0.22; n=int(d*SR); tt=np.arange(n)/SR
    glass=np.sin(2*np.pi*np.cumsum(1800+2200*tt/d)/SR)*np.sin(np.pi*tt/d)**2*0.18
    return lp_noise(n, 0.35)*np.sin(np.pi*tt/d)**2*0.6 + glass
def bubble():
    n=int(0.18*SR); tt=np.arange(n)/SR; f=400+1400*(tt/0.18)**0.6
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*tt/0.18)*0.6
def bloom():
    out=np.zeros(int(1.6*SR))
    for j,m in enumerate([67,72,76,79,84]):
        s=marimba(m)*0.7; k=int(j*0.05*SR); out[k:k+len(s)]+=s[:len(out)-k]
    pad=note(midi(72),1.4,"pad",0.25); out[:len(pad)]+=pad
    return out
def tabs():
    out=np.zeros(int(0.7*SR))
    for j in range(6):
        c=click()*rng.uniform(0.4,0.7); k=int((j*0.09+rng.uniform(0,0.02))*SR); out[k:k+len(c)]+=c[:len(out)-k]
    return out
def tension():
    n=int(1.2*SR); tt=np.arange(n)/SR
    return (np.sin(2*np.pi*73.4*tt)+0.5*np.sin(2*np.pi*110*tt))*np.sin(np.pi*tt/1.2)**2*0.35
NAMES=("whooshSoft","whooshAir","whooshBig","click","tick","pop","bookmark","slide","notif","buzz","error","confirm","shield","typing","riser","sparkle","boom","room","thump","heartbeat","paper","swipe","bubble","bloom","tabs","tension")
GEN={k: v for k, v in globals().items() if k in NAMES}
CENTER={"whooshSoft":0.55,"whooshAir":0.6,"whooshBig":0.6,"slide":0.3,"swipe":0.5,"paper":0.4,"tension":0.5}
sfx=np.zeros(N); cache={}
for name, frame, vol in T["sfx"]:
    if name.startswith("mar:"):            # pitched marimba note, e.g. "mar:72"
        s=marimba(int(name[4:]))
    else:
        if name not in cache or name in ("typing","whooshSoft","whooshAir","slide","paper","swipe","tabs"): cache[name]=GEN[name]()
        s=cache[name]
    at=frame/FPS - (len(s)/SR*CENTER[name] if name in CENTER else len(s)/SR if name=="riser" else 0)
    put(sfx, s*vol, max(0,at))
sfx = reverb(sfx, 0.18)

# ---------------- VOICE (user's recording, untouched) ----------------
vo_src = os.path.join(ROOT,"public","audio","vo","voiceover-user.mp3")
raw = subprocess.run(["ffmpeg","-v","error","-i",vo_src,"-f","s16le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
x = np.frombuffer(raw,dtype=np.int16).astype(np.float64)/32768
vo=np.zeros(N); put(vo, x, T["voOffset"]/FPS)
# duck from the actual speech envelope (attack/release ~200 ms)
k=int(0.05*SR); env=np.sqrt(np.convolve(vo**2,np.ones(k)/k,mode="same"))
duck=(env>0.01).astype(float)
k=int(0.2*SR); duck=np.clip(np.convolve(duck,np.ones(k)/k,mode="same")*1.6,0,1)

def norm(x, peak): return x/np.abs(x).max()*peak
music_n = norm(music, 0.55)
mix = norm(music,0.42)*(1-0.6*duck) + sfx*0.8*(1-0.3*duck) + vo/np.abs(vo).max()*0.95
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
