My Drive (Telegram cloud) - web app
Online setup (no local install):
1) Upload these files to your GitHub repository (replace index.html and main.js; keep package.json and vite.config.js)
2) Cloudflare Pages: build command "npm run build", output folder "dist"
3) Pages environment variables: VITE_API_ID and VITE_API_HASH

Speed notes (v3):
- FIX: downloads now work when the file is stored on a different Telegram DC than your account (previously this caused FILE_MIGRATE and a slow ~100-200 KB/s fallback). Each connection now opens a sender to the file's DC.
- Download part size 128 KB -> 512 KB, max parallel workers 8 -> 16, default extra connections 3 -> 5.
- Speed test downloads also use the file's DC. Open the Speed test once after deploying to re-save the best setting.

Speed notes (v2):
- Transfers now use 1 main + 5 extra Telegram connections (POOL_N in main.js; set 0 to disable).
- Open the Speed test in the app once after deploy; it saves the best setting (stored as "sp2").
- Large downloads on desktop Chrome/Edge are written straight to disk (no RAM limit).
