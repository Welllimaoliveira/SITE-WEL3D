// Gera o par de chaves ECDSA P-256 que assina as licencas.
// PRIVADA -> variavel LICENSE_PRIVATE_KEY na Vercel (nunca no Git, nunca no plugin).
// PUBLICA -> X e Y vao em ConfiguracaoLicenca.cs da biblioteca WellTec3D.Licensing.
// ATENCAO: gerar um par novo invalida as licencas offline ja emitidas e exige recompilar os plugins.
// Uso: node scripts/gerar-chaves-licenca.js
const crypto = require("crypto");

const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
const pem = privateKey.export({ type: "pkcs8", format: "pem" }).trim();
const jwk = publicKey.export({ format: "jwk" });
const toBase64 = (value) => Buffer.from(value, "base64url").toString("base64");

console.log("LICENSE_PRIVATE_KEY (cole na Vercel, em uma linha):");
console.log(pem.split(/\r?\n/).join(String.raw`\n`));
console.log("");
console.log("Chave publica para o plugin (ConfiguracaoLicenca.cs):");
console.log(`ChavePublicaX = "${toBase64(jwk.x)}"`);
console.log(`ChavePublicaY = "${toBase64(jwk.y)}"`);
