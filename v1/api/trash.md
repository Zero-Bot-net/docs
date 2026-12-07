---
title: Trash
nav_section: api
nav_order: 7
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

The trash API manages the deleted files of one server. It has six endpoints: a status call, a list call, a contents call, a restore call, a delete call and an empty call. All six live under `/api/client/servers/{server}`.

The trash holds what was deleted or overwritten in the file manager or over SFTP. SFTP is a way to copy files to your server outside the panel. The panel's Trash page describes it like this:

> "What was deleted or overwritten in the file manager or over SFTP, kept on the server for a while. The file manager does not show it, so it cannot be deleted by accident."

To do the same things by clicking, use the [Trash page in the panel](/v1/panel/trash/).

## When you need it

Use these endpoints when you manage your server from a script or an app and want to:

- check whether the trash is on, and how full it is;
- bring back a file that was deleted or overwritten by mistake;
- delete one trash entry, or empty the whole trash.

You need a client API key (a `ptlc_` key) and the server's id. See [Client API overview](/v1/api/overview/) for keys, the base URL and the rate limit.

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

**TODO-VERIFY — bodies and fields.** Verified on this page: the six routes, their methods, what each one does, and how the trash itself behaves. Not yet verified: the query parameters of `GET /trash/contents`; the body of `POST /trash/restore` (how it picks all, folder, single or copy); the body of `POST /trash/delete`; whether `POST /trash/empty` takes a body; and the response fields of all six calls. No field names are shown below for that reason.

### GET /trash — status

Tells you whether the trash is turned on for the server, and how full it is. The panel's Trash page shows the same answer as a usage bar: the amount in use against the cap.

When the trash is off, the panel says "The trash is not turned on for this server." and "Deleted files are gone at once."

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/trash"
```

Response: the standard envelope. The exact fields are not documented yet — see the note above. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### GET /trash/list — the entries

Lists the entries in the trash. Each entry carries one reason, in the panel's words: **Deleted**, **Before it was overwritten**, **Before a backup restore**, **Before a reinstall**, or **Kept**.

Only files deleted or overwritten by hand land here — in the file manager or over SFTP. A change the server itself makes is not in the trash. Those changes are in [file history](/v1/api/file-history/).

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/trash/list"
```

Response: a list in the standard envelope. The entry fields are not documented yet — see the note above. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### GET /trash/contents — inside one entry

Shows the files inside one entry. In the panel, an entry opens into a small browser: **Up** goes one level up, and every file has **View**, **Copy**, **Restore** and **Delete**.

The query parameters that pick the entry — and the folder inside it — are not documented yet. See the note above.

```bash
curl -sS \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/trash/contents"
```

Response: not documented yet. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### POST /trash/restore — bring files back

Brings files back from the trash. The panel offers four shapes:

- **Restore all** — everything in an entry.
- **Restore folder** — one folder inside an entry.
- **As copies** — the files come back as copies.
- **Restore** — one file.

The body fields that pick between the four are not documented yet. See the note above. No example body is shown for that reason.

```bash
curl -sS -X POST \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/trash/restore"
```

Response: not documented yet. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### POST /trash/delete — delete one entry

Deletes one trash entry, for good. In the panel this is the **Delete entry** button. The body fields that pick the entry are not documented yet. See the note above.

```bash
curl -sS -X POST \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/trash/delete"
```

Response: not documented yet. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

### POST /trash/empty — empty everything

Deletes everything in the trash, for good. The panel asks before doing this:

> "Everything in the trash is deleted for good. This cannot be undone."

The API call does the same in one step. It does not ask. Whether it takes a body is not documented yet. See the note above.

```bash
curl -sS -X POST \
  -H "Authorization: Bearer ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/trash/empty"
```

Response: not documented yet. Errors: the standard error body, see [Client API overview](/v1/api/overview/).

## Examples

### Bring a deleted file back, step by step

1. Call `GET /trash`. If the trash is off, there is nothing to restore — deletes were permanent.
2. Call `GET /trash/list`. Pick the entry by its reason. For a file you deleted, the reason is **Deleted**.
3. Call `GET /trash/contents` and find the file inside the entry.
4. Call `POST /trash/restore`. In the panel, the same action is the per-file **Restore** button.

### The status and the list in JavaScript

```js
const base =
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001";
const key = "ptlc_example0001Aa1Bb2Cc3Dd4Ee5Ff6Gg7Hh8Ii9Jj0Kk";

for (const path of ["/trash", "/trash/list"]) {
  const res = await fetch(base + path, {
    headers: { Authorization: "Bearer " + key },
  });
  console.log(path, res.status);
  console.log(await res.text());
}
```

Both values are invented. The script prints the raw JSON, because the field names are not documented yet.

## Limits and rules

- Entries are kept for a number of days. The panel shows the number: "Kept for {keepDays} day(s)."
- The trash counts towards the server's disk. It takes at most half of it.
- When the server's own files need the room, the trash gives way. The oldest entries go first.
- Emptying the trash deletes everything for good. It cannot be undone.
- With the trash off, a delete is permanent.
- The client API allows 256 requests per minute per user. See [Client API overview](/v1/api/overview/).

## Errors and troubleshooting

- **The status says the trash is off.** Deletes are permanent then. The panel's words: "Deleted files are gone at once." There is nothing to list or restore.
- **The trash is off, but entries are still in it.** The panel keeps its Trash tab while the trash is off but not empty. Old entries can still be there. Restore or delete them as usual.
- **An entry is gone before its days were up.** The trash gives way when the server's own files need the room. The panel says: "the oldest goes first."
- **You look for a change the server itself made.** It is not in the trash. The panel says: "Changes the server makes itself are in History, not here." Use [file history](/v1/api/file-history/).
- **Any other error.** Errors use the standard client API body: `{"errors": [{code, status, detail}]}`. Read it in [Client API overview](/v1/api/overview/) or [Errors](/v1/reference/errors/).

## See also

- [Trash in the panel](/v1/panel/trash/) — the same feature by clicking.
- [Client API overview](/v1/api/overview/) — keys, the base URL, the envelope, the rate limit, the error body.
- [Files API](/v1/api/files/) — what you delete or overwrite there is what lands in the trash.
- [File history API](/v1/api/file-history/) — where the server's own changes are kept.
- [Errors](/v1/reference/errors/) — the standard error body in detail.
