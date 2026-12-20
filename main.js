import { TelegramClient, Api } from "telegram";
import { StringSession } from "telegram/sessions";
import { AuthKey } from "telegram/crypto/AuthKey";
import { NewMessage } from "telegram/events";
import * as IGEM from "telegram/crypto/IGE";
import { CustomFile } from "telegram/client/uploads";
import { Buffer } from "buffer";
import bigInt from "big-integer";

const API_ID = Number(import.meta.env.VITE_API_ID), API_HASH = import.meta.env.VITE_API_HASH, TAG = "#mydrive", OLD = "#telefy";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", folder: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  fplus: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M12 10v6 M9 13h6", photo: "M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M9 9.5h.01",
  video: "M3 6h12v12H3z M15 10l6-3v10l-6-3z", doc: "M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 16h6", music: "M9 18V5l11-2v13 M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3z M20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z",
  mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M6 11a6 6 0 0 0 12 0 M12 17v4", up: "M12 16V4 M7 9l5-5 5 5 M4 20h16", down: "M12 4v12 M7 11l5 5 5-5 M4 20h16",
  star: "M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z",
  share: "M12 3v12 M7 8l5-5 5 5 M5 12v8h14v-8", trash: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13", search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5",
  plus: "M12 5v14 M5 12h14", check: "M5 12l5 5 9-10", back: "M19 12H5 M11 6l-6 6 6 6", dots: "M12 5h.01 M12 12h.01 M12 19h.01", play: "M7 4v16l13-8z", pause: "M8 5v14 M16 5v14",
  prev: "M19 5v14L9 12z M5 5v14", next: "M5 5v14l10-7z M19 5v14", shuf: "M16 3h5v5 M4 20 21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5", heart: "M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z",
  head: "M4 14v-2a8 8 0 0 1 16 0v2 M4 14h4v6H4z M16 14h4v6h-4z", lock: "M6 11h12v9H6z M8 11V8a4 4 0 0 1 8 0v3", info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 11v5 M12 8h.01",
  out: "M10 4H5v16h5 M16 8l4 4-4 4 M20 12H9", chev: "M9 6l6 6-6 6", x: "M6 6l12 12 M18 6 6 18", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  grid: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z", cloud: "M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1 0 9z", list: "M8 6h12 M8 12h12 M8 18h12 M4 6h.01 M4 12h.01 M4 18h.01", gauge: "M4 17a9 9 0 1 1 16 0 M12 14l4-4",
  cdn: "M6 9l6 6 6-6", cup: "M6 15l6-6 6 6", warn: "M12 8v5 M12 16.5h.01 M12 3l10 18H2z", retry: "M20 11a8 8 0 1 0-2.3 5.7 M20 4v7h-7", pencil: "M4 20h4L19 9l-4-4L4 16z M13 7l4 4",
};
const ic = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n]}"/></svg>`;
const KI = { photo: "photo", video: "video", audio: "music", doc: "doc" }, KN = { photo: "Photos", video: "Videos", doc: "Docs", audio: "Audio" }, KC = { photo: "#F28BA8", video: "#7C8CF5", doc: "#F4B860", audio: "#52C9A8" }, FS = (k) => `color:${KC[k]};background:${KC[k]}2e;width:38px;height:38px;border-radius:12px;align-items:center;justify-content:center`, QC = { up: "#4FA8E8", nf: "#F59E6C", sw: "#B08CF0", sr: "#5FBFC9" }, SC = { photo: KC.photo, video: KC.video, doc: KC.doc, music: KC.audio, folder: "#F59E6C" }, FP = ["#F59E6C", "#4FA8E8", "#B08CF0", "#5FBFC9", "#F28BA8", "#F4B860"], fcol = (n) => fc[n] || FP[[...String(n)].reduce((a, c) => a + c.charCodeAt(0), 0) % FP.length], TN = (k) => `color:${KC[k]};background:${KC[k]}33`, DS = (st, k) => (["err", "pz", "cx"].includes(st) ? "" : ` style="color:${KC[k]};background:${KC[k]}2e"`);
const kind = (f) => /^image/.test(f.mime) || /\.(jpe?g|png|gif|webp|heic)$/i.test(f.name) ? "photo" : /^video/.test(f.mime) || /\.(mp4|mkv|mov|webm|avi)$/i.test(f.name) ? "video" : /^audio/.test(f.mime) || /\.(mp3|wav|m4a|ogg|aac)$/i.test(f.name) ? "audio" : "doc";
const fmt = (b) => b > 1e9 ? (b / 1e9).toFixed(2) + " GB" : b > 1e6 ? (b / 1e6).toFixed(1) + " MB" : Math.ceil(b / 1e3) + " KB";
const fmtT = (s) => { s = Math.round(s || 0); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const dlabel = (d) => { const t = new Date(), y = new Date(Date.now() - 864e5); return d.toDateString() === t.toDateString() ? "Today" : d.toDateString() === y.toDateString() ? "Yesterday" : d.toLocaleDateString("en", { month: "long", year: "numeric" }); };
const cap = (fo, pl, x, s, n) => TAG + (fo ? "\nf:" + fo : "") + (pl.length ? "\np:" + pl.join("|") : "") + (x ? "\nx:" + x : "") + (s ? "\ns:1" : "") + (n ? "\nn:" + n : "");

let files = [], tab = "home", cat = "", favOnly = false, folder = "", q = "", pSeg = "all", album = "", aSeg = "tracks", curPl = "", me = { n: "User", p: "", i: "U" };
const sel = new Set(), ex = new Set(JSON.parse(localStorage.getItem("ex") || "[]")), exP = new Set(JSON.parse(localStorage.getItem("exP") || "[]"));
const PAL = ["#93b4ff", "#f9b98b", "#b9a3fb", "#a5d8f5", "#f5a9bd", "#f3d68b", "#9fdccf", "#a9aedf", "#9fd9aa", "#b8bcc6"];
let fc = {}; try { fc = JSON.parse(localStorage.getItem("fc") || "{}") || {}; } catch (e) {}
const setCol = (n, c) => { if (!n || !c) return; fc[n] = c; try { localStorage.setItem("fc", JSON.stringify(fc)); } catch (e) {} };
const colorPick = (cur) => `<div class="cl">Colour</div><div class="cp">${PAL.map((c, i) => `<label class="sw"><input type="radio" name="fc" value="${c}"${(cur ? c === cur : i === 0) ? " checked" : ""}><span style="background:${c}">${ic("check", 20)}</span></label>`).join("")}</div>`;
const saveEx = () => { localStorage.setItem("ex", JSON.stringify([...ex])); localStorage.setItem("exP", JSON.stringify([...exP])); };
const byId = (id) => files.find((f) => f.id === Number(id));
const folders = () => [...new Set([...files.map((f) => f.folder).filter(Boolean), ...ex])];
const plNames = () => [...new Set([...exP, ...files.flatMap((f) => f.pls)])];
const plIcon = (n) => /fav/i.test(n) ? "heart" : /pod/i.test(n) ? "head" : /voice/i.test(n) ? "mic" : "music";
const H = new Map(); let hid = 0; const reg = (fn) => { H.set(++hid, fn); return hid; };
const SP = JSON.parse(localStorage.getItem("sp3") || '{"u":8,"d":8}');
let loadP = Promise.resolve();
let stT; const status = (t) => { clearTimeout(stT); const el = $("st"), m = /^(.*): (\d+)%(.*)$/.exec(t || ""); el.classList.remove("ldp"); el.replaceChildren();
  if (t) { const s = document.createElement("span"); s.textContent = m ? m[1] : t; el.append(s); if (m) { const b = document.createElement("b"); b.textContent = m[2] + "%" + m[3]; const r = document.createElement("i"); r.innerHTML = `<u style="width:${m[2]}%"></u>`; el.append(b, r); } }
  el.classList.toggle("hide", !t); el.classList.toggle("ld", !!t && /%|\.\.\./.test(t)); el.classList.toggle("pgs", !!m); if (t && !/%|\.\.\./.test(t)) stT = setTimeout(() => status(), 3500); };
const DT = '<span class="dts"><span>.</span><span>.</span><span>.</span></span>';
let qb = false; const bootStep = (t, p) => { if (qb) return; $("boot").classList.remove("hide", "off", "err"); $("bt").innerHTML = t + DT; $("bp").style.width = p + "%"; };
const bootDone = () => { $("bp").style.width = "100%"; $("boot").classList.add("off"); setTimeout(() => $("boot").classList.add("hide"), 500); };
/* auth keys of the OTHER Telegram DCs are kept in localStorage, so after a reload the handshake (slow DH) is skipped */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let DCK = {}; try { DCK = JSON.parse(localStorage.getItem("dck") || "{}") || {}; } catch (e) {}
const dckObj = new Map();
const dckGet = (dc) => { if (dckObj.has(dc)) return dckObj.get(dc); const v = DCK[dc]; if (!v) return undefined; try { const k = new AuthKey(Buffer.from(v[0], "hex"), Buffer.from(v[1], "hex")); dckObj.set(dc, k); return k; } catch (e) { return undefined; } };
const dckSet = (dc, k) => { try { if (k) { dckObj.set(dc, k); DCK[dc] = [Buffer.from(k.getKey()).toString("hex"), Buffer.from(k._hash).toString("hex")]; } else { dckObj.delete(dc); delete DCK[dc]; } localStorage.setItem("dck", JSON.stringify(DCK)); } catch (e) {} };
class PSession extends StringSession {
  getAuthKey(dc) { return dc && dc !== this.dcId ? dckGet(dc) : super.getAuthKey(dc); }
  setAuthKey(k, dc) { if (dc && dc !== this.dcId) return dckSet(dc, k); return super.setAuthKey(k, dc); }
}
/* Telegram Web uses separate "-1" media hosts (e.g. vesta-1.web.telegram.org) for file transfers; the plain hosts are for chat traffic and are much slower for files */
const DCH = ["pluto", "venus", "aurora", "vesta", "flora"];
const patchDC = (cl) => { const g = cl.getDC.bind(cl); cl.getDC = (dcId, dl, web) => g(dcId, cl._noMedia ? false : dl !== undefined, web); }; /* exported senders (called with a boolean) use media hosts; login/migration (called without) keep the normal host */
let connP = Promise.resolve(); /* resolves when the main connection is up; requests wait for it, so the page can open before Telegram is connected */
const client = new TelegramClient(new PSession(localStorage.getItem("session") || ""), API_ID, API_HASH, { connectionRetries: 5 });
client.setLogLevel("error"); patchDC(client);
{ const inv = client.invoke.bind(client); client.invoke = async (...a) => { await connP; return inv(...a); }; }

/* ---------- connection pool: extra MTProto connections (same account) for parallel transfers ---------- */
const pq = new URLSearchParams(location.search).get("pool"); if (pq !== null && /^\d+$/.test(pq)) localStorage.setItem("pool", pq);
const POOL_N = Math.min(16, Number(localStorage.getItem("pool") ?? 6)); /* extra connections; open the site with ?pool=0 to use only the main connection */
let poolPs_ = null; const poolLive = [];
function poolPs() { /* one promise per extra connection; each resolves as soon as ITS connection is up (never waits for the slowest) */
  if (!poolPs_) { const ss = client.session.save(); poolPs_ = Array.from({ length: POOL_N }, async () => {
    try { let cl = null;
      for (const media of [true, false]) { const c = new PSession(ss), x = new TelegramClient(c, API_ID, API_HASH, { connectionRetries: 2 }); x.setLogLevel("error"); patchDC(x); x._noMedia = !media;
        if (media && DCH[c.dcId - 1]) c.setDC(c.dcId, DCH[c.dcId - 1] + "-1.web.telegram.org", 443);
        try { await withT(x.connect(), 10000, "extra connection"); cl = x; break; } catch (e) { console.warn(media ? "media host failed, trying normal host" : "extra connection failed", e); x.disconnect().catch(() => {}); } }
      if (!cl) return null; poolLive.push(cl); return cl; }
    catch (e) { console.warn("extra connection failed", e); return null; } }); }
  return poolPs_;
}
const getPool = async () => (await Promise.all(poolPs())).filter(Boolean);
const conns = async () => { await connP; const all = getPool(); await Promise.race([all, sleep(4000)]); return [client, ...poolLive]; };
/* files can live on another Telegram DC than the account home DC: pass that DC to invoke() so gramjs uses an exported sender there */
const dcArg = (cl, dc) => (dc && dc !== cl.session.dcId ? dc : undefined);
const laneMap = new Map(), laneP = new Map(); /* per file-DC: ready connections ("lanes"), filled as they come up */
function warmLanes(dc) {
  if (laneP.has(dc)) return laneP.get(dc);
  const lanes = []; laneMap.set(dc, lanes);
  const mk = async (c) => { const dd = dcArg(c, dc);
    if (dd) for (let t = 0; t < 2; t++) { try { await withT(c.getSender(dd), 15000, "DC " + dd + " connection"); break; } catch (e) { if (t) { dckSet(dd, undefined); throw e; } console.warn("DC media host failed, retrying on normal host", e); c._noMedia = true; try { c._exportedSenderPromises.delete(dd); } catch (_) {} } }
    lanes.push({ c, dd }); };
  const p = (async () => {
    await connP;
    try { await mk(client); } catch (e) { console.warn("main lane failed", e); }
    await Promise.all(poolPs().map((pp) => pp.then((c) => c && mk(c)).catch((e) => console.warn("lane failed", e))));
  })();
  laneP.set(dc, p); p.catch(() => {}); return p;
}
const withT = (p, ms, what) => { let t; return Promise.race([p, new Promise((_, rj) => { t = setTimeout(() => rj(new Error((what || "request") + " timed out")), ms); })]).finally(() => clearTimeout(t)); };
const errText = (e) => String((e && (e.errorMessage || e.message)) || e).slice(0, 70);

/* ---------- worker pool: Telegram connections that run in their own threads (this is where the speed comes from) ---------- */
const WK = { list: [], started: false, errs: [] };
const wkErr = (t) => { if (!WK.errs.includes(t)) WK.errs.push(t); if (WK.errs.length > 5) WK.errs.shift(); };
const wkOK = () => WK.list.some((o) => o.ready && !o.dead);
function wkStart() {
  const q = new URLSearchParams(location.search).get("wk"); if (q !== null && /^\d+$/.test(q)) localStorage.setItem("wkn", q);
  const want = Number(localStorage.getItem("wkn") ?? 0);
  if (WK.started || !want || typeof Worker === "undefined") return; WK.started = true;
  const ss = client.session.save();
  for (let k = 0; k < Math.min(want, 8); k++) {
    try {
      const w = new Worker(new URL("./tgworker.js", import.meta.url), { type: "module" }), o = { w, ready: false, dead: false, seq: 0, load: 0, fail: 0, pend: new Map() };
      const killAll = (why) => { o.dead = true; for (const [, pr] of o.pend) pr.rj(new Error(why)); o.pend.clear(); o.load = 0; };
      w.onmessage = (ev) => { const m = ev.data;
        if (m.t === "ready") { o.ready = true; console.info("worker connection ready"); return; }
        if (m.t === "fail") { console.warn("worker failed to connect:", m.err); wkErr("connect: " + m.err); killAll("worker connect failed"); return; }
        const pr = o.pend.get(m.id); if (!pr) return; o.pend.delete(m.id); o.load = Math.max(0, o.load - 1);
        if (m.err) pr.rj(new Error(m.err)); else pr.rs(m.buf || m.ok); };
      w.onerror = (e) => { console.warn("worker error", e && e.message); wkErr("crash: " + ((e && e.message) || "worker script failed to load")); killAll("worker crashed"); };
      w.postMessage({ t: "init", session: ss, apiId: API_ID, apiHash: API_HASH });
      WK.list.push(o);
    } catch (e) { console.warn("worker start failed", e); wkErr("start: " + errText(e)); }
  }
}
const wkPick = () => { let b = null; for (const o of WK.list) if (o.ready && !o.dead && (!b || o.load < b.load)) b = o; return b; };
const wkCall = (o, m) => new Promise((rs, rj) => { const id = ++o.seq; m.id = id; o.pend.set(id, { rs, rj }); o.load++; try { o.w.postMessage(m); } catch (e) { o.pend.delete(id); o.load = Math.max(0, o.load - 1); rj(e); } });
const wkBad = (o, e) => { console.warn("worker part failed", e); wkErr("part: " + errText(e)); if (++o.fail >= 4) o.dead = true; };
/* download one part through a worker; null = not available, caller uses the normal path */
async function WKget(d, fdc, off, lim) {
  if (fdc !== client.session.dcId) return null; const o = wkPick(); if (!o) return null;
  try { const buf = await withT(wkCall(o, { t: "get", loc: { id: d.id.toString(), ah: d.accessHash.toString(), fr: new Uint8Array(d.fileReference) }, off, lim }), 45000, "download part"); o.fail = 0; return { bytes: new Uint8Array(buf) }; }
  catch (e) { wkBad(o, e); return null; }
}
/* upload one part through a worker; false = not available / failed, caller uses the normal path */
async function WKput(id, part, total, big, bytes) {
  const o = wkPick(); if (!o) return false;
  try { const ok = await withT(wkCall(o, { t: "put", fid: id.toString(), part, total, big, buf: new Uint8Array(bytes) }), 45000, "upload part"); o.fail = 0; return !!ok; }
  catch (e) { wkBad(o, e); return false; }
}

/* ---------- login ---------- */
const lgo = (t, s) => `<div class="lg1">${ic("cloud", 32)}</div><div style="text-align:center"><div class="t18" style="font-size:22px">${t}</div><small style="font-size:13px">${s}</small></div>`;
function step(html, get) {
  return new Promise((res) => {
    $("boot").classList.add("hide"); $("login").innerHTML = html; $("login").classList.remove("hide");
    const i = $("login").querySelector("input"); if (i) i.focus();
    $("go").onclick = () => { const v = get(); if (v) res(v); };
  });
}
const back = `<button class="bk" data-a="rl" style="align-self:flex-start">${ic("back", 19)}</button>`;
const pPhone = () => step(`${lgo("My Drive", "Your Telegram, your cloud")}<div class="lc"><label>Telegram phone number</label><div class="row"><select id="cc"><option>+880</option><option>+91</option><option>+92</option><option>+1</option><option>+44</option><option>+971</option><option>+966</option></select><input id="ph" class="f1" inputmode="tel" placeholder="1712 345678"></div><button id="go" class="bt p">Continue</button></div><small style="display:flex;gap:6px;align-items:center">${ic("lock", 14)}Your files stay in your own Telegram account</small>`, () => { const n = $("ph").value.replace(/\D/g, ""); return n ? $("cc").value + n : ""; });
const pCode = () => step(`${back}<div style="align-self:flex-start"><div class="t18" style="font-size:20px">Enter code</div><small style="font-size:13px">We sent a code to your Telegram app</small></div><div class="lc"><div class="cbs">${[0, 1, 2, 3, 4].map(() => '<input class="cb" inputmode="numeric" maxlength="1">').join("")}</div><button id="go" class="bt p">Continue</button></div>`, () => { const c = [...document.querySelectorAll(".cb")].map((i) => i.value).join(""); return c.length >= 5 ? c : ""; });
const pPass = () => step(`${back}<div style="align-self:flex-start"><div class="t18" style="font-size:20px">Enter password</div><small style="font-size:13px">Your Telegram two-step password</small></div><div class="lc"><div class="pw"><input id="pw" type="password" autocomplete="off"><button data-a="eye">${ic("eye", 19)}</button></div><button id="go" class="bt p">Log in</button></div>`, () => $("pw").value);
async function login() {
  await client.start({ phoneNumber: pPhone, phoneCode: pCode, password: pPass, onError: (e) => alert(e.message) });
  localStorage.setItem("session", client.session.save()); $("login").classList.add("hide");
}

/* ---------- data ---------- */
function toFile(m) {
    const d = m.document, at = d.attributes, a = at.find((x) => x.fileName), t = at.find((x) => x.duration !== undefined), txt = m.message || "";
    const f = { id: m.id, msg: m, name: a ? a.fileName : "file", size: Number(d.size), mime: d.mimeType || "", date: new Date(m.date * 1000), dur: t ? Math.round(t.duration) : 0,
      folder: ((txt.match(/^f:(.*)$/m) || [])[1] || txt.split("\n")[0].replace(TAG, "").replace(OLD, "")).trim(), pls: ((txt.match(/^p:(.*)$/m) || [])[1] || "").split("|").filter(Boolean) };
    f.vm = ((m.message || "").match(/^v:(\S+)$/m) || [])[1] || ""; f.trashed = Number(((m.message || "").match(/^x:(\d+)$/m) || [])[1] || 0); f.fav = /^s:1$/m.test(m.message || ""); f.kind = kind(f); f.cn = ((m.message || "").match(/^n:(.*)$/m) || [])[1] || ""; if (f.cn) f.name = f.cn; return f;
  }
const TRASH_DAYS = 30; let trash = [], vault = [];
const setFiles = (list) => { files = list.filter((f) => !f.trashed && !f.vm); trash = list.filter((f) => f.trashed && !f.vm).sort((x, y) => y.trashed - x.trashed); vault = list.filter((f) => f.vm).sort((x, y) => y.date - x.date); if ($("vlt")) vaultList(); };
async function purgeOld() { const old = trash.filter((f) => Date.now() - f.trashed > TRASH_DAYS * 864e5); if (!old.length) return;
  try { await client.deleteMessages("me", old.map((f) => f.id), { revoke: true }); trash = trash.filter((f) => !old.includes(f)); } catch (e) { console.warn("purge failed", e); } }
let rfBusy = false, rfT = 0;
async function refreshNew() {
  if (rfBusy || first || !client) return; rfBusy = true;
  try {
    const [a, b] = await Promise.all([client.getMessages("me", { search: TAG, limit: 100 }), client.getMessages("me", { search: OLD, limit: 100 })]);
    const ms = [...a, ...b].filter((m) => m.document); if (!ms.length) return;
    const ids = new Set(ms.map((m) => m.id)), all = files.concat(trash, vault); let ch = false;
    for (const m of ms) { const o = all.find((x) => x.id === m.id); if (!o) { all.push(toFile(m)); ch = true; } else { if (!o.msg) o.msg = m; const t = toFile(m).trashed; if (t !== o.trashed) { o.trashed = t; ch = true; } } }
    const oldest = (l) => (l.length >= 100 ? Math.min(...l.map((m) => m.date * 1000)) : 0), cut = Math.max(oldest(a), oldest(b));
    const keep = all.filter((f) => ids.has(f.id) || f.date.getTime() <= cut); if (keep.length !== all.length) ch = true;
    if (ch) { keep.sort((x, y) => y.date - x.date); setFiles(keep); saveCache(); render(true); }
  } catch (e) { console.warn("refresh failed", e); } finally { rfBusy = false; }
}
const refreshSoon = () => { clearTimeout(rfT); rfT = setTimeout(refreshNew, 1500); };
function load() { loadP = doLoad().finally(() => $("tl").classList.add("hide")); return loadP; }
async function doLoad() {
  $("tl").classList.remove("hide");
  const [m1, m2] = await Promise.all([client.getMessages("me", { search: TAG, limit: 100000 }), client.getMessages("me", { search: OLD, limit: 100000 })]), ms = [...m1, ...m2];
  setFiles(ms.filter((m) => m.document).map(toFile).sort((a, b) => b.date - a.date)); purgeOld();
  first = false; saveCache(); render();
}
async function renameFile(f, nn) {
  nn = String(nn || "").replace(/[\r\n]+/g, " ").trim().slice(0, 120); if (!nn) return;
  const xr = /\.[A-Za-z0-9]{1,8}$/, oe = (f.name.match(xr) || [""])[0]; if (oe && !xr.test(nn)) nn += oe;
  if (nn === f.name) return; const old = f.name, oc = f.cn;
  const paint = (t) => { const d = document.querySelector(".vw.lt .dt .t18"); if (d) d.textContent = t; document.querySelectorAll(".vw .row .f1 > b").forEach((b) => { b.textContent = t; }); render(); };
  f.name = nn; f.cn = nn; saveCache(); paint(nn); status("Renamed");
  try { await client.editMessage("me", { message: f.id, text: cap(f.folder, f.pls, 0, f.fav, nn) }); } catch (e) { f.name = old; f.cn = oc; saveCache(); paint(old); status("Could not rename: " + (e.message || "try again")); }
}
function renameD(f) { nameD("Rename file", "", (n) => renameFile(f, n), false, { n: f.name, b: "Save" }); const i = $("nm"), d = f.name.lastIndexOf("."); if (i) i.setSelectionRange(0, d > 0 ? d : f.name.length); }
async function toggleFav(id) {
  const f = byId(id); if (!f) return; const v = !f.fav; f.fav = v; saveCache(); render(); status(v ? "Added to Favourites" : "Removed from Favourites");
  try { await client.editMessage("me", { message: f.id, text: cap(f.folder, f.pls, 0, v, f.cn) }); } catch (e) { f.fav = !v; saveCache(); render(); status("Could not update: " + (e.message || "try again")); }
}
async function setCap(f, fo, pl) { await client.editMessage("me", { message: f.id, text: cap(fo, pl, 0, f.fav, f.cn) }); f.folder = fo; f.pls = pl; saveCache(); }
async function fastGet(f, onP, write, dli, ctl) {
  const d = f.msg.media && f.msg.media.document; if (!d) throw new Error("nodoc");
  const loc = new Api.InputDocumentFileLocation({ id: d.id, accessHash: d.accessHash, fileReference: d.fileReference, thumbSize: "" });
  const size = Number(d.size), fdc = d.dcId, CH = 512 * 1024, n = Math.ceil(size / CH), chunks = write ? null : new Array(n); let next = 0, got = 0;
  const wp = warmLanes(fdc), lanes = laneMap.get(fdc); let wdone = false; wp.finally(() => { wdone = true; });
  const t0 = Date.now(); while (!lanes.length && !wdone && Date.now() - t0 < 25000) await sleep(40); /* start as soon as the FIRST connection is ready; the others join while downloading */
  if (!lanes.length) { laneP.delete(fdc); laneMap.delete(fdc); throw new Error("no connection to DC" + fdc); }
  const main = () => lanes.find((l) => l.c === client) || lanes[0];
  { const t1 = Date.now(); while (!lanes.some((l) => l.c !== client) && !wdone && Date.now() - t1 < 12000) await sleep(40); } /* wait (max 12 s) for a media-host connection; the main connection is slow for files */
  const w = async () => { for (;;) { await dGate(dli); if (ctl && ctl.cx) throw new Error("cancelled"); const i = next++; if (i >= n) return;
    const req = () => new Api.upload.GetFile({ location: loc, offset: bigInt(i * CH), limit: CH }); const LL = lanes.filter((x) => x.c !== client), L2 = LL.length ? LL : lanes, l = L2[i % L2.length]; let r = await WKget(d, fdc, i * CH, CH);
    try { if (!r) r = await withT(l.c.invoke(req(), l.dd), 45000, "download part"); }
    catch (e) { const alt = lanes.find((x) => x !== l && x.c !== client) || lanes.find((x) => x !== l); if (!alt) throw e; console.warn("part", i, e); r = await withT(alt.c.invoke(req(), alt.dd), 60000, "download part"); }
    if ((dli && dli.cx) || (ctl && ctl.cx)) throw new Error("cancelled");
    if (!r.bytes) throw new Error("redirect");
    if (write) await write(i * CH, r.bytes); else chunks[i] = r.bytes;
    got += r.bytes.length; onP(got, size); } };
  await Promise.all(Array.from({ length: Math.min(SP.d, 12, n) }, () => w()));
  return chunks;
}
/* ---------- download panel (UI only: shows progress of downloads that are already running) ---------- */
const DR = 28, DC = 2 * Math.PI * DR;
let DL = [], dId = 0, dMin = false, dAuto = 0;
const dAct = () => DL.some((i) => i.st === "dn"), dBusy = () => DL.some((i) => i.st === "dn" || i.st === "pz");
const dWake = (it) => { if (it.wk) it.wk.splice(0).forEach((r) => r()); };
const dGate = async (it) => { if (!it) return; while (it.ps && !it.cx) await new Promise((r) => (it.wk = it.wk || []).push(r)); if (it.cx) throw new Error("cancelled"); }; /* pause = workers wait here between parts; cancel = they throw */
function dlAdd(f) {
  clearTimeout(dAuto); if (!dBusy() && !DL.some((i) => i.st === "err")) DL = [];
  DL = DL.filter((i) => i.fid !== f.id);
  const it = { id: ++dId, fid: f.id, f, name: f.name, size: f.size || 1, kind: f.kind, st: "dn", got: 0, sp: 0, lt: Date.now(), lg: 0 };
  DL.push(it); dMin = false; drawD(); return it;
}
function dlProg(it, a, t) {
  if (it.cx) return;
  const now = Date.now(); it.got = Number(a); if (Number(t)) it.size = Number(t);
  const dt = (now - it.lt) / 1000; if (dt >= 0.6) { const v = (it.got - it.lg) / dt; it.sp = it.sp ? it.sp * 0.6 + v * 0.4 : v; it.lt = now; it.lg = it.got; }
  liveD();
}
const dAutoClear = (ms) => { clearTimeout(dAuto); if (!dBusy() && !DL.some((i) => i.st === "err")) dAuto = setTimeout(() => { if (!dBusy()) { DL = DL.filter((i) => i.st === "err"); drawD(); } }, ms); };
const dlOk = (it) => { if (it.cx) return; it.st = "ok"; it.got = it.size; it.sp = 0; drawD(); dAutoClear(6000); };
const dlCx = (it) => { it.cx = true; it.ps = false; it.st = "cx"; it.got = 0; it.sp = 0; dWake(it); drawD(); dAutoClear(2200); };
const dlErr = (it, e) => { if (it.cx) return dlCx(it); it.st = "err"; it.msg = errText(e); it.sp = 0; drawD(); };
function dlPause(it) {
  if (it.nop || it.cx) return;
  if (it.st === "dn") { it.st = "pz"; it.ps = true; it.sp = 0; }
  else if (it.st === "pz") { it.st = "dn"; it.ps = false; it.sp = 0; it.lt = Date.now(); it.lg = it.got; dWake(it); }
}
function dStats() {
  let tot = 0, got = 0, sp = 0, rem = 0; const L = DL.filter((i) => i.st !== "cx");
  for (const i of L) { tot += i.size; got += i.st === "ok" ? i.size : i.got; if (i.st === "dn") { sp += i.sp; rem += i.size - i.got; } }
  return { n: L.length, ok: L.filter((i) => i.st === "ok").length, err: L.some((i) => i.st === "err"), act: dAct(), busy: dBusy(), nb: DL.filter((i) => i.st === "dn" || i.st === "pz").length, pz: !dAct() && dBusy(), pct: tot ? Math.min(100, Math.round(got / tot * 100)) : 0, sp, eta: sp > 1 ? rem / sp : 0 };
}
function liveD() {
  const s = dStats(), mb = (s.sp / 1048576).toFixed(1);
  if ($("dfg")) $("dfg").style.strokeDashoffset = DC * (1 - s.pct / 100);
  if ($("dpc") && s.busy && !s.pz) $("dpc").textContent = s.pct + "%";
  if ($("dss") && s.busy) $("dss").textContent = s.act ? (s.sp > 1 ? `${mb} MB/s \u00b7 ${fmtT(s.eta)} left` : "Starting...") : "Tap play to continue where it stopped";
  for (const i of DL) if (i.st === "dn" || i.st === "pz") { const b = $("dp" + i.id), t = $("dt" + i.id); if (b) b.style.width = Math.round(i.got / i.size * 100) + "%"; if (t) t.textContent = (i.st === "pz" ? "Paused \u00b7 " : "") + `${fmt(i.got)} of ${fmt(i.size)}`; }
  if ($("dmp")) $("dmp").style.width = s.pct + "%";
  if ($("dms") && s.busy) $("dms").textContent = s.pz ? "Paused \u00b7 " + s.pct + "%" : s.pct + "%" + (s.sp > 1 ? ` \u00b7 ${mb} MB/s` : "");
}
const dRow = (it) => {
  const on = it.st === "dn", pz = it.st === "pz";
  const body = on || pz ? `<div class="dpb"><div id="dp${it.id}" style="width:${Math.round(it.got / it.size * 100)}%"></div></div><small id="dt${it.id}">${pz ? "Paused \u00b7 " : ""}${fmt(it.got)} of ${fmt(it.size)}</small>` : `<small style="${it.st === "err" ? "color:#b91c1c" : ""}">${it.st === "ok" ? fmt(it.size) + " \u00b7 Saved" : it.st === "cx" ? "Cancelled" : esc(it.msg || "Download failed")}</small>`;
  const a = on || pz ? `<div class="acts">${it.nop ? "" : `<button class="drb l ac" data-a="dpz:${it.id}">${ic(on ? "pause" : "play", 16)}</button>`}<button class="drb l" data-a="dxc:${it.id}">${ic("x", 16)}</button></div>` : it.st === "ok" ? `<span class="dck">${ic("check", 15)}</span>` : `<button class="bt" data-a="drt:${it.id}">${ic("retry", 15)}${it.st === "cx" ? "Restart" : "Retry"}</button>`;
  return `<div class="dfr ${on ? "on" : it.st}"><div class="dti"${DS(it.st, it.kind || "doc")}>${ic(it.st === "err" ? "warn" : KI[it.kind] || "doc", 21)}</div><div class="dnm f1"><b>${esc(it.name)}</b>${body}</div>${a}</div>`;
};
function drawD() {
  const el = $("dl"), mn = $("dlm");
  if (!DL.length) { el.classList.add("hide"); mn.classList.add("hide"); document.documentElement.style.setProperty("--dh", "0px"); return; }
  const s = dStats(), done = !s.busy && !s.err && s.n > 0, title = s.act ? "Downloading" : s.pz ? "Paused" : s.err ? "Needs attention" : s.n ? "All done" : "Cancelled", canP = DL.some((i) => (i.st === "dn" || i.st === "pz") && !i.nop);
  if (dMin) {
    el.classList.add("hide"); mn.classList.remove("hide"); document.documentElement.style.setProperty("--dh", "74px");
    mn.innerHTML = `<div class="row"><div class="dmt ${s.act ? "dpulse" : ""}" data-a="dexp">${ic(s.act ? "down" : s.pz ? "pause" : s.err ? "warn" : "check", 20)}</div><div class="f1" data-a="dexp"><b>${title}${s.busy && s.n > 1 ? ` \u00b7 ${s.ok} of ${s.n}` : ""}</b><small id="dms">${s.busy ? s.pct + "%" : s.err ? "Tap to retry" : "Saved to your device"}</small></div>${s.busy && canP ? `<button data-a="dpa">${ic(s.act ? "pause" : "play", 20)}</button>` : ""}<button data-a="dexp">${ic("cup", 22)}</button>${s.busy ? "" : `<button data-a="dx">${ic("x", 19)}</button>`}</div><div class="dln"><div id="dmp" style="width:${s.pct}%"></div></div>`;
    liveD(); return;
  }
  mn.classList.add("hide"); el.classList.remove("hide");
  const sub = s.busy ? (s.n === 1 ? "1 file" : `${s.ok} of ${s.n} done`) + (s.pz ? " \u00b7 Not downloading" : " \u00b7 Keep this page open") : s.err ? "Some files failed" : s.n ? `${s.ok} ${s.ok === 1 ? "file" : "files"} saved` : "Nothing was saved";
  const hdr = s.busy ? `<div class="acts">${s.nb > 1 ? (canP ? `<button class="drb" data-a="dpa">${ic(s.act ? "pause" : "play", 18)}</button>` : "") + `<button class="drb" data-a="dxa">${ic("x", 18)}</button>` : ""}<button class="drb" data-a="dmin">${ic("cdn", 20)}</button></div>` : `<button class="drb" data-a="dx">${ic("x", 18)}</button>`;
  el.innerHTML = `<div class="dgrab"></div><div class="dsum"><div class="dring"><svg width="64" height="64" viewBox="0 0 64 64"><circle class="bg" cx="32" cy="32" r="${DR}"/><circle id="dfg" class="fg" cx="32" cy="32" r="${DR}" stroke-dasharray="${DC}" stroke-dashoffset="${DC * (1 - s.pct / 100)}"/></svg><div id="dpc">${done ? ic("check", 26) : s.pz ? ic("pause", 24) : !s.n ? ic("x", 24) : s.pct + "%"}</div></div><div class="f1"><b>${title}</b><small>${sub}</small><small id="dss">${s.act ? "Starting..." : s.pz ? "Tap play to continue where it stopped" : done ? "Saved to your device" : s.err ? "Tap Retry to try again" : ""}</small></div>${hdr}</div><div>${DL.map(dRow).join("")}</div>${done ? `<button class="bt p" style="width:100%;margin-top:12px" data-a="dx">Done</button>` : ""}`;
  document.documentElement.style.setProperty("--dh", el.offsetHeight + 24 + "px"); liveD();
}
/* ---------- load pill (progress + cancel for loads that are not in the download panel) ---------- */
let curLd = null; const RC = 2 * Math.PI * 8;
const ldShow = (c) => { curLd = c; const el = $("st"); clearTimeout(stT); el.className = "ldp"; el.innerHTML = `<svg width="26" height="26" viewBox="0 0 22 22"><circle class="rt" cx="11" cy="11" r="8"/><circle class="rf" cx="11" cy="11" r="8" stroke-dasharray="${RC * 0.04} ${RC}" transform="rotate(-90 11 11)"/></svg><div class="tx"><b></b><small>Starting...</small></div><button class="cn" data-a="lcx">Cancel</button>`; el.querySelector("b").textContent = c.name; };
const ldUpd = (c, a, t) => { if (curLd !== c) return; const el = $("st"), p = Number(t) ? Number(a) / Number(t) : 0, rf = el.querySelector(".rf"), sm = el.querySelector("small"); if (!rf || !sm) return; rf.setAttribute("stroke-dasharray", `${RC * Math.max(0.04, Math.min(1, p))} ${RC}`); sm.textContent = `${fmt(Number(a))} of ${fmt(Number(t))} \u00b7 ${Math.round(p * 100)}%`; };
const ldHide = (c) => { if (curLd !== c) return; curLd = null; const el = $("st"); el.className = "hide"; el.replaceChildren(); };
const cancelView = () => { if (curLd && curLd.v) { curLd.cx = true; ldHide(curLd); } };
async function getFile(f, write, dli, v) {
  const ctl = dli ? null : { cx: false, v: v || "", name: f.name };
  if (ctl) ldShow(ctl);
  try { return await getFile0(f, write, dli, ctl); } finally { if (ctl) ldHide(ctl); }
}
async function getFile0(f, write, dli, ctl) {
  f = await ready(f); if (!f.msg) throw new Error("File not found. Refresh the page and try again.");
  if (ctl && ctl.cx) throw new Error("cancelled"); const t0 = Date.now(); let tag = "fast", lastD = 0;
  const onP = (a, t) => { const now = Date.now(); if (now - lastD < 200 && a < t) return; lastD = now; if (dli) { dlProg(dli, a, t); return; } if (ctl) ldUpd(ctl, a, t); };
  Object.defineProperty(onP, "isCanceled", { get: () => !!((dli && dli.cx) || (ctl && ctl.cx)) });
  let out;
  try { out = await fastGet(f, onP, write, dli, ctl); }
  catch (e) { if ((dli && dli.cx) || (ctl && ctl.cx)) throw e; if (dli) { dli.nop = true; dli.ps = false; if (dli.st === "pz") dli.st = "dn"; dWake(dli); drawD(); } const dd = f.msg.media && f.msg.media.document; console.warn("fast download failed", e, { fileDc: dd && dd.dcId, sessionDc: client.session.dcId, size: f.size }); tag = "normal (" + errText(e).slice(0, 36) + (dd ? ", dc" + dd.dcId + "/" + client.session.dcId : "") + ")"; const b = await client.downloadMedia(f.msg, { progressCallback: onP }); if (write) { await write(0, b); out = null; } else out = [b]; }
  return out;
}
async function fileBuf(f, v) {
  const ch = await getFile(f, undefined, undefined, v); let t = 0; for (const c of ch) t += c.length;
  const b = new Uint8Array(t); let o = 0; for (const c of ch) { b.set(c, o); o += c.length; } return b;
}
async function download(f) {
  if (DL.some((i) => i.fid === f.id && (i.st === "dn" || i.st === "pz"))) { dMin = false; drawD(); status("Already downloading"); return; }
  let h = null;
  if (window.showSaveFilePicker && f.size > 20e6) { try { h = await window.showSaveFilePicker({ suggestedName: f.name }); } catch (e) { if (e && e.name === "AbortError") return; h = null; } }
  const it = dlAdd(f);
  try {
    if (h) { const ws = await h.createWritable(); try { await getFile(f, (pos, data) => ws.write({ type: "write", position: pos, data }), it); if (it.cx) throw new Error("cancelled"); await ws.close(); } catch (e) { try { await ws.abort(); } catch (_) {} throw e; } }
    else { const ch = await getFile(f, undefined, it); if (it.cx) throw new Error("cancelled"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(ch, { type: f.mime })); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    dlOk(it);
  } catch (e) { dlErr(it, e); }
}
async function shareFiles(list) {
  const fs = []; for (const f of list) fs.push(new File([await fileBuf(f)], f.name, { type: f.mime || "application/octet-stream" }));
  if (navigator.canShare && navigator.canShare({ files: fs })) { try { await navigator.share({ files: fs }); } catch (e) {} }
  else { status("Sharing is not supported in this browser, downloading instead"); list.forEach(download); }
}
async function del(ids) { status("Moving to Trash..."); for (const id of ids) { const f = byId(id); if (f) { try { await client.editMessage("me", { message: f.id, text: cap(f.folder, f.pls, Date.now(), f.fav, f.cn) }); } catch (e) { console.warn("trash failed", e); status(e.message); } } } sel.clear(); closeV(); await load(); status(); }
async function restoreIt(ids) { status("Restoring..."); for (const id of ids) { const f = trash.find((x) => x.id === id); if (f) { try { await client.editMessage("me", { message: f.id, text: cap(f.folder, f.pls, 0, f.fav, f.cn) }); } catch (e) { status(e.message); } } } await load(); status(); trashView(); }
async function purgeIt(ids) { status("Deleting..."); try { await client.deleteMessages("me", ids, { revoke: true }); } catch (e) { status(e.message); } await load(); status(); trashView(); }
function trashView() {
  closeV(); const el = document.createElement("div"), left = (f) => Math.max(0, Math.ceil((f.trashed + TRASH_DAYS * 864e5 - Date.now()) / 864e5));
  el.className = "vw lt"; el.innerHTML = `<div class="row"><button class="vb" data-a="vc">${ic("back", 19)}</button><b class="f1 t16">Trash</b>${trash.length ? `<button class="bt" data-a="tem">Empty</button>` : ""}</div><small style="color:#64748b">Files are deleted for good after ${TRASH_DAYS} days.</small>` +
    (trash.length ? `<div class="cd">${trash.map((f) => `<div class="r"><span class="fi" style="${FS(f.kind)}">${ic(KI[f.kind], 24)}</span><div class="n f1"><b>${esc(f.name)}</b><small>${fmt(f.size)} \u00b7 ${left(f)} days left</small></div><button class="bt" data-a="trs:${f.id}" style="padding:6px 12px;font-size:13px">Restore</button><button class="ib" data-a="trd:${f.id}">${ic("trash", 18)}</button></div>`).join("")}</div>` : `<div class="emp"><b>Trash is empty</b></div>`);
  document.body.append(el);
}
async function editFolder(old, nw, col) {
  if (nw !== old && folders().includes(nw)) { status('A folder named "' + nw + '" already exists'); return; }
  const list = nw === old ? [] : files.concat(trash).filter((f) => f.folder === old); let bad = 0;
  for (let i = 0; i < list.length; i++) { const f = list[i]; status(`Renaming... ${i + 1} of ${list.length}`);
    try { await client.editMessage("me", { message: f.id, text: cap(nw, f.pls, f.trashed, f.fav, f.cn) }); f.folder = nw; } catch (e) { bad++; console.warn("rename failed", e); await sleep(300); } }
  if (nw !== old && !bad) { if (ex.has(old)) { ex.delete(old); ex.add(nw); saveEx(); } const c = col || fc[old]; delete fc[old]; setCol(nw, c); if (folder === old) folder = nw; if (album === old) album = nw; }
  else if (nw !== old) { if (list.some((f) => f.folder === nw)) { ex.add(nw); saveEx(); } setCol(nw, col || fc[old]); setCol(old, col); }
  else setCol(old, col);
  saveCache(); render(); status(bad ? `${bad} file${bad > 1 ? "s" : ""} could not be renamed. Open Edit again to retry.` : "Saved");
}
const editFolderD = (n) => nameD(tab === "photos" ? "Edit album" : "Edit folder", "", (nw, c, col) => editFolder(n, nw, col), true, { n, c: fc[n], b: "Save" });
async function toFolder(ids, name) { for (const id of ids) { const f = byId(id); status("Updating..."); await setCap(f, name, f.pls); } sel.clear(); status(); render(); }

/* ---------- upload queue ---------- */
let UQ = [], uBusy = false, uOpen = false, uMin = false, uT;
const curFolder = () => tab === "files" ? folder : tab === "photos" ? album : "";
function enqueue(list) { clearTimeout(uT); if (!uBusy && !UQ.some((i) => i.st === "wait" || i.st === "up")) UQ = []; const fo = curFolder(); list.forEach((file) => UQ.push({ file, st: "wait", p: 0, fo })); uOpen = true; uMin = false; drawU(); runU(); }
function enqueueV(items) { clearTimeout(uT); if (!uBusy && !UQ.some((i) => i.st === "wait" || i.st === "up")) UQ = []; items.forEach((x) => UQ.push({ file: x.file, st: "wait", p: 0, fo: "", vc: x.vc })); uOpen = true; uMin = false; drawU(); runU(); }
async function fastUp(it) {
  const file = it.file, size = file.size, PS = 512 * 1024, n = Math.max(1, Math.ceil(size / PS)), big = size > 10 * 1024 * 1024, t0 = Date.now();
  if (n > 4000) throw new Error("toobig");
  const rnd = () => bigInt.randBetween("-9223372036854775808", "9223372036854775807"), id = rnd(); let next = 0, sent = 0, lastD = 0, wT = Date.now(), wB = 0, wS = 0; await connP; getPool().catch(() => {}); const live = () => (poolLive.length ? poolLive : [client]); /* connections are picked per part, so extra ones that come up later join an upload already running */
  const w = async (k) => { for (;;) { if (it.cx) throw new Error("cx"); const i = next++; if (i >= n) return;
    const bytes = Buffer.from(await file.slice(i * PS, (i + 1) * PS).arrayBuffer());
    const req = big ? new Api.upload.SaveBigFilePart({ fileId: id, filePart: i, fileTotalParts: n, bytes }) : new Api.upload.SaveFilePart({ fileId: id, filePart: i, bytes });
    let ok = await WKput(id, i, n, big, bytes); for (let a = 0; a < 4 && !ok; a++) { const L = live(), c = a === 3 ? client : L[(i + k + a) % L.length]; try { ok = await withT(c.invoke(req), a === 0 ? 30000 : 90000, "upload part"); } catch (e) { console.warn("part", i, "attempt", a, e); if (c !== client) { const j = poolLive.indexOf(c); if (j >= 0) poolLive.splice(j, 1); } if (a === 3) throw e; } }
    if (!ok) throw new Error("part failed");
    sent += bytes.length; it.p = sent / size; { const tn = Date.now(); if (tn - wT >= 1500) { const v = (sent - wB) / ((tn - wT) / 1000); wS = wS ? wS * 0.5 + v * 0.5 : v; wT = tn; wB = sent; } it.sp = wS ? (wS / 1048576).toFixed(1) + " MB/s" : ""; } /* current speed (last few seconds), not the average since start */ const nw = Date.now(); if (nw - lastD > 250 || sent >= size) { lastD = nw; drawU(); } } };
  await Promise.all(Array.from({ length: Math.min(SP.u, 12, n) }, (_, k) => w(k)));
  const input = big ? new Api.InputFileBig({ id, parts: n, name: file.name }) : new Api.InputFile({ id, parts: n, name: file.name, md5Checksum: "" });
  const vi = isVid(file) ? await videoInfo(file) : null; let th; /* video: duration + size + a small cover picture, so the grid shows a thumbnail and the length */
  if (vi && vi.jpg) { try { th = await withT(client.uploadFile({ file: new CustomFile("thumb.jpg", vi.jpg.length, "", Buffer.from(vi.jpg)), workers: 1 }), 20000, "thumbnail"); } catch (e) { console.warn("thumb upload failed", e); } }
  const attrs = [new Api.DocumentAttributeFilename({ fileName: file.name })]; if (vi) attrs.push(new Api.DocumentAttributeVideo({ duration: vi.dur, w: vi.w, h: vi.h, supportsStreaming: true }));
  const media = new Api.InputMediaUploadedDocument({ file: input, thumb: th, mimeType: file.type || "application/octet-stream", attributes: attrs, forceFile: !vi });
  const r = await withT(client.invoke(new Api.messages.SendMedia({ peer: new Api.InputPeerSelf(), media, message: cap(it.fo, []) + (it.vc || ""), randomId: rnd() })), 60000, "finishing upload");
  const um = r.updates && r.updates.find((u) => u.message && u.message.id); return r.id || (um && um.message.id);
}
async function runU() {
  if (uBusy) return; uBusy = true;
  for (const it of UQ) { if (it.st !== "wait") continue; it.st = "up"; drawU();
    try { let mid;
      try { mid = await fastUp(it); } catch (e) { if (it.cx) throw e; console.warn("fast upload failed", e); it.sp = ""; status("Fast upload failed (" + errText(e) + "). Trying normal upload..."); if (it.file.size > 150e6) throw e;
        const m = await client.sendFile("me", { file: new CustomFile(it.file.name, it.file.size, "", Buffer.from(await it.file.arrayBuffer())), caption: cap(it.fo, []) + (it.vc || ""), forceDocument: true, workers: 4, progressCallback: (p) => { it.p = p; drawU(); } }); mid = m.id; }
      if (it.cx) { if (mid) await client.deleteMessages("me", [mid], { revoke: true }); it.st = "cx"; } else it.st = "ok"; } catch (e) { it.st = it.cx ? "cx" : "err"; if (!it.cx) { console.error("upload failed", e); status("Upload failed: " + errText(e)); } }
    drawU(); }
  uBusy = false; await load();
  if (!UQ.some((i) => i.st === "err")) { clearTimeout(uT); uT = setTimeout(() => { if (!uBusy) { uOpen = false; UQ = []; drawU(); } }, 2200); }
}
function drawU() {
  const el = $("up"), mn = $("upm"), V = document.documentElement.style;
  if (!uOpen || !UQ.length) { $("nav").classList.remove("upl"); el.classList.add("hide"); mn.classList.add("hide"); V.setProperty("--uh", "0px"); return; }
  const n = UQ.length, ok = UQ.filter((i) => i.st === "ok").length, err = UQ.some((i) => i.st === "err"), act = UQ.some((i) => i.st === "up" || i.st === "wait"), cur = UQ.find((i) => i.st === "up"), done = !act && !err;
  const q = UQ.filter((i) => i.st !== "cx"), tot = q.reduce((a, i) => a + i.file.size, 0) || 1, got = q.reduce((a, i) => a + (i.st === "ok" ? i.file.size : i.st === "up" || i.st === "err" ? i.file.size * i.p : 0), 0), pct = Math.min(100, Math.round(got / tot * 100));
  $("nav").classList.toggle("upl", act); $("nav").style.setProperty("--p", pct);
  const bps = cur && parseFloat(cur.sp) ? parseFloat(cur.sp) * 1048576 : 0, rem = q.filter((i) => i.st === "wait" || i.st === "up").reduce((a, i) => a + i.file.size * (1 - i.p), 0);
  const title = act ? "Uploading" : err ? "Needs attention" : "Upload complete", spd = bps ? `${cur.sp} \u00b7 ${fmtT(rem / bps)} left` : "Starting...";
  if (uMin) {
    el.classList.add("hide"); mn.classList.remove("hide");
    mn.innerHTML = `<div class="row" data-a="uexp"><div class="dmt ${act ? "dpulse" : ""}">${ic(act ? "up" : err ? "warn" : "check", 20)}</div><div class="f1"><b>${title}${act ? ` \u00b7 ${Math.min(ok + 1, n)} of ${n}` : ""}</b><small>${act ? pct + "%" + (bps ? " \u00b7 " + cur.sp : "") : err ? "Tap to retry" : "Saved in Telegram"}</small></div><button data-a="uexp">${ic("cup", 22)}</button>${act ? "" : `<button data-a="uc">${ic("x", 19)}</button>`}</div><div class="dln"><div style="width:${pct}%"></div></div>`;
    V.setProperty("--uh", mn.offsetHeight + 8 + "px"); return;
  }
  mn.classList.add("hide"); el.classList.remove("hide");
  const sub = act ? `${Math.min(ok + 1, n)} of ${n} files \u00b7 Keep this page open` : err ? "Some files failed" : `${ok} ${ok === 1 ? "file" : "files"} saved in Telegram`;
  const rows = UQ.map((it, i) => {
    const on = it.st === "up", sz = it.file.size;
    const body = on ? `<div class="dpb"><div style="width:${Math.round(it.p * 100)}%"></div></div><small>${it.cx ? "Cancelling..." : fmt(sz * it.p) + " of " + fmt(sz) + (it.sp ? " \u00b7 " + it.sp : "")}</small>` : `<small style="${it.st === "err" ? "color:#b91c1c" : ""}">${{ wait: "Waiting \u00b7 " + fmt(sz), ok: fmt(sz) + " \u00b7 Uploaded", err: "Upload failed", cx: "Cancelled" }[it.st]}</small>`;
    const a = it.st === "ok" ? `<span class="dck">${ic("check", 15)}</span>` : it.st === "err" ? `<button class="bt" data-a="ur:${i}">${ic("retry", 15)}Retry</button>` : it.st === "cx" || it.cx ? "" : `<button class="drb l" data-a="ux:${i}">${ic("x", 16)}</button>`;
    return `<div class="dfr ${on ? "on" : it.st}"><div class="dti"${DS(it.st, kind({ mime: it.file.type, name: it.file.name }))}>${ic(it.st === "err" ? "warn" : KI[kind({ mime: it.file.type, name: it.file.name })], 21)}</div><div class="dnm f1"><b>${esc(it.file.name)}</b>${body}</div>${a}</div>`;
  }).join("");
  el.innerHTML = `<div class="dgrab"></div><div class="dsum"><div class="dring"><svg width="64" height="64" viewBox="0 0 64 64"><circle class="bg" cx="32" cy="32" r="${DR}"/><circle class="fg" cx="32" cy="32" r="${DR}" stroke-dasharray="${DC}" stroke-dashoffset="${DC * (1 - pct / 100)}"/></svg><div>${done ? ic("check", 26) : pct + "%"}</div></div><div class="f1"><b>${title}</b><small>${sub}</small><small>${act ? spd : done ? "All files are safe" : "Tap Retry to try again"}</small></div><button class="drb" data-a="${act ? "umin" : "uc"}">${ic(act ? "cdn" : "x", act ? 20 : 18)}</button></div><div>${rows}</div>${done ? `<button class="bt p" style="width:100%;margin-top:12px" data-a="uc">Done</button>` : ""}`;
  V.setProperty("--uh", el.offsetHeight + 8 + "px");
}

/* ---------- modals ---------- */
const closeM = () => document.querySelectorAll(".md").forEach((e) => e.remove());
function modal(html, c) { closeM(); const d = document.createElement("div"); d.className = "md" + (c ? " c" : ""); d.innerHTML = `<div class="${c ? "dg" : "sh"}">${c ? "" : '<div class="grab"></div>'}${html}</div>`; d.onclick = (e) => { if (e.target === d) closeM(); }; document.body.append(d); return d; }
function nameD(title, label, ok, colors, init) {
  init = init || {};
  modal(`<div class="t16">${title}</div><input class="in" id="nm" placeholder="Name" value="${esc(init.n || "")}">${label ? `<label class="row" style="font-size:13px"><input type="checkbox" id="ck" checked>${label}</label>` : ""}${colors ? colorPick(init.c) : ""}<div class="row end"><button class="bt" data-a="cm">Cancel</button><button class="bt p" data-a="hx:${reg(() => { const v = $("nm").value.trim(); if (!v) return; const c = $("ck") && $("ck").checked, k = document.querySelector("input[name=fc]:checked"), col = k ? k.value : ""; closeM(); ok(v, c, col); })}">${init.b || "Create"}</button></div>`, 1); $("nm").focus();
}
const confirmD = (t, s, label, fn) => modal(`<div class="t16">${t}</div><small style="font-size:13px">${s}</small><div class="row end"><button class="bt" data-a="cm">Cancel</button><button class="bt d" data-a="hx:${reg(() => { closeM(); fn(); })}">${label}</button></div>`, 1);
const mrow = (i, t, fn, c) => `<button class="mr ${c || ""}" data-a="hx:${reg(fn)}">${ic(i, 20)}${t}</button>`;
function albumSheet(ids) {
  modal(`<div class="t16">Add to album</div>${folders().map((n) => mrow("folder", esc(n), () => { closeM(); toFolder(ids, n); })).join("")}${mrow("plus", "New album", () => nameD("New album", "", (n, c, col) => { setCol(n, col); ex.add(n); saveEx(); toFolder(ids, n); }, true))}`);
}
function plSheet(f, cur = new Set(f.pls)) {
  modal(`<div class="t16">Add to playlist</div><small>${esc(f.name)}</small>${plNames().map((n) => `<button class="mr" data-a="hx:${reg(() => { cur.has(n) ? cur.delete(n) : cur.add(n); plSheet(f, cur); })}">${ic(plIcon(n), 20)}${esc(n)}<span class="cbx ${cur.has(n) ? "on" : ""}">${cur.has(n) ? ic("check", 15) : ""}</span></button>`).join("")}<div class="row sp" style="margin-top:6px"><button class="bt" style="background:none;color:#2563eb;padding:0" data-a="hx:${reg(() => nameD("New playlist", "", (n) => { exP.add(n); saveEx(); cur.add(n); plSheet(f, cur); }))}">${ic("plus", 16)}New playlist</button><button class="bt p" data-a="hx:${reg(async () => { closeM(); await setCap(f, f.folder, [...cur]); render(); })}">Done</button></div>`);
}
function shareSheet(list) {
  modal(`<div class="row"><span class="fi">${ic(KI[list[0].kind], 30)}</span><div class="f1"><div class="t16" style="font-size:15px">${list.length > 1 ? list.length + " files" : esc(list[0].name)}</div><small>${fmt(list.reduce((a, f) => a + f.size, 0))}</small></div></div><div class="note">${ic("info", 17)}<span>Send ${list.length > 1 ? "these files" : "this file"} directly with your phone's share menu, for example to WhatsApp or Facebook.</span></div><button class="bt p" data-a="hx:${reg(() => { closeM(); shareFiles(list); })}">${ic("share", 18)}Share file</button>`);
}
const delD = (ids) => confirmD(ids.length > 1 ? "Move files to Trash?" : "Move file to Trash?", "You can restore it from Profile \u2192 Trash within 30 days.", "Move to Trash", () => del(ids));
function menu(f) {
  modal(`<div class="t16" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.name)}</div>` +
    (f.kind === "audio" ? mrow("list", "Add to playlist", () => plSheet(f)) + (curPl && aSeg === "pls" ? mrow("x", "Remove from playlist", async () => { closeM(); await setCap(f, f.folder, f.pls.filter((n) => n !== curPl)); render(); }) : "") : "") +
    (f.kind === "photo" || f.kind === "video" ? mrow("fplus", "Add to album", () => albumSheet([f.id])) : "") + mrow("pencil", "Rename", () => renameD(f)) + mrow("share", "Share", () => shareSheet([f])) + mrow("down", "Download", () => { closeM(); download(f); }) + mrow("trash", "Delete", () => delD([f.id]), "r2"));
}

/* ---------- player ---------- */
const AU = new Audio(), aC = new Map(); let Q = [], qi = 0, playing = false;
AU.ontimeupdate = () => drawMP(); AU.onended = () => nextT(1);
AU.onplay = () => { playing = true; drawMP(); render(); }; AU.onpause = () => { playing = false; drawMP(); render(); };
async function playQ(list, i) { Q = list; qi = i; await loadPlay(); }
async function loadPlay() {
  const f = Q[qi]; if (!f) return;
  try { let u = aC.get(f.id); if (!u) { u = URL.createObjectURL(new Blob([await fileBuf(f)], { type: f.mime || "audio/mpeg" })); aC.set(f.id, u); } AU.src = u; await AU.play(); } catch (e) { status(e.message); }
  drawMP();
}
const nextT = (d) => { if (!Q.length) return; qi = (qi + d + Q.length) % Q.length; loadPlay(); };
function drawMP() {
  const el = $("mp"), mi = $("mini"), f = Q[qi]; if (!f) { el.classList.add("hide"); mi.classList.add("hide"); return; }
  const t = f.dur || AU.duration || 0, p = t ? Math.min(100, AU.currentTime / t * 100) : 0;
  if (tab === "audio") {
    mi.classList.add("hide"); el.classList.remove("hide");
    el.innerHTML = `<div class="row"><div class="ic" style="width:38px;height:38px;background:${KC.audio}33;color:${KC.audio}">${ic("music", 19)}</div><div class="f1"><b>${esc(f.name)}</b><small>${fmtT(AU.currentTime)} / ${fmtT(t)}</small></div><button data-a="mb">${ic("prev", 20)}</button><button class="pl" data-a="mt">${ic(playing ? "pause" : "play", 19)}</button><button data-a="mn">${ic("next", 20)}</button></div><div class="pg"><div style="width:${p}%"></div></div>`;
  } else {
    el.classList.add("hide"); mi.classList.remove("hide"); mi.className = "mini" + (playing ? "" : " paused"); mi.dataset.a = "tab:audio";
    mi.innerHTML = `<div class="row"><div class="tile">${ic("music", 17)}</div><div class="f1"><b>${esc(f.name)}</b><small>${fmtT(AU.currentTime)} / ${fmtT(t)}</small></div><div class="eq"><i></i><i></i><i></i></div><button class="pl2" data-a="mt">${ic(playing ? "pause" : "play", 16)}</button></div><div class="ln"><div style="width:${p}%"></div></div>`;
  }
}

/* ---------- views ---------- */
const emp = (i, t, s, b) => `<div class="emp"><div class="ic"${SC[i] ? ` style="color:${SC[i]};background:${SC[i]}33"` : ""}>${ic(i, 32)}</div><b>${t}</b>${s}${b ? `<button class="bt p" data-a="up" style="margin-top:4px">${ic("up", 18)}${b}</button>` : ""}</div>`;
const srch = (ph) => `<div class="row"><input class="sb f1" id="q" placeholder="${ph}" value="${esc(q)}"></div>`;
const seg = (it, cur, a) => `<div class="seg">${it.map(([k, i, l]) => `<button class="${k === cur ? "on" : ""}" data-a="${a}:${k}">${SC[i] ? `<i style="display:block;color:${SC[i]}">${ic(i, 20)}</i>` : ic(i, 20)}${l}</button>`).join("")}</div>`;
const rowF = (f) => `<div class="r" data-a="op:${f.id}"><span class="fi" style="${FS(f.kind)}">${ic(KI[f.kind], 24)}</span><div class="n f1"><b>${esc(f.name)}</b><small>${fmt(f.size)}${f.folder ? " · " + esc(f.folder) : ""}</small></div><button class="ib fv${f.fav ? " on" : ""}" data-a="fv:${f.id}">${ic("star", 18)}</button><button class="ib" data-a="sh:${f.id}">${ic("share", 18)}</button><button class="ib" data-a="dl:${f.id}">${ic("down", 18)}</button><button class="ib" data-a="rm:${f.id}">${ic("trash", 18)}</button></div>`;
const hit = (f) => f.name.toLowerCase().includes(q.toLowerCase());

function homeV() {
  const favs = files.filter((f) => f.fav);
  const ks = ["photo", "video", "doc", "audio"], tot = {}, cnt = {}; ks.forEach((k) => { tot[k] = 0; cnt[k] = 0; }); files.forEach((f) => { tot[f.kind] += f.size; cnt[f.kind]++; });
  const sum = ks.reduce((a, k) => a + tot[k], 0), C = 163.4; let off = 0, arcs = "";
  ks.forEach((k) => { const l = sum ? tot[k] / sum * C : 0; if (l > 0) { arcs += `<circle cx="32" cy="32" r="26" fill="none" stroke="${KC[k]}" stroke-width="10" stroke-dasharray="${Math.max(l - (l < C - 1 ? 3 : 0), 1)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 32 32)"/>`; off += l; } });
  const big = sum >= 1e9 ? [(sum / 1e9).toFixed(1), "GB"] : [(sum / 1e6).toFixed(0), "MB"], h = new Date().getHours();
  return `<div class="row sp hd"><div><small>${h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"}</small><b>My Drive</b></div><button class="av" data-a="tab:profile">${esc(me.i)}</button></div>
  <div class="sc"><div class="ring"><svg width="100" height="100" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="#e4ecfb" stroke-width="10"/>${arcs}</svg><div>${big[0]}<small>${big[1]}</small></div></div>
  <div class="lg">${ks.map((k) => `<div><span style="color:${KC[k]};background:${KC[k]}33;width:26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex:none">${ic(KI[k], 17)}</span><span>${KN[k]}</span><em>${fmt(tot[k])}</em></div>`).join("")}</div></div>
  <div class="qa"><button data-a="up"><i style="color:${QC.up}">${ic("up", 22)}</i>Upload</button><button data-a="nf"><i style="color:${QC.nf}">${ic("fplus", 22)}</i>Folder</button><button data-a="sw"><i style="color:${QC.sw}">${ic("share", 22)}</i>Share</button><button data-a="sr"><i style="color:${QC.sr}">${ic("search", 22)}</i>Search</button></div>
  <div class="tl">${[["tab:photos", "photo", "Photos", cnt.photo, "photo"], ["cat:video", "video", "Videos", cnt.video, "video"], ["cat:doc", "doc", "Docs", cnt.doc, "doc"], ["tab:audio", "music", "Audio", cnt.audio, "audio"]].map(([a, i, n, c, k]) => `<button data-a="${a}" style="background:${KC[k]}2e"><span style="color:${KC[k]};display:flex;margin-bottom:3px">${ic(i, 22)}</span><b>${n}</b><small>${c}</small></button>`).join("")}</div>
  ${favs.length ? `<div class="row sp"><span class="lb2" style="color:#0f172a">Favourites</span><button class="lnk" data-a="fva">See all</button></div><div class="shelf">${favs.slice(0, 12).map((f) => `<button class="ft" data-a="op:${f.id}"><span class="fi" style="${FS(f.kind)}">${ic(KI[f.kind], 22)}</span><b>${esc(f.name)}</b><small>${fmt(f.size)}</small></button>`).join("")}</div>` : ""}
  ${files.length ? `<div class="lb2" style="color:#0f172a">Recent</div><div class="cd">${files.slice(0, 5).map(rowF).join("")}</div>` : ""}`;
}
function filesV() {
  const l = files.filter((f) => (!folder || f.folder === folder) && (!cat || f.kind === cat) && (!favOnly || f.fav) && hit(f));
  return srch("Search in My Drive") + seg([["", "grid", "All"], ["photo", "photo", "Photos"], ["video", "video", "Videos"], ["doc", "doc", "Docs"], ["audio", "music", "Audio"]], cat, "cat") +
    `<div class="ch"><button class="fvc ${favOnly ? "on" : ""}" data-a="fvt">${ic("star", 15)}Favourites<em>${files.filter((f) => f.fav).length}</em></button><button class="${folder ? "" : "on"}" data-a="fo:~">All folders</button>${folders().map((n) => `<button class="${n === folder ? "on" : ""}" data-a="fo:${esc(n)}"><i style="display:flex;color:${fcol(n)}">${ic("folder", 15)}</i>${esc(n)}</button>`).join("")}${folder ? `<button data-a="fed:${esc(folder)}">${ic("pencil", 14)}Edit</button>` : ""}</div>` +
    (l.length ? `<div class="cd">${l.map(rowF).join("")}</div>` : (favOnly ? emp("star", "No favourites here", "Tap the star on any file to add it. Try another filter too.") : emp("folder", "No files yet", "Upload your first file and it will be saved in your Telegram.", "Upload files")));
}
function photosV() {
  const all = files.filter((f) => f.kind === "photo" || f.kind === "video"), als = folders().filter((n) => all.some((f) => f.folder === n) || ex.has(n));
  let h = srch("Search photos") + seg([["all", "grid", "All"], ["photo", "photo", "Photos"], ["video", "video", "Videos"], ["album", "folder", "Albums"]], pSeg, "ps") +
    `<div class="row sp"><span class="lb2">Albums</span><span class="row">${album ? `<button class="plus" data-a="fed:${esc(album)}">${ic("pencil", 15)}</button>` : ""}<button class="plus" data-a="nal">${ic("plus", 17)}</button></span></div>` +
    (als.length ? `<div class="g2">${als.map((n) => `<button class="alc ${n === album ? "on" : ""}${fc[n] ? " cc" : ""}" ${fc[n] ? `style="background:${fc[n]}"` : `style="--fc:${fcol(n)}"`} data-a="al:${esc(n)}">${ic("folder", 22)}<span><b>${esc(n)}</b><small>${all.filter((f) => f.folder === n).length} items</small></span></button>`).join("")}</div>` : "");
  if (pSeg === "album") return h;
  const l = all.filter((f) => (pSeg === "all" || f.kind === pSeg) && (!album || f.folder === album) && hit(f));
  if (!l.length) return h + emp("photo", "No photos yet", "Photos and videos will show up here.");
  let last = ""; l.forEach((f, i) => { const d = dlabel(f.date); if (d !== last) { if (i) h += "</div>"; h += `<div class="gh">${d}</div><div class="g">`; last = d; }
    h += `<button class="${sel.has(f.id) ? "sel" : ""}" data-a="ph:${f.id}" data-t="${f.id}" style="background-color:${KC[f.kind]}33;color:${KC[f.kind]}"><i class="pi">${ic(KI[f.kind], 26)}</i>${f.kind === "video" ? `<span class="bd">${f.dur ? fmtT(f.dur) : "video"}</span>` : ""}${sel.has(f.id) ? `<span class="ck">${ic("check", 13)}</span>` : ""}</button>`; });
  h += "</div>";
  if (sel.size) h += `<div class="selb"><span>${sel.size} selected</span><span><button data-a="ssh">${ic("share", 19)}</button><button data-a="sdl">${ic("down", 19)}</button><button data-a="sab">${ic("fplus", 19)}</button><button data-a="srm">${ic("trash", 19)}</button><button data-a="scl">${ic("x", 19)}</button></span></div>`;
  return h;
}
const trackRow = (f) => { const on = Q[qi] && Q[qi].id === f.id; return `<div class="r" data-a="pp:${f.id}"><div class="ic ${on ? "on" : ""}"${on ? "" : ` style="color:${KC.audio};background:${KC.audio}33"`}>${ic(on && playing ? "pause" : /voice/i.test(f.name) ? "mic" : "music", 21)}</div><div class="n f1"><b ${on ? 'class="bl"' : ""}>${esc(f.name)}</b><small>${f.dur ? fmtT(f.dur) + " · " : ""}${fmt(f.size)}</small></div><button class="ib fv${f.fav ? " on" : ""}" data-a="fv:${f.id}">${ic("star", 18)}</button><button class="ib" data-a="pm:${f.id}">${ic("dots", 19)}</button></div>`; };
const trackList = () => files.filter((f) => f.kind === "audio" && hit(f) && (!curPl || aSeg !== "pls" || f.pls.includes(curPl)));
function audioV() {
  let h = srch("Search audio") + `<div class="seg2"><button class="${aSeg === "tracks" ? "on" : ""}" data-a="as:tracks">Tracks</button><button class="${aSeg === "pls" ? "on" : ""}" data-a="as:pls">Playlists</button></div>`;
  if (aSeg === "pls" && !curPl) { const ns = plNames();
    return h + `<div class="row sp"><span class="lb2">${ns.length} playlist${ns.length === 1 ? "" : "s"}</span><button class="plus" data-a="npl">${ic("plus", 17)}</button></div>` +
      (ns.length ? `<div class="g2">${ns.map((n) => `<button class="plc" style="--pc:${KC.audio}" data-a="pl:${esc(n)}"><i style="background:${KC.audio}33">${ic(plIcon(n), 21)}</i><b style="font-size:14px;font-weight:500">${esc(n)}</b><small>${files.filter((f) => f.pls.includes(n)).length} tracks</small></button>`).join("")}</div>` : emp("list", "No playlists yet", "Tap + to create your first playlist.")); }
  const l = trackList(), sz = fmt(l.reduce((a, f) => a + f.size, 0));
  if (aSeg === "pls") h += `<div class="row"><button class="bk" data-a="plb">${ic("back", 19)}</button><div class="f1"><div class="t18">${esc(curPl)}</div><small>${l.length} tracks · ${sz}</small></div></div><div class="row"><button class="bt p f1" data-a="pa">${ic("play", 16)}Play all</button><button class="bt f1" data-a="shuf">${ic("shuf", 16)}Shuffle</button></div>`;
  else h += `<div class="row sp"><div><b style="font-size:14px">${l.length} tracks</b><br><small>${sz}</small></div><div class="row"><button class="bk" data-a="shuf">${ic("shuf", 18)}</button><button class="bt d" data-a="pa" style="padding:10px 16px">${ic("play", 16)}Play all</button></div></div>`;
  return h + (l.length ? `<div class="cd">${l.map(trackRow).join("")}</div>` : emp("music", "No audio yet", "Songs and voice notes will show up here."));
}
function profileV() {
  const tot = files.reduce((a, f) => a + f.size, 0), r = (i, t, s) => `<div class="pr">${ic(i, 22)}<div><b>${t}</b><small>${s}</small></div><span class="cv">${ic("chev", 18)}</span></div>`;
  return `<div class="row"><button class="bk" data-a="tab:home">${ic("back", 19)}</button><div class="t16">Profile</div></div><div class="pc"><div class="av2">${esc(me.i)}</div><div><b>${esc(me.n)}</b><small>${esc(me.p)}</small></div></div>
  <div class="cd">${r("cloud", "Storage", `${fmt(tot)} used · ${files.length} files`)}<div class="pr">${ic("gauge", 22)}<div><b>Speed test</b><small>Find the fastest way for your network</small></div><button class="bt p" style="margin-left:auto;padding:6px 14px;font-size:13px" data-a="spd">Run</button></div>${r("info", "Diagnose", "Find where the time goes").replace('<div class="pr">', '<div class="pr" data-a="dg">')}${r("lock", "Private vault", "Encrypted with your own password").replace('<div class="pr">', '<div class="pr" data-a="vault">')}${ip ? r("down", "Install app", "Add My Drive to your Home screen").replace('<div class="pr">', '<div class="pr" data-a="inst">') : ""}${r("trash", "Trash", trash.length + " files").replace('<div class="pr">', '<div class="pr" data-a="trash">')}${r("lock", "Privacy", "Your files stay in your own Telegram account")}${r("info", "About My Drive", "Version 1.1 (colours)")}</div><button class="lo" data-a="lo">${ic("out", 22)}Log out</button>`;
}
let ip = null; addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ip = e; if (tab === "profile") render(true); });
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch((e) => console.warn("sw failed", e)));
const cache = new Map();
const idb = new Promise((res) => { try { const r = indexedDB.open("md-cache", 1); r.onupgradeneeded = () => { r.result.createObjectStore("t"); r.result.createObjectStore("f"); }; r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch (e) { res(null); } });
const idbGet = async (st, k) => { const d = await idb; if (!d) return null; return new Promise((res) => { try { const q = d.transaction(st).objectStore(st).get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch (e) { res(null); } }); };
const idbPut = async (st, k, v) => { const d = await idb; if (!d) return; return new Promise((res) => { try { const tx = d.transaction(st, "readwrite"); tx.objectStore(st).put(v, k); tx.oncomplete = tx.onerror = tx.onabort = () => res(); } catch (e) { res(); } }); };
const idbClear = async () => { const d = await idb; if (!d) return; try { const tx = d.transaction(["t", "f"], "readwrite"); tx.objectStore("t").clear(); tx.objectStore("f").clear(); } catch (e) {} };
async function idbTrim() { const d = await idb; if (!d) return; try { const tx = d.transaction("f", "readwrite"), st = tx.objectStore("f"), all = [];
  st.openCursor().onsuccess = (e) => { const c = e.target.result; if (c) { all.push({ k: c.key, t: c.value.t, n: c.value.n }); c.continue(); } else { let tot = all.reduce((x, y) => x + y.n, 0); all.sort((x, y) => x.t - y.t); for (const x of all) { if (tot <= 300e6) break; st.delete(x.k); tot -= x.n; } } }; } catch (e) {} }
async function getThumb(f) {
  let u = cache.get(f.id); if (u) return u;
  const sb = await idbGet("t", f.id); if (sb) { u = URL.createObjectURL(sb); cache.set(f.id, u); return u; }
  f = await ready(f); if (!f.msg) return null;
  const m = f.msg.media, all = (m && m.document && m.document.thumbs) || (m && m.photo && m.photo.sizes) || [];
  const cand = all.map((x, i) => ({ i, w: x.w || 0, t: x.className })).filter((x) => x.w && x.t === "PhotoSize").sort((x, y) => y.w - x.w);
  const pick = cand.find((x) => x.w <= 400) || cand[0];
  let b = null;
  if (pick) { try { b = await client.downloadMedia(f.msg, { thumb: pick.i }); } catch (e) { console.warn("thumb size", e); } }
  if (!b || !b.length) b = await client.downloadMedia(f.msg, { thumb: 0 });
  if (!b || !b.length) return null;
  const bl = new Blob([b], { type: "image/jpeg" }); idbPut("t", f.id, bl);
  u = URL.createObjectURL(bl); cache.set(f.id, u); return u;
}
async function thumb(btn) {
  const f = byId(btn.dataset.t); if (!f) return;
  try { const u = await getThumb(f); if (!u) return;
    btn.style.backgroundImage = `url(${u})`; const i = btn.querySelector(".pi"); if (i) i.remove(); } catch (e) { console.warn("thumb fail", e); btn.insertAdjacentHTML("beforeend", `<small style="position:absolute;left:4px;right:4px;bottom:24px;font-size:9px;line-height:1.1;color:#b91c1c;word-break:break-all">${esc(String((e && e.message) || e).slice(0, 70))}</small>`); }
}
function render(keep) {
  $("nav").innerHTML = '<div class="np">' + [["home", "home", "Home"], ["files", "folder", "Files"], ["photos", "photo", "Photos"], ["audio", "music", "Audio"]].map((t) => `<button data-a="tab:${t[0]}" class="nt${tab === t[0] ? " on" : ""}">${ic(t[1], 19)}${t[2]}</button>`).join("") + '</div><div class="nh"><div class="nr"><button class="nf" data-a="up" aria-label="Upload">' + ic("plus", 22) + '</button></div></div>';
  $("v").innerHTML = first && !files.length && tab !== "profile" ? skelV() : { home: homeV, files: filesV, photos: photosV, audio: audioV, profile: profileV }[tab]();
  if (tab === "photos") { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); thumb(e.target); } })); document.querySelectorAll(".g button").forEach((b) => io.observe(b)); }
  if (keep) { const i = $("q"); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  drawMP();
}

/* ---------- cache, skeleton, speed test ---------- */
let first = true, stRun = 0;
const ckey = () => "fc1_" + (me.id || "");
const saveCache = () => { try { localStorage.setItem(ckey(), JSON.stringify(files.map((f) => ({ id: f.id, name: f.name, size: f.size, mime: f.mime, d: +f.date, dur: f.dur, folder: f.folder, pls: f.pls, kind: f.kind, fav: f.fav, cn: f.cn })))); } catch (e) {} };
const loadCache = () => { try { const a = JSON.parse(localStorage.getItem(ckey()) || "null"); if (!a) return false; files = a.map((x) => ({ ...x, date: new Date(x.d), msg: null })); first = false; return true; } catch (e) { return false; } };
const ready = async (f) => { if (f.msg) return f;
  try { const [m] = await client.getMessages("me", { ids: [f.id] }); if (m && m.document) { f.msg = m; const g = byId(f.id); if (g) g.msg = m; return f; } } catch (e) { console.warn("fetch message failed", e); }
  await loadP; return byId(f.id) || f; };
const sbx = (w, h, r) => `<div class="sk" style="height:${h}px;${w ? "width:" + w + ";" : ""}border-radius:${r || 10}px"></div>`;
const skRows = (n) => `<div class="cd">${Array.from({ length: n }, () => `<div class="r"><div class="sk" style="width:24px;height:24px;border-radius:6px"></div><div class="f1" style="display:flex;flex-direction:column;gap:6px">${sbx("60%", 12)}${sbx("30%", 10)}</div></div>`).join("")}</div>`;
function skelV() {
  if (tab === "home") return `<div class="row sp"><div style="display:flex;flex-direction:column;gap:6px">${sbx("90px", 12)}${sbx("120px", 20)}</div>${sbx("38px", 38, 19)}</div><div class="sc"><div class="sk" style="width:100px;height:100px;border-radius:50%;flex:none"></div><div class="lg" style="display:flex;flex-direction:column;gap:14px">${[90, 75, 85, 65].map((w) => sbx(w + "%", 14)).join("")}</div></div><div class="tl">${[0, 1, 2, 3].map(() => sbx("", 84, 18)).join("")}</div>${skRows(2)}`;
  if (tab === "photos") return `${sbx("", 44, 14)}${sbx("", 56, 16)}<div class="g">${Array.from({ length: 12 }, () => '<div class="sk" style="aspect-ratio:1;border-radius:10px"></div>').join("")}</div>`;
  return `${sbx("", 44, 14)}${sbx("", 56, 16)}${skRows(6)}`;
}
const PP = 512 * 1024, SPM = [["Standard", 1], ["Parallel", 8], ["Fast", 16], ["Max", 32]];
const rid = () => bigInt.randBetween("-9223372036854775808", "9223372036854775807");
let lastErr = "";
async function timed(run, ms) { lastErr = ""; const st = { b: 0, stop: false }, t0 = Date.now(), p = run(st).catch((e) => { lastErr = String((e && (e.errorMessage || e.message)) || e).slice(0, 80); console.warn("speed test error", e); }); await Promise.race([p, new Promise((r) => setTimeout(r, ms))]); st.stop = true; const s = (Date.now() - t0) / 1000; return st.b ? st.b / 1048576 / s : null; }
async function upRun(st, c) {
  const cs = await conns(), id = rid(), src = new Uint8Array(PP).map((_, i) => (i * 31 + 7) & 255), n = 400; let k = 0;
  const w = async (j) => { const cl = cs[j % cs.length]; while (!st.stop) { const i = k++; if (i >= n) return; await cl.invoke(new Api.upload.SaveBigFilePart({ fileId: id, filePart: i, fileTotalParts: n, bytes: Buffer.from(src) })); st.b += PP; } };
  await Promise.all(Array.from({ length: c }, (_, j) => w(j)));
}
async function downRun(st, c, f) {
  const d = f.msg.media.document, fdc = d.dcId, loc = new Api.InputDocumentFileLocation({ id: d.id, accessHash: d.accessHash, fileReference: d.fileReference, thumbSize: "" }), n = Math.floor(Number(d.size) / PP); let k = 0;
  await warmLanes(fdc); const ls = laneMap.get(fdc) || []; if (!ls.length) throw new Error("no connection to DC" + fdc);
  const w = async (j) => { const l = ls[j % ls.length]; while (!st.stop) { const i = k++; if (i >= n) return; const r = await l.c.invoke(new Api.upload.GetFile({ location: loc, offset: bigInt(i * PP), limit: PP }), l.dd); if (!r.bytes) throw new Error("redirect"); st.b += r.bytes.length; } };
  await Promise.all(Array.from({ length: c }, (_, j) => w(j)));
}
/* ---------- Diagnose: shows where the time goes (screenshot it) ---------- */
async function runDiag() {
  const out = [], show = () => { const e = $("dgo"); if (e) e.textContent = out.join("\n"); }, log = (t) => { out.push(t); show(); };
  modal(`<div class="row sp"><div><div class="t16">Diagnose</div><small>Wait until it says DONE, then screenshot</small></div><button class="ib" data-a="cm">${ic("x", 20)}</button></div><pre id="dgo" style="white-space:pre-wrap;word-break:break-word;font:12px/1.55 monospace;margin:10px 0 0"></pre>`);
  let last = performance.now(), maxLag = 0; const lagT = setInterval(() => { const n = performance.now(); maxLag = Math.max(maxLag, n - last - 50); last = n; }, 50);
  const mbs = (bytes, t0) => (bytes / 1048576 / ((performance.now() - t0) / 1000)).toFixed(2) + " MB/s";
  const stage = async (name, fn) => { maxLag = 0; try { const r = await fn(); log(`${name}: ${r}  [page froze up to ${Math.round(maxLag)} ms]`); } catch (e) { log(`${name}: FAILED (${errText(e)})`); } };
  const par = async (n, c, fn) => { let k = 0; await Promise.all(Array.from({ length: c }, async () => { for (;;) { const i = k++; if (i >= n) return; await fn(i); } })); };
  try {
    const ready = WK.list.filter((o) => o.ready && !o.dead).length;
    log(`workers: ${ready} ready of ${WK.list.length} started, cpu cores: ${navigator.hardwareConcurrency || "?"}`);
    log(`settings: pool=${POOL_N} parallel=${JSON.stringify(SP)} dc=${client.session.dcId}`);
    if (WK.errs.length) log("worker errors: " + WK.errs.join(" | "));
    const wsOpen = (host) => new Promise((rs) => { const t = performance.now(); let ws; try { ws = new WebSocket(`wss://${host}.web.telegram.org:443/apiws`, "binary"); } catch (e) { return rs("error"); } const to = setTimeout(() => { try { ws.close(); } catch (_) {} rs("no answer in 8 s"); }, 8000); ws.onopen = () => { clearTimeout(to); const dd = Math.round(performance.now() - t); try { ws.close(); } catch (_) {} rs("open in " + dd + " ms"); }; ws.onerror = () => { clearTimeout(to); rs("error"); }; });
    { const h = DCH[client.session.dcId - 1]; if (h) { log("chat host  " + h + ": " + (await wsOpen(h))); log("media host " + h + "-1: " + (await wsOpen(h + "-1"))); } }
    log("extra connections up: " + poolLive.length + " (" + poolLive.map((c) => (c._noMedia ? "normal" : "media")).join(", ") + ")");
    await stage("1 plain internet in this page", async () => { const c = new AbortController(), tm = setTimeout(() => c.abort(), 20000), t = performance.now(); const r = await fetch("https://speed.cloudflare.com/__down?bytes=15000000", { cache: "no-store", signal: c.signal }); const b = await r.arrayBuffer(); clearTimeout(tm); return mbs(b.byteLength, t); });
    await stage("2 phone JS decrypt speed", async () => { const IGE = IGEM.IGE; if (!IGE) throw new Error("not available"); const n = 2 * 1048576, d = new Uint8Array(n), k = new Uint8Array(32), v = new Uint8Array(32); for (let i = 0; i < n; i += 65536) crypto.getRandomValues(d.subarray(i, i + 65536)); crypto.getRandomValues(k); crypto.getRandomValues(v); const ige = new IGE(Buffer.from(k), Buffer.from(v)), t = performance.now(); ige.decryptIge(Buffer.from(d)); return mbs(n, t); });
    const f = files.find((x) => x.msg && x.size >= 3e6 && x.msg.media && x.msg.media.document && x.msg.media.document.dcId === client.session.dcId);
    if (!f) { log("3+ need a file of 3 MB or more in the drive to test Telegram transfers"); }
    else {
      const d = f.msg.media.document, fdc = d.dcId, loc = new Api.InputDocumentFileLocation({ id: d.id, accessHash: d.accessHash, fileReference: d.fileReference, thumbSize: "" });
      const mget = (i, lim) => withT(client.invoke(new Api.upload.GetFile({ location: loc, offset: bigInt(i * lim), limit: lim })), 30000, "part");
      const wget = async (i, lim) => { const r = await WKget(d, fdc, i * lim, lim); if (!r) throw new Error("no worker"); };
      const K = 128 * 1024, M = 512 * 1024;
      await stage("3 main thread, 1 part at a time (128KB)", async () => { const lat = [], t = performance.now(); for (let i = 0; i < 6; i++) { const a = performance.now(); await mget(i, K); lat.push(Math.round(performance.now() - a)); } return mbs(6 * K, t) + "  per-part ms: " + lat.join(" "); });
      await stage("4 main thread, 8 parts at once (128KB)", async () => { const t = performance.now(); await par(16, 8, (i) => mget(i, K)); return mbs(16 * K, t); });
      await stage("5 main thread, 4 parts at once (512KB)", async () => { const t = performance.now(); await par(8, 4, (i) => mget(i, M)); return mbs(8 * M, t); });
      for (let pi = 0; pi < Math.min(poolLive.length, 3); pi++) { const pc = poolLive[pi]; await stage(`3b extra connection ${pi + 1} (${pc._noMedia ? "normal" : "media"} host), 1 part at a time (128KB)`, async () => { const lat = [], t = performance.now(); for (let i = 0; i < 6; i++) { const a = performance.now(); await withT(pc.invoke(new Api.upload.GetFile({ location: loc, offset: bigInt(i * K), limit: K })), 30000, "part"); lat.push(Math.round(performance.now() - a)); } return mbs(6 * K, t) + "  per-part ms: " + lat.join(" "); }); }

      if (poolLive.length) {
        const maxOff = (lim) => Math.floor(Number(d.size) / lim) * lim;
        const rate = async (cs, per, lim, ms, tag) => { let k = 0, bytes = 0, stop = false, err = ""; const mo = maxOff(lim), t = performance.now();
          const wk = async (c) => { while (!stop) { const i = k++; try { const r = await withT(c.invoke(new Api.upload.GetFile({ location: loc, offset: bigInt(((tag * 24 + i) * lim) % mo), limit: lim })), 20000, "part"); if (!stop) bytes += r.bytes ? r.bytes.length : 0; } catch (e) { err = errText(e); await sleep(300); } } };
          const ps = []; cs.forEach((c) => { for (let j = 0; j < per; j++) ps.push(wk(c)); }); await sleep(ms); stop = true;
          return (bytes / 1048576 / ((performance.now() - t) / 1000)).toFixed(2) + " MB/s" + (err ? "  last error: " + err : ""); };
        const P = poolLive.slice(0, 8);
        await stage("S1 1 connection, 1 part at once (512KB), 6 s", () => rate(P.slice(0, 1), 1, M, 6000, 1));
        await stage("S2 1 connection, 4 parts at once (512KB), 6 s", () => rate(P.slice(0, 1), 4, M, 6000, 2));
        await stage(`S3 ${P.length} connections x 2 parts (512KB), 6 s`, () => rate(P, 2, M, 6000, 3));
        await stage(`S4 ${P.length} connections x 4 parts (512KB), 6 s`, () => rate(P, 4, M, 6000, 4));
        await stage(`S5 ${P.length} connections x 2 parts (1MB), 6 s`, () => rate(P, 2, 1048576, 6000, 5));
      }
      await stage("5b all extra connections together, 8 parts at once (128KB)", async () => { if (!poolLive.length) throw new Error("none connected"); const t = performance.now(); await par(16, 8, (i) => withT(poolLive[i % poolLive.length].invoke(new Api.upload.GetFile({ location: loc, offset: bigInt(i * K), limit: K })), 30000, "part")); return mbs(16 * K, t); });
    }
  } finally { clearInterval(lagT); log("DONE"); }
}

async function speedTest() {
  const R = SPM.map(() => ({ u: "Waiting", d: "Waiting" })), dl = files.find((x) => x.msg && x.size >= 12 * 1048576); let done = false;
  const num = (v) => typeof v === "number", mx = (k) => { let b = -1; R.forEach((r, i) => { if (num(r[k]) && (b < 0 || r[k] > R[b][k])) b = i; }); return b; };
  const cell = (v, best) => `<span style="text-align:right;font-size:13px;${best ? "font-weight:600;color:#1e3a8a" : "color:#475569"}">${num(v) ? v.toFixed(1) + " MB/s" : v}</span>`;
  const draw = () => { const el = $("stb"); if (!el) return;
    const bu = done ? mx("u") : -1, bd = done ? mx("d") : -1, sc = R.map((r) => (num(r.u) ? r.u : 0) + (num(r.d) ? r.d : 0)), bi = done ? sc.indexOf(Math.max(...sc)) : -1;
    el.innerHTML = SPM.map(([n], i) => { const b = i === bi && sc[i] > 0; return `<div style="display:grid;grid-template-columns:1fr 78px 78px;align-items:center;padding:10px;border-radius:14px;font-size:14px;${b ? "background:#e4ecfb;border:1.5px solid #2563eb" : "background:#f4f6f9;border:1.5px solid transparent"}"><span style="display:flex;align-items:center;gap:6px">${n}${b ? '<span style="background:#2563eb;color:#fff;font-size:10px;padding:1px 7px;border-radius:8px">Best</span>' : ""}</span>${cell(R[i].u, i === bu)}${cell(R[i].d, i === bd)}</div>`; }).join(""); };
  const msg = (t) => { const e = $("stm"); if (e) e.textContent = t; }, my = ++stRun;
  modal(`<div class="row sp"><div><div class="t16">Speed test</div><small>Nothing is saved to your Telegram</small></div><button class="ib" data-a="hx:${reg(() => { stRun++; closeM(); })}">${ic("x", 20)}</button></div><div style="display:grid;grid-template-columns:1fr 78px 78px;font-size:11px;color:#64748b;padding:0 10px"><span>Method</span><span style="text-align:right">Upload</span><span style="text-align:right">Download</span></div><div id="stb" style="display:flex;flex-direction:column;gap:8px"></div><div id="stm" style="font-size:13px;color:#334155;min-height:20px"></div><div class="row"><button class="bt f1" data-a="hx:${reg(() => { stRun++; closeM(); speedTest(); })}">Run again</button><button class="bt p f1" data-a="hx:${reg(() => { stRun++; closeM(); })}">Done</button></div>`);
  draw(); msg("Opening connections..."); await getPool(); const nc = (await conns()).length;
  if (dl) { msg("Opening connection to the file server..."); try { await warmLanes(dl.msg.media.document.dcId); } catch (e) { console.warn(e); } } /* set up before timing, so the first row is not slowed by connection setup */
  for (let i = 0; i < SPM.length; i++) {
    if (my !== stRun) return;
    R[i].u = "Testing..."; draw(); msg("Testing upload: " + SPM[i][0]);
    R[i].u = (await timed((st) => upRun(st, SPM[i][1]), 10000)); if (my !== stRun) return; if (R[i].u === null) { R[i].u = "Failed"; if (lastErr) msg("Upload: " + lastErr); } draw();
    if (dl) { R[i].d = "Testing..."; draw(); msg("Testing download: " + SPM[i][0]); R[i].d = (await timed((st) => downRun(st, SPM[i][1], dl), 10000)); if (my !== stRun) return; if (R[i].d === null) { R[i].d = "Failed"; if (lastErr) msg("Download: " + lastErr); } draw(); } else R[i].d = "-";
  }
  done = true; draw(); console.info("speed test connections:", nc);
  const bu = mx("u"), bd = mx("d"); if (bu >= 0) SP.u = SPM[bu][1]; if (bd >= 0) SP.d = SPM[bd][1]; localStorage.setItem("sp3", JSON.stringify(SP));
  const le = lastErr ? "  [last error: " + String(lastErr).slice(0, 120) + "]" : ""; const msg1 = (t) => msg(t + le); msg1(bu >= 0 && bd >= 0 ? (bu === bd ? `Using ${SPM[bu][0]} for uploads and downloads` : `Using ${SPM[bu][0]} for uploads and ${SPM[bd][0]} for downloads`) : bu >= 0 ? `Using ${SPM[bu][0]} for uploads. Keep a file over 12 MB in your drive to test downloads.` : "Test failed. Check your connection and try again.");
}

/* ---------- viewer ---------- */
const iC = new Map(), closeV = () => { cancelView(); document.querySelectorAll(".vw").forEach((e) => { e.querySelectorAll("video").forEach((v) => { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (x) {} }); if (e.classList.contains("vp") && e.dataset.u) { try { URL.revokeObjectURL(e.dataset.u); } catch (x) {} } e.remove(); }); };
function viewer(id) {
  const l = files.filter((f) => f.kind === "photo"); let i = l.findIndex((f) => f.id === Number(id)), x0 = 0; const el = document.createElement("div"); el.className = "vw lt"; document.body.append(el);
  const draw = async () => {
    cancelView(); const f = l[i];
    el.innerHTML = `<div class="row"><button class="vb" data-a="vc">${ic("back", 19)}</button><div class="f1"><b>${esc(f.name)}</b><small>${dlabel(f.date)} · ${fmt(f.size)}</small></div><span class="cnt">${i + 1} / ${l.length}</span><button class="vb" data-a="pm:${f.id}">${ic("dots", 20)}</button></div><div class="im" id="im"><span class="spn"></span></div><div class="vbar">${[["share", "Share", "sh"], ["down", "Download", "dl"], ["fplus", "Album", "ab"], ["trash", "Delete", "rm"]].map(([n, t, a]) => `<button data-a="${a}:${f.id}">${ic(n, 21)}${t}</button>`).join("")}</div>`;
    const ok = () => { const im = $("im"); return im && el.isConnected && l[i] === f ? im : null; };
    const showFull = async () => { try { let u = iC.get(f.id); if (!u && f.size < 30e6) { const bl = new Blob([await fileBuf(f, "v")], { type: f.mime || "image/jpeg" }); u = URL.createObjectURL(bl); iC.set(f.id, u); idbPut("f", f.id, { b: bl, t: Date.now(), n: bl.size }).then(idbTrim); }
      const im = ok(); if (im) im.innerHTML = u ? `<img src="${u}">` : "Preview not available, use Download"; } catch (e) { const im = ok(); if (im && !im.querySelector("img")) { im.innerHTML = `<button class="bt p" id="vretry" style="padding:8px 16px;font-size:13px">${/cancel/i.test(e && e.message) ? "Load full quality" : "Retry"} \u00b7 ${fmt(f.size)}</button>`; im.querySelector("#vretry").onclick = () => { im.innerHTML = '<span class="spn"></span>'; showFull(); }; } } };
    if (!iC.get(f.id)) { const r = await idbGet("f", f.id); if (r && r.b) iC.set(f.id, URL.createObjectURL(r.b)); }
    if (iC.get(f.id)) { showFull(); return; }
    const big = f.size > 1.5e6, btn = `<button class="bt p" id="vfull" style="position:absolute;bottom:14px;left:50%;transform:translateX(-50%);padding:8px 16px;font-size:13px;white-space:nowrap">Load full quality · ${fmt(f.size)}</button>`;
    if (!big) { showFull(); }
    getThumb(f).then((tu) => { const im = ok(); if (!im || iC.get(f.id)) return;
      if (tu) im.innerHTML = `<img src="${tu}">` + (big ? btn : ""); else if (big) im.innerHTML = btn;
      const bt = im.querySelector("#vfull"); if (bt) bt.onclick = () => { bt.remove(); const m = ok(); if (m && !m.querySelector("img")) m.innerHTML = '<span class="spn"></span>'; showFull(); }; }).catch(() => { const im = ok(); if (im && big && !iC.get(f.id)) { im.innerHTML = btn; im.querySelector("#vfull").onclick = () => { im.innerHTML = '<span class="spn"></span>'; showFull(); }; } });
  };
  el.ontouchstart = (e) => { x0 = e.touches[0].clientX; }; el.ontouchend = (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 70) { i = Math.max(0, Math.min(l.length - 1, i + (dx < 0 ? 1 : -1))); draw(); } };
  draw();
}
/* ---------- video: streaming player ---------- */
/* The <video> tag asks for byte ranges of /vs/<id>/<name>?s=<size>&t=<type>. The service worker (sw.js) catches those requests and asks THIS page for the bytes.
   The page then reads just those 512 KB parts from Telegram (fast media-host connections), so playback starts at once and seeking works. */
const isVid = (file) => /^video/.test(file.type || "") || /\.(mp4|m4v|mov|webm)$/i.test(file.name || "");
function videoInfo(file) {
  return new Promise((res) => {
    const v = document.createElement("video"), u = URL.createObjectURL(file); let done = false, tm = 0;
    const end = (r) => { if (done) return; done = true; clearTimeout(tm); try { v.removeAttribute("src"); v.load(); URL.revokeObjectURL(u); } catch (e) {} res(r); };
    tm = setTimeout(() => end(null), 8000);
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.onerror = () => end(null);
    let sk = false; const seek = () => { if (sk || !v.duration || !isFinite(v.duration)) return; sk = true; v.currentTime = Math.min(1, v.duration / 10); };
    v.onloadedmetadata = seek; v.onloadeddata = seek;
    v.onseeked = () => { try {
      const w0 = v.videoWidth, h0 = v.videoHeight, dur = v.duration || 0; if (!w0 || !h0) return end(null);
      const k = Math.min(1, 320 / Math.max(w0, h0)), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k)); c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      c.toBlob(async (b) => { let jpg = null; try { jpg = b ? new Uint8Array(await b.arrayBuffer()) : null; } catch (e) {} end({ dur, w: w0, h: h0, jpg }); }, "image/jpeg", 0.8);
    } catch (e) { end(null); } };
    v.src = u;
  });
}
const VCH = 512 * 1024, vPart = new Map(), vFly = new Map();
async function vsPart(f, i) { /* one 512 KB part of a file; small memory cache + one request per part at a time */
  const k = f.id + ":" + i;
  if (vPart.has(k)) { const c = vPart.get(k); vPart.delete(k); vPart.set(k, c); return c; }
  if (vFly.has(k)) return vFly.get(k);
  const p = (async () => {
    f = await ready(f); const d = f.msg && f.msg.media && f.msg.media.document; if (!d) throw new Error("File not found");
    const fdc = d.dcId, loc = new Api.InputDocumentFileLocation({ id: d.id, accessHash: d.accessHash, fileReference: d.fileReference, thumbSize: "" });
    const req = () => new Api.upload.GetFile({ location: loc, offset: bigInt(i * VCH), limit: VCH });
    const wp = warmLanes(fdc), lanes = laneMap.get(fdc); let wd = false; wp.finally(() => { wd = true; });
    const t0 = Date.now(); while (!lanes.length && !wd && Date.now() - t0 < 25000) await sleep(40);
    if (!lanes.length) { laneP.delete(fdc); laneMap.delete(fdc); throw new Error("no connection to DC" + fdc); }
    let r = await WKget(d, fdc, i * VCH, VCH);
    if (!r) {
      const pick = (ex) => { const LL = lanes.filter((x) => x.c !== client && x !== ex), L2 = LL.length ? LL : lanes.filter((x) => x !== ex); return (L2.length ? L2 : lanes).reduce((x, y) => ((y.n || 0) < (x.n || 0) ? y : x)); }; /* least busy connection */
      const run = (l, ms) => { l.n = (l.n || 0) + 1; return withT(l.c.invoke(req(), l.dd), ms, "video part").finally(() => { l.n--; }); };
      const l = pick(null);
      try { r = await run(l, 8000); } catch (e) { console.warn("slow/failed part", i, e); r = await run(pick(l), 40000); } /* a slow connection is abandoned after 8 s */
    }
    if (!r.bytes) throw new Error("redirect");
    const u = new Uint8Array(r.bytes.length); u.set(r.bytes); return u;
  })();
  vFly.set(k, p);
  try { const u = await p; vPart.set(k, u); while (vPart.size > 48) vPart.delete(vPart.keys().next().value); return u; } finally { vFly.delete(k); }
}
function vsStream(f, start, end, send, ctl) { /* sends the bytes part by part, in order, while up to W parts are being fetched in parallel */
  const a = Math.floor(start / VCH), b = Math.floor(end / VCH), n = Math.ceil(f.size / VCH), W = Math.max(4, Math.min(Number(SP.d) || 8, 12)), got = new Map(); let nx = a, em = a, dead = false;
  return new Promise((res, rej) => {
    const fin = (e) => { if (dead) return; dead = true; e ? rej(e) : res(); };
    const pump = () => { while (!dead && nx <= b && nx - em < W) { const i = nx++; vsPart(f, i).then((u) => { got.set(i, u); flush(); }, (e) => fin(e)); } };
    const flush = () => { if (dead) return; if (ctl.cx) return fin();
      while (got.has(em)) { const u = got.get(em); got.delete(em); const s0 = em === a ? start - a * VCH : 0, e0 = em === b ? end - b * VCH + 1 : u.length; send(u.slice(s0, e0)); em++; }
      if (em > b) { for (let j = 1; j <= 4; j++) if (b + j < n) vsPart(f, b + j).catch(() => {}); return fin(); } /* read ahead for the next request */
      pump(); };
    pump();
  });
}
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", async (ev) => {
  const m = ev.data; if (!m || m.t !== "vs" || !ev.ports[0]) return; const port = ev.ports[0], ctl = { cx: false };
  port.onmessage = (x) => { if (x.data && x.data.cx) ctl.cx = true; };
  try { const f = byId(m.id) || trash.find((x) => x.id === m.id); if (!f) throw new Error("File not found"); await vsStream(f, m.start, m.end, (u) => port.postMessage({ buf: u.buffer }, [u.buffer]), ctl); if (!ctl.cx) port.postMessage({ done: 1 }); }
  catch (e) { port.postMessage({ err: errText(e) }); }
});
function videoViewer(id) {
  const f = byId(id); if (!f) return; closeV(); if (typeof AU !== "undefined" && !AU.paused) AU.pause();
  const el = document.createElement("div"); el.className = "vw vp"; document.body.append(el);
  const mime = /quicktime/i.test(f.mime || "") ? "video/mp4" : (f.mime || "video/mp4");
  el.innerHTML = `<div class="row"><button class="vb" data-a="vc">${ic("back", 19)}</button><div class="f1"><b>${esc(f.name)}</b><small>${dlabel(f.date)} \u00b7 ${fmt(f.size)}${f.dur ? " \u00b7 " + fmtT(f.dur) : ""}</small></div><button class="vb" data-a="pm:${f.id}">${ic("dots", 20)}</button></div><div class="im vpl" id="vpl"><video id="vvid" controls playsinline preload="metadata"></video></div><div class="vbar">${[["share", "Share", "sh"], ["down", "Download", "dl"], ["fplus", "Album", "ab"], ["trash", "Delete", "rm"]].map(([n, t, a]) => `<button data-a="${a}:${f.id}">${ic(n, 21)}${t}</button>`).join("")}</div>`;
  ready(f).then((g) => { const d = g.msg && g.msg.media && g.msg.media.document; if (d) warmLanes(d.dcId); }).catch(() => {}); /* connect before the first byte is asked for */
  const v = el.querySelector("video"), box = el.querySelector("#vpl"); let mode = "", bad = false;
  const fail = (t) => { if (!el.isConnected) return; box.innerHTML = `<div class="pdx">${t}<br>Use Download to open it.</div>`; };
  const asBlob = async () => { mode = "blob"; try { const bl = new Blob([await fileBuf(f, "v")], { type: mime }); if (!el.isConnected) return; const u = URL.createObjectURL(bl); el.dataset.u = u; v.src = u; v.play().catch(() => {}); } catch (e) { if (el.isConnected && !/cancel/i.test((e && e.message) || "")) fail("Could not load this video."); } };
  v.onerror = () => { if (bad || !el.isConnected) return; const big = f.size > 100e6; if (mode === "stream" && !(v.error && v.error.code === 4 && big)) { asBlob(); return; } bad = true; fail(v.error && v.error.code === 4 ? "This video format can't be played in the browser." : "Could not play this video."); };
  getThumb(f).then((u) => { if (u && el.isConnected && !v.currentTime) v.poster = u; }).catch(() => {});
  if (navigator.serviceWorker && navigator.serviceWorker.controller) { mode = "stream"; v.src = `/vs/${f.id}/${encodeURIComponent(f.name)}?s=${f.size}&t=${encodeURIComponent(mime)}`; v.play().catch(() => {}); }
  else asBlob(); /* no service worker yet (first visit): load the whole file, then play */
}
/* ---------- pdf viewer ---------- */
P.zoom = "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-5-5 M11 8v6 M8 11h6";
const isPdf = (f) => /pdf/i.test(f.mime || "") || /\.pdf$/i.test(f.name || "");
let pdfLib;
const loadPdfLib = async () => { if (!pdfLib) { const [m, w] = await Promise.all([import("pdfjs-dist/build/pdf"), import("pdfjs-dist/build/pdf.worker.min.js?url")]); pdfLib = m; pdfLib.GlobalWorkerOptions.workerSrc = w.default; } return pdfLib; };
async function pdfViewer(id) {
  const f = byId(id); closeV();
  const el = document.createElement("div"); el.className = "vw lt pdv"; document.body.append(el);
  el.innerHTML = `<div class="row"><button class="vb" data-a="vc" aria-label="Close">${ic("back", 19)}</button><div class="f1"><b>${esc(f.name)}</b><small class="pdm">${fmt(f.size)}</small></div><button class="vb pdz" aria-label="Zoom">${ic("zoom", 20)}</button><button class="vb" data-a="dl:${f.id}" aria-label="Download">${ic("down", 20)}</button></div><div class="pdw"></div><div class="pdc" style="display:none"></div>`;
  const wrap = el.querySelector(".pdw"), cnt = el.querySelector(".pdc"), meta = el.querySelector(".pdm"), zb = el.querySelector(".pdz"), msg = (t) => { wrap.innerHTML = `<div class="pdx">${t}</div>`; };
  let doc = null; const mo = new MutationObserver(() => { if (!el.isConnected) { mo.disconnect(); try { doc && doc.destroy(); } catch (e) {} } }); mo.observe(document.body, { childList: true });
  try {
    if (f.size > 150e6) { msg("This PDF is too large to preview.<br>Use Download to open it."); return; }
    const lib = await loadPdfLib(); const buf = await fileBuf(f, "v"); if (!el.isConnected) return;
    doc = await lib.getDocument({ data: buf }).promise; if (!el.isConnected) { doc.destroy(); return; }
    const n = doc.numPages, dpr = Math.min(window.devicePixelRatio || 1, 2), ZL = [1, 1.5, 2, 3]; let zoom = 1, cur = 1;
    const p1 = await doc.getPage(1), v1 = p1.getViewport({ scale: 1 }), r0 = v1.height / v1.width;
    meta.textContent = `${n} page${n > 1 ? "s" : ""} · ${fmt(f.size)}`;
    const inner = document.createElement("div"); inner.className = "pdi"; wrap.replaceChildren(inner);
    const W = () => Math.max(200, (wrap.clientWidth - 24) * zoom), pages = [], vis = new Set();
    for (let i = 1; i <= n; i++) { const d = document.createElement("div"); d.className = "pdp"; pages.push({ d, i, r: r0, key: "", task: null }); inner.append(d); }
    const layout = () => { const w = W(); pages.forEach((p) => { p.d.style.width = w + "px"; p.d.style.height = w * p.r + "px"; }); };
    const render = async (p) => {
      const key = zoom + "|" + wrap.clientWidth; if (p.key === key) return; p.key = key;
      try {
        const pg = await doc.getPage(p.i), w = W(), v0 = pg.getViewport({ scale: 1 }), sc = w / v0.width, vp = pg.getViewport({ scale: sc * dpr });
        p.r = v0.height / v0.width; p.d.style.height = w * p.r + "px";
        const c = document.createElement("canvas"); c.width = vp.width; c.height = vp.height; c.style.width = w + "px"; c.style.height = w * p.r + "px";
        if (p.task) { try { p.task.cancel(); } catch (e) {} }
        p.task = pg.render({ canvasContext: c.getContext("2d"), viewport: vp }); await p.task.promise;
        if (p.key === key && vis.has(p)) p.d.replaceChildren(c);
      } catch (e) { if (!(e && e.name === "RenderingCancelledException")) p.key = ""; }
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { const p = pages[Number(e.target.dataset.i) - 1]; if (e.isIntersecting) { vis.add(p); render(p); } else { vis.delete(p); if (p.task) { try { p.task.cancel(); } catch (x) {} } p.key = ""; p.d.replaceChildren(); } }), { root: wrap, rootMargin: "80% 0px" });
    pages.forEach((p) => { p.d.dataset.i = p.i; io.observe(p.d); });
    layout();
    const upd = () => { const t = wrap.getBoundingClientRect().top + wrap.clientHeight / 3; let c = 1; for (const p of pages) { if (p.d.getBoundingClientRect().top <= t) c = p.i; else break; } cur = c; cnt.textContent = `${cur} / ${n}`; };
    cnt.style.display = ""; upd(); let raf = 0; wrap.addEventListener("scroll", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(upd); }, { passive: true });
    const setZoom = (nz, mx, my) => {
      nz = Math.max(1, Math.min(4, nz)); if (Math.abs(nz - zoom) < 0.01) return;
      const k = nz / zoom, cx = wrap.scrollLeft + mx, cy = wrap.scrollTop + my; zoom = nz; layout();
      wrap.scrollLeft = cx * k - mx; wrap.scrollTop = cy * k - my;
      vis.forEach((p) => { p.key = ""; render(p); }); upd();
    };
    zb.onclick = () => { const i = ZL.findIndex((z) => Math.abs(z - zoom) < 0.05), nz = ZL[(i + 1) % ZL.length]; setZoom(nz, wrap.clientWidth / 2, wrap.clientHeight / 2); };
    let d0 = 0, z0 = 1, ox = 0, oy = 0, s = 1, mx = 0, my = 0;
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    wrap.addEventListener("touchstart", (e) => { if (e.touches.length === 2) { const r = wrap.getBoundingClientRect(); d0 = dist(e.touches); z0 = zoom; s = 1; mx = (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left; my = (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top; ox = wrap.scrollLeft + mx; oy = wrap.scrollTop + my; inner.style.transformOrigin = `${ox}px ${oy}px`; } }, { passive: true });
    wrap.addEventListener("touchmove", (e) => { if (e.touches.length === 2 && d0) { e.preventDefault(); s = Math.max(1 / z0, Math.min(4 / z0, dist(e.touches) / d0)); inner.style.transform = `scale(${s})`; } }, { passive: false });
    wrap.addEventListener("touchend", (e) => { if (d0 && e.touches.length < 2) { inner.style.transform = ""; inner.style.transformOrigin = ""; const nz = z0 * s; d0 = 0; s = 1; setZoom(nz, mx, my); } }, { passive: true });
  } catch (e) {
    if (!el.isConnected) return;
    console.warn("pdf view failed", e);
    msg(e && e.name === "PasswordException" ? "This PDF is password protected.<br>Use Download to open it." : "Preview not available.<br>Use Download to open it.");
  }
}
function details(id) {
  const f = byId(id), ext = (f.name.split(".").pop() || "file").toLowerCase(), el = document.createElement("div"); el.className = "vw lt";
  const kv = [["Type", ext === "pdf" ? "PDF document" : ext.toUpperCase() + " file"], ["Folder", f.folder || "None"], ["Added", f.date.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" }) + ", " + f.date.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })]];
  el.innerHTML = `<div class="row"><button class="vb" data-a="vc">${ic("back", 19)}</button><b class="f1 t16">Details</b></div><div class="dt"><div class="big" style="${TN(f.kind)}">${ic(KI[f.kind], 44)}</div><b class="t18" style="text-align:center;word-break:break-all">${esc(f.name)}</b><small>${fmt(f.size)}</small></div><div class="row"><button class="bt p f1" data-a="dl:${f.id}">${ic("down", 18)}Download</button><button class="bt f1" data-a="sh:${f.id}">${ic("share", 18)}Share</button></div><div class="row"><button class="bt f1" data-a="rnf:${f.id}">${ic("pencil", 18)}Rename</button></div><div class="cd">${kv.map((k) => `<div class="kv"><span>${k[0]}</span><span>${esc(k[1])}</span></div>`).join("")}</div><button class="del" data-a="rm:${f.id}">${ic("trash", 18)}Move to Trash</button>`;
  document.body.append(el);
}

/*VC-START*/
const te = (x) => new TextEncoder().encode(x), CS = 4 * 1048576, CE = CS + 28;
const aad = (i, c) => { const a = new Uint8Array(8), d = new DataView(a.buffer); d.setUint32(0, i); d.setUint32(4, c); return a; };
const enc64 = (u) => { let x = ""; for (const b of u) x += String.fromCharCode(b); return btoa(x).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const ub64 = (x) => { x = x.replace(/-/g, "+").replace(/_/g, "/"); while (x.length % 4) x += "="; return Uint8Array.from(atob(x), (c) => c.charCodeAt(0)); };
async function vKey(pw, salt, it) { const km = await crypto.subtle.importKey("raw", te(pw), "PBKDF2", false, ["deriveKey"]); return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: it, hash: "SHA-256" }, km, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); }
async function vEnc(key, data, ad) { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: ad }, key, data)), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return o; }
const vDec = (key, buf, ad) => crypto.subtle.decrypt({ name: "AES-GCM", iv: buf.subarray(0, 12), additionalData: ad }, key, buf.subarray(12));
async function vEncryptFile(key, file, prog) {
  const c = Math.max(1, Math.ceil(file.size / CS)), parts = [];
  for (let i = 0; i < c; i++) { parts.push(await vEnc(key, new Uint8Array(await file.slice(i * CS, (i + 1) * CS).arrayBuffer()), aad(i, c))); if (prog) prog((i + 1) / c); }
  const meta = enc64(await vEnc(key, te(JSON.stringify({ n: String(file.name).slice(0, 200), m: file.type || "", s: file.size, c })), te("meta")));
  return { file: new File(parts, "vault-" + enc64(crypto.getRandomValues(new Uint8Array(6))) + ".bin", { type: "application/octet-stream" }), vc: "\nv:" + meta };
}
async function vDecryptFile(key, buf, meta) {
  const c = meta.c, out = []; let o = 0;
  for (let i = 0; i < c; i++) { const end = i === c - 1 ? buf.length : o + CE; if (end > buf.length) throw new Error("file is incomplete"); out.push(new Uint8Array(await vDec(key, buf.subarray(o, end), aad(i, c)))); o = end; }
  if (o !== buf.length) throw new Error("size mismatch"); return new Blob(out, { type: meta.m || "application/octet-stream" });
}
/*VC-END*/
let vKeyObj = null, vCfg = null, vMeta = new Map(), vHide = 0, curV = null;
async function vGetCfg() {
  let ok = false, found = null;
  try { const ms = await client.getMessages("me", { search: "#mydrivevault", limit: 10 }); ok = true;
    const c = ms.filter((m) => (m.message || "").startsWith("#mydrivevault\n")).sort((a, b) => a.date - b.date)[0]; if (c) found = JSON.parse(c.message.split("\n").slice(1).join("\n")); } catch (e) { console.warn("vault cfg", e); }
  if (found) { localStorage.setItem("vcfg", JSON.stringify(found)); return { cfg: found, ok }; }
  try { const l = JSON.parse(localStorage.getItem("vcfg") || "null"); if (l) return { cfg: l, ok }; } catch (e) {}
  return { cfg: null, ok };
}
const vHead = `<div class="row"><button class="vb" data-a="vx">${ic("back", 19)}</button><b class="f1 t16">Private vault</b></div>`;
async function vaultView() {
  closeV(); const el = document.createElement("div"); el.className = "vw lt"; el.id = "vlt"; document.body.append(el);
  el.innerHTML = vHead + `<div class="emp"><span class="spn"></span></div>`;
  const r = await vGetCfg(); if (!$("vlt")) return; vCfg = r.cfg; vLockScreen(r.ok);
}
function vLockScreen(ok) {
  const el = $("vlt"); if (!el) return; const box = (h) => `<div class="cd" style="padding:16px;display:flex;flex-direction:column;gap:10px"><div style="color:#2563eb">${ic("lock", 28)}</div>${h}</div>`;
  if (vCfg) el.innerHTML = vHead + box(`<b>Enter vault password</b><input class="sb" id="vpw" type="password" autocomplete="off" placeholder="Password"><small id="vmsg" style="color:#b91c1c"></small><button class="bt p" data-a="vun">Unlock</button>`);
  else if (!ok) el.innerHTML = vHead + `<div class="emp"><b>Could not check for an existing vault</b><small>Check your connection and try again.</small><button class="bt p" data-a="vrt">Retry</button></div>`;
  else if (vault.length) el.innerHTML = vHead + `<div class="emp"><b>Vault settings not found</b><small>Encrypted files exist but the vault settings message is missing, so a new vault is blocked to protect them. Try again in a minute.</small><button class="bt p" data-a="vrt">Retry</button></div>`;
  else el.innerHTML = vHead + box(`<b>Create your vault</b><small>Files you add are encrypted on this device with your password before they reach Telegram. If you forget the password, nobody can recover them, including Telegram.</small><input class="sb" id="vpw" type="password" autocomplete="new-password" placeholder="Password (8+ characters)"><input class="sb" id="vpw2" type="password" autocomplete="new-password" placeholder="Repeat password"><small id="vmsg" style="color:#b91c1c"></small><button class="bt p" data-a="vcr">Create vault</button>`);
  el.querySelectorAll("input").forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") (vCfg ? vUnlock() : vCreate()); }));
}
async function vUnlock() {
  const pw = $("vpw").value, msg = $("vmsg"), b = document.querySelector('#vlt [data-a="vun"]'); if (!pw || !b) return; b.disabled = true; b.textContent = "Unlocking...";
  try { const key = await vKey(pw, ub64(vCfg.s), vCfg.i); await vDec(key, ub64(vCfg.c), te("verify")); vKeyObj = key; vOpenUI(); }
  catch (e) { b.disabled = false; b.textContent = "Unlock"; msg.textContent = "Wrong password"; }
}
async function vCreate() {
  const pw = $("vpw").value, pw2 = $("vpw2").value, msg = $("vmsg"), b = document.querySelector('#vlt [data-a="vcr"]');
  if (pw.length < 8) { msg.textContent = "Use at least 8 characters"; return; } if (pw !== pw2) { msg.textContent = "Passwords do not match"; return; }
  b.disabled = true; b.textContent = "Creating...";
  try { const salt = crypto.getRandomValues(new Uint8Array(16)), it = 600000, key = await vKey(pw, salt, it), cfg = { v: 1, s: enc64(salt), i: it, c: enc64(await vEnc(key, te("mydrive-vault-ok"), te("verify"))) };
    await client.sendMessage("me", { message: "#mydrivevault\n" + JSON.stringify(cfg) }); localStorage.setItem("vcfg", JSON.stringify(cfg)); vCfg = cfg; vKeyObj = key; vOpenUI(); }
  catch (e) { b.disabled = false; b.textContent = "Create vault"; msg.textContent = e.message || "Failed"; }
}
function vOpenUI() {
  const el = $("vlt"); if (!el) return;
  el.innerHTML = `<div class="row"><button class="vb" data-a="vx">${ic("back", 19)}</button><b class="f1 t16">Private vault</b><button class="bt p" data-a="vad" style="padding:8px 14px">${ic("up", 18)}Add</button></div><small style="color:#64748b">Locks when you leave, or after 1 minute in the background. Files up to 200 MB.</small><div id="vl"></div><input type="file" id="vfi" multiple hidden>`;
  $("vfi").onchange = (e) => { const fs = [...e.target.files]; e.target.value = ""; vAdd(fs); }; vaultList();
}
async function vaultList() {
  const box = $("vl"); if (!box || !vKeyObj) return;
  for (const f of vault) if (!vMeta.has(f.id)) { try { vMeta.set(f.id, JSON.parse(new TextDecoder().decode(await vDec(vKeyObj, ub64(f.vm), te("meta"))))); } catch (e) { vMeta.set(f.id, null); } }
  if (!$("vl")) return;
  box.innerHTML = vault.length ? `<div class="cd">${vault.map((f) => { const m = vMeta.get(f.id); return `<div class="r" data-a="vo:${f.id}"><span class="fi" style="${FS(m ? kind({ mime: m.m, name: m.n }) : "doc")}">${ic(m ? KI[kind({ mime: m.m, name: m.n })] : "doc", 24)}</span><div class="n f1"><b>${m ? esc(m.n) : "Unreadable file"}</b><small>${m ? fmt(m.s) + " \u00b7 " : ""}${dlabel(f.date)}</small></div><button class="ib" data-a="vd:${f.id}">${ic("trash", 18)}</button></div>`; }).join("")}</div>` : `<div class="emp"><b>Vault is empty</b><small>Tap Add to encrypt files.</small></div>`;
}
async function vAdd(fs) {
  const out = [];
  for (const f of fs) { if (f.size > 200e6) { status("Skipped " + f.name + " (over 200 MB)"); continue; }
    try { status("Encrypting " + f.name.slice(0, 24) + ": 0%"); out.push(await vEncryptFile(vKeyObj, f, (p) => status("Encrypting " + f.name.slice(0, 24) + ": " + Math.round(p * 100) + "%"))); } catch (e) { status(e.message); } }
  status(); if (out.length) enqueueV(out);
}
async function vOpen(id) {
  const f = vault.find((x) => x.id === id), m = vMeta.get(id); if (!f || !m || !vKeyObj) return;
  try { const blob = await vDecryptFile(vKeyObj, await fileBuf(f), m), u = URL.createObjectURL(blob), t = m.m || "", el = document.createElement("div"); el.className = "vw vv"; el.dataset.u = u; curV = { u, n: m.n };
    const media = /^image/.test(t) ? `<img src="${u}">` : /^video/.test(t) ? `<video src="${u}" controls playsinline style="max-width:100%;max-height:72vh;border-radius:14px"></video>` : /^audio/.test(t) ? `<audio src="${u}" controls></audio>` : `<div class="emp"><b>${esc(m.n)}</b><small>No preview. Save it to open.</small></div>`;
    el.innerHTML = `<div class="row"><button class="vb" data-a="vcv">${ic("back", 19)}</button><div class="f1"><b>${esc(m.n)}</b><small>${fmt(m.s)}</small></div></div><div class="im">${media}</div><div class="vbar"><button data-a="vsv">${ic("down", 21)}Save</button></div>`; document.body.append(el);
  } catch (e) { status("Could not open: " + e.message); }
}
function vCloseViewer() { document.querySelectorAll(".vv").forEach((e) => { try { URL.revokeObjectURL(e.dataset.u); } catch (x) {} e.remove(); }); curV = null; }
function vLock() { vCloseViewer(); vKeyObj = null; vMeta.clear(); const e = $("vlt"); if (e) e.remove(); }
document.addEventListener("visibilitychange", () => { if (document.hidden) vHide = Date.now(); else if (vKeyObj && Date.now() - vHide > 60000) vLock(); });
setInterval(() => { if (vKeyObj && !$("vlt")) vLock(); }, 5000);
/* ---------- actions ---------- */
let hold = 0, held = false;
const act = {
  tab: (x) => { tab = x; q = ""; if (x !== "photos") sel.clear(); render(); window.scrollTo(0, 0); }, up: () => $("fi").click(), cm: closeM, vc: closeV, lcx: () => { if (curLd) { curLd.cx = true; ldHide(curLd); } }, rl: () => location.reload(),
  hx: (x) => { const fn = H.get(Number(x)); if (fn) fn(); }, eye: () => { const i = $("pw"); i.type = i.type === "password" ? "text" : "password"; },
  nf: () => nameD("New folder", "", (n, c, col) => { setCol(n, col); ex.add(n); saveEx(); folder = n; tab = "files"; render(); status("New files will go into: " + n); }, true),
  rnf: (x) => { const f = byId(x); if (f) renameD(f); }, fv: (x) => toggleFav(Number(x)), fvt: () => { favOnly = !favOnly; render(); }, fva: () => { favOnly = true; cat = ""; folder = ""; q = ""; tab = "files"; render(); },
  cat: (x) => { cat = x; tab = "files"; render(); }, fed: (x) => editFolderD(x), fo: (x) => { folder = x === "~" ? "" : x; render(); },
  sr: () => { tab = "files"; render(); $("q").focus(); }, sw: () => { tab = "files"; render(); status("Tap the share icon on any file"); },
  op: (x) => { const f = byId(x); f.kind === "photo" ? viewer(x) : f.kind === "video" ? videoViewer(x) : f.kind === "audio" ? act.pp(x) : isPdf(f) ? pdfViewer(x) : details(x); },
  sh: (x) => shareSheet([byId(x)]), dl: (x) => download(byId(x)).catch((e) => status(e.message)), rm: (x) => delD([Number(x)]), ab: (x) => albumSheet([Number(x)]), pm: (x) => menu(byId(x)),
  ps: (x) => { pSeg = x; render(); }, al: (x) => { album = album === x ? "" : x; pSeg = "all"; render(); },
  nal: () => nameD("New album", sel.size ? `Add ${sel.size} selected item${sel.size > 1 ? "s" : ""} to this album` : "", (n, c, col) => { setCol(n, col); ex.add(n); saveEx(); c && sel.size ? toFolder([...sel], n) : render(); }, true),
  ph: (x) => { if (held) { held = false; return; } if (sel.size) { sel.has(Number(x)) ? sel.delete(Number(x)) : sel.add(Number(x)); render(); } else { const f = byId(x); f.kind === "photo" ? viewer(x) : f.kind === "video" ? videoViewer(x) : isPdf(f) ? pdfViewer(x) : details(x); } },
  ssh: () => shareSheet([...sel].map(byId)), sdl: () => [...sel].map(byId).forEach(download), sab: () => albumSheet([...sel]), srm: () => delD([...sel]), scl: () => { sel.clear(); render(); },
  as: (x) => { aSeg = x; curPl = ""; render(); }, pl: (x) => { curPl = x; render(); }, plb: () => { curPl = ""; render(); },
  npl: () => nameD("New playlist", "", (n) => { exP.add(n); saveEx(); render(); }),
  pp: (x) => { const l = trackList(); playQ(l, l.findIndex((f) => f.id === Number(x))); }, pa: () => { const l = trackList(); if (l.length) playQ(l, 0); },
  shuf: () => { const l = trackList().sort(() => Math.random() - .5); if (l.length) playQ(l, 0); },
  mt: () => { AU.paused ? AU.play() : AU.pause(); }, mn: () => nextT(1), mb: () => nextT(-1),
  uc: () => { clearTimeout(uT); uOpen = false; if (!uBusy) UQ = []; drawU(); }, ur: (x) => { UQ[x].st = "wait"; UQ[x].p = 0; drawU(); runU(); }, ux: (x) => { const it = UQ[x]; if (it.st === "wait") it.st = "cx"; else it.cx = true; drawU(); },
  dmin: () => { dMin = true; drawD(); }, dexp: () => { dMin = false; drawD(); }, dx: () => { clearTimeout(dAuto); DL = DL.filter((i) => i.st === "dn" || i.st === "pz"); drawD(); },
  dpz: (x) => { const it = DL.find((i) => i.id === Number(x)); if (it) { dlPause(it); drawD(); } },
  dxc: (x) => { const it = DL.find((i) => i.id === Number(x)); if (it && (it.st === "dn" || it.st === "pz")) dlCx(it); },
  dpa: () => { const go = !dAct(); DL.forEach((i) => { if ((go && i.st === "pz") || (!go && i.st === "dn")) dlPause(i); }); drawD(); },
  dxa: () => { DL.filter((i) => i.st === "dn" || i.st === "pz").forEach(dlCx); },
  drt: (x) => { const it = DL.find((i) => i.id === Number(x)); if (it) download(it.f); },
  umin: () => { uMin = true; drawU(); }, uexp: () => { uMin = false; drawU(); },
  spd: () => speedTest(), dg: () => runDiag(),
  vault: () => vaultView(), vx: () => vLock(), vrt: () => vaultView(), vun: () => vUnlock(), vcr: () => vCreate(), vad: () => { const i = $("vfi"); if (i) i.click(); },
  vo: (x) => vOpen(Number(x)), vcv: () => vCloseViewer(),
  vsv: () => { if (!curV) return; const a = document.createElement("a"); a.href = curV.u; a.download = curV.n; document.body.append(a); a.click(); a.remove(); },
  vd: (x) => confirmD("Delete forever?", "This removes the encrypted file from your Telegram account and cannot be undone.", "Delete forever", async () => { try { await client.deleteMessages("me", [Number(x)], { revoke: true }); } catch (e) { status(e.message); } await load(); }),
  inst: async () => { if (!ip) return; ip.prompt(); try { await ip.userChoice; } catch (e) {} ip = null; render(true); },
  trash: () => trashView(), trs: (x) => restoreIt([Number(x)]),
  trd: (x) => confirmD("Delete forever?", "This removes it from your Telegram account and cannot be undone.", "Delete forever", () => purgeIt([Number(x)])),
  tem: () => confirmD("Empty Trash?", "All files in Trash will be deleted from your Telegram account for good.", "Empty Trash", () => purgeIt(trash.map((f) => f.id))),
  lo: () => confirmD("Log out of My Drive?", "Your files stay safe in your Telegram account. You can log in again anytime with your phone number.", "Log out", async () => { try { await client.invoke(new Api.auth.LogOut()); } catch (e) {} await idbClear(); localStorage.removeItem("session"); localStorage.removeItem("dck"); localStorage.removeItem("meC"); location.reload(); }),
};
document.addEventListener("click", (e) => { const el = e.target.closest("[data-a]"); if (!el) return; const s = el.dataset.a, i = s.indexOf(":"), a = i < 0 ? s : s.slice(0, i), x = i < 0 ? "" : s.slice(i + 1); if (act[a]) act[a](x); });
document.addEventListener("input", (e) => {
  if (e.target.id === "q") { q = e.target.value; render(true); }
  if (e.target.classList.contains("cb") && e.target.value) { const n = e.target.nextElementSibling; if (n) n.focus(); }
});
document.addEventListener("keydown", (e) => {
  if (e.target.classList.contains("cb") && e.key === "Backspace" && !e.target.value && e.target.previousElementSibling) e.target.previousElementSibling.focus();
  if (e.key === "Enter" && $("go") && !$("login").classList.contains("hide")) $("go").click();
});
document.addEventListener("pointerdown", (e) => { const b = e.target.closest(".g button"); if (b) { hold = setTimeout(() => { held = true; const id = Number(b.dataset.t); sel.has(id) ? sel.delete(id) : sel.add(id); render(); }, 450); } });
["pointerup", "pointerleave", "pointercancel"].forEach((t) => document.addEventListener(t, () => clearTimeout(hold)));
const isTxt = (el) => el && el.matches && el.matches("input:not([type=file]):not([type=checkbox]):not([type=radio]),textarea");
document.addEventListener("focusin", (e) => { if (isTxt(e.target)) document.body.classList.add("kb"); });
document.addEventListener("focusout", () => setTimeout(() => { if (!isTxt(document.activeElement)) document.body.classList.remove("kb"); }, 150));
$("fi").onchange = (e) => { enqueue([...e.target.files]); e.target.value = ""; };

(async () => {
  { let mc = null; try { mc = JSON.parse(localStorage.getItem("meC") || "null"); } catch (e) {}
    if (localStorage.getItem("session") && mc && mc.id) { me = mc; if (loadCache()) { ["v", "nav"].forEach((i) => $(i).classList.remove("hide")); render(); bootDone(); qb = true; } } }
  bootStep("Connecting to Telegram", 12);
  connP = client.connect(); connP.catch(() => {});
  await connP;
  bootStep("Checking your account", 35);
  if (!(await client.checkAuthorization())) await login();
  wkStart();
  getPool().catch(() => {});
  bootStep("Opening your drive", 55);
  try { const m = await client.getMe(), n = [m.firstName, m.lastName].filter(Boolean).join(" ") || m.username || "User", p = String(m.phone || ""); me = { id: String(m.id), n, i: n[0].toUpperCase(), p: p ? `+${p.slice(0, 3)} ${p.slice(3, 7)} ••• ${p.slice(-3)}` : "" }; } catch (e) {}
  try { localStorage.setItem("meC", JSON.stringify(me)); } catch (e) {} getPool().catch(() => {}); bootStep("Fetching your files", 75); loadCache(); ["v", "nav"].forEach((i) => $(i).classList.remove("hide")); render(); bootDone();
  if (first) await load(); else load().catch((e) => status(e.message));
  try { client.addEventHandler((ev) => { const m = ev && ev.message; if (m && m.document) refreshSoon(); }, new NewMessage({})); } catch (e) { console.warn("no live updates", e); }
  setInterval(() => { if (!document.hidden) refreshNew(); }, 45000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshSoon(); });
})().catch((e) => { qb = false; bootStep("", 0); $("bt").textContent = "Error: " + e.message; $("boot").classList.add("err"); $("br").classList.remove("hide"); });
