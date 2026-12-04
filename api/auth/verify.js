const { send, fail, readJson, onlyMethods, hashToken, setSession, cleanText, handle } = require("../_lib/http");
const { store } = require("../_lib/store");
const { activatePending } = require("../_lib/licenses");

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["POST"])) return;
  const body = await readJson(req);
  const token = cleanText(body.token, 200);
  if (!token) return fail(res, 400, "Link de acesso inválido.");

  const db = store();
  const row = await db.consumeToken(hashToken(token));
  if (!row) return fail(res, 400, "Este link expirou ou já foi usado. Peça um novo abaixo.");

  const customer = await db.findCustomerById(row.customer_id);
  if (!customer.verified_at) await db.updateCustomer(customer.id, { verified_at: new Date().toISOString() });
  await activatePending(db, customer.id);
  setSession(req, res, customer.id);
  send(res, 200, { ok: true });
});
