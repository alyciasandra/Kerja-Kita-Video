# KerjaKita promo video: progress log (for resuming)

Resume rule: read this file, then continue from the first unchecked step. Do not redo checked steps.

## Decisions (fixed)
- 1080x1920, 30 fps, ~65 s (1950 frames). Output: `output/kerjakita-promotional-video.mp4`.
- Brand from the real app source (github.com/alyciasandra/Website-KerjaKita, style.css / app.js):
  primary `#5B3DF5`, secondary `#8A63FF`, dark `#2A1A6E`, accent of logo gradient `#FF7A59`,
  font Plus Jakarta Sans, logo = rounded square gradient #5B3DF5→#FF7A59 with white "K" + wordmark "Kerja*Kita*".
- Supporting palette: cream `#FBF6EE`, beige `#EFE4D2`, sand `#D9C7AA`.
- Real feature names (verified in app.js): Cari Lowongan (filters: kata kunci, lokasi, kategori, jenis, hari kerja,
  radius, perusahaan terverifikasi; sort Terbaru/Terdekat/Gaji tertinggi), detail + Job Safety Score (4 aspects, "bukan jaminan
  keamanan 100%"), Pilih shift (bentrok jadwal dinonaktifkan), bookmark → Lowongan Tersimpan, Lamar Sekarang → Lamaran Saya
  (Terkirim → Ditinjau → Wawancara → Hasil; tabs Terkirim/Diproses/Wawancara/Diterima/Ditolak), **Safe Buddy**
  (Emergency SOS, Safe Interview, Live Location Sharing, Safety Check-in Timer, Laporan Anonim — all labelled prototype/simulasi in app).
- Character: "Nadia", 2D SVG component (same component everywhere = consistency). Name also used in the app profile captures.
- Voice-over: local TTS, sherpa-onnx + Piper `id_ID-news_tts-medium` (scripts/generate_voiceover.py). No API keys.
- Music + SFX: synthesized locally (scripts/make_audio.py), original, royalty-free.
- Reference video style: dark glow backgrounds, 3D phone tilt-in, chips + cards sliding, word-by-word text, light sweep, logo reveal.

## Steps
- [x] Audit environment (Chromium at /opt/pw-browsers/chromium, ffmpeg, node 22, Remotion 4.0.549)
- [x] Install @remotion/media, @remotion/google-fonts
- [x] Voice-over clips in public/audio/vo (regenerate: see README)
- [x] Real UI captures in public/ui (scripts/capture_ui.mjs)
- [x] Music + SFX (scripts/make_audio.py → public/audio)
- [x] Components: Character, PhoneMockup, Logo, AnimatedText, Background, FloatingCard
- [x] Scenes 1–4 (story), 5–9 (features), 10 (logo)
- [x] Low-res preview render + frame checks (stills)
- [x] Final render + ffprobe verification (use chromium_headless_shell; full chromium gave raster glitches; run scripts/check_flicker.py)
- [x] README + VOICEOVER_SCRIPT.md
