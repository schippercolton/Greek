#!/usr/bin/env bash
# Build the site and deploy it to https://greek.coltonschipper.com (Cloudflare Workers).
# First time on a machine: run `npx wrangler login` with an account that has access to coltonschipper.com.
set -euo pipefail
cd "$(dirname "$0")"
npm ci
npm run build
npx wrangler deploy
