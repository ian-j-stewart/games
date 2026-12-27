# Kestrel Facility · release tools

These scripts package Safeguards v0.3 for offline play and capture a short gameplay clip. Use the original source ZIP or its extracted folder. The build keeps the original artwork, reads only the game distribution and leaves the source intact.

## Build the offline edition

From the root of the games repository, with Node.js 20 or newer installed, run

```sh
node tools/kestrel-build.cjs /path/to/Safeguards-v0.3-source.zip
```

The build writes `kestrel-facility/` and adds an entry to the library index and README. It combines JavaScript modules into a local script and embeds the icons and font so the browser can open `kestrel-facility/index.html` directly. It refuses to replace changed files in the game folder.

Before committing, open the library and launch Kestrel. Check both roles, the screened hall, the cylinder register and the dashboards. Keep the source ZIP outside the checkout.

## Record gameplay

Install FFmpeg with libx264 and ffprobe. From the repository root, run

```sh
npm install --prefix tools --no-save --no-package-lock playwright
node tools/node_modules/playwright/cli.js install chromium
node tools/kestrel-video.cjs ../Kestrel.mp4
```

The recorder uses a fresh, isolated Chromium session and loads the packaged game locally. It selects a built-in scenario with a mismatched feed seal. It follows a State equipment check, negotiates screened access and online monitoring, then switches to the Inspector to flag the discrepancy and review the dashboard.

The target is a silent 1280 × 720 H.264 MP4 at 24 fps. The encoder checks the file size and retries at a lower bitrate if necessary. It verifies the stream and frame count with ffprobe before copying the file. It will only write a new output file smaller than 5,000,000 bytes. The recording stays local.

Review the video before sharing it. Keep Playwright dependencies, recording files and personal saves out of Git.
