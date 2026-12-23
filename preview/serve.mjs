#!/usr/bin/env node
// Serves branch previews on loopback: each slot port serves PREVIEW_ROOT/slots/<port> (a symlink publish.mjs swaps),
// and the first port serves an index of every slot. `tailscale serve` (tailscale-serve.sh) exposes the ports to the
// tailnet only. A path with no file falls back to index.html, so client-side routes load. Node built-ins only.
// PREVIEW_REDIRECTS ("<prefix>=<url> ...", space-separated) sends a missing file under a prefix to the URL plus the
// rest of the path with a 302: media the hosting platform rewrites to a bucket and the build does not contain.
// PREVIEW_HOME sends the index page to another page that shows the same list (from /hub.json).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { config, read } from "./publish.mjs";

const cfg = config();
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml", ".wasm": "application/wasm", ".mp4": "video/mp4", ".webm": "video/webm", ".map": "application/json",
};

export function resolve(base, urlPath) {
  let rel;
  try {
    rel = decodeURIComponent(urlPath.split("?")[0]);
  } catch {
    return null;
  }
  const file = path.join(base, path.normalize(`/${rel}`));
  if (!file.startsWith(base)) return null;
  const stat = fs.statSync(file, { throwIfNoEntry: false });
  if (stat?.isFile()) return file;
  if (stat?.isDirectory() && fs.existsSync(path.join(file, "index.html"))) return path.join(file, "index.html");
  if (fs.existsSync(`${file}.html`)) return `${file}.html`;
  // A client-side route: no extension, so hand it to the app shell.
  return path.extname(rel) ? null : path.join(base, "index.html");
}

export function redirect(urlPath, spec = "") {
  const pathname = urlPath.split("?")[0];
  for (const rule of spec.split(/\s+/).filter(Boolean)) {
    const at = rule.indexOf("=");
    const prefix = rule.slice(0, at);
    if (at > 0 && pathname.startsWith(prefix)) return rule.slice(at + 1) + pathname.slice(prefix.length);
  }
  return null;
}

function send(res, code, body, type = "text/plain; charset=utf-8") {
  res.writeHead(code, { "content-type": type, "cache-control": "no-store" });
  res.end(body);
}

function slot(port) {
  return (req, res) => {
    let base;
    try {
      base = fs.realpathSync(path.join(cfg.root, "slots", String(port)));
    } catch {
      return send(res, 404, "No preview in this slot.\n");
    }
    const file = resolve(base, req.url || "/");
    if (!file) {
      const to = redirect(req.url || "/", process.env.PREVIEW_REDIRECTS);
      if (!to) return send(res, 404, "Not found.\n");
      res.writeHead(302, { location: to, "cache-control": "no-store" });
      return res.end();
    }
    const type = types[path.extname(file).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "content-type": type,
      "cache-control": file.endsWith(".html") ? "no-store" : "public, max-age=300",
    });
    fs.createReadStream(file).pipe(res);
  };
}

const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// "owner/repo#branch#app" as a title (the branch) and a note (the repo and the app).
export function rows(slots) {
  return Object.entries(slots)
    .sort(([, a], [, b]) => b.updated - a.updated)
    .map(([port, s]) => {
      const [repo, branch, app] = s.key.split("#");
      return { title: branch, note: `${repo.split("/").pop()} · ${app}`, port: Number(port), time: s.updated };
    });
}

// Plain CSS on the system's fonts and colours, light and dark: this page has no build and no dependencies.
const STYLE = `:root{color-scheme:light dark}body{font:17px/1.45 system-ui,sans-serif;max-width:42rem;margin:0 auto;padding:24px 16px}
h1{font-size:28px;margin:0 0 16px}ul{list-style:none;margin:0;padding:0}li{border-top:1px solid color-mix(in srgb,currentColor 15%,transparent)}
a{display:block;padding:12px 0;color:inherit;text-decoration:none;overflow-wrap:anywhere}a:hover b{text-decoration:underline}
b{font-weight:600}small{display:block;font-size:15px;opacity:.7}`;

function index(req, res) {
  const list = rows(read(cfg));
  // The same list for a page that gathers several local sites.
  if (req.url === "/hub.json") return send(res, 200, JSON.stringify({ recent: list }), "application/json; charset=utf-8");
  if (process.env.PREVIEW_HOME && req.url === "/") {
    res.writeHead(302, { location: process.env.PREVIEW_HOME, "cache-control": "no-store" });
    return res.end();
  }
  const host = (req.headers.host || "127.0.0.1").replace(/:\d+$/, "");
  const scheme = req.headers["x-forwarded-proto"] || (host === "127.0.0.1" || host === "localhost" ? "http" : "https");
  const items = list.map((r) => {
    const at = new Date(r.time).toISOString();
    return `<li><a href="${escape(`${scheme}://${host}:${r.port}/`)}"><b>${escape(r.title)}</b>` +
      `<small>${escape(r.note)} · <time datetime="${at}">${at.slice(0, 16).replace("T", " ")} UTC</time></small></a></li>`;
  });
  send(res, 200, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<title>Previews</title><style>${STYLE}</style><h1>Previews</h1>` +
    (items.length ? `<ul>${items.join("")}</ul>` : "<p>None yet. Push a branch with a preview workflow and it shows up here.</p>") +
    // The server doesn't know the reader's time zone; the browser does.
    `<script>for(const t of document.querySelectorAll("time"))t.textContent=new Date(t.dateTime).toLocaleString([],{dateStyle:"medium",timeStyle:"short"})</script></html>`,
  "text/html; charset=utf-8");
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  for (const port of [cfg.indexPort, ...cfg.slotPorts]) {
    http.createServer(port === cfg.indexPort ? index : slot(port)).listen(port, "127.0.0.1");
  }
  console.log(`previews: index on ${cfg.indexPort}, slots ${cfg.slotPorts[0]}-${cfg.slotPorts.at(-1)}, root ${cfg.root}`);
}
