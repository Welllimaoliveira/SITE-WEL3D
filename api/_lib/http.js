// Utilitarios HTTP independentes da Vercel (funcionam tambem no servidor local).

const crypto = require("crypto");

const SESSION_COOKIE = "wt3d_session";
const SESSION_DAYS = 30;

function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  res.end(JSON.stringify(body));
}

function fail(res, status, message, extra = {}) {
  send(res, status, { ok: false, error: message, ...extra });
}

async function readJson(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body || "{}"); } catch { return {}; }
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64 * 1024) throw Object.assign(new Error("Corpo muito grande"), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); } catch { return {}; }
}

function onlyMethods(req, res, methods) {
  if (methods.includes(req.method)) return true;
  res.setHeader("Allow", methods.join(", "));
  fail(res, 405, "Método não permitido.");
  return false;
}

function query(req) {
  if (req.query) return req.query;
  const url = new URL(req.url, "http://localhost");
  return Object.fromEntries(url.searchParams.entries());
}

function baseUrl(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, "");
  const proto = (req.headers["x-forwarded-proto"] || "http").split(",")[0];
  return `${proto}://${req.headers.host}`;
}

function isSecure(req) {
  const proto = (req.headers["x-forwarded-proto"] || "").split(",")[0];
  return proto === "https" || Boolean(process.env.VERCEL);
}

// ---------- sessao assinada (HMAC) ----------

function secret() {
  const value = process.env.SESSION_SECRET;
  if (value && value.length >= 32) return value;
  if (process.env.VERCEL) throw Object.assign(new Error("SESSION_SECRET não configurado."), { status: 503 });
  return "dev-only-secret-dev-only-secret-0000";
}

function sign(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = crypto.createHmac("sha256", secret()).update(data).digest("base64url");
  return `${data}.${mac}`;
}

function verify(token) {
  if (!token || !token.includes(".")) return null;
  const [data, mac] = token.split(".");
  const expected = crypto.createHmac("sha256", secret()).update(data).digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString("utf8"));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function readCookie(req, name) {
  const header = req.headers.cookie || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

function setSession(req, res, customerId) {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  const token = sign({ cid: customerId, exp });
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_DAYS * 86400}`
  ];
  if (isSecure(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSession(req, res) {
  const parts = [`${SESSION_COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (isSecure(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function sessionCustomerId(req) {
  const payload = verify(readCookie(req, SESSION_COOKIE));
  return payload ? payload.cid : null;
}

// ---------- validacao ----------

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

function cleanText(value, max = 120) {
  return String(value || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);
}

function cleanEmail(value) {
  const email = String(value || "").trim().toLowerCase();
  return EMAIL_RE.test(email) ? email : null;
}

function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("base64url");
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function licenseKey() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(16);
  let key = "";
  for (let i = 0; i < 16; i += 1) {
    key += alphabet[bytes[i] % alphabet.length];
    if (i % 4 === 3 && i < 15) key += "-";
  }
  return `WT3D-${key}`;
}

function handle(fn) {
  return async (req, res) => {
    try {
      await fn(req, res);
    } catch (error) {
      console.error("[api]", error);
      if (!res.headersSent) fail(res, error.status || 500, error.status ? error.message : "Erro interno. Tente novamente em instantes.");
    }
  };
}

module.exports = {
  send, fail, readJson, onlyMethods, query, baseUrl,
  setSession, clearSession, sessionCustomerId,
  cleanText, cleanEmail, randomToken, hashToken, licenseKey, handle
};
