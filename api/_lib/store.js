// Acesso a dados. Em producao usa o Supabase (REST + Storage) com a chave service_role,
// que fica apenas nas variaveis de ambiente da Vercel. Sem Supabase configurado e fora da
// Vercel, usa um arquivo JSON local (.data/dev-db.json) para testes.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const BUCKET = process.env.SUPABASE_BUCKET || "instaladores";

function mode() {
  if (SUPABASE_URL && SUPABASE_KEY) return "supabase";
  if (process.env.VERCEL) return "missing";
  return "local";
}

function assertReady() {
  if (mode() === "missing") {
    throw Object.assign(new Error("Cadastro temporariamente indisponível. Fale com a WellTec3D pelo WhatsApp."), { status: 503 });
  }
}

// ---------------- Supabase ----------------

async function sb(pathAndQuery, { method = "GET", body, prefer } = {}) {
  const headers = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json"
  };
  if (prefer) headers.Prefer = prefer;
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${pathAndQuery}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await response.text();
  if (!response.ok) {
    const error = new Error(`Supabase ${response.status}: ${text}`);
    error.supabaseStatus = response.status;
    throw error;
  }
  return text ? JSON.parse(text) : null;
}

const eq = (value) => `eq.${encodeURIComponent(value)}`;

const supabaseStore = {
  async findCustomerByEmail(email) {
    const rows = await sb(`customers?email=${eq(email)}&select=*`);
    return rows[0] || null;
  },
  async findCustomerById(id) {
    const rows = await sb(`customers?id=${eq(id)}&select=*`);
    return rows[0] || null;
  },
  async createCustomer(data) {
    const rows = await sb("customers", { method: "POST", body: data, prefer: "return=representation" });
    return rows[0];
  },
  async updateCustomer(id, patch) {
    const rows = await sb(`customers?id=${eq(id)}`, { method: "PATCH", body: patch, prefer: "return=representation" });
    return rows[0];
  },
  async createToken(data) {
    await sb("login_tokens", { method: "POST", body: data });
  },
  async countTokensSince(customerId, sinceIso) {
    const rows = await sb(`login_tokens?customer_id=${eq(customerId)}&created_at=gte.${encodeURIComponent(sinceIso)}&select=id`);
    return rows.length;
  },
  async consumeToken(tokenHash) {
    const now = new Date().toISOString();
    const rows = await sb(
      `login_tokens?token_hash=${eq(tokenHash)}&used_at=is.null&expires_at=gt.${encodeURIComponent(now)}`,
      { method: "PATCH", body: { used_at: now }, prefer: "return=representation" }
    );
    return rows[0] || null;
  },
  async listLicenses(customerId) {
    return sb(`licenses?customer_id=${eq(customerId)}&select=*&order=created_at.asc`);
  },
  async findLicense(customerId, product) {
    const rows = await sb(`licenses?customer_id=${eq(customerId)}&product=${eq(product)}&select=*`);
    return rows[0] || null;
  },
  async findLicenseByKey(key) {
    const rows = await sb(`licenses?license_key=${eq(key)}&select=*`);
    return rows[0] || null;
  },
  async findTrialsByMachine(product, machineId) {
    return sb(`licenses?product=${eq(product)}&plan=eq.trial&machine_ids=cs.${encodeURIComponent(`{"${machineId}"}`)}&select=id,customer_id`);
  },
  async createLicense(data) {
    const rows = await sb("licenses", { method: "POST", body: data, prefer: "return=representation" });
    return rows[0];
  },
  async updateLicense(id, patch) {
    const rows = await sb(`licenses?id=${eq(id)}`, { method: "PATCH", body: patch, prefer: "return=representation" });
    return rows[0];
  },
  async signedDownloadUrl(objectPath, expiresIn = 300, downloadName = null) {
    const response = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${BUCKET}/${objectPath.split("/").map(encodeURIComponent).join("/")}`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn })
    });
    if (!response.ok) return null;
    const data = await response.json();
    const signed = data.signedURL || data.signedUrl;
    if (!signed) return null;
    const fileName = downloadName || objectPath.split("/").pop();
    return `${SUPABASE_URL}/storage/v1${signed}&download=${encodeURIComponent(fileName)}`;
  }
};

// ---------------- Local (somente testes) ----------------

const LOCAL_FILE = path.join(process.cwd(), ".data", "dev-db.json");

function loadLocal() {
  try {
    return JSON.parse(fs.readFileSync(LOCAL_FILE, "utf8"));
  } catch {
    return { customers: [], login_tokens: [], licenses: [] };
  }
}

function saveLocal(db) {
  fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(db, null, 2));
}

function withDb(fn) {
  const db = loadLocal();
  const result = fn(db);
  saveLocal(db);
  return result;
}

const stamp = () => new Date().toISOString();

const localStore = {
  async findCustomerByEmail(email) {
    return loadLocal().customers.find((c) => c.email === email) || null;
  },
  async findCustomerById(id) {
    return loadLocal().customers.find((c) => c.id === id) || null;
  },
  async createCustomer(data) {
    return withDb((db) => {
      if (db.customers.some((c) => c.email === data.email)) throw new Error("duplicado");
      const row = { id: crypto.randomUUID(), created_at: stamp(), ...data };
      db.customers.push(row);
      return row;
    });
  },
  async updateCustomer(id, patch) {
    return withDb((db) => {
      const row = db.customers.find((c) => c.id === id);
      Object.assign(row, patch);
      return row;
    });
  },
  async createToken(data) {
    withDb((db) => db.login_tokens.push({ id: crypto.randomUUID(), created_at: stamp(), used_at: null, ...data }));
  },
  async countTokensSince(customerId, sinceIso) {
    return loadLocal().login_tokens.filter((t) => t.customer_id === customerId && t.created_at >= sinceIso).length;
  },
  async consumeToken(tokenHash) {
    return withDb((db) => {
      const row = db.login_tokens.find((t) => t.token_hash === tokenHash && !t.used_at && t.expires_at > stamp());
      if (!row) return null;
      row.used_at = stamp();
      return row;
    });
  },
  async listLicenses(customerId) {
    return loadLocal().licenses.filter((l) => l.customer_id === customerId);
  },
  async findLicense(customerId, product) {
    return loadLocal().licenses.find((l) => l.customer_id === customerId && l.product === product) || null;
  },
  async findLicenseByKey(key) {
    return loadLocal().licenses.find((l) => l.license_key === key) || null;
  },
  async findTrialsByMachine(product, machineId) {
    return loadLocal().licenses.filter((l) => l.product === product && l.plan === "trial" && (l.machine_ids || []).includes(machineId));
  },
  async createLicense(data) {
    return withDb((db) => {
      if (db.licenses.some((l) => l.customer_id === data.customer_id && l.product === data.product)) throw new Error("duplicado");
      const row = { id: crypto.randomUUID(), created_at: stamp(), machine_ids: [], ...data };
      db.licenses.push(row);
      return row;
    });
  },
  async updateLicense(id, patch) {
    return withDb((db) => {
      const row = db.licenses.find((l) => l.id === id);
      Object.assign(row, patch);
      return row;
    });
  },
  async signedDownloadUrl(objectPath) {
    return `/api/dev-download?file=${encodeURIComponent(objectPath)}`;
  }
};

function store() {
  assertReady();
  return mode() === "supabase" ? supabaseStore : localStore;
}

module.exports = { store, mode };
