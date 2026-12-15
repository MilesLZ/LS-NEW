# LS sync worker
1. `npx wrangler kv namespace create LS_KV` → paste the id into `wrangler.toml`
2. `npx wrangler deploy` → note the `https://ls-sync.<you>.workers.dev` URL
3. In LS on every device: More → Sync & data → paste that URL and the same token (8+ chars; treat it like a password).

Progress (ratings, stars, answers, XP, days) merges per card by last-change time; card banks merge by id
(newer edit wins, deletions propagate); settings follow the most recently changed device.
Serving the app from the same Worker (static assets) is also fine; the URL may then be left as the origin.

Deployed: https://ls-sync.m-mendelson-delage.workers.dev (already the app's default Sync URL).
