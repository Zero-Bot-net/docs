---
title: Building your own Assistant client
nav_section: apps
nav_order: 2
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/agent-relay.md
---

## What it is

The panel's [Assistant](/v1/panel/assistant/) is a chat that runs over plain HTTP. You can build your own program on top of it: send a message, poll for the assistant's replies and steps as events, draw them, and answer approval requests for its risky actions. This page is the concept guide. The full route reference — every field of every response, every status code — is on one page: [Agent relay API](/v1/api/agent-relay/).

## When you need it

- You want your own front end for the Assistant: a terminal command, a small desktop window, a bot in your group chat, a mobile app.
- The [WaifuHost Android app](/v1/apps/android/) is one of these clients, already built. It shows what the routes carry.
- You only want to chat? Use the panel's [Assistant tab](/v1/panel/assistant/). No code needed.

One rule shapes everything: the relay speaks for the **server's owner**. The key your client holds is the owner's own client key, and only the owner or a root admin may use these routes. There is no permission that shares them with anyone else.

## How it works

There is no push and no WebSocket for the chat. A client is a small loop: check status, send a message, poll for events, draw them, answer approvals. Eight routes make up the whole surface, all under `/api/client/servers/{server}/agent`: status, send, events, approve, deny, and three conversation routes (list, rename, delete). Each one's fields are documented once on [Agent relay API](/v1/api/agent-relay/); this page does not repeat them.

### The auth shape

- Send a normal client key, the same one every other client route takes: `Authorization: Bearer ptlc_...`. Make one on [Your panel account](/v1/panel/account/) page; the rules are on [API overview](/v1/api/overview/).
- A signed-in web session works too. That is what the panel's own Assistant tab uses.
- Application keys (`ptla_`) do not work on client routes.
- No subuser permission opens the relay. A subuser — someone who can see the server but is not the owner — gets `403`. A user who cannot see the server at all gets `404`.
- The panel binds `{server}` to your key before any handler runs. Your client cannot reach a server the key does not own, whatever id it sends.

### Turning the Assistant on is not your client's job

There is no enable route in the client API, and your client should not look for one. The switch lives on our side — the admin area, or the billing app when you buy the server. If every relay route answers `404`, the Assistant is off for that server: ask support. Product servers cannot have it at all.

### The polling rhythm that fits

The events route is a long poll. Hold it with an explicit wait:

```
GET /agent/events?after=<the last seq you have>&wait=25
```

New events come back when they happen; otherwise the call returns after 25 seconds and you poll again. Keep one poll in flight at a time — each held poll is one request out of your budget.

The budget in plain words: every client route together — the relay and all your other API calls — allows **256 requests per minute for your user**, and that is the production number. A `wait=25` poll plus your normal calls fits easily. Sub-second polling does not: it burns the budget and your client collects `429`s. When the limit trips, the `429` carries the panel's standard throttle body, not the relay's `{"error":"queue full"}`. Two different meanings — check the body before you retry. [Agent relay API](/v1/api/agent-relay/) documents both.

### The approval flow, from your side

Five tools can change or remove data, and the agent may not run them without a yes: `delete_files`, `restore_backup`, `delete_backup`, `set_environment`, `kill`. When one is pending, a `confirm` event arrives with the tool name and its arguments.

1. Draw the card exactly as the event shows it: the `tool` and its `args`.
2. Your user says yes → `POST /agent/approve`, echoing `tool` and `args` exactly as the event carried them.
3. Your user says no → `POST /agent/deny`. The agent reads the refusal on its next poll. (The panel's own web tab does not make this call — its Deny only hides the card. A client you build should make it.)

Then the part that surprises people: **you never receive the nonce.** On your yes, the panel mints a one-time nonce and hands it to the agent only. It appears in no response and in no event. The agent carries it on the one destructive call it unlocks; it lives five minutes and works once. Your client's whole part in an approval is the honest display before it and the `approve` call after it.

### What your client must never do

- **Never call the agent's own routes.** `/agent/link` and `/agent/console` belong to the in-container agent, not to clients. They are a separate half of the relay, and nothing you build should touch them.
- **Never expect an agent token.** `pgag_` tokens are minted by the panel when the Assistant is enabled and injected inside the server's container. You never hold one, and one never works on the client routes.
- **Never approve automatically.** `approve` is a human yes to a destructive action. Call it only when the person using your client has read the card and said yes — not from a timer, a rule, a script or a retry. Never approve `args` you did not show.
- **Never build an enable call.** There is none in the client API. Ask support instead.

### The smallest possible client

Five steps. Each names the route; every field of every answer is on [Agent relay API](/v1/api/agent-relay/).

1. **Status.** Call `GET /agent` before anything else. It answers `enabled`, `online`, `conv` and `busy`. `online` means the agent has polled within the last 60 seconds. Offline usually means one thing: the agent runs inside your server, and the server is stopped.
2. **Send.** `POST /agent/messages` with `{ "text": "..." }`. Keep the `id` it returns. `queued: true` is not an error: the agent has not polled in 60 seconds, and the message waits — at most 10 may wait.
3. **Poll.** `GET /agent/events?after=<last seq>&wait=25`. Events arrive oldest first, at most 100 per call. Remember the last `seq` and poll again. For a first paint, `?tail=100` returns the newest events at once.
4. **Render.** Six event types: `user` (your own message, on the id the send returned), `tool` (a step the assistant ran — the `tool`, its `args`, its `result`), `confirm` (an approval card), `final` (the turn's answer), `error` (the turn failed), `note` (show its `text` as a plain line). A turn ends at `final` or `error`; until then `GET /agent` answers with `busy` set. Group events by their `conv` into conversations.
5. **Approve or deny.** When a `confirm` event arrives, show it and wait for the person. Yes → `POST /agent/approve` with the same `tool` and `args`. No → `POST /agent/deny`.

## Examples

One turn in a terminal-style client. The names, ids and text below are invented; the route names and event types are real.

```text
$ assistant-cli --server a1b2c3d4
status   enabled=true online=true busy=null
you      delete old.txt from the root folder
step     list_files   args={"path":"/"}            result: old.txt, logs/, config.yml
confirm  delete_files args={"root":"/","files":["old.txt"]}
         this can change or remove data. approve? (y/n): y
step     delete_files args={"root":"/","files":["old.txt"]}   result: done
final    Deleted old.txt from the root folder.
```

Ready-made curl and JavaScript for the same loop — status, send, listen, approve — are in the Examples section of [Agent relay API](/v1/api/agent-relay/).

## Limits and rules

- **256 requests per minute** for your user, shared by every client route together. A `wait=25` poll plus normal calls fits easily; sub-second polling does not.
- A message is 1–8000 characters. The relay keeps **500 events** per server and returns at most **100** per events call. An explicit `wait` is clamped to **25 seconds**.
- Up to **10** messages may wait in the offline queue; the 11th is refused with `429 {"error":"queue full"}`.
- `busy` clears on the turn's `final` or `error` event, or after **1 hour**.
- A conversation title is 1–80 characters.
- Only the server's owner or a root admin may call these routes. No subuser permission opens them.
- The approve nonce lives **5 minutes** and works once — and you never see it.

Every number here, with its route and status code, is in [Agent relay API](/v1/api/agent-relay/) and in the [Limits](/v1/reference/limits/) table.

## Errors and troubleshooting

- **Every route answers `404`.** The Assistant is off for that server, or the account cannot see the server. Ask support; enabling is not a client-API call.
- **`403`.** The key belongs to a subuser, is an application key (`ptla_`), or is an agent token. Use the owner's client key, a root admin's, or a web session.
- **`approve` answers `409 "agent offline"`.** The agent has not polled in 24 hours. It runs inside your server — start the server, then approve again.
- **`queued: true` on a send.** Not an error. The agent has not polled in 60 seconds; the message waits for its first poll.
- **`429` with `{"error":"queue full"}`.** The agent is offline and 10 messages already wait. **`429` with any other body.** The 256-per-minute throttle. Slow down.
- **Gaps in `seq`.** Normal. Only the last 500 events are kept, and the counter keeps counting.

The full error table, with both `429` bodies, is on [Agent relay API](/v1/api/agent-relay/).

## See also

- [Agent relay API](/v1/api/agent-relay/) — the full reference: every route, field and error body.
- [Assistant](/v1/panel/assistant/) — the same chat in the panel, no code.
- [The WaifuHost app](/v1/apps/android/) — an Android client built on these routes.
- [API overview](/v1/api/overview/) — client keys, the auth header, the shared rate limit.
- [Limits](/v1/reference/limits/) — every measured number in one table.
