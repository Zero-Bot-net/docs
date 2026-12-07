---
title: Power and console
nav_section: api
nav_order: 3
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

Two endpoints in the client API that control your server from your own code: one sends a power action, the other sends a console command.

```
POST /api/client/servers/{server}/power
POST /api/client/servers/{server}/command
```

One honest note before the details: the web panel does not use these two endpoints itself. The panel's console page sends its power actions and its console commands over a live websocket instead. These two HTTP endpoints are for scripts, bots and custom clients. For the panel's own streaming way, read [WebSocket](/v1/api/websocket/).

## When you need it

Use these endpoints when you want to:

- start, stop, restart or kill your server from a script;
- send a console command without opening the panel;
- build a bot or tool that manages your server over HTTP.

You need a client API key (a `ptlc_` key). See [Client API overview](/v1/api/overview/) for how to make one.

## How it works

Both endpoints sit under `/api/client/servers/{server}`, where `{server}` is your server's UUID. To find the UUID, list your servers with the [servers endpoint](/v1/api/servers/).

Send every call with an `Authorization` header that carries your key, like any other client API call. The rules are on the [Client API overview](/v1/api/overview/) page.

### POST /api/client/servers/{server}/power

Sends one power action to your server.

The body carries one field, `signal`, with one of four values: `start`, `stop`, `restart` or `kill`.

**Example request** (the key and the UUID are invented examples):

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/power' \
  -H 'Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk' \
  -H 'Content-Type: application/json' \
  -d '{"signal":"start"}'
```

**Response.** TODO-VERIFY: the fact sheets behind this page do not record what this endpoint answers on success, so no response is shown. Run the call against your own server to check.

**State rules.** TODO-VERIFY: the fact sheets do not record what the panel answers when the action does not fit the server's current state — for example, what `stop` answers on a server that is already offline. The panel has a state-conflict error, `ServerStateConflictException`, and when it appears on this endpoint is not recorded either. Do not rely on any state rule here until this is verified.

### POST /api/client/servers/{server}/command

Sends one console command to your server.

The body carries one field, `command`, holding the command you want to send.

**Example request** (the key and the UUID are invented examples):

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/command' \
  -H 'Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk' \
  -H 'Content-Type: application/json' \
  -d '{"command":"say hello"}'
```

**Response.** TODO-VERIFY: the fact sheets do not record this endpoint's success answer either. Run the call against your own server to check.

**State rules.** TODO-VERIFY: the fact sheets do not record whether your server must be online for a command to be accepted, or what is answered when it is not.

## Examples

The same two calls in JavaScript, with the same invented key and UUID:

```js
const base = "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001";
const key = "ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk";

await fetch(`${base}/power`, {
  method: "POST",
  headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ signal: "restart" }),
});

await fetch(`${base}/command`, {
  method: "POST",
  headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ command: "say hello" }),
});
```

## Limits and rules

- These two endpoints are API-only: the web panel never calls them. Its console page sends the same actions over its websocket, as the `set state` and `send command` messages.
- The client API allows 256 requests per minute, per user, measured on the production panel. These two calls share that budget with every other client API call.
- Request bodies are capped at 8 MiB on general routes. Both calls here are far under it.
- The server's owner can always call both. A subuser needs the matching permission for the action; without it the call is refused.
- An application key (`ptla_`) is never accepted on a client route.

## Errors and troubleshooting

Every error is one JSON body: `{"errors":[{code, status, detail}]}`. See [Errors](/v1/reference/errors/) for the full list.

- `AuthenticationException` (401) — the `Authorization` header is missing, or the key is wrong.
- `TwoFactorAuthRequiredException` (400) — your account has two-factor auth on, and the key does not skip it.
- `AccessDeniedHttpException` (403) — a `ptla_` application key was used, or a subuser lacks the permission for the action.
- `NotFoundHttpException` (404) — there is no such server on your account. A user with no relation to the server also gets 404.
- `ValidationException` — the body failed validation. When the answer is 422, it also carries `meta.source_field` and `meta.rule`, naming the field.
- `ThrottleRequestsException` (429) — too many calls. The detail is "Too Many Attempts.".
- `ServerStateConflictException` and `DaemonConnectionException` exist as error codes in the panel. When they appear on these two endpoints is not recorded — see the TODO-VERIFY notes above.

## See also

- [WebSocket](/v1/api/websocket/) — the live connection the panel itself uses for power and commands.
- [Client API overview](/v1/api/overview/) — keys, auth, the response envelope and the rate limit.
- [Servers](/v1/api/servers/) — list your servers and find the UUID for `{server}`.
- [Console](/v1/panel/console/) — the panel's console page, where the same actions appear as buttons.
- [Errors](/v1/reference/errors/) — the standard error body and every exception string.
