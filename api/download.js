// Download protegido: so com sessao e licenca ativa. Redireciona para um link temporario (5 min).
const { findProduct } = require("./_lib/products");
const { fail, onlyMethods, query, sessionCustomerId, handle } = require("./_lib/http");
const { store } = require("./_lib/store");
const { effectiveStatus } = require("./_lib/licenses");
const { handleUpdate } = require("./_lib/update");

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["GET", "POST"])) return;
  if (req.method === "POST") return handleUpdate(req, res, store()); // atualizacao automatica dos programas

  const customerId = sessionCustomerId(req);
  if (!customerId) return fail(res, 401, "Entre na Área do Cliente para baixar.");

  const product = findProduct(String(query(req).product || ""));
  if (!product) return fail(res, 404, "Ferramenta não encontrada.");

  const db = store();
  const license = await db.findLicense(customerId, product.id);
  if (!license || effectiveStatus(license) !== "active") {
    return fail(res, 403, "Seu teste desta ferramenta não está ativo.");
  }
  if (!product.installer) return fail(res, 404, "O instalador desta ferramenta está em preparação. Avisaremos por e-mail.");

  const url = await db.signedDownloadUrl(product.installer, 300, product.fileName);
  if (!url) return fail(res, 404, "Instalador indisponível no momento. Fale com a WellTec3D pelo WhatsApp.");

  res.statusCode = 302;
  res.setHeader("Location", url);
  res.setHeader("Cache-Control", "no-store");
  res.end();
});
