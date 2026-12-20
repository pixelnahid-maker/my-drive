const V = "md-v2", SHELL = ["/", "/manifest.webmanifest", "/icon-192.png"];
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

/* video streaming: the <video> tag asks for byte ranges, the open page fetches them from Telegram and sends them back through a MessageChannel */
const VCAP = 2 * 1024 * 1024;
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
  const buf = await new Promise((res, rej) => {
    const ch = new MessageChannel(), t = setTimeout(() => rej(new Error("timeout")), 90000);
    ch.port1.onmessage = (ev) => { clearTimeout(t); ev.data && ev.data.buf ? res(ev.data.buf) : rej(new Error((ev.data && ev.data.err) || "failed")); };
    cl.postMessage({ t: "vs", id, start, end }, [ch.port2]);
  }).catch(() => null);
  if (!buf || !buf.byteLength) return new Response("could not read", { status: 502 });
  const last = start + buf.byteLength - 1;
  return new Response(buf, { status: 206, headers: { "Content-Type": type, "Content-Length": String(buf.byteLength), "Content-Range": "bytes " + start + "-" + last + "/" + size, "Accept-Ranges": "bytes", "Cache-Control": "no-store" } });
}
