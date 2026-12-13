"""Find single-frame glitches (a frame that differs from both neighbours while the neighbours agree)."""
import subprocess, sys
import numpy as np
W, H = 108, 192
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
                     capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
d = lambda a, b: np.abs(fr[a] - fr[b]).mean()
bad = []
for n in range(1, len(fr) - 1):
    a, b, c = d(n - 1, n), d(n, n + 1), d(n - 1, n + 1)
    if min(a, b) > 4 and c < 0.5 * min(a, b):
        bad.append((n, round(a, 1), round(b, 1), round(c, 1)))
print(len(fr), "frames;", len(bad), "suspect frames")
for x in bad[:40]: print(x)
