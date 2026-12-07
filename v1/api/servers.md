---
title: Servers
nav_section: api
nav_order: 2
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

The servers endpoints list the servers your account can see and fetch one
server's full record. Everything else in this API reference hangs off the
`{server}` identifier these calls give you.

## When you need it

You need a server's UUID before you can call any of its other endpoints
(files, backups, the agent relay, and the rest). You also need the list when
you are building a tool that shows someone all of their servers at once.

## How it works

Every request carries your client key the usual way — see
[the API overview](/v1/api/overview/).

### List your servers

`GET /api/client`

Yes — the server list sits at the root of the client API, not under
`/api/client/servers`. Parameters:

| Parameter | What it does |
|---|---|
| `page` | Page number. Below 1 is treated as 1. |
| `per_page` | Items per page. Default **50**, capped at **100**. |
| `type` | `owner` = only servers you own. Default = servers you own **plus** servers shared with you. `admin` and `admin-all` are for root admins (every server they cannot already see / every server on the system); any other value behaves like the default. |
| `uuid`, `name`, `description`, `external_id`, `*` | Filters. Partial, case-insensitive; comma-lists mean OR. The `*` filter also matches an allocation IP or `:port`. |
| `filter[x]` | Not a real filter — an unknown filter name fails the request (see Errors). |

Your pinned servers come first. The response is the standard list envelope;
there is no per-item meta, only the pagination block.

```sh
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" \
  "https://panel.zero-bot.net/api/client?per_page=50"
```

```sh
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" \
  "https://panel.zero-bot.net/api/client?type=owner&name=telegram"
```

The second call lists only servers you own whose name contains "telegram".

### Get one server

`GET /api/client/servers/{server}`

`{server}` is the full UUID or the 8-character short id. This endpoint is
deliberately permissive: a suspended, installing or maintenance-locked server
still answers **200** — the state is in the attributes, not the status code.

What you get:

- the server object (`object: "server"`) with `meta.is_server_owner` and
  `meta.user_permissions`;
- `egg` and `subusers` as includes — `subusers` needs the `user.read`
  permission and is a null resource without it;
- without `startup.read` the startup invocation shows `[hidden]` and the
  variables are null;
- without `allocation.read` you see only the primary allocation, with the
  notes removed.

```sh
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001"
```

### Is this server headless?

`GET /api/client/servers/{server}/headless`

A bare object, **not** wrapped in the usual envelope:

```json
{"headless": false, "product": 0}
```

A headless server is one whose volume the panel does not read: files, file
history, trash, backups, telegram backups and SFTP all answer 403 with the
code `headless` and the detail "Files are not available on this server."
(a root admin bypasses this). The console, power, resources, logs, startup,
environment and settings keep working. `product` is the hosted-product listing
id, or 0 for a normal server.

```sh
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/headless"
```

### Product servers

A server that runs a hosted product answers **403** with the code
`product_server` and the detail "This server runs a hosted product; that
setting is managed for it." when you try to change its reinstall or Docker
image. There is no root-admin exception for this.

## Examples

List your servers from JavaScript:

```js
const res = await fetch("https://panel.zero-bot.net/api/client?per_page=50", {
  headers: { Authorization: "Bearer " + key },
});
const { data, meta } = await res.json();
for (const s of data) console.log(s.attributes.identifier, s.attributes.name);
// meta.pagination.current_page, meta.pagination.total_pages
```

## Limits and rules

- The list shows pinned servers first.
- `per_page` is capped at 100; the default is 50.
- A server your account has no relation to returns **404**, never 403 — it is
  not there as far as you are concerned.
- Suspended and installing servers still answer 200; read the attributes.
- All client routes share the **256 requests/minute** budget described in
  [the overview](/v1/api/overview/).

## Errors and troubleshooting

| Status | Code | When |
|---|---|---|
| 400 | `InvalidFilterQuery` | You passed an unknown filter. The detail names the allowed ones: "Requested filter(s) `X` are not allowed. Allowed filter(s) are `uuid, name, description, external_id, *`." |
| 403 | `AccessDeniedHttpException` | You can see the server but lack the permission for this call. |
| 403 | `product_server` | The server runs a hosted product; the setting is managed for it. |
| 404 | `NotFoundHttpException` | The `{server}` does not exist or is not visible to your account. |
| 429 | `ThrottleRequestsException` | The shared rate limit. Detail: "Too Many Attempts." |

A 404 you did not expect usually means a wrong UUID — check the list call and
copy the exact identifier from it.

## See also

- [The API overview](/v1/api/overview/) — auth, envelopes, errors
- [Power and console](/v1/api/power-and-console/)
- [The websocket](/v1/api/websocket/)
