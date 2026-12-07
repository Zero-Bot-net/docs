---
title: Agent relay
nav_section: api
nav_order: 15
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/agent-relay.md
---

## What it is

The agent relay is the HTTP API behind the panel's Assistant. Everything that chats with the assistant — the panel's own [Assistant tab](/v1/panel/assistant/), the WaifuHost Android app, or a program you build — speaks these eight routes under `/api/client/servers/{server}/agent`.

## When you need it

You build your own client for the Assistant: a desktop tool, a mobile app, a bot, a terminal. Your program sends messages, reads the assistant's replies and steps, and answers its approval requests. For chatting by hand, the [Assistant tab](/v1/panel/assistant/) is the same thing with no code.

Only two kinds of caller get in: the server's owner, or a root admin. See "Who may call" below before you write any code.

## How it works

All paths sit under the panel's client API:

```
https://panel.zero-bot.net/api/client/servers/{server}/agent...
```

- `{server}` is the server's UUID — the same identifier every other client route already takes.
- Authenticate the same way as every client API call: an `Authorization` header with your `ptlc_` client key. The rules are on the [API overview](/v1/api/overview/) page. A signed-in web session also works; an application key (`ptla_`) does not.

### Who may call

- The **server's owner**, or a **root admin**. No one else.
- No subuser permission opens the relay. A subuser — someone who can see the server but is not the owner and not a root admin — gets `403`.
- A user who cannot see the server at all gets `404`. The panel's server-access check runs first: to them, the server is not there.
- An agent token (`pgag_`) never works on these routes (`403`). Those tokens belong to the in-container agent, which speaks a separate half (`/agent/link`, `/agent/console`) that no client touches.
- If the Assistant is **off** for the server, every route answers `404`. Turning it on is not a client-API call — ask support.

The panel binds `{server}` to your token and checks it before any handler runs. You cannot reach another server's relay by sending a different id: every internal key is built from the server's numeric id, never from a value you send.

### The turn, end to end

1. **Check status** — `GET /agent` tells you whether the assistant is on, online, and busy.
2. **Send a message** — `POST /agent/messages` answers at once with an id.
3. **Read events** — `GET /agent/events` long-polls. Your message, the assistant's steps, its replies and its approval requests all arrive here, in order.
4. **Approve or deny** — when an event of type `confirm` arrives, answer it with `POST /agent/approve` or `POST /agent/deny`.
5. **Manage conversations** — list, rename, and delete them with the three `/agent/conversations` routes.

### The event object

Every event in `GET /agent/events` looks like this:

```json
{
  "type": "user",
  "id": "0f1e2d3c4b5a6978",
  "text": "list my files",
  "tool": "",
  "result": "",
  "args": null,
  "seq": 42,
  "conv": "a1b2c3d4e5f60789",
  "at": "2026-12-07T10:00:00+06:00"
}
```

The values are invented; yours will differ.

| field | meaning |
|---|---|
| `type` | one of `user`, `tool`, `confirm`, `final`, `error`, `note` |
| `id` | 16-hex message id this event belongs to; `user` events carry the id the send returned |
| `text` | the text, capped at 8000 bytes |
| `tool` | the tool name on `tool` and `confirm` events, `""` otherwise |
| `result` | a tool's result as text, capped at 8000 bytes |
| `args` | the tool's arguments, echoed as the agent sent them (object or array); `null` otherwise |
| `seq` | the event counter; strictly increasing |
| `conv` | the conversation id (16 hex) |
| `at` | RFC 3339 arrival time, stamped by the panel |

Ignore fields you do not know. The relay only adds fields (`conv`, `at`, `busy`, `queued`); it never removes one.

### GET /agent — status

```
GET /api/client/servers/{server}/agent
```

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

**200**

```json
{
  "enabled": true,
  "online": true,
  "conv": "a1b2c3d4e5f60789",
  "busy": { "id": "0f1e2d3c4b5a6978", "started_at": "2026-12-07T10:00:02+06:00" }
}
```

- `enabled` is always `true` on a 200. A server with the Assistant off answers `404` instead, so you never see `false`.
- `online` — the agent has polled within the last 60 seconds.
- `conv` — the live conversation id, or `""` before the first message.
- `busy` — the object above while a turn runs, `null` otherwise. It is set when the agent picks your message up and cleared by that turn's `final` or `error` event. It also expires after one hour, so a turn that died does not look busy forever.

Errors: `401` bad token, `403` subuser or agent token, `404` assistant off or no access — all in the standard envelope (see [Errors and troubleshooting](#errors-and-troubleshooting)).

### POST /agent/messages — send a message

```
POST /api/client/servers/{server}/agent/messages
```

Body: `{"text": "list my files"}` — `text` is required, 1–8000 characters. Longer is a `422`.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent/messages' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"text":"list my files"}'
```

**200**

```json
{ "id": "0f1e2d3c4b5a6978", "queued": false }
```

- `id` — a 16-hex message id. Your message comes back as a `user` event carrying this id.
- `queued: false` — the agent is online and will read the message on its next poll.
- `queued: true` — the agent has not polled in 60 seconds (a stopped or booting server). The message waits in the server's queue and is delivered on the agent's first poll. At most **10** messages may wait; the 11th is refused.

**429** when the agent is offline and the queue is full:

```json
{ "error": "queue full", "detail": "the agent is offline and its queue is full" }
```

This is not the rate-limit 429. The two have different bodies; see [Limits and rules](#limits-and-rules).

A message whose text, trimmed and lowercased, is `/clear`, `/reset` or `/new` never reaches the agent: it rotates the conversation, and your next message opens a fresh conversation id.

An older panel answered `409` here when the agent was offline. Today it answers `200` with `queued: true`. Treat `queued: true` as "will be read when the agent starts", not as an error.

Errors: `422` bad `text`, `429` queue full, `401`/`403`/`404` as above.

### GET /agent/events — read events

```
GET /api/client/servers/{server}/agent/events?after=&wait=&tail=
```

| param | type | meaning |
|---|---|---|
| `after` | int (default 0) | events with `seq` greater than this, oldest first, at most 100 per call |
| `wait` | int (default 0) | how long to hold an empty long poll; an explicit value is clamped to 25 |
| `tail` | int 1–500 | the newest N events, oldest first, returned at once, no hold |

The defaults matter:

- An absent or invalid `after` counts as **0** — so a call with no parameters returns the **oldest kept events** (up to 100) immediately. It is not an empty long poll.
- An absent or invalid `wait` counts as **0** — no hold, immediate return. Only an explicit `wait` is clamped, to at most **25 seconds**.
- When `tail` is present it wins; `after` and `wait` are ignored.

Three patterns cover everything:

- **First paint** — `?tail=100` shows the present in one call.
- **Live updates** — `?after=<last seq you have>&wait=25` returns new events as they happen.
- **History** — `?after=0` walks from the oldest kept event, 100 at a time; repeat with the last `seq` until fewer than 100 come back.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent/events?after=0&wait=25' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

**200**

```json
{ "events": [ /* event objects, oldest first */ ] }
```

At most **500 events** are kept per server; older ones are dropped from the front. The `seq` keeps counting, so gaps in `seq` are normal and expected.

### POST /agent/approve — approve a destructive action

An event of type `confirm` means the assistant wants to run one of its five destructive tools and is waiting for you.

```
POST /api/client/servers/{server}/agent/approve
```

Body:

```json
{ "tool": "delete_files", "args": { "root": "/", "files": ["old.txt"] } }
```

- `tool` — one of `delete_files`, `restore_backup`, `delete_backup`, `set_environment`, `kill`. The enum is the gate; there is no separate length cap on `tool` here.
- `args` — must be **present** in the body: echo back exactly the `args` from the `confirm` event, whatever shape they have.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent/approve' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"tool":"delete_files","args":{"root":"/","files":["old.txt"]}}'
```

**200** `{ "id": "0f1e2d3c4b5a6978" }`.

On your yes, the panel mints a **one-time nonce** and hands it to the agent only. It is never in the response and never in an event. It lives **5 minutes** and is spent by its first use, right or wrong; the agent carries it back in the `X-Agent-Confirm` header of the one call it unlocks. You never see the nonce and never send it — your part is only this `approve` call.

**409** when the agent has no live session — it has not polled in the last **24 hours** (the 24-hour session, not the 60-second `online` window):

```json
{ "error": "agent offline" }
```

Errors: `422` unknown `tool` or missing `args`, `409` as above, `401`/`403`/`404` as above.

### POST /agent/deny — refuse a destructive action

```
POST /api/client/servers/{server}/agent/deny
```

Body:

```json
{ "tool": "delete_files", "args": { "root": "/" }, "reason": "not now" }
```

- `tool` — required, same five names as approve, capped at 100 bytes.
- `args` — required: echo the `confirm` event's args.
- `reason` — optional, at most 500 characters.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent/deny' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"tool":"delete_files","args":{"root":"/"},"reason":"not now"}'
```

**200** `{ "id": "0f1e2d3c4b5a6978" }`. The agent reads the deny on its next poll, so it stops waiting for an answer. The transcript gains a `user` event `"Denied <tool>"`.

Approve and deny are distinct: approve hands the agent a nonce; deny hands it a refusal and never a nonce.

Note: the panel's own web tab does not call this route — its Deny button only dismisses the card on your screen. In your client, call `POST /agent/deny` so the agent is actually told.

Errors: `422` unknown `tool`, missing `args`, or a bad `reason`; `401`/`403`/`404` as above.

### GET /agent/conversations — list conversations

```
GET /api/client/servers/{server}/agent/conversations
```

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent/conversations' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

**200**

```json
{
  "conversations": [
    { "conv": "a1b2c3d4e5f60789", "title": "Work logs", "count": 6, "last_seq": 42, "last_at": "2026-12-07T10:05:02+06:00" }
  ]
}
```

Newest first (by `last_seq`). Only conversations with at least one event in the kept window are listed. `title` is `""` until you set one.

### PATCH /agent/conversations/{conv} — rename a conversation

```
PATCH /api/client/servers/{server}/agent/conversations/{conv}
```

Body: `{ "title": "Work logs" }` — `title` is required, 1–80 characters. Runs of whitespace collapse to one space; control characters are removed; the result must be non-empty.

```sh
curl -X PATCH 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent/conversations/a1b2c3d4e5f60789' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"title":"Work logs"}'
```

**200** `{ "conv": "a1b2c3d4e5f60789", "title": "Work logs" }`.

`{conv}` must be 16 lowercase hex characters (`^[0-9a-f]{16}$`) — the shape every `conv` field already gives you. A malformed id, or one with no events in the kept window, answers `404`. Build ids only from what the API returns; never invent one.

### DELETE /agent/conversations/{conv} — delete a conversation

```
DELETE /api/client/servers/{server}/agent/conversations/{conv}
```

```sh
curl -X DELETE 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent/conversations/a1b2c3d4e5f60789' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

**204**, no body. The conversation's events are removed from the kept window.

Deleting the **live** conversation — the one in `GET /agent`'s `conv` — clears the pointer, so your next message opens a fresh conversation with a new id. The deleted one is never reused.

`404` for a malformed or unknown `{conv}`, same rules as rename.

## Examples

**A full turn with curl** — status, send, listen, approve. The UUID, the key, the ids and the timestamps are invented; put yours in.

```sh
KEY='Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
BASE='https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent'

# 1. Is the assistant on and online?
curl "$BASE" -H "$KEY"
# -> {"enabled":true,"online":true,"conv":"","busy":null}

# 2. Send a message.
curl -X POST "$BASE/messages" -H "$KEY" -H 'Content-Type: application/json' \
  -d '{"text":"delete old.txt from the root folder"}'
# -> {"id":"0f1e2d3c4b5a6978","queued":false}

# 3. Long-poll for events; hold up to 25 s when nothing is new.
curl "$BASE/events?after=0&wait=25" -H "$KEY"
# -> {"events":[{"type":"user","id":"0f1e2d3c4b5a6978",...},
#              {"type":"confirm","tool":"delete_files","args":{"root":"/","files":["old.txt"]},...}]}

# 4. A confirm arrived: approve it, echoing tool and args exactly.
curl -X POST "$BASE/approve" -H "$KEY" -H 'Content-Type: application/json' \
  -d '{"tool":"delete_files","args":{"root":"/","files":["old.txt"]}}'
# -> {"id":"0f1e2d3c4b5a6978"}
```

**A listening loop in JavaScript**

```js
const base = "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/agent";
const auth = { Authorization: "Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" };
const post = (path, body) => fetch(base + path, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

// 1. Status.
const status = await (await fetch(base, { headers: auth })).json();

// 2. Send a message.
const sent = await (await post("/messages", { text: "list my files" })).json();

// 3. Long-poll forever; remember the last seq.
let lastSeq = 0;
for (;;) {
  const res = await (await fetch(`${base}/events?after=${lastSeq}&wait=25`, { headers: auth })).json();
  for (const ev of res.events ?? []) {
    lastSeq = ev.seq;
    console.log(ev.type, ev.text || ev.tool);

    // 4. Answer a confirm: approve or deny, echoing tool and args.
    if (ev.type === "confirm") {
      await post("/approve", { tool: ev.tool, args: ev.args });
      // or: await post("/deny", { tool: ev.tool, args: ev.args, reason: "not now" });
    }
  }
}
```

## Limits and rules

| limit | value |
|---|---|
| message `text` | 1–8000 characters; longer is a `422` |
| event `text` / `result` | capped at 8000 bytes, cut on a character boundary |
| events kept per server | 500 |
| events per `after` page | 100 |
| long poll hold (`wait`) | at most 25 s |
| agent online window | 60 s |
| offline message queue | 10 |
| busy marker | cleared by the turn's `final`/`error`, or after 1 hour |
| conversation title | 1–80 characters |
| deny's `tool` length cap | 100 bytes |

**Rate limit.** Every client route, the relay included, sits behind the panel's client throttle: **256 requests per minute per user**. Production runs 256. A `wait=25` long poll plus normal calls fits easily; sub-second polling does not. When the throttle trips, the `429` carries the panel's throttle body — **not** the relay's `{ "error": "queue full" }` body above. Two different 429s, two different bodies; check the body before you retry. TODO-VERIFY: the exact body of the throttle 429 on client routes.

Turning the Assistant on is not a client-API call. If every route answers `404`, the Assistant is off for the server (or the account cannot see the server) — ask support.

## Errors and troubleshooting

The panel's standard envelope covers `401`, `403`, `404` and `422`:

```json
{ "errors": [ { "code": "NotFoundHttpException", "status": "404", "detail": "..." } ] }
```

Validation failures are `422` in the same envelope:

```json
{
  "errors": [
    { "code": "ValidationException", "status": "422",
      "detail": "The text field is required.",
      "meta": { "source_field": "text", "rule": "required" } }
  ]
}
```

`status` is a string (`"422"`), not a number — a client that compares it to the number never matches.

The two relay-specific bodies are the `409` and the queue `429`:

```json
{ "error": "agent offline" }
```

```json
{ "error": "queue full", "detail": "the agent is offline and its queue is full" }
```

| status | when |
|---|---|
| 200 / 204 | success |
| 401 | no or bad token |
| 403 | a subuser (bound to the server, not the owner, not a root admin), or an agent token on these routes |
| 404 | no access to the server, the Assistant is off for it, or an unknown conversation id |
| 409 | approve when the agent has no live session (not polled in 24 hours) |
| 422 | validation failed |
| 429 | the offline queue is full, or the client rate limit tripped |

- **Every route answers 404.** The Assistant is off for the server, or the account cannot see the server. Enabling it is not a client-API call — ask support.
- **403 as a subuser.** No subuser permission opens the relay. Only the owner or a root admin gets in.
- **Approve answers 409.** The agent has not polled in the last 24 hours. It runs inside your server and starts with it — start the server, then approve again. The 60-second `online` flag is a stricter, shorter window; `409` is about the 24-hour session.
- **`queued: true` on a send.** Not an error. The agent has not polled in 60 seconds — usually a stopped or booting server. The message waits and is delivered on the agent's first poll.
- **429 with `{ "error": "queue full" }`.** The agent is offline and 10 messages already wait. Start the server; the agent picks up the waiting messages on its first poll.
- **429 with a different body.** That is the client rate limit (256 per minute), not the queue. Slow down; do not retry at once.
- **Gaps in `seq`.** Normal. Only the last 500 events are kept and `seq` keeps counting. Use `after` with the last `seq` you have and continue.
- **The web tab's Deny did not reach the agent.** Expected: the web tab's Deny is local-only. `POST /agent/deny` is the call that tells the agent. A client you build should make it.

## See also

- [Assistant](/v1/panel/assistant/) — the same chat in the panel, no code.
- [API overview](/v1/api/overview/) — client keys, the `Authorization` header, and the rate limit that covers every client call.
- [Building your own Assistant client](/v1/apps/agent-clients/) — the walkthrough for client builders.
- [The WaifuHost app](/v1/apps/android/) — an Android client of these routes.
- [Limits](/v1/reference/limits/) — every measured number in one table.
- [Errors](/v1/reference/errors/) — the standard error body and the panel's exception strings.
