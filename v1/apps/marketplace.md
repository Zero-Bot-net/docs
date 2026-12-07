---
title: Marketplace
nav_section: apps
nav_order: 5
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
---

## What it is

The marketplace is where others publish bots and products you can buy from
[the store](https://zero-bot.net/marketplace), and where a bot you build can be sold.

## When you need it

You want a ready-made bot instead of building one, or you built one and want
to sell it.

## How it works

### Buying

Marketplace items appear in [the store](https://zero-bot.net/marketplace) when you are signed in. Buying gives
you a **licence** for the product. As a buyer you manage your licences from
your account: see your licence list, **activate** a licence on a target, and
**rekey** it when you need to move it.

Products that run headless (no browser session) verify themselves with a
licence heartbeat — a small call the product makes to the billing app to
prove the licence is live.

### Selling

You [apply with a verified email](https://zero-bot.net/marketplace/sell); the team decides. If approved, you manage
your listings and sales through your seller profile. There is no automatic
approval and no self-serve listing.

### Refunds

Marketplace sale refunds are handled by the team — there is no self-serve
refund route for a marketplace purchase. If something is wrong, open a
[support ticket](https://zero-bot.net/tickets).

## Limits and rules

- A seller application needs a verified email address.
- The licence heartbeat route needs no session — that is the point of it
  (headless products call it from wherever they run).

## Errors and troubleshooting

- "Activate" fails — check you are activating the licence on the product's
  expected target, and try a rekey if you moved it.
- A bought product that will not start — its own support channel first;
  the seller owns the product's behaviour.

## See also

- [Payments](/v1/billing/payments/)
- [The FAQ](/v1/reference/faq/)
