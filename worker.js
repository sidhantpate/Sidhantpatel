import { EmailMessage } from "cloudflare:email";

const allowedOrigin = "https://sidhantpatel.com.np";
const fromAddress = "hello@sidhantpatel.com.np";
const toAddress = "patelsidhant31@gmail.com";

function jsonResponse(body, status, origin) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Vary": "Origin"
  };

  if (origin === allowedOrigin) {
    headers["Access-Control-Allow-Origin"] = allowedOrigin;
  }

  return new Response(JSON.stringify(body), { status, headers });
}

function normalizeText(value) {
  return value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function formatKathmanduTimestamp(date) {
  return new Intl.DateTimeFormat("en-NP", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kathmandu"
  }).format(date);
}

function createHtmlEmail({ name, email, message, timestamp }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");
  const encodedEmail = encodeURIComponent(email);
  const encodedSubject = encodeURIComponent(`Re: Contact Form Message from ${name}`);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>New Contact Form Message</title>
</head>
<body style="margin:0;padding:0;background-color:#eef2ff;color:#1e293b;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%;background-color:#eef2ff;">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 12px 32px rgba(49,46,129,0.16);">
          <tr>
            <td style="padding:32px 28px;background-color:#4f46e5;background-image:linear-gradient(135deg,#6366f1 0%,#2563eb 55%,#06b6d4 100%);">
              <span style="display:inline-block;padding:7px 12px;background-color:#f59e0b;border-radius:999px;color:#1e293b;font-size:11px;font-weight:bold;letter-spacing:1px;line-height:1;">NEW MESSAGE</span>
              <h1 style="margin:20px 0 6px;color:#ffffff;font-size:26px;line-height:1.25;font-weight:700;">Sidhant Patel — Portfolio</h1>
              <p style="margin:0;color:#ffffff;font-size:16px;line-height:1.5;">New Contact Form Message</p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 28px 12px;">
              <h2 style="margin:0 0 16px;color:#312e81;font-size:17px;line-height:1.4;">Sender details</h2>
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;">
                <tr>
                  <td width="92" style="padding:11px 12px;border-left:3px solid #6366f1;background-color:#eef2ff;color:#4338ca;font-size:13px;font-weight:bold;">Name</td>
                  <td style="padding:11px 14px;background-color:#f8fafc;color:#1e293b;font-size:14px;line-height:1.5;overflow-wrap:anywhere;">${safeName}</td>
                </tr>
                <tr>
                  <td width="92" style="padding:11px 12px;border-left:3px solid #06b6d4;background-color:#ecfeff;color:#155e75;font-size:13px;font-weight:bold;">Email</td>
                  <td style="padding:11px 14px;background-color:#f8fafc;font-size:14px;line-height:1.5;overflow-wrap:anywhere;"><a href="mailto:${encodedEmail}" style="color:#2563eb;text-decoration:underline;">${safeEmail}</a></td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 28px 26px;">
              <h2 style="margin:0 0 12px;color:#312e81;font-size:17px;line-height:1.4;">Message</h2>
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:separate;">
                <tr>
                  <td style="padding:18px;border-left:4px solid #4f46e5;border-radius:8px;background-color:#fffbeb;color:#1e293b;font-size:15px;line-height:1.7;overflow-wrap:anywhere;word-break:break-word;">${safeMessage}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:0 28px 30px;">
              <a href="mailto:${encodedEmail}?subject=${encodedSubject}" style="display:inline-block;padding:14px 22px;border-radius:8px;background-color:#2563eb;color:#ffffff;font-size:15px;font-weight:bold;line-height:1.2;text-decoration:none;">Reply via Email</a>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;background-color:#f1f5f9;color:#475569;font-size:12px;line-height:1.8;">
              <strong style="color:#334155;">Source:</strong> <a href="https://sidhantpatel.com.np" style="color:#334155;text-decoration:underline;">sidhantpatel.com.np</a><br>
              <strong style="color:#334155;">Site contact:</strong> <a href="mailto:${encodeURIComponent(fromAddress)}" style="color:#334155;text-decoration:underline;">${escapeHtml(fromAddress)}</a><br>
              <strong style="color:#334155;">From:</strong> <a href="mailto:${encodedEmail}" style="color:#334155;text-decoration:underline;">${safeEmail}</a><br>
              <strong style="color:#334155;">To:</strong> <a href="mailto:${encodeURIComponent(toAddress)}" style="color:#334155;text-decoration:underline;">${escapeHtml(toAddress)}</a><br>
              <strong style="color:#334155;">Received:</strong> ${escapeHtml(timestamp)} (Asia/Kathmandu)
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      const headers = {
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      };

      if (origin === allowedOrigin) {
        headers["Access-Control-Allow-Origin"] = allowedOrigin;
      }

      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "POST") {
      return jsonResponse({ success: false, error: "Method not allowed." }, 405, origin);
    }

    let data;
    try {
      data = await request.json();
    } catch {
      return jsonResponse({ success: false, error: "Request body must be valid JSON." }, 400, origin);
    }

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return jsonResponse({ success: false, error: "Request body must be a JSON object." }, 400, origin);
    }

    const name = typeof data.name === "string" ? data.name.trim() : "";
    const email = typeof data.email === "string" ? data.email.trim() : "";
    const message = typeof data.message === "string" ? data.message.trim() : "";

    if (!name || !email || !message) {
      return jsonResponse({ success: false, error: "Name, email, and message are required." }, 400, origin);
    }

    if (!/^[^\s@<>(),;:\\"\[\]]+@[^\s@<>(),;:\\"\[\]]+\.[^\s@<>(),;:\\"\[\]]+$/.test(email)) {
      return jsonResponse({ success: false, error: "Please provide a valid email address." }, 400, origin);
    }

    const timestamp = formatKathmanduTimestamp(new Date());
    const boundary = `----portfolio-contact-${crypto.randomUUID()}`;
    const htmlEmail = createHtmlEmail({
      name: normalizeText(name),
      email,
      message: normalizeText(message),
      timestamp
    });
    const rawEmail = [
      `From: "Portfolio Contact" <${fromAddress}>`,
      `To: <${toAddress}>`,
      `Reply-To: ${email}`,
      "Subject: Portfolio contact form message",
      "MIME-Version: 1.0",
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: 8bit",
      "",
      `Name: ${normalizeText(name)}`,
      `Email: ${email}`,
      "",
      normalizeText(message),
      "",
      `--${boundary}`,
      "Content-Type: text/html; charset=UTF-8",
      "Content-Transfer-Encoding: 8bit",
      "",
      htmlEmail,
      "",
      `--${boundary}--`
    ].join("\r\n");

    try {
      if (!env.EMAIL || typeof env.EMAIL.send !== "function") {
        return jsonResponse(
          { success: false, error: "EMAIL binding is not configured on this Worker." },
          500,
          origin
        );
      }

      const emailMessage = new EmailMessage(fromAddress, toAddress, rawEmail);
      await env.EMAIL.send(emailMessage);
      return jsonResponse({ success: true, message: "Your message has been sent." }, 200, origin);
    } catch (error) {
      const details = error instanceof Error ? error.message : String(error);
      console.error("Failed to send portfolio contact email.", details);
      return jsonResponse(
        { success: false, error: "Unable to send your message right now. Please try again later.", details },
        500,
        origin
      );
    }
  }
};
