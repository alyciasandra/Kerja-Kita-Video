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

---
# REVISION 2 (user brief: "FINAL MASTER REVISION") — resume from here

Inputs from user:
- VO: `public/audio/vo/voiceover-user.mp3` (ElevenLabs "Honeypie", 63.56 s). This replaces the local TTS. Do NOT change its words.
- Character reference sheet: `public/character-reference.png` (506×331, too small to use directly → SVG character restyled to match:
  messy high bun, wispy curtain bangs + face-framing strands, fair warm skin, oatmeal crewneck sweatshirt, silver over-ear
  headphones around the neck, black backpack strap; expressions from the sheet: senang, antusias, penasaran, kaget, fokus, bingung,
  kesel/frustasi, lelah, overthinking, puas).

VO transcript (Whisper small, corrected) with VO-time (add 0.333 s offset → video time):
- 0.00–4.93  Di tengah kebutuhan yang makin banyak, siapa sih yang nggak pengen punya penghasilan sendiri?
- 5.12–15.33 Tapi, cari kerja part-time itu nggak selalu gampang. Jadwal bentrok (8.9–10.3), lokasi terlalu jauh (10.5–11.9),
             belum lagi informasi lowongan yang kadang bikin bingung (12.3–15.3).
- 15.86–16.26 Tunggu.
- 16.80–19.01 What if ada cara yang lebih praktis?   19.49–21.26 Kenalan sama KerjaKita!
- 21.65–26.93 Platform yang bantu kamu menemukan peluang part-time sesuai kebutuhan dan kesibukanmu.
- 27.31–33.64 Mau cari kerja berdasarkan lokasi, kategori, atau jadwal, tinggal sesuaikan dengan yang kamu butuhkan.
- 34.14–40.58 Cek detail pekerjaan, informasi perusahaan, sampai jadwalnya sebelum kamu memutuskan untuk melamar.
- 41.00–45.46 Menemukan lowongan menarik? Simpan dulu (42.64) supaya nggak hilang begitu saja.
- 45.83–50.83 Sudah cocok? Langsung ajukan lamaran dan pantau perkembangannya lewat satu tempat.
- 51.38–59.82 Dan jangan lupakan keamanan. Ada Safe Buddy (53.5), fitur pendukung yang membantu kamu lebih siap saat mencari dan menjalani pekerjaan.
- 60.24–63.33 KerjaKita. Your time, your opportunity.

Revision checklist:
- [x] Re-time src/timeline.json to the VO (scene cuts on sentence boundaries)
- [x] Purple palette (deep purple / violet / lavender / lilac + cream/beige); logo = original SVG from app.js as file asset
- [x] Remove captions + numbered feature kickers; varied typography layouts per scene
- [x] Restyle Character.tsx to the user's character; smooth (no saccade steps / jitter)
- [x] 2.5D opening (CSS 3D layered room, dolly + orbit, foreground/mid/background)
- [x] Feature scenes synced to VO keywords; add "Profil perusahaan" capture
- [x] Sound design v2 (varied whooshes, buzz on "Tunggu", confirm chime, brand sting); mix user VO
- [x] Render (chromium_headless_shell), flicker check, visual check, push

Revision 2 implemented: all checklist items done; rendered with chromium_headless_shell; see README for QA commands.
