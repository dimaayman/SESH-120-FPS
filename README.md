# SESH 120 FPS — Desktop

**The TikTok 120 FPS upload method for Windows.**

A creator upload technique: prepare a clip at 60 or 120 FPS locally, then upload the finished MP4 to TikTok in a way that **may help with video quality, reach, and audience targeting**. TikTok controls compression, ranking, and distribution after upload; results vary and are not guaranteed.

SESH 120 FPS is the Windows 10/11 x64 desktop app that runs the method on your PC. It opens **locked** and unlocks only after you activate a SESH license key issued in the SESH Discord server.

## Download

- Website (downloads and signed update feed): **https://dimaayman.github.io/SESH-120-FPS/**
- Portable ZIP: `https://dimaayman.github.io/SESH-120-FPS/downloads/Sesh120-1.1.8-win-x64.zip` — extract to a permanent folder and run `Sesh120.exe` (no install, no admin rights).
- Direct EXE: `https://dimaayman.github.io/SESH-120-FPS/downloads/Sesh120-1.1.8.exe`
- Signed update feed: `https://raw.githubusercontent.com/dimaayman/SESH-120-FPS/main/docs/updates/latest.json`
- API tunnel pointer: `https://raw.githubusercontent.com/dimaayman/SESH-120-FPS/main/host.txt`

Old releases stay in the local build `dist/release` only; the website hosts just the current build under `docs/downloads/`.

## Unlocking the app

1. Run `Sesh120.exe`. It opens on the lock screen.
2. Join the SESH Discord: **https://discord.gg/QVHqNUxxnj**
3. Get a free key with `/getkey` or the **Get Free Key** button (stay in the server).
4. Paste the key on the lock screen and press **Activate**. The app unlocks and saves the key on this device.

The app re-locks when the key is removed, expires, or is revoked. The activation server rejects keys from users who are not in the SESH Discord (`not_in_server`).

## Features

- **60 / 120 FPS render**: optical-flow `minterpolate` for 120 FPS and frame interpolation for 60 FPS, keeping source dimensions up to 1080p.
- **Upload-ready MP4**: H.264 High video + AAC 48 kHz audio with `faststart`.
- **100% local**: every frame is rendered by the bundled `ffmpeg.exe` inside the app folder. Your video never leaves your PC through the app.
- **One clear path**: pick a clip, choose 60 or 120 FPS and a quality level, press **Render clip**, watch a numbered progress bar, cancel any time, then open the folder or copy the result path.
- **License sidebar**: plan, time left, device ID, refresh status, and remove key from the device.
- **Signed self-updates**: checks the signed feed on launch, verifies Ed25519 signature + SHA-256, downloads from HTTPS, swaps itself, and restarts without touching your license or settings.

## Tech

- C# .NET 10 WinForms + WebView2, self-contained single-file build (~49.8 MB exe, ~82.9 MB portable ZIP with `bin/ffmpeg.exe`).
- UI: English, LTR, `lang="en" dir="ltr"`, VOITOGG blue `#065ef6` + cyan `#2bc5e7` on `#010102`, Chakra Petch / Cairo / JetBrains Mono embedded as woff2, Tabler SVG icons.
- API tunnel: `sesh_tunnel.py` (localhost.run) publishes 127.0.0.1:8787; `api_host_sync.py` mirrors the current URL to `host.txt` after `/api/health` passes.

## Building and publishing

```
python tools/publish_app.py --version 1.1.8 --notes-file tools/release_notes/1.1.8.txt --deploy --token <github_token>
```

Without `--deploy`, the build still stages `docs/downloads/`, signs `docs/updates/latest.json`, and prints hashes. `publish_app.py` updates `Sesh120.App.csproj` metadata (WebsiteUrl, UpdateFeedUrl, ApiUrls, version) from `release_config.json`.

`deploy_github.py` pushes `README.md`, root `host.txt`, and the `docs/` tree to `dimaayman/SESH-120-FPS` `main` through the GitHub REST API (no git required) and configures GitHub Pages to serve `/docs`.

Self-test:

```
Sesh120.exe --selftest selftest.log
```
