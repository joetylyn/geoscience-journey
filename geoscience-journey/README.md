# GEOSCIENCE' JOURNEY (starter, v0.1)
## Test on your PC (Windows)
1. Unzip. Double-click `setup.bat` (installs Node.js via winget if missing, then npm packages and the local database).
2. Double-click `run.bat`. Open http://localhost:8788
3. Teacher registration code for local testing: `guru123` (file `.dev.vars`).
The globe texture loads from unpkg (needs internet).

## Deploy (GitHub + Cloudflare, free)
1. Create a GitHub repo and push this folder to `main`.
2. Cloudflare: `npx wrangler login`, `npx wrangler d1 create geoscience-db`, paste the printed `database_id` into `wrangler.toml`.
3. Create a Pages project named `geoscience-journey` (Workers & Pages > Create > Pages > Direct Upload, or `npx wrangler pages project create geoscience-journey`).
4. Pages project > Settings > Variables: add secret `TEACHER_CODE` (your own code). Bindings: D1 `DB` = geoscience-db.
5. GitHub repo > Settings > Secrets > Actions: `CLOUDFLARE_API_TOKEN` (Pages:Edit + D1:Edit), `CLOUDFLARE_ACCOUNT_ID`.
6. Every push to `main` builds, migrates the DB and deploys.

## Status
Built: 3D globe + 6 pins, learning panels, server-marked mission quiz, accounts (PBKDF2, HttpOnly session), leaderboard, teacher CSV.
Not built yet: see the "Status Pembinaan" page in the app. Content is draft and pending teacher verification; coordinates are approximate.

## Media folder (v0.2)
See `public/media/README.txt`. Drop pictures/videos/VR/audio there; no code changes needed except listing comics/library items in the JSON files.

## v0.3 - Content Studio (teacher)
- Teacher menu > Content Studio: upload media (comic panels, video, VR 360, music, PDF, location pictures) labelled by location/subject/form/chapter; question bank; DSKP import (CSV or PDF via Gemini); classes; Gemini settings.
- Everything starts as Draft -> Submit for review -> Verify. Students only see Verified items. First run: open Question bank and verify the 12 seeded draft questions before students can take missions.
- File uploads need an R2 bucket: `npx wrangler r2 bucket create geoscience-media` (R2 must be enabled in your Cloudflare dashboard; free tier). Locally it is simulated automatically. Without R2, paste links instead of uploading.
- Pages project > Settings > Bindings: add R2 bucket `MEDIA` = geoscience-media (same as D1 `DB`).
- Re-run `setup.bat` after updating so the new database tables are created.
