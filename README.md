# ShrinkLab

**A free, 100% local, zero-upload browser Video & Audio Studio** — crafted under the [**PixelForge Studio**](https://abdulsami026-crypto.github.io/pixelforge-web/) umbrella.

> Live app: **https://abdulsami026-crypto.github.io/shrinklab-web/**

---

## Features

Media processing runs inside your browser — **no server uploads, no accounts, no external processing dependencies**:

- **Trim & Speed** — Cut any Start/End range with live preview and adjust playback speed (`0.5×` – `3×`).
- **Compress & Resize** — Downscale to `720p`, `480p`, or `360p` and pick target bitrate (`0.5–4 Mbps`) with before/after file size savings.
- **Strip Audio (Mute)** — Remove the audio track from any video in one click.
- **Audio Lab & Reverse** — Visual waveform preview, **extract uncompressed 16-bit PCM `.wav`**, **reverse audio**, boost/lower gain (`10–250%`), adjust speed/pitch, add fade in/out, or convert to mono.
- **Video → Animated GIF** — Built-in pure-JS **GIF89a + LZW encoder** with Forward, Reverse, and Boomerang looping.
- **Frame Grabber & Contact Sheet** — Capture PNG/JPEG/WebP snapshots at any exact moment or generate a timestamped 2×2 preview grid.
- **Built-in Demo Clip** — Test every tool immediately with a generated 4-second video+audio clip.
- **Light & Dark Mode** — Matches the PixelForge Studio design system (`#ff5a1f` → `#ff8a3d`) with a persistent dark-mode toggle.

---

## Tech Stack

- Single self-contained `index.html` (pure HTML, CSS & vanilla JavaScript — zero CDNs or build step)
- Native Web APIs: `MediaRecorder`, `Canvas 2D`, `Web Audio API`, `OfflineAudioContext`
- Built-in pure-JS **RIFF WAV** & **GIF89a / LZW** encoders

---

## Part of PixelForge Studio

- **[PixelForge Studio](https://abdulsami026-crypto.github.io/pixelforge-web/)** — Studio hub
- **[Fitly](https://abdulsami026-crypto.github.io/fitly-web/)** — 18 free privacy-minded browser file tools
- **[PaperShot](https://github.com/abdulsami026-crypto/PaperShot)** — Privacy-first offline Android document scanner

---

## Browser compatibility

- Input decoding depends on your browser's supported codecs. Video export currently produces WebM, not MP4.
- Video and demo export require Canvas capture and MediaRecorder with WebM support.
- GIFs are limited to eight seconds and oversized renders are rejected to protect memory.
- Audio is converted to 16-bit PCM mono or stereo.
- Large media files may be constrained by device memory and real-time recording.

## License

MIT License — see [LICENSE](LICENSE) for details.
