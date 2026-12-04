// Gera o par de chaves Ed25519 que assina as licencas.
// PRIVADA -> variavel LICENSE_PRIVATE_KEY na Vercel (nunca no Git, nunca no plugin).
// PUBLICA -> vai dentro do plugin (fase 2) para conferir a assinatura offline.
// Uso: node scripts/gerar-chaves-licenca.js
const crypto = require("crypto");
const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
const priv = privateKey.export({ type: "pkcs8", format: "pem" }).trim().replace(/\n/g, "\n");
const pub = publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("base64");
console.log("LICENSE_PRIVATE_KEY (cole na Vercel, em uma linha):\n" + priv + "\n");
console.log("Chave publica Ed25519 (base64, 32 bytes) para o plugin:\n" + pub);
