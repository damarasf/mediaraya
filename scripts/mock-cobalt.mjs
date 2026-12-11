// Mesin cobalt tiruan untuk pengembangan lokal dan tes E2E. BUKAN untuk produksi.
// Jalankan: node scripts/mock-cobalt.mjs  (port 9100, atau MOCK_COBALT_PORT)
// Perilaku ditentukan kata di URL: picker, private, unsupported, slow, toolong.
import http from "node:http";

const port = Number(process.env.MOCK_COBALT_PORT || 9100);
const base = `http://localhost:${port}`;
const services = ["bilibili", "bsky", "dailymotion", "facebook", "instagram", "loom", "ok", "pinterest", "newgrounds", "reddit", "rutube", "snapchat", "soundcloud", "streamable", "tiktok", "tumblr", "twitch", "twitter", "vimeo", "vk", "youtube"];

const send = (res, status, body, headers = {}) => {
  res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": "*", ...headers });
  res.end(JSON.stringify(body));
};
const thumb = (n) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 160"><rect width="90" height="160" fill="hsl(${n * 70} 35% 55%)"/><text x="45" y="88" font-size="28" text-anchor="middle" fill="white" font-family="sans-serif">${n}</text></svg>`)}`;

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, base);
    if (req.method === "GET" && url.pathname === "/") {
      return send(res, 200, { cobalt: { version: "11.0-mock", url: `${base}/`, startTime: String(Date.now()), services }, git: {} });
    }
    if (req.method === "GET" && url.pathname === "/tunnel") {
      const name = url.searchParams.get("name") || "mediaraya-sample.txt";
      res.writeHead(200, {
        "content-type": "application/octet-stream",
        "content-disposition": `attachment; filename="${name}"`,
        "access-control-allow-origin": "*",
      });
      return res.end("Mediaraya mock file\n");
    }
    if (req.method === "POST" && url.pathname === "/") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return send(res, 400, { status: "error", error: { code: "error.api.invalid_body" } });
      }
      const target = String(body.url || "");
      if (target.includes("slow")) await new Promise((r) => setTimeout(r, 1500));
      if (target.includes("private")) return send(res, 400, { status: "error", error: { code: "error.api.content.video.private" } });
      if (target.includes("toolong")) return send(res, 400, { status: "error", error: { code: "error.api.content.too_long", context: { limit: 180 } } });
      if (target.includes("unsupported") || target.includes("example.org")) return send(res, 400, { status: "error", error: { code: "error.api.service.unsupported" } });
      if (target.includes("picker")) {
        return send(res, 200, {
          status: "picker",
          audio: `${base}/tunnel?name=audio.mp3`,
          audioFilename: "audio.mp3",
          picker: [1, 2, 3, 4].map((n) => ({ type: n === 3 ? "video" : "photo", url: `${base}/tunnel?name=item-${n}.jpg`, thumb: thumb(n) })),
        });
      }
      const ext = body.downloadMode === "audio" ? (body.audioFormat === "best" ? "opus" : body.audioFormat || "mp3") : "mp4";
      const name = `Mediaraya sample (${body.videoQuality || "1080"}).${ext}`;
      return send(res, 200, { status: "tunnel", url: `${base}/tunnel?name=${encodeURIComponent(name)}`, filename: name });
    }
    send(res, 404, { status: "error", error: { code: "error.api.generic" } });
  })
  .listen(port, () => console.log(`mock cobalt listening on ${base}`));
