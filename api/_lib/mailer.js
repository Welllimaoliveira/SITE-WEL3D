// Envio de e-mail transacional.
// BREVO_API_KEY (recomendado: permite remetente verificado sem dominio proprio, ex. welltec3d@outlook.com)
// ou RESEND_API_KEY (exige dominio verificado para enviar a qualquer destinatario).
// Sem nenhum dos dois, fora da Vercel, o link aparece no console e na resposta (modo de teste).

const FROM_EMAIL = process.env.MAIL_FROM || "welltec3d@outlook.com";
const FROM_NAME = process.env.MAIL_FROM_NAME || "WellTec3D";

function provider() {
  if (process.env.BREVO_API_KEY) return "brevo";
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.VERCEL) return "missing";
  return "console";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function loginEmail({ name, link, productName }) {
  const first = escapeHtml(String(name || "").split(" ")[0] || "olá");
  const intro = productName
    ? `Seu teste grátis de 14 dias da ferramenta <strong>${escapeHtml(productName)}</strong> está quase pronto. Clique no botão para confirmar o e-mail e liberar o download.`
    : "Clique no botão abaixo para entrar na sua Área do Cliente WellTec3D.";
  const subject = productName ? `Libere seu teste grátis: ${productName}` : "Seu link de acesso WellTec3D";
  const html = `<!DOCTYPE html><html lang="pt-BR"><body style="margin:0;background:#eef2f4;font-family:Arial,Helvetica,sans-serif;color:#0c1218">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #d8e0e5">
    <tr><td style="background:#101820;padding:22px 28px;color:#ffffff;font-weight:bold;letter-spacing:2px">WELLTEC3D <span style="color:#39a9db;font-size:11px;letter-spacing:1px">SOLUÇÕES EM DETALHAMENTO</span></td></tr>
    <tr><td style="padding:32px 28px">
      <p style="margin:0 0 14px;font-size:18px"><strong>Olá, ${first}!</strong></p>
      <p style="margin:0 0 26px;font-size:14px;line-height:1.7;color:#3d4a53">${intro}</p>
      <a href="${escapeHtml(link)}" style="display:inline-block;background:#f28c28;color:#0c1218;padding:15px 24px;font-weight:bold;font-size:13px;text-decoration:none;letter-spacing:1px">ACESSAR MINHA ÁREA →</a>
      <p style="margin:26px 0 0;font-size:12px;line-height:1.6;color:#6b7a84">O link vale por 30 minutos e funciona uma única vez. Se você não pediu este acesso, ignore este e-mail.</p>
    </td></tr>
    <tr><td style="padding:18px 28px;border-top:1px solid #e3e9ec;font-size:11px;color:#8997a2">WellTec3D · CNPJ 68.555.559/0001-11 · WhatsApp (41) 98433-0694</td></tr>
  </table></td></tr></table></body></html>`;
  const text = `Olá, ${String(name || "").split(" ")[0]}!\n\n${productName ? `Confirme seu e-mail para liberar o teste grátis de 14 dias de ${productName}:` : "Acesse sua Área do Cliente WellTec3D:"}\n${link}\n\nO link vale por 30 minutos e funciona uma única vez.`;
  return { subject, html, text };
}

async function sendMail({ to, toName, subject, html, text }) {
  const kind = provider();
  if (kind === "missing") {
    throw Object.assign(new Error("Envio de e-mail não configurado. Fale com a WellTec3D pelo WhatsApp."), { status: 503 });
  }
  if (kind === "console") {
    console.log(`\n[e-mail de teste] Para: ${to}\nAssunto: ${subject}\n${text}\n`);
    return { dev: true };
  }
  if (kind === "brevo") {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY, "Content-Type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { email: FROM_EMAIL, name: FROM_NAME },
        to: [{ email: to, name: toName || to }],
        subject,
        htmlContent: html,
        textContent: text
      })
    });
    if (!response.ok) throw new Error(`Brevo ${response.status}: ${await response.text()}`);
    return {};
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: `${FROM_NAME} <${FROM_EMAIL}>`, to: [to], subject, html, text })
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
  return {};
}

module.exports = { sendMail, loginEmail, provider };
