// Registra no catalogo um instalador novo: versao, caminho, tamanho e SHA-256 (usados pela atualizacao automatica).
// Uso: node scripts/registrar-instalador.js <produto> <arquivo.exe> ["o que mudou"]
// Depois: subir o MESMO arquivo no Supabase e publicar o site.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const [id, exe, notes] = process.argv.slice(2);
if (!id || !exe) { console.error("Uso: node scripts/registrar-instalador.js <produto> <arquivo.exe> [\"o que mudou\"]"); process.exit(2); }
const versao = (path.basename(exe).match(/_v(\d+\.\d+\.\d+)\.exe$/) || [])[1];
if (!versao) throw new Error("O nome do arquivo precisa terminar em _vX.Y.Z.exe");

const bytes = fs.readFileSync(exe);
const alvo = path.join(__dirname, "..", "api", "_lib", "products.js");
let texto = fs.readFileSync(alvo, "utf8");
const nl = texto.includes("\r\n") ? "\r\n" : "\n";
const ini = texto.indexOf(`id: "${id}"`);
if (ini < 0) throw new Error("Produto nao encontrado: " + id);
const fim = texto.indexOf("\n  }", ini);
let bloco = texto.slice(ini, fim).replace(/\r?\n    (sha256|size|notes|fileName): .*/g, "");
const pasta = (bloco.match(/installer: "([^"]*)\/[^"]*"/) || [])[1] || id;
bloco = bloco.replace(/installer: "[^"]*",[^\r\n]*(\r?\n)/, `installer: "${pasta}/${path.basename(exe)}",$1`)
  .replace(/version: "[^"]*",/, () => [
    `version: "${versao}",`,
    `    sha256: "${crypto.createHash("sha256").update(bytes).digest("hex")}",`,
    `    size: ${bytes.length},`,
    ...(notes ? [`    notes: ${JSON.stringify(notes)},`] : [])
  ].join(nl));
texto = texto.slice(0, ini) + bloco + texto.slice(fim);
fs.writeFileSync(alvo, texto);
console.log(`${id}: v${versao}, ${bytes.length} bytes -> ${pasta}/${path.basename(exe)}`);
