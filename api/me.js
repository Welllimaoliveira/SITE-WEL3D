const { send, fail, onlyMethods, sessionCustomerId, clearSession, handle } = require("./_lib/http");
const { store } = require("./_lib/store");
const { describeLicense } = require("./_lib/licenses");

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["GET"])) return;
  const customerId = sessionCustomerId(req);
  if (!customerId) return fail(res, 401, "Entre para ver sua área.");

  const db = store();
  const customer = await db.findCustomerById(customerId);
  if (!customer) {
    clearSession(req, res);
    return fail(res, 401, "Entre para ver sua área.");
  }
  const licenses = await db.listLicenses(customerId);
  send(res, 200, {
    ok: true,
    customer: { name: customer.name, email: customer.email, company: customer.company },
    licenses: licenses.map(describeLicense)
  });
});
