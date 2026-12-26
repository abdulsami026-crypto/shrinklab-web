# ShrinkLab release audit

## Changes
- Validate media before replacing the current input; surface decoder failures and timeouts.
- Prevent concurrent operations and release temporary tracks and videos.
- Render local filenames as text, constrain portrait resizing and large GIFs, and correct frame extensions and trim bounds.
- Preserve prior downloads until explicitly cleared; hide irrelevant tools for audio inputs.
- Improve credits-dialog keyboard focus and status messages; clarify codec and PCM limitations.

## Verified on December 26, 2026
- Source parses successfully; static HTML IDs are unique and references resolve.
- Node encoder tests pass; independent Pillow decoding verified all 72,000 GIF test pixels; FFprobe recognized 48 kHz stereo PCM WAV.
- [GitHub Actions Chromium run](https://github.com/abdulsami026-crypto/shrinklab-web/actions/runs/51938533728) passed at commit 6cbc04e.
- Browser test at 390 x 844 viewport: video/audio import, video export with audio and muted, WAV export, all three GIF modes, three image formats, contact sheet, portrait resize, reversed mono WAV, invalid input recovery, same-file reload, built-in demo, theme persistence, and no unexpected HTTP requests or uncaught page errors.
- Actual downloaded exports were checked with FFprobe; mobile-width overflow assertion passed.

## Remaining coverage
This verifies Chromium with synthetic fixtures and a mobile-sized viewport, not a physical Android device or Safari/Firefox. Manual verification of large files, varied codecs, all playback speeds and precise trim points, long-running memory/performance, and assistive-technology behavior is still recommended. Video export remains WebM and depends on browser codec support.

## Reproduce
Run node encoder-test.cjs for the unit tests. The GitHub Actions browser-tests workflow installs Chromium and FFmpeg, then runs node browser-test.cjs.
