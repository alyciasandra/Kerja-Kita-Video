# KerjaKita — Promotional Video (Remotion)

A 65-second, 9:16 (1080×1920, 30 fps, H.264 + AAC) promo for **KerjaKita**, the part-time job app for students.

**Final video:** `output/kerjakita-promotional-video.mp4`
**Voice-over (user's recording) + scene sync table:** `VOICEOVER_SCRIPT.md` · **Progress / decisions log:** `PROGRESS.md`

## Structure
| Time | Scene | File |
|---|---|---|
| 0–30 s | Story: Opening, Struggle, Discovery, Solution | `src/scenes/StoryScenes.tsx` |
| 30–60 s | Features: Cari Lowongan, Detail & Jadwal (Job Safety Score, shift), Lowongan Tersimpan, Lamaran Saya, Safe Buddy | `src/scenes/FeatureScenes.tsx` |
| 60–65 s | Logo ending | `src/scenes/FeatureScenes.tsx` (`EndingScene`) |

- `src/timeline.json`: single source of truth for scene timing (cut on the VO's sentence boundaries), VO offset and SFX cues (used by both Remotion and the audio script). `vo(sec)` in `src/theme.ts` turns a VO timestamp into a frame, so every animation is keyed to the spoken word.
- `public/clips/*.mp4` + `src/scenes/StoryScenes.tsx`: the user's own 3D-style scene clips (zip "Scene_1-Kerja_Kita") open the video (wallet → daydream) and the struggle beat (headache). The two 360p clips were watermark-masked and upscaled locally (FSRCNN x3); `room_plate.jpg` is a blurred frame of the same room used behind the other shots.
- `src/components/Sticker.tsx` + `public/character/*.png`: the user's character, 11 poses cut from "Student Character Expression Sticker Sheet.png" (main branch), upscaled 4x (EDSR) and background-removed locally (`scripts/character_cutout.py`), then graded to match the clips' warm room light, with no sticker outline (`scripts/character_grade.py`).
- `src/components/`: phone mockup, real-UI cards, kinetic headline, cursor, room, logo, transitions.
- `public/ui/`: **real KerjaKita screens**, captured with Playwright from the app source (`scripts/capture_ui.mjs`).
- `public/audio/`: `soundtrack.wav` (final mix), `music.wav`, `vo/voiceover-user.mp3` (the user's VO, used unedited).

## Preview
```bash
npm i
npm run dev          # Remotion Studio → composition "KerjaKitaPromo"
```

## Render
```bash
npx remotion render KerjaKitaPromo output/render-raw.mp4 --codec=h264 --crf=17 --audio-codec=aac \
  --browser-executable=/opt/pw-browsers/chromium_headless_shell --concurrency=3
# yuv420p + loudness-normalise to -14 LUFS for social platforms
ffmpeg -i output/render-raw.mp4 -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k -movflags +faststart \
  output/kerjakita-promotional-video.mp4
python3 scripts/check_flicker.py output/kerjakita-promotional-video.mp4   # QA: single-frame glitches
```
Leave out `--browser-executable` on a normal machine. In this cloud container, the full Chromium (`/opt/pw-browsers/chromium`)
produced random tile/raster glitches on the 3D phone layers, but `chrome-headless-shell` renders cleanly. Fonts are bundled in
`public/fonts`, so no network is needed while rendering.

## Regenerating assets (optional)
- **UI screenshots:** clone `alyciasandra/Website-KerjaKita`, install `@supabase/supabase-js` somewhere and run
  `node scripts/capture_ui.mjs <website_dir> <path/to/supabase-js/dist/umd/supabase.js>` (needs Playwright).
  The Supabase backend isn't used. The app runs on its built-in demo data, and the bookmark/apply/status states are made by clicking the app's own controls. The profile name "Nadia Putri" was filled in the app's profile form to match the character.
- **Brand:** `public/brand/kerjakita-logo.svg` is the logo SVG copied byte-for-byte from the app (`app.js`, `.brand`). Palette: purple/violet/lavender (+ cream in the story part).
- **Old local TTS (v1, no longer used):** `pip install "sherpa-onnx<2"`, download
  `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-id_ID-news_tts-medium.tar.bz2`,
  extract, then `python3 scripts/generate_voiceover.py <model_dir>`. Text lives in `scripts/voiceover.json`.
- **Music, SFX and mix:** `python3 scripts/make_audio.py`. Everything is synthesized from code, so it's original and royalty-free.

## Honesty notes
- Every UI in the feature section is the real app. Feature names, filters, statuses and labels match `app.js`.
- Job Safety Score is shown with the app's own caveat ("bukan jaminan keamanan 100%").
- The Safe Buddy tools are prototypes/simulations in the app, and the video says so on screen.
