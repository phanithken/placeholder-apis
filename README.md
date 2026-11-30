# placeholder-apis

Serverless API for Vercel. Currently one endpoint.

## `POST /api/telegram`

Sends the JSON request body to a Telegram chat (pretty-printed in a code block).

```bash
curl -X POST https://<your-app>.vercel.app/api/telegram \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_SECRET" \
  -d '{"hello":"world"}'
```

Responses: `200 {ok:true}`, `400` bad body, `401` bad secret, `405` wrong method,
`500` missing config, `502` Telegram error.

## Setup

1. Create a bot with [@BotFather](https://t.me/BotFather) and copy the token.
2. Message your bot (or add it to a group/channel), then get the chat id via
   `https://api.telegram.org/bot<TOKEN>/getUpdates`.
3. In Vercel → Project → Settings → Environment Variables, set:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
   - `API_SECRET` (optional but recommended, otherwise anyone can post to your chat)
4. Deploy (`vercel` or import the repo). Local dev: `vercel dev` with a `.env` file.

To add another endpoint, add a file under `api/`.
