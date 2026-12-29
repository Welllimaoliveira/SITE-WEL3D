// Diagnostico da configuracao (sem revelar segredos): diz se cada variavel existe,
// o tipo da chave do Supabase e se o banco, o bucket e a assinatura respondem.
const crypto = require("crypto");
const { send, handle } = require("./_lib/http");
const { PRODUCTS } = require("./_lib/products");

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
    // Pastas e arquivos na raiz do bucket (para achar upload no lugar errado).
    try {
      const r = await fetch(`${url}/storage/v1/object/list/${process.env.SUPABASE_BUCKET || "instaladores"}`, { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ prefix: "", limit: 100 }) });
      out.raiz_bucket = r.ok ? (await r.json()).map((f) => f.name) : `erro ${r.status}`;
    } catch (error) { out.raiz_bucket = error.message; }
    // Para cada ferramenta com instalador no catalogo: o arquivo existe no bucket?
    const bucket = process.env.SUPABASE_BUCKET || "instaladores";
    out.instaladores = {};
    for (const product of PRODUCTS.filter((p) => p.installer)) {
      const slash = product.installer.lastIndexOf("/");
      const pasta = slash >= 0 ? product.installer.slice(0, slash) : "";
      const arquivo = product.installer.slice(slash + 1);
      try {
        const r = await fetch(`${url}/storage/v1/object/list/${bucket}`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ prefix: pasta, limit: 100 })
        });
        const text = await r.text();
        if (!r.ok) { out.instaladores[product.id] = `erro ${r.status}: ${text.slice(0, 200)}`; continue; }
        const itens = JSON.parse(text);
        const nomes = itens.map((f) => f.name);
        const achado = itens.find((f) => f.name === arquivo);
        const info = (f) => `${f.name}${f.metadata?.size ? ` · ${f.metadata.size} bytes` : ""}${f.updated_at ? ` · ${f.updated_at.slice(0, 16).replace("T", " ")} UTC` : ""}`;
        out.instaladores[product.id] = achado ? `ok (${info(achado)})${itens.length > 1 ? ` · outros na pasta: ${itens.filter((f) => f !== achado).map(info).join(", ")}` : ""}` : `FALTA ${product.installer} (na pasta: ${itens.map(info).join(", ") || "nada"})`;
      } catch (error) {
        out.instaladores[product.id] = `sem conexao: ${error.cause?.code || error.message}`;
      }
    }
  }

  send(res, 200, out);
});
