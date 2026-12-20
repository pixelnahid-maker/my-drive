v25: soft colours per file type everywhere, not only Home: Files tab (filter buttons, file icons, folder chips), Photos tab (filter buttons, grid placeholders, album cards), Audio tab (track icons, playlist cards, mini player), upload list, Details page, empty states. Folders keep their own chosen colour; folders without one get a soft default. Nothing else changed.

v24: soft colours per file type on the Home page (Photos rose, Videos periwinkle, Docs amber, Audio mint): donut, legend, category tiles, file icons in Recent/Favourites/Trash/Vault, and the four quick-action icons. Nothing else changed.

v23: smoother video. The player now gets a continuous stream (up to 12 parts of 512KB fetched in parallel, in order) instead of one small request at a time, picks the least busy connection for every part, gives up on a slow connection after 8 s and retries on another, stops fetching when you seek/close, keeps reading ahead, and connects as soon as the player opens.

v22: video play. Tap a video (Videos tab, Photos grid or Files) to open the player. It STREAMS: the service worker (public/sw.js) catches the player's range requests and the page reads only the needed 512 KB parts from Telegram, so it starts quickly and seeking works. If the service worker is not active yet (first visit) or streaming fails, the whole file is loaded first and then played. Browsers play mp4/m4v/mov (H.264) and webm; mkv/avi cannot be played (use Download). New video uploads now get a thumbnail, duration and size (made in the browser); videos uploaded before v22 keep the plain icon.

My Drive (Telegram cloud) - web app
Online setup (no local install):
1) Upload these files to your GitHub repository (replace index.html and main.js; keep package.json and vite.config.js)
2) Cloudflare Pages: build command "npm run build", output folder "dist"
3) Pages environment variables: VITE_API_ID and VITE_API_HASH

Notes (v9):
- Downloads: every file now has Pause/Resume and Cancel buttons (plus Pause all / Cancel all when several files are downloading). Resume continues from the same place. Cancel discards the partial file. If the fast path fails and the app falls back to the normal download, Pause is hidden for that file (Cancel still works).
- Folders and albums: select a folder (Files tab) or an album (Photos tab) and tap the pencil / Edit button to change its name and colour. Renaming updates the caption of every file inside it in Telegram. The colour is stored on this device.

Speed notes (v8):
- Upload speed and time-left now show the CURRENT speed (last few seconds) instead of the average since the start, which was dragged down by the slow first seconds.

Speed notes (v7):
- Default extra connections 5 -> 10 (max 16). Measured: each Telegram connection tops out around 0.3-0.7 MB/s, so total speed grows with the number of connections. Override with ?pool=N in the URL.
- Real downloads may use up to 32 parallel requests (before: 16), matching the speed test's "Max".
- Speed test sets up the connections BEFORE timing, so the first (Standard) download row is no longer artificially slow.

Speed notes (v6):
- Extra connections and the connections to a file's own DC now use Telegram's media hosts ("-1", e.g. vesta-1.web.telegram.org), the same ones Telegram Web uses for file transfers. If a media host is unreachable the app falls back to the normal host automatically.

Speed notes (v5):
- FIX: uploads pick a connection per part from all live connections, so extra connections that finish connecting later still join a running upload (before, an upload started right after page load stayed on ONE connection, ~0.2 MB/s).
- Extra connections start right after login check, a slow part (30 s) is retried on another connection and a dead connection is dropped.

Speed notes (v4):
- FIX: download no longer waits for the whole file list to reload (it fetches just that one message). This was the long delay before a download started.
- Downloads start on the first ready connection; the other connections join while it runs (no waiting for all of them).
- The drive opens instantly from the saved list after a reload; Telegram connects in the background.
- Auth keys of other Telegram DCs are saved in the browser ("dck"), so reloads skip the slow handshake.
- Extra connections have timeouts, so one slow connection can no longer stall everything.
- Log out clears the saved keys.

Speed notes (v3):
- FIX: downloads now work when the file is stored on a different Telegram DC than your account (previously this caused FILE_MIGRATE and a slow ~100-200 KB/s fallback). Each connection now opens a sender to the file's DC.
- Download part size 128 KB -> 512 KB, max parallel workers 8 -> 16, default extra connections 3 -> 5.
- Speed test downloads also use the file's DC. Open the Speed test once after deploying to re-save the best setting.

Speed notes (v2):
- Transfers now use 1 main + 5 extra Telegram connections (POOL_N in main.js; set 0 to disable).
- Open the Speed test in the app once after deploy; it saves the best setting (stored as "sp2").
- Large downloads on desktop Chrome/Edge are written straight to disk (no RAM limit).

Speed notes (v18, workers):
- Transfers now run in several Web Worker threads (each with its own Telegram connection), like Telegram Web. Everything the page thread did for encryption now runs on other CPU cores.
- ?wk=N sets the number of workers (default 2-4, ?wk=0 turns workers off and uses the old single-thread path). The choice is remembered.
- If a worker can't connect or a part fails, that part automatically uses the old path, so nothing breaks.

Diagnose (v19): Profile > Diagnose runs a short test and prints where the time goes (workers, plain internet speed, phone JS decrypt speed, Telegram part speed on the main thread vs workers). Screenshot the result.

v20: file transfers avoid the main connection (it uses Telegram's slow "chat" host) and use the extra media-host connections (default 4). Workers are off by default (?wk=N turns them on). Diagnose now also shows chat-host / media-host connect times and tests each extra connection.

v21: downloads use 512KB parts again (measured: 4x512KB on one connection was 2x faster than 8x128KB), 6 extra connections by default. Diagnose has new S1-S5 scaling tests (1 vs many connections, 512KB vs 1MB parts).
