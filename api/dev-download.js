// Somente para testes locais: simula o arquivo do Storage.
const { fail, query } = require("./_lib/http");
const { mode } = require("./_lib/store");

module.exports = async (req, res) => {
  if (mode() !== "local") return fail(res, 404, "Não encontrado.");
  const file = String(query(req).file || "arquivo").split("/").pop();
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="TESTE_${file}.txt"`);
  res.end(`Arquivo de teste local. Em produção este download vem do Supabase Storage: ${file}\n`);
};
