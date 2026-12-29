// Assinatura ECDSA P-256 / SHA-256 (IEEE P1363) conferida pelos programas com a chave publica embutida.
const crypto = require("crypto");

function signPayload(payload) {
  const json = JSON.stringify(payload);
  const pem = (process.env.LICENSE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
  if (!pem) return { payload: Buffer.from(json).toString("base64"), signature: null };
  const signature = crypto.sign("sha256", Buffer.from(json), { key: crypto.createPrivateKey(pem), dsaEncoding: "ieee-p1363" }).toString("base64");
  return { payload: Buffer.from(json).toString("base64"), signature };
}

module.exports = { signPayload };
