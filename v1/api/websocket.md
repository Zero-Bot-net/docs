---
title: WebSocket
nav_section: api
nav_order: 4
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

The websocket is a live, two-way connection between your program and the machine your server runs on (its *node*). Over it, your server's console output and resource stats arrive as they happen, and you send power actions and console commands without polling the API.

## When you need it

Use the websocket when you want to:

- watch your server's console output live, as it prints;
- read your server's live stats (CPU, memory, network);
- send a power action or a console command and see its result at once;
- build a bot, dashboard or mobile app that behaves like the panel's own console page.

The panel's own console page works this way too: it sends its power actions and its console commands over this socket, not through the HTTP power and command endpoints.

## How it works

Connecting takes two steps. First you ask the panel for a short-lived token, then you open the socket with it.

The token endpoint is a normal client API call:

```
GET /api/client/servers/{server}/websocket
```

Authenticate the same way as every other client API call: an `Authorization` header with your `ptlc_` client key. The rules are on the [API overview](/v1/api/overview/) page.

1. **Ask for the token.** Call the endpoint above. The panel answers with a token and the address of the socket, both inside `data`:

   ```json
   {"data":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.…","socket":"wss://node.example.com/api/servers/a1b2c3d4-0000-4000-8000-000000000001/ws"}}
   ```

   The values are invented; yours will differ.

   Two things to note about this answer:

   - It is the one client API answer that is **not** wrapped in the usual `object` and `attributes` envelope. It has only `data`.
   - `socket` is the node's address with `https://` replaced by `wss://` (or `http://` by `ws://`), followed by `/api/servers/<server uuid>/ws`.

2. **Open the socket.** Connect a websocket client to the address in `socket`, then present the token on that connection to authenticate. The first message that carries the token is not recorded in the fact sheets yet — the panel's own SPA client (the dashboard's code) is the reference for it. TODO-VERIFY: the exact handshake message that presents the token.

### The token

The token is a JWT signed with HS256. It:

- names exactly one server (the `server_uuid` claim);
- carries your permissions for that server (the `permissions` claim), so the node knows what you may do;
- is signed with a key of the node your server runs on, so it only works for that node;
- carries an issuer (`iss`), the panel's own address;
- carries an identifier (`jti`), a hash of your user ID and the server's UUID;
- is valid for **10 minutes** from the moment the panel mints it.

When a token expires, request a new one the same way and connect again.

### The messages

What travels on the socket, as the panel's own single-page client uses it:

- You send **`set state`** for a power action.
- You send **`send command`** to type into your server's console.
- You receive your server's console output and its live stats.

Those two send names come from the panel's own client code. The exact fields each message carries, and the exact names and fields of the messages the node sends back, are not recorded in the fact sheets — the panel's own SPA client carries them. TODO-VERIFY: the full message catalogue (names and fields, in both directions).

## Examples

**Ask for a token with curl**

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/websocket' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

The server UUID and the key are invented; put yours in. The answer is the `{"data":{"token":…,"socket":…}}` body from step 1 above.

**Connect in JavaScript**

```js
// 1. Ask for the token.
const res = await fetch(
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/websocket",
  { headers: { Authorization: "Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" } }
);
const { data } = await res.json();

// 2. Open the socket at the address the panel gave you.
const socket = new WebSocket(data.socket);
socket.addEventListener("message", (event) => {
  console.log("from the server:", event.data);
});

// 3. Present data.token on the socket to authenticate.
// TODO-VERIFY: the exact first message that carries the token.
```

## Limits and rules

- A token is valid for **10 minutes**. Mint a new one for each new connection; do not cache it for longer.
- The panel allows **5 token requests per minute for the same server**. The count is per server, not per account: five opens of one server's console inside one minute is the limit, whoever opened them. The sixth request inside that minute is refused.
- Every answer from this endpoint carries `X-RateLimit-Limit` and `X-RateLimit-Remaining` headers. A refused one also carries `Retry-After` (seconds to wait) and `X-RateLimit-Reset`.
- Your account needs the `websocket.connect` permission for the server. Subusers always receive it; it cannot be left out.
- `set state` and `send command` are the panel's own names for the two sends. Do not assume other message names without checking the panel's SPA client. TODO-VERIFY: the exact payload fields these two sends carry.

## Errors and troubleshooting

In the order a request meets them:

- **401** — your client key is missing or not valid.
- **404** — `The requested resource does not exist on this server.` The server does not exist, or your account has no relation to it. The panel does not tell those two apart.
- **403** — `You do not have permission to connect to this server's websocket.` Your account lacks the `websocket.connect` permission for this server.
- **409** — the server is in a state that cannot take actions right now. The detail tells you which one:
  - `This server is currently suspended and the functionality requested is unavailable.`
  - `The node of this server is currently under maintenance and the functionality requested is unavailable.`
  - `This server has not yet completed its installation process, please try again later.`
  - `This server is currently restoring from a backup, please try again later.`
  - `This server is currently being transferred to a new machine, please try again later.`
- **429** — five token requests for this server already happened this minute. The exact body:

  ```json
  {
      "errors": [
          {
              "code": "ThrottleRequestsException",
              "status": "429",
              "detail": "Too Many Attempts."
          }
      ]
  }
  ```

  Note that `status` is a string (`"429"`), not a number. A client that compares it to the number `429` will never match. Wait for the seconds in the `Retry-After` header, then try again.

**I get 429 on my first request.** The limit is shared by everyone connecting to the same server. Someone else — or the panel page you left open — may have used the five already. Wait for `Retry-After` and try again.

**My token is refused on connect.** Tokens live 10 minutes. If yours is older, mint a new one.

**I can connect, but nothing arrives.** Check that your account has the `websocket.connect` permission for the server, and that your server is not suspended, installing, restoring or moving: those states answer 409 at the token step, so no connection can open until the state ends.

## See also

- [API overview](/v1/api/overview/) — client keys, the `Authorization` header, and the rate limit that covers every client API call.
- [Power and console](/v1/api/power-and-console/) — the same power and console actions as plain HTTP calls.
- [Console](/v1/panel/console/) — the panel page that runs on this socket.
