"""Generate the Indonesian voice-over locally (no API key) with sherpa-onnx + Piper id_ID-news_tts.

Usage: python3 scripts/generate_voiceover.py <model_dir>
Model: https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-id_ID-news_tts-medium.tar.bz2
"""
import json, sys, os, wave
import numpy as np
import sherpa_onnx

model_dir = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
lines = json.load(open(os.path.join(here, "voiceover.json")))
out_dir = os.path.join(here, "..", "public", "audio", "vo")
os.makedirs(out_dir, exist_ok=True)

cfg = sherpa_onnx.OfflineTtsConfig(
    model=sherpa_onnx.OfflineTtsModelConfig(
        vits=sherpa_onnx.OfflineTtsVitsModelConfig(
            model=f"{model_dir}/id_ID-news_tts-medium.onnx",
            tokens=f"{model_dir}/tokens.txt",
            data_dir=f"{model_dir}/espeak-ng-data",
            noise_scale=0.72, noise_scale_w=0.9, length_scale=1.0,
        ),
        num_threads=4,
    ),
)
tts = sherpa_onnx.OfflineTts(cfg)
meta = {}
for item in lines:
    speed = item.get("speed", 1.0)
    a = tts.generate(item["text"], sid=0, speed=speed)
    s = np.array(a.samples, dtype=np.float32)
    s = s / (np.abs(s).max() + 1e-6) * 0.9
    path = os.path.join(out_dir, f"{item['id']}.wav")
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(a.sample_rate)
        w.writeframes((s * 32767).astype(np.int16).tobytes())
    meta[item["id"]] = round(len(s) / a.sample_rate, 3)
    print(item["id"], meta[item["id"]], "s")
json.dump(meta, open(os.path.join(out_dir, "durations.json"), "w"), indent=2)
