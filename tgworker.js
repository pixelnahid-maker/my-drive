/* One Telegram connection running in its OWN thread. All the heavy work (MTProto encryption / decryption) happens here,
   so several workers use several CPU cores instead of everything fighting for the single page thread. */
import "./wshim.js";
import { Buffer } from "buffer";
import bigInt from "big-integer";
import { TelegramClient, Api } from "telegram";
import { StringSession } from "telegram/sessions";

const DCH = ["pluto", "venus", "aurora", "vesta", "flora"];
let cl = null;
const timeout = (ms, what) => new Promise((_, rj) => setTimeout(() => rj(new Error(what + " timed out")), ms));

async function init(m) {
  for (const media of [true, false]) {
    const ses = new StringSession(m.session);
    if (media && DCH[ses.dcId - 1]) ses.setDC(ses.dcId, DCH[ses.dcId - 1] + "-1.web.telegram.org", 443);
    const x = new TelegramClient(ses, m.apiId, m.apiHash, { connectionRetries: 2, useWSS: true });
    x.setLogLevel("error");
    try { await Promise.race([x.connect(), timeout(12000, "connect")]); cl = x; return; }
    catch (e) { try { x.disconnect(); } catch (_) {} if (!media) throw e; }
  }
}

self.onmessage = async (ev) => {
  const m = ev.data;
  try {
    if (m.t === "init") { await init(m); self.postMessage({ t: "ready" }); return; }
    if (!cl) throw new Error("worker not connected");
    if (m.t === "get") {
      const loc = new Api.InputDocumentFileLocation({ id: bigInt(m.loc.id), accessHash: bigInt(m.loc.ah), fileReference: Buffer.from(m.loc.fr), thumbSize: "" });
      const r = await cl.invoke(new Api.upload.GetFile({ location: loc, offset: bigInt(m.off), limit: m.lim }));
      if (!r.bytes) throw new Error("redirect");
      const u = new Uint8Array(r.bytes.length); u.set(r.bytes);
      self.postMessage({ id: m.id, buf: u.buffer }, [u.buffer]);
    } else if (m.t === "put") {
      const bytes = Buffer.from(m.buf), fid = bigInt(m.fid);
      const req = m.big ? new Api.upload.SaveBigFilePart({ fileId: fid, filePart: m.part, fileTotalParts: m.total, bytes }) : new Api.upload.SaveFilePart({ fileId: fid, filePart: m.part, bytes });
      const ok = await cl.invoke(req);
      self.postMessage({ id: m.id, ok: !!ok });
    }
  } catch (e) {
    self.postMessage({ id: m.id, t: m.t === "init" ? "fail" : undefined, err: String((e && (e.errorMessage || e.message)) || e) });
  }
};
