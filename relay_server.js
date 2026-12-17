// Going Once on your own laptop: serves the site and relays the bids. No internet, no install.
//   node relay_server.js          then open the printed address on the hall screen
// It speaks the three ntfy calls js/relay.js uses (post, poll, sse). Bids live in memory only.
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8000;
const HOST = process.env.HOST || "0.0.0.0";
const KEEP_SECONDS = 12 * 3600;
const MAX_BODY = 4096;
const MAX_MESSAGES = 20000;
const MAX_TOPICS = 500;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".csv": "text/csv; charset=utf-8" };

const topics = new Map();
let count = 0;

function topicOf(name) {
  if (!topics.has(name)) {
    if (topics.size >= MAX_TOPICS) return null;
    topics.set(name, { messages: [], listeners: new Set(), touched: Date.now() });
  }
  return topics.get(name);
}

function post(topic, name, request, response) {
  const chunks = [];
  let size = 0;
  request.on("data", (chunk) => {
    size += chunk.length;
    if (size <= MAX_BODY) chunks.push(chunk);
  });
  request.on("end", () => {
    if (size > MAX_BODY) return response.writeHead(413).end();
    if (topic.messages.length >= MAX_MESSAGES) return response.writeHead(429).end();
    count += 1;
    // Ids count up, so an exact tie goes to the bid that reached the relay first.
    const message = { id: String(count).padStart(12, "0"), time: Math.floor(Date.now() / 1000), event: "message", topic: name, message: Buffer.concat(chunks).toString("utf8") };
    const line = JSON.stringify(message);
    topic.messages.push(line);
    topic.touched = Date.now();
    for (const listener of topic.listeners) listener.write("data: " + line + "\n\n");
    response.writeHead(200, { "Content-Type": "application/json" }).end(line);
  });
}

function listen(topic, request, response) {
  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  response.write(": listening\n\n");
  topic.listeners.add(response);
  request.on("close", () => topic.listeners.delete(response));
}

function serveFile(pathname, request, response) {
  const file = path.resolve(ROOT, "." + (pathname === "/" ? "/index.html" : pathname));
  const inside = path.relative(ROOT, file);
  const type = TYPES[path.extname(file)];
  if (!type || inside.startsWith("..") || path.isAbsolute(inside) || inside.split(path.sep).some((part) => part.startsWith("."))) return response.writeHead(404).end("Not found");
  fs.readFile(file, (error, data) => {
    if (error) return response.writeHead(404).end("Not found");
    if (inside === "index.html") data = Buffer.from(data.toString("utf8").replace('<script src="js/data.js">', '<script>window.OWN_RELAY = location.origin + "/goingonce-";</script>\n<script src="js/data.js">'));
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range || "");
    if (range && Number(range[1]) < data.length) {
      const from = Number(range[1]);
      const to = Math.min(range[2] ? Number(range[2]) : data.length - 1, data.length - 1);
      return response.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${from}-${to}/${data.length}`, "Accept-Ranges": "bytes" }).end(data.subarray(from, to + 1));
    }
    response.writeHead(200, { "Content-Type": type, "Cache-Control": "no-cache" }).end(data);
  });
}

const server = http.createServer((request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://relay").pathname);
  } catch (error) {
    return response.writeHead(400).end();
  }
  const match = /^\/(goingonce-[a-z0-9]{6,20})(\/json|\/sse)?$/.exec(pathname);
  if (!match) return request.method === "GET" ? serveFile(pathname, request, response) : response.writeHead(405).end();
  const topic = topicOf(match[1]);
  if (!topic) return response.writeHead(429).end();
  if (request.method === "POST" && !match[2]) return post(topic, match[1], request, response);
  if (request.method === "GET" && match[2] === "/sse") return listen(topic, request, response);
  if (request.method === "GET" && match[2] === "/json") return response.writeHead(200, { "Content-Type": "application/x-ndjson" }).end(topic.messages.join("\n"));
  response.writeHead(405).end();
});

setInterval(() => {
  for (const [name, topic] of topics) {
    for (const listener of topic.listeners) listener.write(": still here\n\n");
    if (!topic.listeners.size && Date.now() - topic.touched > KEEP_SECONDS * 1000) topics.delete(name);
  }
}, 25000).unref();

server.listen(PORT, HOST, () => {
  const port = server.address().port;
  console.log("Going Once is running. Open one of these on the hall screen, not localhost, so phones can follow the code:");
  if (HOST === "0.0.0.0") {
    for (const [name, list] of Object.entries(os.networkInterfaces())) {
      for (const net of list) if (net.family === "IPv4" && !net.internal) console.log(`  http://${net.address}:${port}/   (${name})`);
    }
  } else console.log(`  http://${HOST}:${port}/`);
});
