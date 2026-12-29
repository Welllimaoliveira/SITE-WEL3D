// Atualizacao automatica dos programas (POST /api/download).
// Recebe { key, product, machineId } e devolve a versao atual com um link temporario.
// version + sha256 + size vao assinados com a mesma chave das licencas: o programa so
// instala um arquivo identico ao registrado em products.js (scripts/registrar-instalador.js).
const { findProduct } = require("./products");
const { send, fail, readJson, cleanText } = require("./http");
const { effectiveStatus } = require("./licenses");
const { signPayload } = require("./signing");

async function handleUpdate(req, res, db) {
  const body = await readJson(req);
  const key = cleanText(body.key, 40).toUpperCase();
  const product = findProduct(cleanText(body.product, 40));
  const machineId = cleanText(body.machineId, 128);
  if (!key || !product || !machineId) return fail(res, 400, "Pedido inválido.");

  const license = await db.findLicenseByKey(key);
  if (!license || license.product !== product.id || effectiveStatus(license) !== "active"
    || !(license.machine_ids || []).includes(machineId)) {
    return fail(res, 403, "Licença não ativa neste computador.");
  }
  if (!product.installer || !product.sha256) return send(res, 200, { ok: true, available: false });

  // Sem o arquivo no bucket nao ha atualizacao (ex.: site publicado antes do upload).
  const url = await db.signedDownloadUrl(product.installer, 900, product.fileName);
  if (!url) return send(res, 200, { ok: true, available: false });

  const update = signPayload({
    type: "update",
    product: product.id,
    version: product.version,
    sha256: product.sha256,
    size: product.size,
    notes: product.notes || ""
  });
  send(res, 200, { ok: true, available: Boolean(update.signature), url, update });
}

module.exports = { handleUpdate };
