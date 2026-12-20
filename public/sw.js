const V = "md-v3", SHELL = ["/", "/manifest.webmanifest", "/icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return;
  if (u.pathname.startsWith("/vs/")) { e.respondWith(vstream(e, u)); return; }
  if (r.mode === "navigate") {
    /* page: network first (new deploys show up), cached copy if offline or slower than 4s */
    const net = fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put("/", cp)); } return res; });
    const wait = new Promise((_, no) => setTimeout(no, 4000));
    e.respondWith(Promise.race([net, wait]).catch(() => caches.match("/").then((h) => h || net)));
    return;
  }
  /* built files have hashed names: cache first */
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
});

/* video streaming: the <video> tag asks for byte ranges, the open page fetches them from Telegram and sends them back part by part through a MessageChannel;
   the answer is a stream, so the first bytes reach the player as soon as the first part arrives */
const VCAP = 16 * 1024 * 1024;
async function vstream(e, u) {
  const id = Number(u.pathname.split("/")[2]), size = Number(u.searchParams.get("s")) || 0, type = u.searchParams.get("t") || "video/mp4";
  if (!id || !size) return new Response("bad request", { status: 400 });
  const m = /bytes=(\d*)-(\d*)/.exec(e.request.headers.get("range") || ""); let start = 0, end = size - 1;
  if (m) { if (m[1] === "" && m[2] !== "") start = Math.max(0, size - Number(m[2])); else { start = Number(m[1] || 0); if (m[2] !== "") end = Math.min(size - 1, Number(m[2])); } }
  if (start >= size) return new Response("", { status: 416, headers: { "Content-Range": "bytes */" + size } });
  end = Math.min(end, start + VCAP - 1);
  let cl = e.clientId ? await self.clients.get(e.clientId) : null;
  if (!cl) { const all = await self.clients.matchAll({ type: "window" }); cl = all.find((c) => c.visibilityState === "visible") || all[0]; }
  if (!cl) return new Response("no page", { status: 503 });
  const ch = new MessageChannel(); let fin, wd; const fp = new Promise((r) => { fin = r; }); e.waitUntil(fp);
  const body = new ReadableStream({
    start(c) {
      const arm = () => { clearTimeout(wd); wd = setTimeout(() => { try { c.error(new Error("timeout")); } catch (x) {} fin(); }, 60000); }; arm();
      ch.port1.onmessage = (ev) => { const d = ev.data || {}; try { arm(); if (d.buf) c.enqueue(new Uint8Array(d.buf)); else if (d.done) { clearTimeout(wd); c.close(); fin(); } else { clearTimeout(wd); c.error(new Error(d.err || "failed")); fin(); } } catch (x) { fin(); } };
      cl.postMessage({ t: "vs", id, start, end }, [ch.port2]);
    },
    cancel() { clearTimeout(wd); try { ch.port1.postMessage({ cx: 1 }); } catch (x) {} fin(); }
  });
  return new Response(body, { status: 206, headers: { "Content-Type": type, "Content-Length": String(end - start + 1), "Content-Range": "bytes " + start + "-" + end + "/" + size, "Accept-Ranges": "bytes", "Cache-Control": "no-store" } });
}
