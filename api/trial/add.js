// Cliente logado pede o teste de outra ferramenta: comeca na hora.
const { findProduct } = require("../_lib/products");
const { send, fail, readJson, onlyMethods, sessionCustomerId, cleanText, handle } = require("../_lib/http");
const { store } = require("../_lib/store");
const { createTrial, describeLicense } = require("../_lib/licenses");

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["POST"])) return;
  const customerId = sessionCustomerId(req);
  if (!customerId) return fail(res, 401, "Sua sessão expirou. Entre novamente.");
  const body = await readJson(req);
  const product = findProduct(cleanText(body.product, 40));
  if (!product) return fail(res, 400, "Ferramenta não encontrada.");
  if (product.stage === "breve") return fail(res, 400, "Esta ferramenta ainda não está liberada para teste. Fale com a gente pelo WhatsApp.");

  const db = store();
  const { license, created } = await createTrial(db, customerId, product.id, { activate: true });
  if (!created) return fail(res, 409, "Você já tem um teste ou licença desta ferramenta.");
  send(res, 200, { ok: true, license: describeLicense(license) });
});
