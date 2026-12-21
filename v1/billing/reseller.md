---
title: Resellers
nav_section: billing
nav_order: 5
verified_against: 1f45f94
verified_at: "2026-12-13"
source_refs:
  - docs/openapi/reseller-v1.json
  - BillingPanel/backend/routes/reseller_routes.go
---

The reseller program: run a hosting shop under your own brand on ZeroBot's machines, and buy and manage your customers' servers from your own system through the reseller API.

## What it is

You sell hosting under your brand — your domain, your customers, your prices. We run the machines and charge your wallet at our list price. Your customers pay you, on your terms, and they never see our name.

Two ways to run your shop: your own dashboard, or your own billing system calling the reseller API. This page covers getting in and getting a key; every endpoint is in the [Reseller API reference](/v1/billing/reseller-api/).

## Who can join

The program is invitation only. There is no signup page. Open a [support ticket](https://zero-bot.net/tickets) and ask; the team decides. Once you are in, your dashboard is at [zero-bot.net/reseller](https://zero-bot.net/reseller).

## Create a key

Keys are made only from the signed-in dashboard — a key cannot make another key.

1. Turn on two-factor authentication (a TOTP app) on your account. Creating a key requires it.
2. Sign in at [zero-bot.net/reseller](https://zero-bot.net/reseller) and open **API**.
3. Create the key, choose its scopes and, if you want, the addresses it may be used from.
4. Copy it now. It is shown once and never again; if you lose it, make a new one and delete the old.

A key looks like `zbr_` followed by 32 random bytes. We keep only its SHA-256 hash — the dashboard shows the first characters so you can tell keys apart. Ten keys per shop.

### Scopes

Every key reads. It changes only what its scopes name:

| Scope | Lets the key |
|---|---|
| `manage` | Change your brand and panel address, create and invite customers, suspend and unsuspend, sign a customer in to the panel, send a webhook test, retry a delivery |
| `spend` | Buy a server, renew it, change its plan, turn auto-renew on or off — anything that takes money from your wallet |
| `delete` | Delete a server or a customer |

A key with no scopes is read-only. A call the key's scopes do not cover answers `403`.

### IP allow-list

Up to 20 entries, each an IP address or a CIDR range. Leave it empty to allow any address. A call from an address not on the list answers `403`.

## Call the API

```
https://zero-bot.net/api/reseller
```

Every route also answers under `/v1`, so both of these are the same:

```
https://zero-bot.net/api/reseller/me
https://zero-bot.net/api/reseller/v1/me
```

Send the key as a bearer token:

```sh
curl -s -H "Authorization: Bearer zbr_0000000000000000000000000000000000000000" \
  https://zero-bot.net/api/reseller/me
```

`GET /me` is the first call: it returns your shop, wallet balance, `spentToday` (what the API took from your wallet today, UTC) and `dailySpendCap`. The full route list and every field is in the [reference](/v1/billing/reseller-api/), and as a machine-readable file at [api/reseller-openapi.json](/v1/api/reseller-openapi.json).

## Spend cap and idempotency

- **Daily spend cap.** Set `dailySpendCap` in the dashboard (a key cannot change it; `0` means none). Purchases, renewals and plan changes count against it for the UTC day. A request that would cross the cap is refused `403` before anything is taken, so a day takes at most the cap. Auto-renewals are never counted and never stopped by it.
- **One purchase at a time.** A shop's purchases are serialised. A second one that arrives while the first is running answers `409` — retry it.
- **Idempotency.** On the three routes that take money (`POST /customers/{id}/servers`, `POST /servers/{id}/renew`, `POST /servers/{id}/plan`), send `Idempotency-Key` (or `idempotencyKey` in the body), up to 100 characters. If the answer is lost, send it again with the same key: within 24 hours the first successful answer is replayed and the second call charges nothing.

## Rate limit

120 requests a minute per shop, shared by all your keys. Over it the API answers `429` with `Retry-After`.

## Errors

Every answer of `400` or above carries an `"error"` field. A `401` carries both fields: a missing key answers `{"message": "Unauthorized: No token provided"}`, a wrong one `{"message": "Unauthorized: invalid API key"}`, and the API copies `message` into `error`, so read either.

| Status | What happened |
|---|---|
| `401` | No key, or the key is wrong |
| `403` | The key's scopes do not cover this; the address is not on the allow-list; the daily cap would be crossed; the shop is suspended (every non-`GET`); or the route is dashboard-only |
| `404` | Nothing with that id in your shop — or this shop has not been moved to v1 yet (ask support) |
| `409` | Another purchase is running; an idempotent repeat of a request still running; a key reused for another route; the server's state refuses the action |
| `422` | The body failed validation, or an `Idempotency-Key` was reused for a different route or body |
| `429` | Over 120 requests a minute |

## Limits and rules

- Invitation only; the team decides who joins, and there is no signup page.
- Your shop has no open signup. You add your customers or invite them.
- On every purchase and renewal you pay our list price; coupons do not apply to resellers.
- Keys are made, changed and deleted only from the signed-in dashboard. A key that calls a key route gets `403`.
- Two-factor authentication is required to create a key.
- Keep a `spend` or `delete` key on your server, never in a page or a mobile app.

## See also

- [Reseller API reference](/v1/billing/reseller-api/) — every endpoint, the webhook events, paging and filters
- [Plans](/v1/billing/plans/) — the catalog you sell from
- [Invoices and renewals](/v1/billing/invoices/) — how renewals and expiry work
