const { send, onlyMethods, clearSession, handle } = require("../_lib/http");

module.exports = handle(async (req, res) => {
  if (!onlyMethods(req, res, ["POST"])) return;
  clearSession(req, res);
  send(res, 200, { ok: true });
});
