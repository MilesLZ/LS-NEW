#!/bin/sh
# Redeploy via the Cloudflare API (needs CLOUDFLARE_API_TOKEN, ACCOUNT_ID, KV_ID). Or use `npx wrangler deploy`.
set -e; cd "$(dirname "$0")"; python3 build.py
curl -s -X PUT "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/workers/scripts/ls-sync" -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
 -F "metadata={\"main_module\":\"worker.js\",\"compatibility_date\":\"2024-09-01\",\"bindings\":[{\"type\":\"kv_namespace\",\"name\":\"LS_KV\",\"namespace_id\":\"$KV_ID\"}]};type=application/json" \
 -F 'worker.js=@worker.js;type=application/javascript+module;filename=worker.js' -F 'assets.js=@assets.js;type=application/javascript+module;filename=assets.js' | head -c 200
