// Servidor local para testar o site com a API (cadastro, Area do Cliente, download).
// Uso: node scripts/dev-server.js  ->  http://127.0.0.1:4174
// Sem SUPABASE_* configurado, grava em .data/dev-db.json e mostra o link de acesso na tela.
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
process.chdir(root);
const port = Number(process.env.PORT || 4174);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".txt": "text/plain; charset=utf-8", ".exe": "application/octet-stream" };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname.startsWith("/api/")) {
    const name = pathname.slice(5).replace(/\/+$/, "");
    if (!/^[a-z0-9/-]+$/.test(name) || name.split("/").some((part) => part.startsWith("_"))) {
      res.writeHead(404); return res.end("Not found");
    }
    const file = path.join(root, "api", `${name}.js`);
    if (!fs.existsSync(file)) { res.writeHead(404); return res.end("Not found"); }
    req.query = Object.fromEntries(url.searchParams.entries());
    delete require.cache[file];
    try { return await require(file)(req, res); }
    catch (error) { console.error(error); res.writeHead(500); return res.end("Erro"); }
  }

  let relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  if (!path.extname(relative) && fs.existsSync(path.join(root, `${relative}.html`))) relative += ".html";
  const filePath = path.resolve(root, relative);
  if (!filePath.startsWith(root) || filePath.includes(`${path.sep}.`)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(filePath, (error, content) => {
    if (error) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": types[path.extname(filePath).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(content);
  });
}).listen(port, "127.0.0.1", () => console.log(`WellTec3D (com API local): http://127.0.0.1:${port}`));
