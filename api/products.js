const { PRODUCTS, LINES, TRIAL_DAYS, publicProduct } = require("./_lib/products");
const { send, onlyMethods, handle } = require("./_lib/http");

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["GET"])) return;
  send(res, 200, { ok: true, trialDays: TRIAL_DAYS, lines: LINES, products: PRODUCTS.map(publicProduct) });
});
