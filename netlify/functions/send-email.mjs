import nodemailer from "nodemailer";

const json = (statusCode, payload) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(payload)
});

export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed." });
  let input;
  try { input = JSON.parse(event.body || "{}"); }
  catch { return json(400, { error: "Invalid request body." }); }

  const { sender, appPassword, targets, subject, body } = input || {};
  const missing = ["sender", "appPassword", "targets", "subject", "body"]
    .filter(k => input?.[k] === undefined || input?.[k] === null || input?.[k] === "");
  if (missing.length) return json(400, { error: `Missing fields: ${missing.join(", ")}` });

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (typeof sender !== "string" || !emailRe.test(sender) ||
      !Array.isArray(targets) || targets.length < 1 || targets.length > 25 ||
      targets.some(e => typeof e !== "string" || !emailRe.test(e)) ||
      typeof subject !== "string" || subject.trim().length > 180 ||
      typeof body !== "string" || body.trim().length > 12000 ||
      typeof appPassword !== "string" || appPassword.length > 100) {
    return json(400, { error: "Invalid sender, target list, subject, message, or recipient count (maximum 25)." });
  }

  // Only Gmail SMTP is supported by this starter.
  if (!/@gmail\.com$/i.test(sender)) {
    return json(400, { error: "This version supports Gmail addresses only. Use a Gmail App Password." });
  }

  let transporter;
  try {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: sender, pass: appPassword.replace(/\s/g, "") },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000
    });
    await transporter.verify();
  } catch (err) {
    return json(400, { error: "Gmail login failed. Check the email and 16-character App Password, and ensure 2-Step Verification is enabled. " + String(err?.message || "").slice(0, 180) });
  }

  const results = [];
  for (const email of targets) {
    try {
      await transporter.sendMail({
        from: sender,
        to: email,
        subject: subject.trim(),
        text: body,
        disableFileAccess: true,
        disableUrlAccess: true
      });
      results.push({ email, ok: true });
    } catch (err) {
      results.push({ email, ok: false, error: String(err?.message || "Send failed").slice(0, 160) });
    }
  }
  transporter.close();
  const sent = results.filter(x => x.ok).length;
  return json(200, { sent, failed: results.length - sent, results });
}
