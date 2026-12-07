---
title: Databases
nav_section: api
nav_order: 14
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

A server database is a MySQL database that the panel creates for your server on a database host. The panel also creates a database user with its own password and gives that user access to the database. Your bot can then connect to the host and store its data there.

There is no Databases tab in the web panel. This fork removed the tab, so databases are API-only today: you manage them through the four endpoints on this page.

## When you need it

Use these endpoints when:

- your bot needs a MySQL database to store its data;
- you want to create, list, inspect or delete server databases from a script or an app;
- a database password leaked and you want a fresh one.

You need a client API key (a `ptlc_` key) and your server's id. Both are explained in [Client API overview](/v1/api/overview/).

## How it works

Every call in this page uses the same base path:

```
https://panel.zero-bot.net/api/client/servers/{server}
```

Replace `{server}` with your server's id. Put your key in the Authorization header. The key below is invented:

```
Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk
```

Every response uses the standard client API envelope. Errors use the standard error body. Both are explained in [Client API overview](/v1/api/overview/).

Each endpoint checks a permission:

| Endpoint | Permission |
|---|---|
| List databases | `database.read` |
| Create a database | `database.create` |
| Rotate the password | `database.update` |
| Delete a database | `database.delete` |
| See the password | `database.view_password` |

The server owner has all of these. A subuser needs each one granted — see [Subusers API](/v1/api/subusers/). A caller with no link to your server gets a 404, not a 403.

### GET /databases — list

Lists the server's databases. Query parameters: `include=password` — optional. It adds each database's password to the response. It shows the password only when your key may see it (`database.view_password`). Without that permission the password slot is a null resource, not an error. Without the parameter, the response carries no password block at all.

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/databases?include=password"
```

Response: a list in the standard envelope. Every value below is invented:

```json
{
  "object": "list",
  "data": [
    {
      "object": "server_database",
      "attributes": {
        "id": "moQ7vRjK",
        "host": { "address": "10.0.0.1", "port": 3306 },
        "name": "s7_mybotdb",
        "username": "u7_qz3Kw9xLm2",
        "connections_from": "%",
        "max_connections": null
      },
      "relationships": {
        "password": {
          "object": "database_password",
          "attributes": { "password": "kR8mVq2!zLx4.pA9wYB6+eTf" }
        }
      }
    }
  ]
}
```

Key by key:

- `id` — a short mixed-case string, not the name. Use it in the URL of the rotate and delete calls.
- `host` — where your bot connects: address and port.
- `name` — the database's real name on the host. The panel puts `s` and your server's number in front of the name you chose.
- `username` — the database user the panel made for this database.
- `connections_from` — the value you sent as `remote`: the place connections are allowed from. `%` means anywhere.
- `max_connections` — `null` when the host sets no cap.

The list is not paginated. There is no `meta` block.

Errors: the standard error body. A subuser without `database.read` gets 403.

### POST /databases — create

Creates a database on a database host. Body: two JSON fields.

- `database` — the name. Required. 3 to 48 characters. Only letters, numbers, dashes and underscores. It must not be in use on this server already.
- `remote` — where connections to this database are allowed from. This becomes the host part of the database user (`username`@`remote`). `%` allows any address. Also allowed: letters, numbers, underscore, dash, slash, dot and colon — so a single address like `10.0.0.1` or a range like `10.0.0.0/8` works too.

Two things the panel does for you:

- The real name is `s` + your server's number + `_` + your name, cut so the whole name stays within 48 characters. The response shows the real name in `name`.
- The panel makes the username and a random 24-character password.

The panel puts the database on a host tied to your server's node when one exists. Otherwise it picks a random host.

```bash
curl -sS -X POST \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  -H "Content-Type: application/json" \
  -d '{"database":"mybotdb","remote":"%"}' \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/databases"
```

Response: one `server_database` entry with the same keys as the list, plus `relationships.password` — the fresh password when your key may see passwords, a null resource when it may not.

Errors, each with its exact code:

- 400 `DisplayException` — "Cannot create additional databases on this server: limit has been reached."
- 400 `NoSuitableDatabaseHostException` — "No database host was found that meets the requirements for this server."
- 400 `DuplicateDatabaseNameException` — "A database with that name already exists for this server."
- 422 `ValidationException` — a field broke a rule. The body names the field and the rule.
- 429 `ThrottleRequestsException` — "Too Many Attempts." Creating databases is limited to 2 per minute per server.

### POST /databases/{database}/rotate-password

Gives the database user a fresh random password. The old password stops working. Replace `{database}` with the `id` from the list or create response. The call takes no body.

```bash
curl -sS -X POST \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/databases/moQ7vRjK/rotate-password"
```

Response: the same entry shape as create, with the new password in `relationships.password` when your key may see passwords.

Errors: the standard error body. An id that is not one of this server's databases gives a 404.

### DELETE /databases/{database}

Deletes the database and its user from the host. The data is gone for good.

```bash
curl -sS -X DELETE \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/databases/moQ7vRjK"
```

Response: 204, no body.

Errors: the standard error body. An id that is not one of this server's databases gives a 404.

## Examples

### Give your bot a database, step by step

1. Call `POST /databases` with the name and `remote`. Note the `host`, the `name`, the `username` and the password.
2. Point your bot at the host address and port, with the database name, the username and the password.
3. If the password leaks, call `POST /databases/{database}/rotate-password`, then update your bot with the new password.
4. When the bot no longer needs the database, call `DELETE /databases/{database}`.

### List and read a password in JavaScript

```js
const base =
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001";
const key = "ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk";

const res = await fetch(base + "/databases?include=password", {
  headers: { Authorization: "Bearer " + key },
});
const body = await res.json();
for (const item of body.data) {
  const a = item.attributes;
  console.log(
    a.name,
    a.host.address + ":" + a.host.port,
    item.relationships.password.attributes?.password ?? "no permission"
  );
}
```

Both values are invented. A key without `database.view_password` prints `no permission`, because the password slot is a null resource.

## Limits and rules

- The name: 3 to 48 characters, letters, numbers, dashes and underscores only, unique per server. The panel prefixes it with `s<server-number>_`, and the final name still fits within 48 characters.
- `remote` must match its allowed characters: letters, numbers, underscore, dash, slash, dot, percent, colon.
- Your server has a maximum number of databases. Past it, create answers 400.
- Create is throttled: 2 per minute per server. Past it, 429.
- The whole client API allows 256 requests per minute per user. See [Client API overview](/v1/api/overview/).
- There is no web UI for databases in this fork. The API is the only way.
- Delete removes the database on the host for good. There is no undo.

## Errors and troubleshooting

- **400 `DisplayException` — "Cannot create additional databases on this server: limit has been reached."** Your server already has its maximum number of databases. Delete one you no longer need, or ask support for a higher limit.
- **400 `NoSuitableDatabaseHostException` — "No database host was found that meets the requirements for this server."** The panel found no database host to place the database on. Ask support.
- **400 `DuplicateDatabaseNameException` — "A database with that name already exists for this server."** Pick another name. The check also runs against the final name, the one with the `s<server-number>_` prefix.
- **429 `ThrottleRequestsException` — "Too Many Attempts."** You created more than two databases within a minute. Wait a minute and retry.
- **Rotate or delete answers 404.** The id must be one of this server's databases. Take it from the list or create response.
- **The password comes back as a null resource.** Your key lacks `database.view_password`. The owner always has it. A subuser needs it granted.
- **Any other error.** Errors use the standard client API body: `{"errors": [{code, status, detail}]}`. Read it in [Client API overview](/v1/api/overview/) or [Errors](/v1/reference/errors/).

## See also

- [Client API overview](/v1/api/overview/) — keys, the base URL, the envelope, the rate limit, the error body.
- [Servers API](/v1/api/servers/) — how to find your server's id.
- [Subusers API](/v1/api/subusers/) — granting database permissions to another person.
- [Errors](/v1/reference/errors/) — the standard error body in detail.
