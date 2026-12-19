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

    const rawEmail = [
      `From: "Portfolio Contact" <${fromAddress}>`,
      `To: <${toAddress}>`,
      `Reply-To: ${email}`,
      "Subject: Portfolio contact form message",
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: 8bit",
      "",
      `Name: ${normalizeText(name)}`,
      `Email: ${email}`,
      "",
      normalizeText(message)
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
