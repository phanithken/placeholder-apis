// POST /api/telegram
// Forwards the JSON body to a Telegram chat.
//
// Env vars:
//   TELEGRAM_BOT_TOKEN  (required) bot token from @BotFather
//   TELEGRAM_CHAT_ID    (required) target chat/channel id
//   API_SECRET          (optional) if set, requests must send "Authorization: Bearer <secret>"

const TELEGRAM_MAX_LENGTH = 4096;

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, API_SECRET } = process.env;
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return res
      .status(500)
      .json({ ok: false, error: "Server is missing Telegram configuration" });
  }

  if (API_SECRET && req.headers.authorization !== `Bearer ${API_SECRET}`) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: "Body must be valid JSON" });
    }
  }
  if (body === undefined || body === null || typeof body !== "object") {
    return res
      .status(400)
      .json({ ok: false, error: "Body must be a JSON object or array" });
  }

  // Wrap in <pre> and truncate so we stay under Telegram's message limit.
  const overhead = "<pre></pre>".length + 20;
  let text = escapeHtml(JSON.stringify(body, null, 2));
  let truncated = false;
  if (text.length > TELEGRAM_MAX_LENGTH - overhead) {
    text = text.slice(0, TELEGRAM_MAX_LENGTH - overhead);
    // Don't cut an HTML entity in half.
    text = text.replace(/&[a-z]*$/, "");
    truncated = true;
  }
  const message = `<pre>${text}</pre>${truncated ? "\n…truncated" : ""}`;

  try {
    const tgRes = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: "HTML",
        }),
      }
    );
    const data = await tgRes.json().catch(() => ({}));
    if (!tgRes.ok || !data.ok) {
      return res.status(502).json({
        ok: false,
        error: "Telegram rejected the message",
        details: data.description,
      });
    }
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false, error: "Failed to reach Telegram" });
  }
};
