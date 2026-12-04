const { send, readJson, onlyMethods, cleanEmail, fail, handle } = require("../_lib/http");
const { store } = require("../_lib/store");
const { sendLoginLink } = require("../_lib/licenses");

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["POST"])) return;
  const body = await readJson(req);
  const email = cleanEmail(body.email);
  if (!email) return fail(res, 400, "Informe um e-mail válido.");

  const db = store();
  const customer = await db.findCustomerByEmail(email);
  let extra = {};
  if (customer) extra = await sendLoginLink(req, db, customer, null);
  // Mesma resposta exista ou nao o cadastro, para nao revelar quem e cliente.
  send(res, 200, { ok: true, message: `Se ${email} tiver cadastro, o link de acesso chega em instantes.`, ...extra });
});
