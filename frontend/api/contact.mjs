// Contact form endpoint, run as a Vercel Function so it doesn't depend on the separate backend.
// Sends the message to the site owner via Resend. Mirrors backend/src/routes/contact.js.
import { contactEmail } from "./_lib/contactEmail.mjs";

const LIMITS = { name: 100, email: 254, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Best-effort rate limit: per warm function instance, not global.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();
function isLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const json = (status, body, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

export async function POST(request) {
  const apiKey = process.env.PORTFOLIO_RESEND_API_KEY || process.env.RESEND_API_KEY;
  const to = process.env.RESEND_TO_EMAIL;
  // CONTACT_FROM_EMAIL must be on a domain verified in Resend (orizee.online).
  const from = process.env.CONTACT_FROM_EMAIL || process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

  if (!apiKey || !to) {
    console.error("Contact service misconfigured: missing Resend settings");
    return json(500, { error: "Contact service is not configured." });
  }

  const body = await request.json().catch(() => ({}));
  const data = body && typeof body === "object" ? body : {};

  // Honeypot: real users never fill this; pretend success so bots move on.
  if (typeof data.website === "string" && data.website.trim()) return json(200, { ok: true });

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const message = typeof data.message === "string" ? data.message.trim() : "";

  if (!name || !email || !message) return json(400, { error: "Name, email and message are required." });
  if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
    return json(400, { error: "One of the fields is too long." });
  }
  if (!EMAIL_RE.test(email)) return json(400, { error: "Please enter a valid email address." });

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (isLimited(ip)) {
    return json(429, { error: "Too many messages. Please try again later." }, { "Retry-After": String(WINDOW_MS / 1000) });
  }

  try {
    const { subject, html, text } = contactEmail({ name, email, message, receivedAt: new Date() });
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: from.includes("<") ? from : `Portfolio contact form <${from}>`,
        to: [to],
        reply_to: email,
        subject,
        html,
        text,
      }),
    });
    if (!response.ok) {
      console.error("Resend error:", response.status, await response.text());
      return json(502, { error: "Could not send your message. Please try again later." });
    }
  } catch (error) {
    console.error("Sending contact email failed:", error);
    return json(502, { error: "Could not send your message. Please try again later." });
  }

  return json(200, { ok: true });
}
