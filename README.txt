My Drive (Telegram cloud) - web app
Online setup (no local install):
1) Upload these files to your GitHub repository (replace index.html and main.js; keep package.json and vite.config.js)
2) Cloudflare Pages: build command "npm run build", output folder "dist"
3) Pages environment variables: VITE_API_ID and VITE_API_HASH

Speed notes (v2):
- Transfers now use 1 main + 5 extra Telegram connections (POOL_N in main.js; set 0 to disable).
- Open the Speed test in the app once after deploy; it saves the best setting (stored as "sp2").
- Large downloads on desktop Chrome/Edge are written straight to disk (no RAM limit).
