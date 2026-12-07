---
title: Account
nav_section: api
nav_order: 16
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

The account API is the part of the client API that is about you, not about one server: who you are, your client API keys, your SSH keys, your account activity, and the servers you pinned to the top. All of it lives under `/api/client/account`.

To do the same things by clicking, use the panel's Account pages: [Account in the panel](/v1/panel/account/).

## When you need it

Use these endpoints when you manage your account from a script or an app and want to:

- check which account a key belongs to;
- list your client API keys, for example before you replace one;
- list the SSH keys stored on your account;
- read your account's activity log from a program;
- read or save the order of your pinned servers.

You need a client API key (a `ptlc_` key). See [Client API overview](/v1/api/overview/) for keys, the base URL and the rate limit.

## How it works

Every call on this page uses the same base path:

```
https://panel.zero-bot.net/api/client/account
```

Put your key in the Authorization header. The key below is invented:

```
Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk
```

Responses use the standard client API envelope, and errors use the standard error body. Both are explained in [Client API overview](/v1/api/overview/).

**TODO-VERIFY — two gaps.** The fact sheets verify the routes, the list shapes and the field names shown below. Not yet verified: the field names inside the `attributes` of `GET /account` (your account record), and the entry fields of the activity list. No such field names are shown on this page.

The account area also has write routes — password change, two-factor setup and disable, key create and delete, SSH key add and remove. Their request bodies are not in the fact sheets, so this page documents none of them. The panel's Account pages do these actions for you: [Account in the panel](/v1/panel/account/). One thing is worth knowing up front: you cannot change your account email. The route exists but is disabled, and the panel shows no email-change form.

### GET /account — who you are

Tells you which account the key in your header belongs to. The response is a `user` object whose `attributes` are your account record.

The web panel never calls this endpoint. A panel page arrives with your user already inside it — the panel puts it there when it builds the page — so this call exists for API clients only.

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/account"
```

Response shape:

```json
{
  "object": "user",
  "attributes": { }
}
```

`attributes` holds your account record. Its field names are not documented yet — see the TODO-VERIFY note above. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### GET /account/api-keys — your client API keys

Lists the client API keys on your account. Each entry carries five fields: `identifier`, `description`, `allowed_ips`, `last_used_at` and `created_at`.

This list has no pagination block: the response carries only `object` and `data`. A long key list arrives whole, in one page.

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/account/api-keys"
```

Example response — the field names are verified, the values are invented:

```json
{
  "object": "list",
  "data": [
    {
      "object": "api_key",
      "attributes": {
        "identifier": "example0001",
        "description": "backup script",
        "allowed_ips": null,
        "last_used_at": null,
        "created_at": "2026-01-01T00:00:00+00:00"
      }
    }
  ]
}
```

Creating and deleting keys is a panel action. The panel's API-keys page does it for you — see [Account in the panel](/v1/panel/account/). What the fact sheets carry about keys:

- an account can have at most 25 client keys;
- a key is `ptlc_` followed by an 11-character identifier and a 32-character secret, and you send the whole key as the Bearer value;
- if two-factor login (2FA) is on for your account, a key without the 2FA-skip flag is refused: the API answers `400` with code `TwoFactorAuthRequiredException`. Keys that skip 2FA keep working.

Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### GET /account/ssh-keys — your SSH keys

Lists the SSH keys stored on your account. Each entry carries four fields: `name`, `fingerprint`, `public_key` and `created_at`. The list has the same shape as the keys list: `object`, `data`, and no pagination block.

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/account/ssh-keys"
```

Example response — the field names are verified, the values are invented:

```json
{
  "object": "list",
  "data": [
    {
      "object": "ssh_key",
      "attributes": {
        "name": "my-laptop",
        "fingerprint": "SHA256:example",
        "public_key": "ssh-ed25519 AAAAExampleInventedKey",
        "created_at": "2026-01-01T00:00:00+00:00"
      }
    }
  ]
}
```

Adding and removing SSH keys is also a panel action — the panel has an SSH-keys page under Account. See [Account in the panel](/v1/panel/account/). Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### GET /account/activity — your account's activity log

Reads the activity log of your account: what was done, to which server, and when. It takes these parameters:

- `per_page` — how many entries one page shows. The default is 25, the maximum is 100.
- `filter[event]` — keep only the entries whose event matches.
- `sort` — sort by time. The verified value is `timestamp`.
- `include=actor` — adds who did each entry, as a relationship on the entry.

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/account/activity?per_page=25&include=actor"
```

Response: a list in the standard envelope. The entry fields are not documented yet — see the TODO-VERIFY note above.

Each server also has its own activity endpoint, `/api/client/servers/{server}/activity`. The panel's view of that one is the server's Activity tab: [Activity](/v1/panel/activity/). Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### GET /account/pins — your pinned servers

Pinned servers are the ones you starred on the dashboard. In the panel you click the star — "Pin to the top" — and drag the row, or use its arrows, to reorder.

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/account/pins"
```

Response: the `data` field of the response is the array of pinned server ids, in the order you chose. The two ids below are invented. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### PUT /account/pins — save the pin order

Saves the whole pinned list in one call. Whatever array you send becomes the full list. The call replaces the list; it does not add to it.

```bash
curl -sS -X PUT \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  -H "Content-Type: application/json" \
  -d '{"servers":["a1b2c3d4-0000-4000-8000-000000000002","a1b2c3d4-0000-4000-8000-000000000001"]}' \
  "https://panel.zero-bot.net/api/client/account/pins"
```

The body is one field, `servers`, holding every pinned server id in the new order. The values above are invented. The panel's own client sends this call and reads nothing back from it, so the response body is not documented. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

## Examples

### Pin a server to the top, step by step

1. Call `GET /pins`. You get the array of pinned server ids in your current order.
2. Build a new array: the server you want on top first, then the rest in the order you want.
3. Call `PUT /pins` with `{"servers": [...]}` — the whole array.
4. Call `GET /pins` again to check: the array now matches what you sent.

### Keys, SSH keys and pins in JavaScript

```js
const base = "https://panel.zero-bot.net/api/client/account";
const key = "ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk";

for (const path of ["/api-keys", "/ssh-keys", "/pins"]) {
  const res = await fetch(base + path, {
    headers: { Authorization: "Bearer " + key },
  });
  console.log(path, res.status);
  console.log(await res.text());
}
```

Both values are invented. The script prints the raw JSON of each list.

## Limits and rules

- An account can have at most 25 client API keys.
- A client key is `ptlc_` + an 11-character identifier + a 32-character secret. You send the whole key as the Bearer value.
- With 2FA on, a key without the 2FA-skip flag gets `400 TwoFactorAuthRequiredException`.
- The activity list shows at most 100 entries per page. The default is 25.
- The keys and SSH-keys lists have no pagination block. They arrive whole.
- `PUT /pins` replaces the whole list. The pins pair has only these two calls; pinning or unpinning one server is a panel click.
- You cannot change your account email. The route is disabled, and the panel shows no email-change form.
- The client API allows 256 requests per minute per user. See [Client API overview](/v1/api/overview/).

## Errors and troubleshooting

- **`401` with code `AuthenticationException`.** The key in your header is missing or wrong.
- **`403` with code `AccessDeniedHttpException`.** You used a `ptla_` application key. Client routes need a `ptlc_` client key.
- **`400` with code `TwoFactorAuthRequiredException`.** Two-factor login is on for your account, and this key does not skip 2FA. Use a key with the 2FA-skip flag.
- **`429` with code `ThrottleRequestsException`**, detail "Too Many Attempts." You passed the rate limit of 256 requests per minute. Wait and try again.
- **The pins did not save.** `PUT /pins` replaces the whole list. Send every pinned server id, not just the new one, in the order you want.
- **The keys list has no pagination block.** That is how this list works: the response carries `object` and `data` only.
- **Any other error.** Errors use the standard client API body: `{"errors": [{code, status, detail}]}`. Read it in [Client API overview](/v1/api/overview/) or [Errors](/v1/reference/errors/).

## See also

- [Account in the panel](/v1/panel/account/) — the same surface by clicking: keys, 2FA, SSH keys, deleted servers.
- [Client API overview](/v1/api/overview/) — keys, the base URL, the envelope, the rate limit, the error body.
- [Servers](/v1/api/servers/) — the server list whose order the pins change.
- [Activity in the panel](/v1/panel/activity/) — the activity log by clicking.
- [Errors](/v1/reference/errors/) — the standard error body in detail.
- [Limits](/v1/reference/limits/) — every measured limit in one table.
