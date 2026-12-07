---
title: Network
nav_section: api
nav_order: 10
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

The network endpoints manage your server's addresses (its *allocations*) and its custom domains. Each allocation is one IP and port pair that your server listens on.

## When you need it

Use these endpoints to:

- list the allocations your server holds;
- ask for one more allocation;
- write a note on an allocation, or make it the primary one;
- give an allocation back;
- check whether your server may use custom domains at all;
- add a custom domain, list your domains, verify one, or remove one.

The panel's Network page does all of this through the same endpoints. If you only click, start at [Network](/v1/panel/network/) and [Custom domains](/v1/panel/domains/).

## How it works

Every endpoint here hangs off one server:

```
https://panel.zero-bot.net/api/client/servers/{server}/network/…
```

`{server}` is the server's UUID. Authenticate with your `ptlc_` client key in the `Authorization` header, the same as every client API call. The rules are on the [API overview](/v1/api/overview/) page.

Notes that apply to the whole group:

- **Permissions.** Each endpoint names a permission below. The server's owner has them all. A subuser needs the permission to be granted. A caller with no relation to the server gets a 404, not a 403: the panel does not confirm the server exists to strangers.
- **Envelope.** Every answer except `custom-domain-allowed` is wrapped: single items are `{"object": …, "attributes": {…}}`, lists are `{"object": "list", "data": […]}`. The two lists in this group are not paginated — you get every row in one answer.
- **Path values.** An unknown allocation or domain id in the path — including one that belongs to another server — answers 404 `NotFoundHttpException` with the detail `The requested resource could not be found on the server.`

### List the allocations — `GET /network/allocations`

Returns every allocation the server holds, in one answer. Needs the `allocation.read` permission.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/allocations' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

The UUID and the key are invented; put yours in. The answer (values invented too):

```json
{
    "object": "list",
    "data": [
        {
            "object": "allocation",
            "attributes": {
                "id": 1,
                "ip": "10.0.0.1",
                "ip_alias": "game-node-1.example.com",
                "port": 25565,
                "notes": "main port",
                "is_default": true
            }
        },
        {
            "object": "allocation",
            "attributes": {
                "id": 2,
                "ip": "10.0.0.1",
                "ip_alias": "game-node-1.example.com",
                "port": 25575,
                "notes": null,
                "is_default": false
            }
        }
    ]
}
```

The keys: `id`, `ip`, `ip_alias`, `port`, `notes` (null when none), `is_default` (true on the primary allocation). When the panel hides node addresses from your account, `ip` carries the alias (the hostname) instead of the address; an allocation with no alias always keeps its address.

### Ask for one more allocation — `POST /network/allocations`

Gives the server one more allocation. The panel picks a free port on the node for you; there is nothing to send in the body. Needs the `allocation.create` permission.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/allocations' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

On success the answer is the new allocation as a single item — the same shape as one `data` entry above, with `is_default` false.

The panel limits how many allocations a server may take. When the server already holds its limit, this call fails with 400 `DisplayException` and the detail:

```
Cannot assign additional allocations to this server: limit has been reached.
```

The panel's own Network page shows the same number as "You are currently using X of Y allowed allocations for this server."

This route also has its own rate limit, on top of the account-wide one: **2 requests per minute for the same server**. A third call inside one minute answers 429 `ThrottleRequestsException`, `Too Many Attempts.` — wait and retry.

Two more 400s you can meet here, both with the class name in `code`:

- `AutoAllocationNotEnabledException` — `Server auto-allocation is not enabled for this instance.`
- `NoAutoAllocationSpaceAvailableException` — `Cannot assign additional allocation: no more space available on node.`

### Set the notes — `POST /network/allocations/{allocation}`

Writes a note on one allocation. Needs the `allocation.update` permission.

Parameter: `notes` in the JSON body — a string of at most **256 characters**, or `null` to clear it. The key must be present even when you send `null`.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/allocations/2' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"notes": "voice chat port"}'
```

The answer is the updated allocation as a single item. A `notes` that breaks the rule (over 256 characters, or a non-string) answers 422 `ValidationException` with the offending field and rule in `meta` (see [Errors](/v1/reference/errors/)).

### Make it the primary — `POST /network/allocations/{allocation}/primary`

Makes one allocation the server's primary address. The old primary simply stops being it. No body. Needs the `allocation.update` permission.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/allocations/2/primary' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

The answer is that allocation as a single item, now with `is_default` true.

### Give an allocation back — `DELETE /network/allocations/{allocation}`

Unassigns one allocation from the server. The address returns to the node's free pool; your server stops listening on it. Needs the `allocation.delete` permission.

```sh
curl -X DELETE 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/allocations/2' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

On success: 204 No Content, an empty body.

Two refusals, both 400 `DisplayException`:

- the primary allocation — `You cannot delete the primary allocation for this server.` Make another one primary first.
- a server whose allocation limit is not set — `You cannot delete allocations for this server: no allocation limit is set.`

### Check whether custom domains are allowed — `GET /network/custom-domain-allowed`

One look before you add a domain: does this server allow custom domains at all? Any caller who can see the server may ask; no extra permission.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/custom-domain-allowed' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

The answer is the one route here without the envelope:

```json
{"allowed": true}
```

`allowed` is true when the server's own flag is on, and also true when you are a root admin — the answer says what *you* may do, not just what the server permits.

### List the domains — `GET /network/domains`

Returns the server's custom-domain rows, in one answer. Needs the `allocation.read` permission.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/domains' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

The answer (values invented):

```json
{
    "object": "list",
    "data": [
        {
            "object": "server_domain",
            "attributes": {
                "id": 1,
                "server_id": 17,
                "domain": "mybot.example.com",
                "allocation_id": 1,
                "verified": true,
                "dns": "ok",
                "dns_target": "srv-a1b2.example.com"
            }
        }
    ]
}
```

The keys: `id`, `server_id`, `domain`, `allocation_id` (the allocation the domain points at), `verified`. On every **verified** row the panel adds two more, from a live DNS check it caches for ten minutes:

- `dns` — one word:
  - `ok` — the domain resolves to this server's node.
  - `proxied` — it resolves, but to Cloudflare. That is fine if you chose the orange cloud; keep SSL/TLS on Full.
  - `wrong` — it resolves to some other address.
  - `missing` — it does not resolve at all.
- `dns_target` — the address to point it at: your server's own application address when it has one, otherwise the allocation's IP.

Unverified rows carry no `dns` and no `dns_target`.

### Add a domain — `POST /network/domains`

Attaches a domain to the server, pointed at one allocation. Needs the `allocation.update` permission, and custom domains must be allowed for the server — otherwise 403 `AccessDeniedHttpException`, `Custom domains are not enabled for this server.`

Parameters, in the JSON body:

| Field | Rule |
|---|---|
| `domain` | required, string, at most 255 characters |
| `allocation_id` | required, an integer — the allocation the domain targets |

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/domains' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"domain": "mybot.example.com", "allocation_id": 1}'
```

The answer is the new row as a single `server_domain` item, with `verified` false:

```json
{
    "object": "server_domain",
    "attributes": {
        "id": 2,
        "server_id": 17,
        "domain": "mybot.example.com",
        "allocation_id": 1,
        "verified": false
    }
}
```

The row starts unverified. Call the verify endpoint next.

The 400 refusals, each `BadRequestHttpException`:

- `This is not a valid domain name.`
- `This domain cannot be used.` — the name is one the platform itself answers for.
- `The selected allocation does not belong to this server.`
- `This domain is already attached to this server. Its DNS record is what is missing: point it at the address this server already has and it works again.`
- `This domain is already in use by another server.`

A missing or malformed field answers 422 `ValidationException` instead.

### Verify a domain — `POST /network/domains/{domain}/verify`

Checks your DNS and, when it proves the domain is yours, marks the row verified. No body. Needs the `allocation.update` permission.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/domains/2/verify' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

Proof is either of:

- a TXT record named `_zerobot` on the domain, holding the server's UUID;
- a CNAME (DNS only) pointing at your server's own application address.

Behind a proxy such as Cloudflare's orange cloud the CNAME is hidden, so only the TXT record works.

On success the answer is the row as a single item, `verified` now true. When the DNS does not prove it yet, the call answers 400 `BadRequestHttpException`, `DNS verification failed. To prove the domain is yours, …` — the rest of the detail names the exact record to add, including your server's UUID for the TXT record.

### Remove a domain — `DELETE /network/domains/{domain}`

Detaches a domain from the server. Needs the `allocation.update` permission.

```sh
curl -X DELETE 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network/domains/2' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

On success: 204 No Content. One refusal: an address the platform generated for you answers 400 `BadRequestHttpException`, `This address is managed by WaifuHost and cannot be removed.`

## Examples

**Walk the whole flow in JavaScript** — list, add one allocation, note it, then add and verify a domain:

```js
const base = "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/network";
const headers = { Authorization: "Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" };

// 1. What does the server hold today?
const allocations = await (await fetch(`${base}/allocations`, { headers })).json();
console.log(allocations.data.map(a => `${a.attributes.ip}:${a.attributes.port}`));

// 2. Ask for one more, then give it a note.
const created = await (await fetch(`${base}/allocations`, { method: "POST", headers })).json();
await fetch(`${base}/allocations/${created.attributes.id}`, {
  method: "POST",
  headers: { ...headers, "Content-Type": "application/json" },
  body: JSON.stringify({ notes: "extra port" }),
});

// 3. Add a domain against the primary allocation, then verify it.
const primary = allocations.data.find(a => a.attributes.is_default);
const domain = await (await fetch(`${base}/domains`, {
  method: "POST",
  headers: { ...headers, "Content-Type": "application/json" },
  body: JSON.stringify({ domain: "mybot.example.com", allocation_id: primary.attributes.id }),
})).json();
const verified = await (await fetch(`${base}/domains/${domain.attributes.id}/verify`, {
  method: "POST",
  headers,
})).json();
console.log("verified:", verified.attributes.verified);
```

All values in the script are invented. Remember the 2-per-minute rate limit on the add-allocation call if you loop it.

## Limits and rules

- **The allocation count limit.** Each server may take only so many allocations. At the limit, `POST /network/allocations` fails with the 400 above. The count is per server.
- **The add-allocation rate limit.** 2 calls per minute per server on `POST /network/allocations` — this is the route's own limit, on top of the account-wide rate limit every client API call shares (see the [API overview](/v1/api/overview/)). Exceeding it answers 429.
- **Notes.** At most 256 characters. The key must be present, even as `null`.
- **Domain names.** At most 255 characters. A domain can be attached to one server only.
- **The primary allocation** cannot be deleted. Make another allocation primary first.
- **The DNS check** in the domains list is cached for ten minutes; a fix you just made may take that long to show as `ok`.
- Every measured number in one table lives on the [Limits](/v1/reference/limits/) page.

## Errors and troubleshooting

Every answer in this group follows the standard error body; the codes and the body's exact shape are on the [Errors](/v1/reference/errors/) page. What you can meet here:

- **400** — the refusals quoted above, each with its class name in `code` (`DisplayException`, `BadRequestHttpException`, or the allocation-specific classes).
- **401** — `AuthenticationException`, `Unauthenticated.` Your key is missing or not valid.
- **403** — `AccessDeniedHttpException`:
  - `This action is unauthorized.` — your account lacks the endpoint's permission on this server.
  - `Custom domains are not enabled for this server.` — the server's flag is off and you are not a root admin.
- **404** — `NotFoundHttpException`. An unknown server answers `The requested resource does not exist on this server.`; an unknown allocation or domain answers `The requested resource could not be found on the server.` The second is also what another server's allocation or domain id looks like — the panel does not reveal whose it is.
- **409** — `ServerStateConflictException`. The server is in a state that blocks the action — for example suspended, or its node is under maintenance. The detail names the state.
- **422** — `ValidationException`. A body field broke its rule; `meta` carries the field and rule.
- **429** — `ThrottleRequestsException`, `Too Many Attempts.` Either the account-wide rate limit or the add-allocation route's own 2-per-minute limit.

**I get 400 "limit has been reached" but I deleted one first.** Deleting an allocation returns it to the node's free pool, but the count that matters is how many the server holds, and it dropped only when the delete answered 204. Retry the delete, and check the panel's Network page, which shows "You are currently using X of Y allowed allocations for this server."

**My verify keeps failing.** Read the detail text: it names the exact TXT record (`_zerobot` with your server's UUID) or CNAME to add. If your domain is behind Cloudflare's orange cloud, the CNAME cannot prove anything — the TXT record is the only way.

**The domains list says `missing` though I added the record.** The DNS answer is cached for ten minutes. Wait, then ask again.

## See also

- [API overview](/v1/api/overview/) — client keys, the `Authorization` header, the envelope, and the account-wide rate limit.
- [Network](/v1/panel/network/) — the panel page that runs on these endpoints.
- [Custom domains](/v1/panel/domains/) — the DNS walkthrough in the panel, with the `_zerobot` TXT record.
- [Errors](/v1/reference/errors/) — the standard error body and every exception string.
- [Limits](/v1/reference/limits/) — every measured number in one table.
