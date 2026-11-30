# Pixi AI agent

Pixi is the chat assistant on pixelandbrush.com. It works in two modes:

1. **Website knowledge mode (on now, free).** The chat widget (`assets/pixi.js`) answers instantly from
   `assets/pixi-knowledge.json`: every FAQ on the site, prices, services, hours and contact details.
   Questions it can't match are handed to the team (WhatsApp, phone, email).
2. **AI agent mode (optional).** This Cloudflare Worker sends the conversation to Claude, together with the
   website's content, so Pixi can answer naturally worded and follow-up questions. If the worker is
   unavailable, the widget falls back to knowledge mode automatically.

## Turn on AI agent mode

You need a free Cloudflare account and an Anthropic API key (console.anthropic.com).

```bash
cd pixi-worker
npm install
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```

`wrangler deploy` prints the worker address, for example `https://pixi.<your-subdomain>.workers.dev`.
Put that address plus `/chat` into `PIXI_AI_ENDPOINT` at the top of `assets/pixi.js`, then publish the site.

## How the agent behaves

- Answers only from the website (`llms-full.txt` and `assets/pixi-knowledge.json`, refreshed hourly).
- Never invents prices, discounts or promises; sends customers to WhatsApp or phone for quotes.
- Accepts requests only from pixelandbrush.com, keeps the last 12 messages, and caps each message at 1,000 characters.
- Model: `claude-opus-5-5` at low effort, with server-side fallback if a message is declined.
  To use a cheaper model, set a `PIXI_MODEL` variable on the worker (for example `claude-haiku-5-5`).
- Website content is sent with prompt caching, so repeated questions cost less.

Recommended: add a Cloudflare rate-limiting rule on the worker route (for example 20 requests per minute per IP)
and a monthly spend limit in the Anthropic Console.

## Updating what Pixi knows

After changing FAQs, prices or business details on the site, run from the repository root:

```bash
python3 tools/build-pixi-knowledge.py
```

Then publish. Prices for the knowledge base are in the `EXTRA` list at the top of that script.
