---
title: n8n instances
nav_section: apps
nav_order: 4
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
  - BillingPanel/backend/routes/n8n/routes.go
  - BillingPanel/backend/routes/features.go
  - BillingPanel/frontend/src/pages/n8n/Index.tsx
---

## What it is

n8n is self-hosted workflow automation — you wire triggers, APIs and logic
into flows that run on a schedule or on events. ZeroBot can run an n8n
instance for you as one more thing in your account.

## When you need it

You want automation workflows (connect Telegram to a spreadsheet, watch an
RSS feed, post somewhere on a timer) without running your own server.

## How it works

The [n8n page in your account](https://zero-bot.net/n8n) (when the feature is switched on — it is a
panel-side switch, the same store you already use) lists your instances and
lets you create one. Everything you can do from the page you can also do
through the API:

| Action | Endpoint |
|---|---|
| Create an instance | `POST /api/n8n/create` |
| List your instances | `GET /api/n8n/instances` |
| Start / stop | `/api/n8n/instances/{id}/power` |
| Renew | `/api/n8n/instances/{id}/renew` |
| Stats | `/api/n8n/instances/{id}/stats` |
| Backup | `/api/n8n/instances/{id}/backup` |
| Restore | `/api/n8n/instances/{id}/restore` |
| Environment variables | `/api/n8n/instances/{id}/variables` |
| Domains | `/api/n8n/instances/{id}/domains` |
| Delete | `DELETE /api/n8n/instances/{id}` |

All of these are signed-in routes of the billing app — the same session your
store pages use, not a client-API `ptlc_` key.

Example — create from the command line with your signed-in session:

```sh
curl -X POST https://zero-bot.net/api/n8n/create \
  -H "Content-Type: application/json" \
  -H "Cookie: <your billing session cookie>" \
  -d '{"name": "my-workflows"}'
```

<!-- TODO-VERIFY: the exact body fields of /create (the routes file gates the
     endpoint behind the "n8n" feature flag at routes.go:43; read the
     CreateInstance handler or try the page once before publishing the
     example). -->

## Limits and rules

- Creating is gated by a panel-side feature switch: if the n8n page is not in
  your account, the feature is off — [ask support](https://zero-bot.net/tickets).
- Instances are billed like other things in the store: renew from your
  credit, or let the instance expire like an unrenewed server.

## Errors and troubleshooting

- "Feature disabled" style answer — the n8n feature is switched off; ask
  support.
- An instance that will not power on — check its stats endpoint, then
  support.

## See also

- [Payments](/v1/billing/payments/)
- [The FAQ](/v1/reference/faq/)
