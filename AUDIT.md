# Release candidate audit

## Changes
- Validate media before replacing the current input; surface decoder failures and timeouts.
- Prevent concurrent exports or file changes; release temporary tracks and videos.
- Safely render local filenames as text instead of HTML.
- Handle portrait resize constraints, trim endpoints, frame MIME extensions, and very large GIF requests.
- Keep prior downloads available across new files; allow explicit clearing of object URLs.
- Hide video-only tools for audio inputs, improve credits dialog keyboard focus, and make status messages accessible.
- Clarify codec limitations and avoid claiming original-source lossless audio.

## Verified
- JavaScript parses successfully.
- All statically referenced HTML IDs exist and are unique.
- Node encoder tests: WAV headers, PCM samples, reverse/gain, mono, fade-out, GIF header/trailer.
- Independent GIF decoding in Pillow: 5 frames, all 72,000 pixels match expected palette output.
- FFprobe recognizes exported WAV fixture as 48 kHz stereo PCM S16LE.

## Release blockers / manual browser checks
Full browser execution could not be completed in the audit environment because the Chromium binary was unavailable. Do not merge until the following are checked on desktop Chrome and Android Chrome; Safari/Firefox compatibility is separate:
- Upload valid video/audio, invalid file, reselect same file, switch inputs while playing.
- Generate built-in demo; verify duration and waveform.
- Trim, resize a portrait and landscape clip, compress, change speed, mute; play/download WebM and check duration and audio.
- WAV extraction speed, trim, gain, reverse, mono and fades.
- Forward, reverse and boomerang GIF playback.
- Snapshot PNG/JPEG/WebP and contact sheet.
- Verify no unexpected network requests, mobile overflow, keyboard navigation, light/dark persistence.
- Test large files, unsupported codecs and recovery after export failure.

Run the portable encoder tests with `node tests/encoders.cjs`.
