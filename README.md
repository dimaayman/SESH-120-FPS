# SESH 120 FPS — Desktop

**The TikTok 120 FPS upload method for Windows.**

A creator upload technique: prepare a clip with a high frame rate or a patched container locally, then upload the finished MP4 to TikTok in a way that **may help with video quality, reach, and audience targeting**. TikTok controls compression, ranking, and distribution after upload; results vary and are not guaranteed.

SESH 120 FPS is the Windows 10/11 x64 desktop app that runs the method on your PC. It opens **locked** and unlocks only after you activate a SESH license key issued in the SESH Discord server.

## Download

- Website (downloads and signed update feed): **https://dimaayman.github.io/SESH-120-FPS/**
- Portable ZIP: `https://dimaayman.github.io/SESH-120-FPS/downloads/Sesh120-1.1.15-win-x64.zip` — extract to a permanent folder and run `Sesh120.exe` (no install, no admin rights).
- Direct EXE: `https://dimaayman.github.io/SESH-120-FPS/downloads/Sesh120-1.1.15.exe`
- Signed update feed: `https://dimaayman.github.io/SESH-120-FPS/updates/latest.json` (automatic fallback: `https://raw.githubusercontent.com/dimaayman/SESH-120-FPS/main/docs/updates/latest.json`)
- API tunnel pointer: `https://raw.githubusercontent.com/dimaayman/SESH-120-FPS/main/host.txt`

Old releases stay in the local build `dist/release` only; the website hosts just the current build under `docs/downloads/`.

## Unlocking the app

1. Run `Sesh120.exe`. It opens on the lock screen.
2. Join the SESH Discord: **https://discord.gg/QVHqNUxxnj**
3. Get a free key with `/getkey` or the **Get Free Key** button (stay in the server).
4. Paste the key on the lock screen and press **Activate**. The app unlocks and saves the key on this device.

The app re-locks when the key is removed, expires, or is revoked. The activation server rejects keys from users who are not in the SESH Discord (`not_in_server`).

## Features

- **Fast SESH engine, no re-encode**:
  - **HD 60 (Correction Mode)**: stream-copy remux with temporal scale 2, ready in under a second. Upload the MP4 as-is as slow-motion.
  - **HQ 120 PRO**: in-process MP4 container patch. Rewrites ftyp/moov/mdat with the original picture data and cloned audio tracks, ready in under a second.
- **Post TikTok built in**: opens TikTok Studio inside the app with a persistent WebView2 profile and attaches the finished MP4 to the upload page through the DevTools protocol (`DOM.setFileInputFiles`). Falls back with a clear message if the upload page or login is missing.
- **Save video**: saves the result to the location you choose, alongside Open folder and Copy path.
- **Method guide**: built-in collapsible guide with HD 60 and HQ 120 PRO tips, the 30-40 MB guideline, and the CapCut export settings (1080p, 60 FPS, H.264, 15 Mbps).
- **100% local**: HD 60 uses the bundled `ffmpeg.exe`; HQ 120 PRO runs in process and does not need ffmpeg. Your video never leaves your PC through the app.
- **License sidebar**: plan, time left, device ID, refresh status, and remove key from the device. Rejected keys show the server message instead of failing silently.
- **Signed self-updates**: checks the signed feed on launch, verifies Ed25519 signature + SHA-256, downloads from HTTPS, swaps itself, and restarts without touching your license or settings.

## Tech

- C# .NET 10 WinForms + WebView2, self-contained single-file build (~50.0 MB exe, ~83.1 MB portable ZIP with `bin/ffmpeg.exe`); the window/taskbar/UI icon is the SESH split-S cobalt tile shared with the website.
- The in-process MP4 container patcher is verified byte-identical on all reference vectors (`src30`, `src60`, `src30_st48`, `src30_st441`, `src_nofast`, `src_1080_60`).
- UI: English, LTR, `lang="en" dir="ltr"`, the SESH site design system on deep navy `#03060d`: cobalt `#2f7bff` + cyan `#63d8f2`, glass panels, the split-S logo in the header and lock card, and a fixed WebGL light-stream background with CSS and reduced-motion fallbacks. Chakra Petch / Cairo / JetBrains Mono are embedded as woff2 and icons are inline Tabler SVG; the WebView2 CSP stays `default-src 'none'` with `data:` fonts and images only.
- API tunnel: `sesh_tunnel.py` (localhost.run) publishes 127.0.0.1:8787; `api_host_sync.py` mirrors the current URL to `host.txt` after `/api/health` passes.

## Building and publishing

```
python tools/publish_app.py --version 1.1.15 --notes-file tools/release_notes/1.1.15.txt --deploy --token <github_token>
```

Without `--deploy`, the build still stages `docs/downloads/`, signs `docs/updates/latest.json`, and prints hashes. `publish_app.py` updates `Sesh120.App.csproj` metadata (WebsiteUrl, UpdateFeedUrl, UpdateFeedFallbackUrl, ApiUrls, version) from `release_config.json`.

`deploy_github.py` pushes `README.md`, root `host.txt`, and the `docs/` tree to `dimaayman/SESH-120-FPS` `main` through the GitHub REST API (no git required) and configures GitHub Pages to serve `/docs`.

Self-test:

```
Sesh120.exe --selftest selftest.log
```
