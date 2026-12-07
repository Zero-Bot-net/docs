---
title: Subusers
nav_section: api
nav_order: 13
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

A subuser is another person who has limited access to one of your servers. You pick the person by email address, pick what they may do on that server, and can change or take back their access at any time. They never see your password, and they never become the server's owner.

One honest note first: **the web panel has no Users tab in this fork.** That tab is gone from the panel's web interface, so there is no page where you add or edit subusers. Managing subusers is API-only today: you make the calls below with a `ptlc_` client key. If you have never used the client API, read the [API overview](/v1/api/overview/) first.

## When you need it

- You want a friend, a staff member or a script to work on one server without getting your whole account.
- You want each helper to have only as much as their job needs — no more.
- You want to be able to take the access back with one call.

## How it works

Every subuser is a real ZeroBot account. When you add one, the panel looks the email address up. An address that already has an account is used as it is. An address with no account gets one created first, and that new account is then added to your server. Nobody shares your login.

On the API, a subuser is just another caller. The panel checks every call they make against the permissions you gave them for that server:

- a call they lack the permission for gets a **403**;
- an account with no relation to the server at all gets a **404**.

The full rule, and how `ptlc_` client keys work, is on the [API overview](/v1/api/overview/) page.

**The `permissions` field.** Permissions are an array of dot-names, like `websocket.connect`. Three rules apply to every add and every update:

1. The panel adds `websocket.connect` itself. The person always gets it, whatever you send, so you never need to send it.
2. A name the panel does not recognize is dropped, silently. Nothing errors; the name is just not granted.
3. You can only grant what you yourself hold on that server. The server's owner — and a root admin (a panel-wide administrator account) — can grant anything. Anyone else can only pass on permissions from their own set, and going above it is refused with a 403.

The panel publishes the full list of names you can send: call `GET /api/client/permissions` and read the answer.

The usual flow:

1. Add the person with the add call.
2. Read their `uuid` from the answer.
3. Change what they may do with the update call, any time.
4. Remove them with the delete call when they are done.

### List the subusers

```
GET /api/client/servers/{server}/users
```

Returns every subuser on the server. It takes no parameters. The answer is the standard list envelope with one item per subuser, and this list has no pagination block — every subuser is in it.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/users' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

The server UUID and the key are invented; put yours in. Every item carries the subuser record — the same keys every endpoint on this page returns:

| Key | What it is |
|---|---|
| `uuid` | the person's user UUID; use it in the `{user}` place when you update or remove them |
| `identifier` | a short `user_…` identifier built from that UUID |
| `username` | their username |
| `email` | their email address |
| `image` | their avatar image address |
| `2fa_enabled` | whether their account has two-factor authentication on |
| `created_at` | a timestamp for the person's account |
| `permissions` | the permissions they hold on this server, an array |

Errors:

- **403** — your key works, but you lack the permission this call needs.
- **404** — your account has no relation to the server.

### Add a subuser

```
POST /api/client/servers/{server}/users
```

Body (JSON), two required fields:

- `email` — the person's address. Must be a valid email address, at most 191 characters.
- `permissions` — an array; every entry a string.

The panel then looks the address up. Three things can happen:

- No account has that address yet — the panel creates the account, then adds it to your server, and the call succeeds normally.
- The address is the server owner's own — **400** `UserIsServerOwnerException`, `You cannot add the server owner as a subuser for this server.`
- The address already belongs to a subuser of this server — **400** `ServerSubuserExistsException`, `A user with that email address is already assigned as a subuser for this server.`

This call is limited per server: **10 adds per 15 minutes**. The window belongs to the server, not to your account — everyone adding subusers to it shares the one count. The 11th add inside the window gets a 429.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/users' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"email":"friend@example.com","permissions":["websocket.connect"]}'
```

On success the panel answers with the new record:

```json
{
    "object": "server_subuser",
    "attributes": {
        "uuid": "a1b2c3d4-0000-4000-8000-000000000002",
        "identifier": "user_ugzmhvaaabaabaaaaaaaaaaaai======",
        "username": "friend",
        "email": "friend@example.com",
        "image": "https://gravatar.com/avatar/8d5aacd5c17b0b3d3187a52c421dad25",
        "2fa_enabled": false,
        "created_at": "2026-12-07T12:00:00+00:00",
        "permissions": ["websocket.connect"]
    }
}
```

All the values are invented; yours will differ.

Errors:

- **400** — the two cases above, with their exact strings.
- **403** — you tried to grant above your own set: `HttpForbiddenException`, `Cannot assign permissions to a subuser that your account does not actively possess.` Owners and root admins never see this one.
- **422** — a body problem: a missing field, `permissions` not an array, an entry not a string. Each error names the field and the rule it failed (see [Errors](/v1/reference/errors/)).
- **429** — the 10-per-15-minutes window for this server is used up.

### Update a subuser

```
POST /api/client/servers/{server}/users/{user}
```

`{user}` is the person's user UUID — the `uuid` from the list. Only their permissions can be changed:

- `permissions` — required, an array, every entry a string. The same three rules as add apply: `websocket.connect` is added for you, unknown names are dropped, and you cannot go above your own set.

Note the method: the update is a **POST**, not a PATCH or a PUT.

The panel compares the set you send with the stored one. Nothing changed → nothing is written, and nothing below happens. Something changed → the panel stores the new permissions **and revokes the person's SFTP access to that server**. SFTP is how file programs connect to the server, so an update that changes anything always cuts that connection too.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/users/a1b2c3d4-0000-4000-8000-000000000002' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"permissions":["websocket.connect"]}'
```

The answer is the updated record, the same shape as the add's.

Errors:

- **404** — no subuser with that UUID on this server: `NotFoundHttpException`, `The requested resource could not be found on the server.`
- **403** — the same escalation error as add, with the same string.
- **422** — a body problem, as with add.

### Remove a subuser

```
DELETE /api/client/servers/{server}/users/{user}
```

Deletes the person from the server and revokes their SFTP access to it. The answer is **204 No Content** — an empty body, because there is no record left to return.

```sh
curl -X DELETE 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/users/a1b2c3d4-0000-4000-8000-000000000002' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

Errors:

- **404** — no subuser with that UUID on this server.
- **403** — you lack the permission this call needs.

## Examples

The whole round-trip in JavaScript — list who has access, add one, change them, remove them. Every value is invented:

```js
const server = "a1b2c3d4-0000-4000-8000-000000000001";
const base = `https://panel.zero-bot.net/api/client/servers/${server}/users`;
const headers = {
  Authorization: "Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d",
  "Content-Type": "application/json",
};

// 1. Who already has access?
const list = await (await fetch(base, { headers })).json();
for (const item of list.data) {
  console.log(item.attributes.email, "→", item.attributes.permissions);
}

// 2. Add a subuser. Check add.ok: a failed call answers with the
//    error body from the errors section below.
const add = await fetch(base, {
  method: "POST",
  headers,
  body: JSON.stringify({ email: "friend@example.com", permissions: ["websocket.connect"] }),
});
const { attributes } = await add.json();

// 3. Change their permissions. {user} is their uuid.
await fetch(`${base}/${attributes.uuid}`, {
  method: "POST",
  headers,
  body: JSON.stringify({ permissions: ["websocket.connect"] }),
});

// 4. Remove them again.
await fetch(`${base}/${attributes.uuid}`, { method: "DELETE", headers });
```

## Limits and rules

- **10 adds per 15 minutes per server.** The window is the server's, not yours: everyone adding subusers to the same server shares it. The 11th call inside the window is a 429.
- `permissions` is required on both add and update, as an array of strings.
- `websocket.connect` is always granted, and unknown permission names are silently dropped.
- An update that changes the permissions revokes the person's SFTP access to the server. Removing them revokes it too.
- Everything that is not subuser-specific — the key format, the account-wide rate limit, the body size caps — is on the [API overview](/v1/api/overview/) page.

## Errors and troubleshooting

Every error on this page has the standard client API body:

```json
{
    "errors": [
        {
            "code": "ServerSubuserExistsException",
            "status": "400",
            "detail": "A user with that email address is already assigned as a subuser for this server."
        }
    ]
}
```

Note that `status` is a string (`"400"`), not a number. Compare it as text.

In the order a request meets them:

- **401** — your client key is missing or not valid. Key rules: [API overview](/v1/api/overview/).
- **404** — either your account has no relation to the server, or (on update and remove) no subuser with that UUID exists on it: `The requested resource could not be found on the server.`
- **403** `AccessDeniedHttpException` — `This action is unauthorized.` You lack the permission the call itself needs.
- **403** `HttpForbiddenException` — `Cannot assign permissions to a subuser that your account does not actively possess.` You tried to grant above your own set. Owners and root admins never see this one.
- **400** `UserIsServerOwnerException` — `You cannot add the server owner as a subuser for this server.`
- **400** `ServerSubuserExistsException` — `A user with that email address is already assigned as a subuser for this server.`
- **422** `ValidationException` — a missing field, `permissions` not an array, an entry not a string, an email address over 191 characters. Each entry carries `meta.source_field` and `meta.rule`, naming the field and the failed rule.
- **429** `ThrottleRequestsException` — `Too Many Attempts.` Ten adds for this server already happened inside the last 15 minutes. Wait out the window and try again.

**My helper lost SFTP right after I changed their permissions.** That is the update working as designed: any update that changes a subuser's permissions revokes their SFTP access to the server.

**I get 403 "Cannot assign permissions…" on add or update.** You are not the server's owner, and you tried to grant a permission you do not hold yourself. Leave it out of the array, or have the owner make the change.

**My adds keep coming back 429.** The window is per server and shared. If others are adding subusers to the same server, their calls count against the same ten. Wait for the window to pass.

## See also

- [API overview](/v1/api/overview/) — client keys, the auth model, the 403-versus-404 rule, and the rate limits that cover every client API call.
- [Errors](/v1/reference/errors/) — the standard error body and the panel's exception strings.
- [Limits](/v1/reference/limits/) — every measured limit in one table.
