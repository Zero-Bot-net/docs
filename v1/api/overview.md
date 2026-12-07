---
title: Overview
nav_section: api
nav_order: 1
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

The client API lets you control your servers from your own code, without the web panel. Every endpoint sits under one base URL: `https://panel.zero-bot.net/api/client`. The web panel itself runs on this same API — its pages call these routes for everything you click.

## When you need it

- You write a script that manages your server: start it, fetch its stats, automate a backup.
- You use the WaifuHost Android app. It talks to the panel through this API.
- You build your own tool, bot or dashboard on top of your servers.
- You need something the web panel has no tab for. Subusers and databases have no tab in this panel's web UI — they are API-only.

## How it works

### 1. Get a key

Create an API key on your account page in the panel: see [Your panel account](/v1/panel/account/).

A client key is one string: `ptlc_`, then 11 characters that name the key, then 32 secret characters. The first 16 characters (`ptlc_` plus the 11) identify the key; the rest is the secret. You can hold up to 25 keys on one account.

### 2. Send it as a bearer token

Put the whole key in one header on every request:

```
Authorization: Bearer ptlc_abcd1234efg0123456789abcdef0123456789abcdef
```

That key is invented; its shape is real. Application keys (they start with `ptla_`) do not work here — the client API answers 403 for them.

### 3. Two-factor authentication

If the panel requires two-factor authentication (2FA) on your account and you have not turned it on yet, nearly every endpoint answers `400` with the code `TwoFactorAuthRequiredException`. Turn 2FA on from your account page and the same key then works. The only endpoints that skip this check are the ones that show your account details and the ones that manage 2FA itself.

### 4. Every response is wrapped

One object comes back wrapped in `object` and `attributes`, with an optional `meta` block. Here is `GET /api/client/servers/a1b2c3d4`, shortened — the real response carries more fields:

```json
{
  "object": "server",
  "attributes": {
    "server_owner": true,
    "identifier": "a1b2c3d4",
    "internal_id": 1,
    "uuid": "a1b2c3d4-0000-4000-8000-000000000001",
    "name": "My example server",
    "node": "example-node",
    "sftp_details": { "ip": "sftp.example.com", "port": 2022 },
    "description": "A server invented for this page.",
    "limits": {
      "memory": 1024,
      "swap": 0,
      "disk": 5120,
      "io": 500,
      "cpu": 100,
      "threads": null,
      "oom_disabled": false
    },
    "status": null,
    "is_suspended": false,
    "is_installing": false,
    "is_transferring": false
  },
  "meta": {
    "is_server_owner": true,
    "user_permissions": ["*"]
  }
}
```

A list is an `object` of `"list"` with a `data` array and a pagination block in `meta`:

```json
{
  "object": "list",
  "data": [
    {
      "object": "server",
      "attributes": { "identifier": "a1b2c3d4", "name": "My example server" }
    }
  ],
  "meta": {
    "pagination": {
      "total": 1,
      "count": 1,
      "per_page": 50,
      "current_page": 1,
      "total_pages": 1,
      "links": {}
    }
  }
}
```

The `attributes` above are shortened too; the per-area pages show each response in full.

### 5. Pagination

List endpoints are paginated. Two query parameters control it: `per_page` and `page`, for example `?per_page=100&page=2`. The default and the maximum depend on the endpoint:

| Endpoint | Default per page | Maximum per page |
|---|---|---|
| Your servers (`GET /api/client`) | 50 | 100 |
| Activity (account and server) | 25 | 100 |
| Backups list | 20 | 50 |

Other list endpoints have their own numbers; the page for that area says them where they were measured.

### 6. Errors come in one shape

Every error is a JSON body with an `errors` array. Each entry has `code`, `status` and `detail`:

```json
{
  "errors": [
    {
      "code": "NotFoundHttpException",
      "status": "404",
      "detail": "The requested resource does not exist on this server."
    }
  ]
}
```

A `422` adds a `meta` block naming the field and the rule that failed:

```json
{
  "errors": [
    {
      "code": "ValidationException",
      "status": "422",
      "detail": "The name field is required.",
      "meta": { "source_field": "name", "rule": "required" }
    }
  ]
}
```

### 7. The whole API in one file

Every endpoint is also described in one machine-readable file, the [OpenAPI specification](/v1/api/openapi.json). Point a code generator or an API client at it instead of writing calls by hand.

## Examples

List your servers with curl. The server list lives at `GET /api/client`:

```sh
curl -s \
  -H "Authorization: Bearer ptlc_abcd1234efg0123456789abcdef0123456789abcdef" \
  "https://panel.zero-bot.net/api/client"
```

Pick a page and a page size the same way:

```sh
curl -s \
  -H "Authorization: Bearer ptlc_abcd1234efg0123456789abcdef0123456789abcdef" \
  "https://panel.zero-bot.net/api/client?per_page=100&page=2"
```

The same call in JavaScript, reading the list envelope:

```js
const key = "ptlc_abcd1234efg0123456789abcdef0123456789abcdef"; // invented

const res = await fetch("https://panel.zero-bot.net/api/client", {
  headers: { Authorization: `Bearer ${key}` },
});
if (!res.ok) throw new Error(`API answered ${res.status}`);

const body = await res.json();
for (const item of body.data) {
  console.log(item.attributes.identifier, item.attributes.name);
}
```

## Limits and rules

- **Rate limit: 256 requests per minute**, counted per account — all your keys share one bucket. This is the live production value, checked on 7 December 2026.
- Some endpoints add their own, smaller limits on top. The endpoint that mints a websocket token allows 5 requests a minute, counted per server.
- **Request body caps: 8 MiB in general, 64 MiB on endpoints whose body is a file's content.** Over the cap the API answers `413` with the code `PostTooLargeException`.
- **Pagination:** `per_page` and `page`; the defaults and caps per endpoint are in the table above.
- **Up to 25 API keys** on one account.
- Every number in one place: see [Limits](/v1/reference/limits/).

## Errors and troubleshooting

The error body is shown above under "How it works". What the statuses mean here:

| Status | Code | What it means |
|---|---|---|
| 400 | `TwoFactorAuthRequiredException` | 2FA is required on your account and you have not turned it on. See step 3 above. |
| 401 | `AuthenticationException` | No key, or the key is wrong. The detail reads "Unauthenticated.". |
| 403 | `AccessDeniedHttpException` | The key is fine, but you may not do that: a missing permission on that server, or an action the panel does not allow. |
| 403 | (with a `ptla_` key) | You sent an application key. Client endpoints need a `ptlc_` client key; the detail says so. |
| 403 | `product_server` | That server runs a hosted product bought through the billing app, and this setting is managed for you. See [Servers](/v1/api/servers/). |
| 404 | `NotFoundHttpException` | The thing does not exist — or you have no access to it at all. The panel does not tell those two apart, so a server you were never given also answers 404. |
| 409 | `ServerStateConflictException` | The server's state refuses the action: it is suspended, still installing, under restoration, being moved, or its node is under maintenance. |
| 413 | `PostTooLargeException` | Your request body is over the 8 MiB (or 64 MiB) cap. Send less. |
| 422 | `ValidationException` | The body failed validation. `meta.source_field` and `meta.rule` name the field and the rule. |
| 429 | `ThrottleRequestsException` | You hit the 256-per-minute limit (or an endpoint's own limit). The detail reads "Too Many Attempts.". Wait a minute, then slow down. |

**Two different 429s.** The rate limit's 429 has the standard body above. The agent relay has its own 429 with a different body: `{"error": "queue full", "detail": "the agent is offline and its queue is full"}`. That one is not about your request rate — it means the assistant is offline and busy, so wait and try again. See [Agent relay](/v1/api/agent-relay/).

Every error code in one table: see [Errors](/v1/reference/errors/).

## See also

The rest of the API reference, by what you want to do:

| You want to… | Page |
|---|---|
| List servers, read one server's details | [Servers](/v1/api/servers/) |
| Start, stop or restart; send a command to the console | [Power and console](/v1/api/power-and-console/) |
| The live terminal and stats connection | [WebSocket](/v1/api/websocket/) |
| Read, upload, rename or delete files | [Files](/v1/api/files/) |
| Old versions of a file; restore one | [File history](/v1/api/file-history/) |
| Deleted files: restore, or delete for good | [Trash](/v1/api/trash/) |
| Make, list, download or delete backups | [Backups](/v1/api/backups/) |
| Run tasks on a schedule | [Schedules](/v1/api/schedules/) |
| IP and port allocations; custom domains | [Network](/v1/api/network/) |
| Startup command, docker image, variables | [Startup](/v1/api/startup/) |
| Environment values (`.env`) | [Environment](/v1/api/environment/) |
| Give another account access to your server | [Subusers](/v1/api/subusers/) |
| Server databases | [Databases](/v1/api/databases/) |
| The AI Assistant chat from your own client | [Agent relay](/v1/api/agent-relay/) |
| Your account, keys, SSH keys, pins, activity | [Account](/v1/api/account/) |
| Every endpoint in machine-readable form | [OpenAPI specification](/v1/api/openapi.json) |

- [Your panel account](/v1/panel/account/) — where keys, 2FA and SSH keys live in the web panel.
- [Errors](/v1/reference/errors/) — the standard error body and every error code.
- [Limits](/v1/reference/limits/) — every number in one table.
