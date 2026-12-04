const { TRIAL_DAYS, findProduct, publicProduct } = require("./products");
const { randomToken, hashToken, licenseKey, baseUrl } = require("./http");
const { sendMail, loginEmail, provider } = require("./mailer");

const LOGIN_TOKEN_MINUTES = 30;
const MAX_LINKS_PER_HOUR = 5;

function effectiveStatus(license, now = Date.now()) {
  if (license.status === "revoked") return "revoked";
  if (license.status === "pending") return "pending";
  if (license.expires_at && new Date(license.expires_at).getTime() <= now) return "expired";
  return "active";
}

function describeLicense(license) {
  const product = findProduct(license.product);
  const status = effectiveStatus(license);
  let daysLeft = null;
  if (license.expires_at && status === "active") {
    daysLeft = Math.max(0, Math.ceil((new Date(license.expires_at).getTime() - Date.now()) / 864e5));
  }
  return {
    product: product ? publicProduct(product) : { id: license.product, name: license.product },
    plan: license.plan,
    status,
    licenseKey: status === "pending" ? null : license.license_key,
    startsAt: license.starts_at,
    expiresAt: license.expires_at,
    daysLeft,
    totalDays: license.plan === "trial" ? TRIAL_DAYS : null,
    machines: (license.machine_ids || []).length
  };
}

async function createTrial(db, customerId, productId, { activate }) {
  const existing = await db.findLicense(customerId, productId);
  if (existing) return { license: existing, created: false };
  const now = new Date();
  const data = {
    customer_id: customerId,
    product: productId,
    plan: "trial",
    status: activate ? "active" : "pending",
    license_key: licenseKey(),
    starts_at: activate ? now.toISOString() : null,
    expires_at: activate ? new Date(now.getTime() + TRIAL_DAYS * 864e5).toISOString() : null,
    machine_ids: []
  };
  return { license: await db.createLicense(data), created: true };
}

async function activatePending(db, customerId) {
  const licenses = await db.listLicenses(customerId);
  const now = new Date();
  for (const license of licenses) {
    if (license.status !== "pending") continue;
    await db.updateLicense(license.id, {
      status: "active",
      starts_at: now.toISOString(),
      expires_at: new Date(now.getTime() + TRIAL_DAYS * 864e5).toISOString()
    });
  }
}

// Gera e envia o link magico. Retorna { devLink } somente no modo de teste local.
async function sendLoginLink(req, db, customer, productName) {
  const since = new Date(Date.now() - 3600e3).toISOString();
  if ((await db.countTokensSince(customer.id, since)) >= MAX_LINKS_PER_HOUR) {
    throw Object.assign(new Error("Muitos pedidos de acesso para este e-mail. Aguarde alguns minutos e tente de novo."), { status: 429 });
  }
  const token = randomToken();
  await db.createToken({
    customer_id: customer.id,
    token_hash: hashToken(token),
    expires_at: new Date(Date.now() + LOGIN_TOKEN_MINUTES * 60e3).toISOString()
  });
  const link = `${baseUrl(req)}/cliente.html?acesso=${encodeURIComponent(token)}`;
  const message = loginEmail({ name: customer.name, link, productName });
  await sendMail({ to: customer.email, toName: customer.name, ...message });
  return provider() === "console" ? { devLink: link } : {};
}

module.exports = { effectiveStatus, describeLicense, createTrial, activatePending, sendLoginLink };
