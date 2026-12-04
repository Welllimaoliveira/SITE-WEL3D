// Chamado pelos plugins (fase 2). Confere a chave, vincula a maquina e devolve
// uma licenca assinada (ECDSA P-256 / SHA-256, formato IEEE P1363) que o plugin aceita offline por ate OFFLINE_DAYS.
const crypto = require("crypto");
const { findProduct } = require("../_lib/products");
const { send, fail, readJson, onlyMethods, cleanText, handle } = require("../_lib/http");
const { store } = require("../_lib/store");
const { effectiveStatus } = require("../_lib/licenses");

const OFFLINE_DAYS = 3;
const MACHINE_RE = /^[A-Za-z0-9_-]{16,128}$/;

function signPayload(payload) {
  const json = JSON.stringify(payload);
  const pem = (process.env.LICENSE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
  if (!pem) return { payload: Buffer.from(json).toString("base64"), signature: null };
  const signature = crypto.sign("sha256", Buffer.from(json), { key: crypto.createPrivateKey(pem), dsaEncoding: "ieee-p1363" }).toString("base64");
  return { payload: Buffer.from(json).toString("base64"), signature };
}

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["POST"])) return;
  const body = await readJson(req);
  const key = cleanText(body.key, 40).toUpperCase();
  const product = findProduct(cleanText(body.product, 40));
  const machineId = cleanText(body.machineId, 128);

  if (!key || !product) return fail(res, 400, "Chave ou ferramenta inválida.");
  if (!MACHINE_RE.test(machineId)) return fail(res, 400, "Identificação da máquina inválida.");

  const db = store();
  const license = await db.findLicenseByKey(key);
  if (!license || license.product !== product.id) {
    return send(res, 200, { ok: true, valid: false, reason: "invalid", message: "Chave não encontrada para esta ferramenta." });
  }

  const status = effectiveStatus(license);
  if (status !== "active") {
    const messages = {
      expired: "Seu teste de 14 dias terminou. Adquira a licença para continuar usando.",
      revoked: "Esta licença foi desativada. Fale com a WellTec3D.",
      pending: "Confirme seu e-mail na Área do Cliente para ativar o teste."
    };
    return send(res, 200, { ok: true, valid: false, reason: status, message: messages[status], expiresAt: license.expires_at });
  }

  const machines = license.machine_ids || [];
  const seen = new Date().toISOString();
  if (!machines.includes(machineId)) {
    const limit = license.plan === "trial" ? 1 : (license.max_machines || 1);
    if (machines.length >= limit) {
      return send(res, 200, { ok: true, valid: false, reason: "machine_limit", message: "Esta chave já está em uso em outro computador." });
    }
    if (license.plan === "trial") {
      const others = (await db.findTrialsByMachine(product.id, machineId)).filter((l) => l.id !== license.id);
      if (others.length) {
        return send(res, 200, { ok: true, valid: false, reason: "trial_used", message: "O teste grátis desta ferramenta já foi usado neste computador." });
      }
    }
    await db.updateLicense(license.id, { machine_ids: [...machines, machineId], last_seen_at: seen });
  } else {
    await db.updateLicense(license.id, { last_seen_at: seen });
  }

  const now = Date.now();
  const offlineUntil = now + OFFLINE_DAYS * 864e5;
  const expires = license.expires_at ? new Date(license.expires_at).getTime() : null;
  const payload = {
    key,
    product: product.id,
    plan: license.plan,
    machineId,
    issuedAt: new Date(now).toISOString(),
    expiresAt: license.expires_at,
    validUntil: new Date(expires ? Math.min(expires, offlineUntil) : offlineUntil).toISOString()
  };
  send(res, 200, { ok: true, valid: true, ...payload, license: signPayload(payload) });
});
