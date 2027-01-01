# SESH 120 FPS — Desktop

**The TikTok 120 FPS upload method for Windows.**

A creator upload technique: prepare a clip with a high frame rate or a patched container locally, then upload the finished MP4 to TikTok in a way that **may help with video quality, reach, and audience targeting**. TikTok controls compression, ranking, and distribution after upload; results vary and are not guaranteed.

SESH 120 FPS is the Windows 10/11 x64 desktop app that runs the method on your PC. It opens **locked** and unlocks only after you activate a SESH license key issued in the SESH Discord server.

## Download

- Website (downloads and signed update feed): **https://dimaayman.github.io/SESH-120-FPS/**
- Direct EXE (single file, ffmpeg embedded inside): `https://dimaayman.github.io/SESH-120-FPS/downloads/Sesh120-1.1.25.exe` — run it from any folder (no install, no admin rights, no bin folder needed).
- Portable ZIP: `https://dimaayman.github.io/SESH-120-FPS/downloads/Sesh120-1.1.25-win-x64.zip` — contains the same single `Sesh120.exe` plus `README.txt`.
- Signed update feed: `https://dimaayman.github.io/SESH-120-FPS/updates/latest.json` (automatic fallback: `https://raw.githubusercontent.com/dimaayman/SESH-120-FPS/main/docs/updates/latest.json`)
- API tunnel pointer: `https://raw.githubusercontent.com/dimaayman/SESH-120-FPS/main/host.txt`

Old releases stay in the local build `dist/release` only; the website hosts just the current build under `docs/downloads/`.

## Unlocking the app

1. Run `Sesh120.exe`. It opens on the lock screen.
2. Join the SESH Discord: **https://discord.gg/QVHqNUxxnj**
3. Get a free key with `/getkey` or the **Get Free Key** button (stay in the server).
4. Paste the key on the lock screen and press **Activate**. The app unlocks and saves the key on this PC. The same key works on several Windows PCs up to the key's device limit (default 4, set by the SESH team between 1 and 50 per key): paste it on another PC and it unlocks there while a slot is free. First activation starts the timer once, and every registered PC shows the same remaining time. If the limit is reached, staff can remove an old PC from the key in the owner panel.
5. If the license server is offline, the app verifies the key from the signed license snapshot hosted on GitHub Pages. Revoked, expired, tampered, or stale snapshots are refused.

The app re-locks when the key is removed, expires, or is revoked. The activation server rejects keys from users who are not in the SESH Discord (`not_in_server`).

## Features

- **Fast SESH engine, no re-encode**:
  - **HD 60 (Correction Mode)**: stream-copy remux with temporal scale 2, ready in under a second. Upload the MP4 as-is as slow-motion.
  - **HQ 120 PRO**: in-process MP4 container patch. Rewrites ftyp/moov/mdat with the original picture data and cloned audio tracks, ready in under a second.
- **Post TikTok built in**: opens TikTok Studio inside the app with a persistent WebView2 profile and attaches the finished MP4 to the upload page through the DevTools protocol (`DOM.setFileInputFiles`). Falls back with a clear message if the upload page or login is missing.
- **Save video**: saves the result to the location you choose, alongside Open folder and Copy path.
- **Method guide**: built-in collapsible guide with HD 60 and HQ 120 PRO tips, the 30-40 MB guideline, and the CapCut export settings (1080p, 60 FPS, H.264, 15 Mbps).
- **100% local**: HD 60 uses the `ffmpeg.exe` embedded inside the single exe (extracted once to `%APPDATA%\Sesh120\bin\ffmpeg.exe`); HQ 120 PRO runs in process and does not need ffmpeg. Your video never leaves your PC through the app.
- **License sidebar**: plan, time left, device ID, refresh status, and remove key from the device. Rejected keys show the server message instead of failing silently.
- **Multi-PC keys with a device limit**: each key activates on a bounded number of PCs (default 4, per-key override 1 to 50). Registered device IDs are kept per key so the owner panel can show each PC and remove one to free a slot; the last-seen PC is also shown for support. Removing the app's key on a PC does not free the slot by itself.
- **Signed self-updates**: checks the signed feed on launch, verifies Ed25519 signature + SHA-256, downloads from HTTPS, swaps itself, and restarts without touching your license or settings.

## Tech

- C# .NET 10 WinForms + WebView2, self-contained single-file build with `ffmpeg.exe` embedded as a manifest resource (extracted on first HD 60 use) so one `Sesh120.exe` works alone on any Windows 10/11 x64 PC; the window/taskbar/UI icon is the SESH split-S cobalt tile shared with the website.
- The in-process MP4 container patcher is verified byte-identical on all reference vectors (`src30`, `src60`, `src30_st48`, `src30_st441`, `src_nofast`, `src_1080_60`).
- UI: English, LTR, `lang="en" dir="ltr"`, the SESH site design system on deep navy `#03060d`: cobalt `#2f7bff` + cyan `#63d8f2`, glass panels, the split-S logo in the header and lock card, and a fixed WebGL light-stream background with CSS and reduced-motion fallbacks. Chakra Petch / Cairo / JetBrains Mono are embedded as woff2 and icons are inline Tabler SVG; the WebView2 CSP stays `default-src 'none'` with `data:` fonts and images only.
- API tunnel: `sesh_tunnel.py` (localhost.run) publishes 127.0.0.1:8787; `api_host_sync.py` mirrors the current URL to `host.txt` after `/api/health` passes.
- Signed license snapshot: `SESH_Discord_Bot/snapshot_sync.py` publishes `docs/api/license_snapshot.json` (served at `https://dimaayman.github.io/SESH-120-FPS/api/license_snapshot.json`, raw fallback under `main/docs/api/`) through the GitHub Contents API. It holds only SHA-256 hashes of normalized keys plus tier, status and expiry, signed by `license_signing_key.pem`; `sesh_server_control.py` starts it with the bot and it re-signs every 6 hours or whenever a key changes. The local `docs/api/` copy is committed by site deploys so it is never dropped.

## Building and publishing

One command does the whole release: bumps version strings, rebuilds the site and changelog, builds and signs the app, runs the app self-test, deploys to GitHub Pages, and verifies the live site.

```
python tools/release.py --version X.Y.Z --notes-file tools/release_notes/X.Y.Z.txt --deploy --verify
```

Or split into steps:

```
python tools\ui_build\build_ui.py                  # rebuild src\Sesh120.App\wwwroot\ui.html from tools\ui_build sources
python tools\site_build\gen_changelog.py           # release notes -> changelog markup
python tools\site_build\assemble_site.py           # templates -> docs\*.html, css, js
python tools\publish_app.py --version X.Y.Z --notes-file tools\release_notes\X.Y.Z.txt
python tools\release.py --verify-only              # check the live site, feed signature, downloads
```

- `tools\ui_build\` holds the app UI sources (`app.css`, `body_new.html`, `sprite.svg`, `main.js`); the builder inlines fonts, logo, the site WebGL background and the script into the single embedded `ui.html`.
- `tools\site_build\templates\` holds the site templates; `tools\site_build\vendor\` holds GSAP and ScrollTrigger.
- `tools\release.py` flags: `--dry-run` (print plan), `--site-only` (bump + site rebuild only), `--skip-selftest`, `--allow-same` (rebuild current version), `--verify-only`.
- `publish_app.py` builds the exe and portable ZIP, stages `docs/downloads/`, signs `docs/updates/latest.json`, stamps `index.html` fallbacks, and updates `Sesh120.App.csproj` metadata (WebsiteUrl, UpdateFeedUrl, UpdateFeedFallbackUrl, ApiUrls, version) from `release_config.json`. The signed feed is served from `docs_base/updates/latest.json` (GitHub Pages) with the raw.githubusercontent.com URL as automatic fallback.
- `deploy_github.py` pushes `README.md`, root `host.txt`, and the `docs/` tree to `dimaayman/SESH-120-FPS` `main` through the GitHub REST API (no git required) and configures GitHub Pages to serve `/docs`. The saved token at `%APPDATA%\Sesh120\github_token.json` is used when `--token`/`GITHUB_TOKEN` is not set.

Installed apps check the signed feed on launch and on **Check**; when `version` is newer, the Updates bar shows **Update available** with **Update now**, which downloads over HTTPS, verifies the Ed25519 signature and SHA-256, swaps the exe, and restarts. License and settings live in `%APPDATA%\Sesh120` and are kept.

Self-test:

```
Sesh120.exe --selftest selftest.log
```
