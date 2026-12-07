---
title: Resellers
nav_section: billing
nav_order: 5
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
---

The reseller program: run a hosting shop under your own brand on ZeroBot's machines. Who can join, what you manage, and how to call the reseller API.

## What it is

The reseller program lets you sell hosting under your own brand. Your domain, your brand, your customers — we run the machines. Your customers see your name, not ours. You manage everything from your own dashboard, or through an API.

## When you need it

- You want to sell hosting without buying or running servers yourself.
- You want your customers to see your brand and your domain, not ours.
- You want to manage your customers and their servers from one place, by hand or by API.

## How it works

1. **Get invited.** The program is by invitation only. There is no signup page. Open a [support ticket](https://zero-bot.net/tickets) and ask; the team decides. Once you are in, your dashboard is at [zero-bot.net/reseller](https://zero-bot.net/reseller).
2. **Set your brand.** In your dashboard, set the brand your customers see. Whoever opens your domain sees your brand, not ours.
3. **Set your panel domain.** You set the domain your panel runs on, you verify it, and you can remove it again.
4. **Bring in customers.** Your shop has no open signup. Customers do not register themselves — you add them or invite them. You can also sign a customer straight into the panel.
5. **Manage their servers.** Create a server, renew it, turn auto-renew on or off, delete it, and open its panel access.
6. **See what you sell.** The catalog you sell from: plans, nests and eggs (the kinds of server you can offer), and the nodes (locations) they run on.
7. **Make API keys.** Create reseller API keys in your dashboard for anything you want to automate. They start with `zbr_`.

## Examples

**Create an API key**

1. Sign in to your reseller dashboard.
2. Open the API keys page. (TODO-VERIFY: the exact menu labels of the reseller dashboard pages.)
3. Create a key. It starts with `zbr_`.
4. Copy it and keep it secret. Keys are managed from the dashboard only.

<!-- screenshot: the reseller dashboard page where API keys are created -->

**Call the reseller API**

Every call carries your key in the `Authorization` header:

```sh
# Replace <endpoint> with a path from the OpenAPI reference below.
curl -H "Authorization: Bearer zbr_00000000000000000000000000000000" \
  https://zero-bot.net/api/reseller/<endpoint>
```

The API lives at `https://zero-bot.net/api/reseller`. For the exact endpoints, use the machine-readable reference: an OpenAPI 3.1 document — a file that describes every endpoint in a form tools can read — at `GET /api/reseller-docs/openapi.json`. It is reachable by resellers. (TODO-VERIFY: whether that document endpoint accepts the Bearer key or only a signed-in dashboard session.)

## Limits and rules

- The program is by invitation only. The team decides who joins.
- Your shop has no open signup. Your customers do not register themselves; you add or invite them.
- On renewals you pay the list price; coupons do not apply.
- Reseller API keys start with `zbr_` and are managed from the dashboard only.
- The OpenAPI reference is for resellers only.

## Errors and troubleshooting

- **I cannot find the reseller signup page.** There isn't one. The program is by invitation only — open a [support ticket](https://zero-bot.net/tickets) and ask, and the team decides.
- **My customers cannot register on my shop.** That is expected. Your shop has no open signup. Add or invite them from your dashboard instead.

## See also

- [Plans](/v1/billing/plans/) — the catalog: plans, locations and billing cycles
- [Invoices and renewals](/v1/billing/invoices/) — how renewals work
- [What ZeroBot is](/v1/get-started/introduction/) — the big picture
