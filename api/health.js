// Diagnostico da configuracao (sem revelar segredos): diz se cada variavel existe,
// o tipo da chave do Supabase e se o banco, o bucket e a assinatura respondem.
const crypto = require("crypto");
const { send, handle } = require("./_lib/http");

function keyKind(key) {
  if (!key) return "ausente";
  if (key.startsWith("sb_secret_")) return "sb_secret (nova)";
  if (key.startsWith("sb_publishable_")) return "sb_publishable (ERRADA: e a publica)";
  const parts = key.split(".");
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
      return `jwt role=${payload.role}`;
    } catch {
      return "jwt ilegivel";
    }
  }
  return "formato desconhecido";
}

module.exports = handle(async (req, res) => {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const out = {
    env: {
      SUPABASE_URL: url ? (/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) ? "ok" : "formato inesperado (use https://xxxx.supabase.co)") : "ausente",
      SUPABASE_SERVICE_ROLE_KEY: keyKind(key),
      SUPABASE_BUCKET: process.env.SUPABASE_BUCKET || "ausente (usa instaladores)",
      BREVO_API_KEY: process.env.BREVO_API_KEY ? "definida" : "ausente",
      MAIL_FROM: process.env.MAIL_FROM || "ausente",
      SITE_URL: process.env.SITE_URL || "ausente",
      SESSION_SECRET: process.env.SESSION_SECRET ? "definida" : "ausente",
      LICENSE_PRIVATE_KEY: "ausente"
    }
  };

  const pem = (process.env.LICENSE_PRIVATE_KEY || "").replace(/\\n/g, "\n").trim();
  if (pem) {
    try {
      crypto.sign("sha256", Buffer.from("x"), { key: crypto.createPrivateKey(pem), dsaEncoding: "ieee-p1363" });
      out.env.LICENSE_PRIVATE_KEY = "ok (assina)";
    } catch (error) {
      out.env.LICENSE_PRIVATE_KEY = `invalida: ${error.code || error.message}`;
    }
  }

  if (url && key) {
    const headers = { apikey: key, Authorization: `Bearer ${key}` };
    try {
      const r = await fetch(`${url}/rest/v1/customers?select=id&limit=1`, { headers });
      const text = await r.text();
      out.banco = r.ok ? "ok" : `erro ${r.status}: ${text.slice(0, 200)}`;
    } catch (error) {
      out.banco = `sem conexao: ${error.cause?.code || error.message}`;
    }
    try {
      const bucket = process.env.SUPABASE_BUCKET || "instaladores";
      const r = await fetch(`${url}/storage/v1/object/list/${bucket}`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ prefix: "arvore-projeto", limit: 20 })
      });
      const text = await r.text();
      out.instaladores = r.ok ? JSON.parse(text).map((f) => f.name) : `erro ${r.status}: ${text.slice(0, 200)}`;
    } catch (error) {
      out.instaladores = `sem conexao: ${error.cause?.code || error.message}`;
    }
  }

  send(res, 200, out);
});
