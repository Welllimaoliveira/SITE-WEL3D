// Cadastro publico: cria (ou reaproveita) o cliente, reserva o teste e envia o link de confirmacao.
const { findProduct } = require("../_lib/products");
const { send, fail, readJson, onlyMethods, cleanText, cleanEmail, handle } = require("../_lib/http");
const { store } = require("../_lib/store");
const { createTrial, sendLoginLink } = require("../_lib/licenses");

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["POST"])) return;
  const body = await readJson(req);

  // Campo-isca: robos preenchem, pessoas nao veem.
  if (body.website) return send(res, 200, { ok: true });

  const email = cleanEmail(body.email);
  const name = cleanText(body.name, 80);
  const company = cleanText(body.company, 100);
  const phone = cleanText(body.phone, 30);
  const role = cleanText(body.role, 60);
  const software = cleanText(body.software, 60);
  const product = findProduct(cleanText(body.product, 40));

  if (!product) return fail(res, 400, "Escolha uma ferramenta para testar.");
  if (product.stage === "breve") return fail(res, 400, "Esta ferramenta ainda não está liberada para teste. Fale com a gente pelo WhatsApp.");
  if (!name || name.length < 3) return fail(res, 400, "Informe seu nome completo.");
  if (!email) return fail(res, 400, "Informe um e-mail válido.");
  if (!company) return fail(res, 400, "Informe a empresa (ou \"autônomo\").");
  if (body.consent !== true) return fail(res, 400, "É preciso aceitar os termos do teste para continuar.");

  const db = store();
  let customer = await db.findCustomerByEmail(email);
  if (!customer) {
    customer = await db.createCustomer({
      email, name, company, phone, role, software,
      consent_at: new Date().toISOString(),
      source: cleanText(body.source, 60) || "site"
    });
  } else {
    const patch = {};
    if (!customer.phone && phone) patch.phone = phone;
    if (!customer.company && company) patch.company = company;
    if (Object.keys(patch).length) customer = await db.updateCustomer(customer.id, patch);
  }

  // Cliente que ja confirmou o e-mail ganha o novo teste na hora;
  // cliente novo so comeca a contar os 14 dias depois de confirmar o e-mail.
  const verified = Boolean(customer.verified_at);
  const { created } = await createTrial(db, customer.id, product.id, { activate: verified });

  const extra = await sendLoginLink(req, db, customer, created ? product.name : null);
  send(res, 200, {
    ok: true,
    message: `Enviamos um link de acesso para ${email}. Abra o e-mail para ${verified ? "entrar na sua área" : "confirmar e liberar o teste"}.`,
    ...extra
  });
});
