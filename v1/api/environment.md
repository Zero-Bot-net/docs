---
title: Environment
nav_section: api
nav_order: 12
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

Three endpoints that read and set a server's environment variables over the client API — the same variables the panel's [Environment tab](/v1/panel/environment/) shows, and the ones your bot reads at runtime (`process.env` in Node.js, `os.environ` in Python, `os.Getenv` in Go).

These routes are ZeroBot additions. Upstream Pterodactyl does not have them, so a stock Pterodactyl client library will not either.

## When you need it

- Set a token or a setting from a script, with no panel page open.
- Load an existing `.env` file into a server as part of a setup tool.
- Keep the variables of many servers in order from one place.

## How it works

Every call sits under one server:

```
/api/client/servers/{server}/environment
```

`{server}` is the server's UUID. Authenticate like every client API call: an `Authorization` header carrying your `ptlc_` client key. The rules are on the [API overview](/v1/api/overview/) page.

In the panel, the Environment tab needs the `startup` permission to open and `startup.update` to edit. The client API's own subuser rules apply here as everywhere: the needed permission missing → 403, no relation to the server → 404. TODO-VERIFY: the exact permission string these three endpoints check.

### Read the current list — `GET /api/client/servers/{server}/environment`

No body. The answer carries the server's variables, together with the server's variable limit — the limit the panel page counts "{n} of {limit} variables" against. The panel page starts from a default of 100 until the answer arrives; the answer's value wins.

The values come along with the names. Hiding them is a panel-page display feature only: anyone who can call this endpoint can read them.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/environment' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

The UUID and the key are invented; put yours in.

TODO-VERIFY: the exact response shape — the envelope (the `object`/`attributes` wrapper client API answers use), the per-variable fields, and the field that carries the limit. The general envelope is on the [overview](/v1/api/overview/) page.

### Preview a .env — `POST /api/client/servers/{server}/environment/parse`

Body: `content`, the whole `.env` text as one string:

```json
{"content": "DISCORD_TOKEN=your-token-here\nPREFIX=!"}
```

The values are invented; put yours in.

This endpoint turns `.env` text into variables and **saves nothing**. Use it to look before you change anything: parse the text, check what the panel reads out of it, then send the list you want with the replace call below.

The panel page feeds this one endpoint from three places — a `.env` pasted into a row's name box, the "Paste .env" box, and the "Upload .env" file picker. A file chosen there is read in the browser; only its text is sent. For the API there is one import path: the text itself, in `content`.

Merging is the caller's job. The panel page takes the parsed variables and merges them into its table — a name that already exists takes the new value — and your program should do the same before it replaces the list. When the text holds no variables, the panel page reports "{source} has no variables in it."

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/environment/parse' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"content":"DISCORD_TOKEN=your-token-here\nPREFIX=!"}'
```

Two open points on this endpoint:

- The 256 KB limit is the panel page's, not the API's. The "Upload .env" picker refuses a file over 256 KB ("{file} is too large to be an environment file.") before any request is made. No limit on `content` itself is recorded. TODO-VERIFY: whether the endpoint enforces its own size limit on `content`.
- TODO-VERIFY: the exact response shape — what a normal parse returns, and what text with no variables in it returns.

### Replace the whole list — `PUT /api/client/servers/{server}/environment`

Body: `variables`, the whole new list.

This is a replace, not a merge. Whatever you send **is** the new list. Anything missing from it is removed from the server. Keep a variable in the list if you want to keep it at all.

The panel takes all of it or none of it: a refused list changes nothing.

Names the server already gets from its Startup settings, and the panel's own names such as `STARTUP`, cannot be set here. Changes apply the next time the server starts.

```sh
curl -X PUT 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/environment' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"variables": <the whole new list>}'
```

The `<the whole new list>` placeholder is deliberate. The fact sheets record that the body is `variables` carrying the whole list, but not how one variable is written inside it. TODO-VERIFY: the per-variable entry shape, and the response the endpoint answers with.

## Examples

**JavaScript: read, preview, then replace**

```js
const base = "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001";
const auth = { Authorization: "Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" };

// 1. Read the current list.
const current = await fetch(`${base}/environment`, { headers: auth }).then((r) => r.json());

// 2. Preview a .env. Nothing is saved by this call.
const preview = await fetch(`${base}/environment/parse`, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({ content: "DISCORD_TOKEN=your-token-here\nPREFIX=!" }),
}).then((r) => r.json());

// 3. Merge the preview into the current list yourself (an existing name takes
//    the new value), then PUT the whole merged list. A variable you leave out
//    is removed; the server uses the new list on its next start.
// TODO-VERIFY: the exact response and entry shapes, which decide how the
// merge reads and writes each variable.
```

The UUID, the key and the `.env` values are invented; put yours in.

## Limits and rules

- A name is required; it may use letters, digits and `_` only, must not start with a digit, may be at most **64 characters**, and must be unique in the list.
- Names the server already gets from its Startup settings, and the panel's own names such as `STARTUP`, cannot be set.
- Each server has a variable limit. It comes with the read answer; the panel page shows a default of 100 until then.
- The replace call is all-or-nothing: the panel refuses the whole list or saves the whole list.
- Changes apply the next time the server starts. Restart the server to use them.
- The 256 KB cap belongs to the panel page's upload picker, not to the API.
- Client API calls are throttled at **256 per minute** per account, and request bodies are capped (8 MiB on routes that are not file routes). The details are on the [overview](/v1/api/overview/) page.

## Errors and troubleshooting

The general client API rules, as the fact sheets carry them:

- **403** — an application key (`ptla_`) used on a client route.
- **403** — a subuser without the needed permission for this server.
- **404** — your account has no relation to the server.
- **400** — `TwoFactorAuthRequiredException`: two-factor auth is on for the account and the key does not skip it.
- Every error body is `{"errors":[{code, status, detail}]}`; a validation failure (422) adds `meta.source_field` and `meta.rule`. The exception strings live on the [Errors](/v1/reference/errors/) page.

TODO-VERIFY: the exact statuses and strings these three endpoints answer for a refused list (a bad name, a reserved name) and for a failed parse. The panel page's own messages ("Nothing was saved.", "Give this value a name.") are page text, not API strings.

**A variable disappeared after my replace call.** The call replaces the whole list. Whatever you left out was removed. Send the list again with that variable in it.

**My import saved nothing.** Correct: the parse call saves nothing. Merge the preview into your list, send it with the replace call, then restart the server.

**My change has no effect.** Variables apply on the next start. Restart the server.

**`STARTUP` (or a Startup-tab name) is refused.** Reserved. Change startup variables on the [Startup](/v1/panel/startup/) page or through its API twin.

## See also

- [The Environment tab](/v1/panel/environment/) — the same feature in the panel, with the paste and upload import boxes.
- [API overview](/v1/api/overview/) — client keys, the `Authorization` header, the envelope, the rate limit.
- [Startup](/v1/api/startup/) — the API twin of the Startup tab, whose variable names are reserved here.
- [Errors](/v1/reference/errors/) — the standard error body and the exception strings.
