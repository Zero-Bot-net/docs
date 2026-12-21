---
title: Reseller API
nav_section: billing
nav_order: 6
verified_against: 1f45f94
verified_at: "2026-12-13"
source_refs:
  - docs/openapi/reseller-v1.json
  - BillingPanel/backend/routes/reseller_routes.go
---

The reseller API lets your own billing system run a ZeroBot reseller shop: it makes customers, buys and renews their servers from your wallet, and signs them in to the game panel, while your customers see only your brand.

Read [Resellers](/v1/billing/reseller/) first for the program itself and how to make a key. This page is the endpoint reference.

## Access

- The program is invitation only — there is no signup page. Ask [support](https://zero-bot.net/tickets).
- Base URL `https://zero-bot.net/api/reseller`; every route also answers under `/v1` (for example `/api/reseller/v1/servers`).
- This reference describes v1. If an endpoint on your shop answers `404`, your shop has not been moved to v1 yet — ask support.
- Machine-readable: [api/reseller-openapi.json](/v1/api/reseller-openapi.json), also served at `GET /api/reseller-docs/openapi.json` (a bearer key works there too).

## Authentication

```
Authorization: Bearer zbr_…
```

A key acts as you. Every key reads; scopes add changes: `manage`, `spend`, `delete` (see [Resellers](/v1/billing/reseller/)). A call outside the key's scopes answers `403`. A shop that is suspended answers `403` on every request that is not a `GET`.

Errors are JSON and every answer of `400` or above has `"error"`. The auth layer's own `401` is `{"message": "Unauthorized: ..."}` and the API copies that message into `error`, so both fields are present (e.g. `{"error":"Unauthorized: invalid API key","message":"Unauthorized: invalid API key"}`).

## Endpoints

37 operations over 28 paths, plus four key routes that are dashboard-only (below). "Any" means a key with no scopes reads it.

### Shop

| Method | Path | What it does | Scope | Charge |
|---|---|---|---|---|
| `GET` | `/me` | Your shop and wallet | any | — |
| `PATCH` | `/me` | Change your brand or site | `manage` | — |
| `GET` | `/transactions` | Your wallet history, newest first | any | — |

`GET /me` returns the shop, the wallet balance, `spentToday` (spent through the API today, UTC) and `dailySpendCap`.

### Customers

| Method | Path | What it does | Scope | Charge |
|---|---|---|---|---|
| `GET` | `/customers` | Your customers, newest first | any | — |
| `POST` | `/customers` | Make a customer | `manage` | — |
| `GET` | `/customers/{id}` | One customer | any | — |
| `PATCH` | `/customers/{id}` | Change a customer | `manage` | — |
| `DELETE` | `/customers/{id}` | Delete a customer | `delete` | — |
| `POST` | `/customers/{id}/suspend` | Suspend a customer | `manage` | — |
| `POST` | `/customers/{id}/unsuspend` | Lift your suspension of a customer | `manage` | — |
| `POST` | `/customers/{id}/invite` | New set-password link | `manage` | — |
| `POST` | `/customers/{id}/panel-sso` | Sign a customer in to the panel | `manage` | — |

We send your customers no mail. Creating a customer returns a set-password link for you to pass on, which matters only if your customers use the shop we host for you. `POST /customers/{id}/panel-sso` takes the `state` and `panel` values the panel gave the customer's browser and returns a `url` that works once, within a minute.

### Servers

| Method | Path | What it does | Scope | Charge |
|---|---|---|---|---|
| `POST` | `/customers/{id}/servers` | Buy a server for a customer | `spend` | wallet |
| `GET` | `/servers` | Your customers' servers, newest first | any | — |
| `GET` | `/servers/{id}` | One server | any | — |
| `DELETE` | `/servers/{id}` | Delete a server | `delete` | — |
| `POST` | `/servers/{id}/renew` | Renew a server | `spend` | wallet |
| `POST` | `/servers/{id}/plan` | Change a server's plan | `spend` | wallet |
| `POST` | `/servers/{id}/auto-renew` | Turn auto-renew on or off | `spend` | — |
| `POST` | `/servers/{id}/suspend` | Switch a customer's server off | `manage` | — |
| `POST` | `/servers/{id}/unsuspend` | Switch on a server you suspended | `manage` | — |
| `POST` | `/servers/{id}/panel-access` | Open a customer's server from your own panel account | `manage` | — |

Buying takes `planId`, `eggId` and `nodeId` from the catalog endpoints below. A server object carries `expiresAt` when it has a term, and `suspendSource` naming what switched it off.

`POST /servers/{id}/auto-renew` needs the `spend` scope but charges nothing at request time; auto-renew charges the wallet before the server expires. Renew takes `cycles`; `months` is accepted as an alias of it. Creating a server accepts `couponCode`, but resellers have no coupons, so it is refused.

The three routes marked "wallet" are charged at our list price and are the three that honour `Idempotency-Key`.

### Webhooks

| Method | Path | What it does | Scope | Charge |
|---|---|---|---|---|
| `GET` | `/webhook` | Your webhook | any | — |
| `PUT` | `/webhook` | Set the webhook address | dashboard | — |
| `DELETE` | `/webhook` | Remove the webhook | dashboard | — |
| `POST` | `/webhook/secret` | Make a new secret | dashboard | — |
| `POST` | `/webhook/test` | Send a test event | `manage` | — |
| `GET` | `/webhook/deliveries` | The delivery log, newest first | any | — |
| `POST` | `/webhook/deliveries/{id}/retry` | Send an undelivered event again now | `manage` | — |

Setting the address, removing it and making its secret are dashboard-only on purpose: a leaked key must not be able to send your customers' events elsewhere. A key reads the webhook (never the secret), sends a test and reads and retries the delivery log. The first `PUT` answers with the `secret`, shown once.

### Panel address

| Method | Path | What it does | Scope | Charge |
|---|---|---|---|---|
| `GET` | `/panel-domain` | Your panel address | any | — |
| `PUT` | `/panel-domain` | Set your panel address | `manage` | — |
| `DELETE` | `/panel-domain` | Stop using your panel address | `manage` | — |
| `POST` | `/panel-domain/verify` | Check your panel address reaches us | `manage` | — |

`PUT` names the CNAME to add at your DNS; `POST /panel-domain/verify` checks it.

### Catalog

| Method | Path | What it does | Scope | Charge |
|---|---|---|---|---|
| `GET` | `/plans` | Plans on sale | any | — |
| `GET` | `/nests` | Nests (groups of eggs) | any | — |
| `GET` | `/eggs` | Eggs (what a server runs) | any | — |
| `GET` | `/nodes` | Nodes open to new servers | any | — |

### Dashboard only (not for keys)

These four take a signed-in dashboard session. A bearer key answers `403`: "API keys are managed from the dashboard, signed in, not with a key." They are not in the OpenAPI file for that reason.

| Method | Path | What it does |
|---|---|---|
| `GET` | `/api-keys` | List your keys (prefix and metadata, never the key) |
| `POST` | `/api-keys` | Make a key — needs two-factor on the account; shown once |
| `PATCH` | `/api-keys/{id}` | Change a key's scopes, allow-list or label |
| `DELETE` | `/api-keys/{id}` | Delete a key |

## Paging and filters

List endpoints return the newest first. Give `limit` (1–500) and, to continue, `before` with the last `id` you saw; while more remain the answer carries `X-Next-Before`.

| List | Filters |
|---|---|
| `/customers` | `q`, `suspended` |
| `/servers` | `q` (server name or identifier, customer username or email), `customerId`, `suspended`, `expiresBefore` |
| `/transactions`, `/webhook/deliveries` | `limit`, `before` |

## Idempotency

On the three routes that take money, send `Idempotency-Key` (or `idempotencyKey` in the body), up to 100 characters:

- A repeat of a finished request within 24 hours replays the first 2xx answer with the header `Idempotent-Replayed: true`, and charges nothing.
- A repeat while the first is still running answers `409`.
- The same key on a different route or a different body answers `422`.
- If the first request's outcome was lost, the retry answers `409` with `"outcome": "unknown"` — check `GET /servers` before deciding.

Purchases of one shop run one at a time: a second purchase that arrives while the first is running answers `409` "Another purchase from this shop is running. Try again."

## Spend cap and rate limit

- **Daily cap.** `dailySpendCap` is set in the dashboard (`0` is none; a key cannot change it). A request that would cross it is refused `403` before anything is taken, so the UTC day takes at most the cap. Auto-renewals are neither counted nor stopped.
- **Rate limit.** 120 requests a minute per shop, all keys together. Over it: `429` with `Retry-After`.

## Webhook events

Your address is POSTed a JSON body `{"id", "type", "createdAt", "data"}`. `data` carries `serverId`, `customerId`, `name`, `identifier`, `status`, `suspended`, `suspendSource`, `expiresAt` (when set) and whatever the event adds.

| Event | When | Extra fields in `data` |
|---|---|---|
| `server.installed` | A server was bought | — |
| `server.renewed` | Renewed, by you or by auto-renew | — |
| `server.auto_renew_failed` | The wallet could not pay an auto-renewal | — |
| `server.expired` | Switched off at the end of its term | `held` (it was already off for another reason); `afterShopSuspension` |
| `server.deleted` | Deleted: three days after expiry, or by support | — |
| `server.plan_changed` | Its plan was changed | `oldPlanId`, `newPlanId`, `amount`, `upgrade` |
| `server.suspended` | Switched off | `by`: `support`, `you`, `panel`, `renewal` |
| `server.unsuspended` | Switched back on | `by`: same values |
| `wallet.low_balance` | The wallet does not hold the auto-renewals due in the next 7 days; at most once a day while it stays short | `balance`, `needed`, `short`, `servers`, `until` — no server fields |
| `ping` | You called `POST /webhook/test` | — |

The `events` array in `GET /webhook` is informational and does not list `wallet.low_balance`; you can still receive it.

### Headers and the signature

| Header | Value |
|---|---|
| `Webhook-Id` | Same on every retry of the same event — ignore an id you have seen |
| `Webhook-Event` | The event type |
| `Webhook-Signature` | `t=<unix seconds>,v1=<hex>` |

`v1` is the hex HMAC-SHA256 of `<t>.<raw body>` with your webhook secret. Compare it in constant time and refuse a `t` older than five minutes.

### Retries

Answer 2xx within 10 seconds. Anything else is tried again after 1, 5, 15 and 60 minutes, then 3, 6 and 12 hours; after that the event is marked failed. Deliveries are kept in the log for 30 days, and you can retry one by hand with `POST /webhook/deliveries/{id}/retry`.

## Errors

| Status | Meaning |
|---|---|
| `400` | The body could not be read, or a field is missing |
| `401` | No key, or the key is wrong: `{"error": "Unauthorized: ...", "message": "Unauthorized: ..."}` (missing and wrong differ only in the text) |
| `403` | Scope missing; address not on the allow-list; the daily cap would be crossed; the shop is suspended (non-`GET`); a dashboard-only route |
| `404` | Nothing with that id in your shop, or the shop is not on v1 yet |
| `409` | Another purchase is running; an idempotent repeat of a request still running; an outcome that was lost (`"outcome": "unknown"`); the server's state refuses the action |
| `422` | A field failed validation, or an `Idempotency-Key` was reused for a different route or body |
| `429` | Over 120 requests a minute; wait for `Retry-After` |

## See also

- [Resellers](/v1/billing/reseller/) — the program, and how to make and scope a key
- [Plans](/v1/billing/plans/) — the catalog in customer terms
- [Errors](/v1/reference/errors/) — the standard error shapes across the product
