---
title: Backups
nav_section: api
nav_order: 8
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md §1 §3 §4
  - report/docs-research/2026-12-07/client-api-part2.md §1b §1f §2 §3
---

## What it is

The backup part of the client API. Fourteen routes: list backups, get one, make one, put one back, download one, delete one, lock one; set what every backup leaves out; read the automatic-backup status; and control backups sent to your own Telegram bot.

The same things in your browser are on the Backups tab: [Backups](/v1/panel/backups/) and [Telegram backups](/v1/panel/telegram-backups/).

## When you need it

- You want to make or check backups from a script, not from the tab.
- You want to read the automatic-backup status from your own tool.
- You want to send backups to your own Telegram bot from another program.

## How it works

All routes live under `https://panel.zero-bot.net/api/client/servers/{server}` and need a client API key: `Authorization: Bearer ptlc_…`. See [API overview](/v1/api/overview/) for keys, the response envelope and the general rate limit.

`{server}` is your server's full UUID. The panel also accepts its 8-character short form and its `serv_` identifier. An unknown one answers 404.

Most routes check a permission: `backup.read`, `backup.create`, `backup.restore`, `backup.delete` or `backup.download`. The owner always passes. A subuser passes only with the permission; a user with no relation to the server gets a 404. The Telegram routes are stricter: only the server's owner (or an administrator) may call them, so a subuser gets a 403.

Every example below uses invented values. Put your own key, server and backup ids in.

### List the backups

`GET /api/client/servers/{server}/backups`

Lists the server's backups. Needs `backup.read`. The API does not sort the list; order by `created_at` yourself if you need it.

Query parameters:

- `per_page` — how many per page. Default **20**, maximum **50**.
- `page` — the page number. The `links` in the response carry it.

```bash
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups?per_page=20"
```

```json
{
  "object": "list",
  "data": [
    {
      "object": "backup",
      "attributes": {
        "uuid": "b1a2c3d4-0000-4000-8000-000000000002",
        "is_successful": true,
        "is_locked": false,
        "name": "before-the-update",
        "ignored_files": [],
        "checksum": "a1b2c3d4e5f6a7b8c9d0",
        "bytes": 1048576,
        "created_at": "2026-12-07T10:00:00+00:00",
        "completed_at": "2026-12-07T10:01:23+00:00"
      }
    },
    {
      "object": "backup",
      "attributes": {
        "uuid": "b1a2c3d4-0000-4000-8000-000000000003",
        "is_successful": false,
        "is_locked": false,
        "name": "Backup at 2026-12-06 10:00:00",
        "ignored_files": [],
        "checksum": null,
        "bytes": 0,
        "created_at": "2026-12-06T10:00:00+00:00",
        "completed_at": "2026-12-06T10:05:00+00:00"
      }
    }
  ],
  "meta": {
    "backup_count": 1,
    "pagination": {
      "total": 2,
      "count": 2,
      "per_page": 20,
      "current_page": 1,
      "total_pages": 1,
      "links": {}
    }
  }
}
```

`meta.backup_count` is not the page total. It counts every backup that has not failed (still running or finished well). The dashboard holds the server's backup limit against that number, so with a failed backup `total` is larger than `backup_count`.

A backup still being made has `completed_at: null` and `is_successful: false`. A failed one has `completed_at` set and `is_successful: false`.

### Get one backup

`GET /api/client/servers/{server}/backups/{backup}`

One backup by its UUID. Needs `backup.read`. Unknown UUID → 404.

```bash
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups/b1a2c3d4-0000-4000-8000-000000000002"
```

The response is one `backup` object with the same attributes as in the list.

### Create a backup

`POST /api/client/servers/{server}/backups`

Starts a new backup. Needs `backup.create`. **You can make one new backup a day per server.** Asking again too soon answers 429 with a `Retry-After` header that says how many seconds to wait.

Body fields, all optional:

- `name` — a name for the backup, at most 191 characters. Empty means the panel names it "Backup at {date time}".
- `ignored` — files or folders to leave out of this one backup, one per line. The server's leave-out list (below) applies as well.
- `is_locked` — start the backup locked. It is honoured only when you also have `backup.delete`.

```bash
curl -X POST -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  -H "Content-Type: application/json" \
  -d '{"name":"before-the-update","ignored":"logs\ncache"}' \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups"
```

The response is the new backup, still running (`is_successful: false`, `completed_at: null`, `bytes: 0`). Poll `GET …/backups/{backup}` until `completed_at` is set.

Errors, with the exact strings:

- 429 `TooManyRequestsHttpException` — "You can make 1 backup every 24 hours. The next one can be made in {time}." A failed backup does not use up your daily one.
- 400 `TooManyBackupsException` — "Cannot create a new backup, this server has reached its limit of {n} backups." When you also have `backup.delete` and an unlocked backup exists, the panel lets one more through and replaces the oldest unlocked one once the new backup has succeeded.
- 400 `DisplayException` — "Backups of this server are made automatically every {interval}." The panel makes this server's backups for you; you cannot make one by hand.
- 422 `ValidationException` — a field is invalid, for example a name over 191 characters.

### Restore a backup

`POST /api/client/servers/{server}/backups/{backup}/restore`

Puts a backup's files back. Needs `backup.restore`. The route is limited to **3 calls per 15 minutes per server**; faster calls answer 429 `ThrottleRequestsException` "Too Many Attempts.".

Body field:

- `truncate` — required, `true` or `false`. `true` deletes all files first; `false` puts the backup back without emptying the server.

```bash
curl -X POST -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  -H "Content-Type: application/json" \
  -d '{"truncate":false}' \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups/b1a2c3d4-0000-4000-8000-000000000002/restore"
```

Success answers `204 No Content`. While the restore runs, the server is in the state `restoring_backup`; another restore call answers 400 until it ends.

Errors, with the exact strings:

- 400 `BadRequestHttpException` — "This server is not currently in a state that allows for a backup to be restored." The server is suspended, installing or already restoring.
- 400 `BadRequestHttpException` — "This backup cannot be restored at this time: not completed or failed."
- 409 `DisplayException` — "A backup of this server is being made. Restore once it has finished."

### Download a backup

`GET /api/client/servers/{server}/backups/{backup}/download`

Returns a signed URL (a link that works for a short time) for the backup file. Needs `backup.download`. On the node's own storage the link works for **15 minutes**. Download the file with a plain GET; no key is needed for the link itself.

```bash
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups/b1a2c3d4-0000-4000-8000-000000000002/download"
```

```json
{
  "object": "signed_url",
  "attributes": {
    "url": "https://…/download/backup?token=…"
  }
}
```

### Delete a backup

`DELETE /api/client/servers/{server}/backups/{backup}`

Deletes a backup for good. Needs `backup.delete`. Success answers `204 No Content`.

```bash
curl -X DELETE -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups/b1a2c3d4-0000-4000-8000-000000000002"
```

Errors, with the exact strings:

- 409 `DisplayException` — "This backup is still being made. It can be deleted once it has finished or failed."
- 400 `BackupLockedException` — "Cannot delete a backup that is marked as locked." Unlock it first.

### Lock or unlock a backup

`POST /api/client/servers/{server}/backups/{backup}/lock`

Toggles the lock: an unlocked backup becomes locked, a locked one unlocked. Needs `backup.delete`. A locked backup is not deleted to make room and cannot be deleted until you unlock it. The response is the updated backup.

```bash
curl -X POST -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups/b1a2c3d4-0000-4000-8000-000000000002/lock"
```

### What backups leave out

Two routes for the server's leave-out list: paths that every backup, every scheduled backup and every Telegram send skips.

`GET /api/client/servers/{server}/backup-excludes` — reads the list. Needs `backup.read`.

```bash
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backup-excludes"
```

```json
{
  "object": "backup_excludes",
  "attributes": {
    "paths": [".cache", ".local", "venv", "node_modules"],
    "is_default": true
  }
}
```

`is_default` is `true` while you have saved no list; the panel then uses its own default: `.cache`, `.local`, `venv`, `node_modules`. A saved list, also an empty one, replaces the default — an empty list backs everything up.

`PUT /api/client/servers/{server}/backup-excludes` — saves the list. Needs `backup.create`.

Body field:

- `paths` — required, an array of at most **100 paths**, each at most 255 characters, relative to the server's root.

```bash
curl -X PUT -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  -H "Content-Type: application/json" \
  -d '{"paths":[".cache","logs","tmp"]}' \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backup-excludes"
```

The response is the saved list with `is_default: false`.

A list that leaves out every file and folder at the server's root is refused: 422 `ValidationException` — "This leaves out every file and folder on the server, so every backup and Telegram send would be empty. Tick only what backups do not need, such as node_modules, logs or caches."

### Automatic backup status

`GET /api/client/servers/{server}/auto-backups`

One route, read-only. It says whether the panel makes this server's backups by itself, and how it is going. Needs `backup.read`. There is no client route to turn automatic backups on or off; an administrator sets that.

```bash
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/auto-backups"
```

When they are off, the whole answer is:

```json
{ "object": "auto_backups", "attributes": { "enabled": false } }
```

When they are on:

```json
{
  "object": "auto_backups",
  "attributes": {
    "enabled": true,
    "interval_minutes": 1440,
    "quota_bytes": 5368709120,
    "used_bytes": 1048576,
    "next_run_at": "2026-12-08T10:00:00Z",
    "last_run_at": "2026-12-07T10:00:00Z",
    "last_error": ""
  }
}
```

`quota_bytes` is how much the server's backups may take together; when they do not fit, the oldest unlocked ones go. `last_error` is the text of the last failure, empty when there was none. A server with automatic backups answers `POST …/backups` with the 400 above.

### Telegram backups

Three routes for the settings of backups sent to your own Telegram bot. **Owner (or administrator) only** — a subuser gets 403 `AccessDeniedHttpException` "Only the server's owner can change where its backups are sent.". When the feature is off on the panel, `GET` still answers 200 with `"available": false` and empty `intervals`; the write routes answer 400 `DisplayException` "Telegram backups are not available on this panel.".

`GET /api/client/servers/{server}/telegram-backup` — reads the settings.

```bash
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/telegram-backup"
```

```json
{
  "object": "telegram_backup",
  "attributes": {
    "available": true,
    "configured": true,
    "enabled": true,
    "chat_id": "123456789",
    "token_hint": "…CDEF",
    "interval_minutes": 1440,
    "files": ["data.sqlite"],
    "next_run_at": "2026-12-08T10:00:00+00:00",
    "running": false,
    "last_run_at": "2026-12-07T10:00:00+00:00",
    "last_ok": true,
    "last_bytes": 204800,
    "last_parts": 1,
    "last_error": null,
    "intervals": [360, 720, 1440, 4320, 10080],
    "max_bytes": 524288000
  }
}
```

`token_hint` is the last characters of your bot token; the panel stores the token encrypted and never returns it. `intervals` is the list `interval_minutes` accepts. `max_bytes` is the largest archive sent; a bigger one is stopped on the node. `files`, when not empty, sends only those paths instead of the whole server; the leave-out list above applies either way. After too many failed sends in a row the panel turns the sends off and writes the reason into `last_error`.

`PUT /api/client/servers/{server}/telegram-backup` — saves the settings. Body fields:

- `bot_token` — your bot's token from @BotFather, optional on later saves. It must look like `123456789:AA…`.
- `chat_id` — required, your Telegram user id, a number. @userinfobot tells you yours.
- `interval_minutes` — required, one of the offered intervals (read them from `intervals` above).
- `files` — optional, an array of at most 50 paths to send.
- `enabled` — optional, `true` or `false`. Missing means `true`.

```bash
curl -X PUT -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  -H "Content-Type: application/json" \
  -d '{"bot_token":"123456789:AAExample-token_0123456789-ABCDEF","chat_id":123456789,"interval_minutes":1440,"files":["data.sqlite"],"enabled":true}' \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/telegram-backup"
```

A new token or a new chat id is checked against Telegram right away, with a message to the chat. A refused check answers 422 `DisplayException` with the reason, for example "The bot cannot message you yet: open the bot in Telegram, press Start, then save again." or "Telegram does not accept the bot token. Check it with @BotFather.". Success answers 200 with the saved view.

`DELETE /api/client/servers/{server}/telegram-backup` — removes the settings. Answers `204 No Content`.

### Send a Telegram backup now

`POST /api/client/servers/{server}/telegram-backup/send`

Starts a Telegram send at once, without waiting for the interval. Owner only.

```bash
curl -X POST -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/telegram-backup/send"
```

Success answers 200 with the updated view, `"running": true`. The states, with the exact strings:

- 400 `DisplayException` — "Set up Telegram backups first."
- 409 `DisplayException` — "A backup is being sent to Telegram right now."
- 429 `TooManyRequestsHttpException` — "You can send again in {time}." How long you must wait is in the message.

## Examples

Make a backup from a script and wait for it:

```js
const base = "https://panel.zero-bot.net/api/client";
const key = "ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6";
const server = "a1b2c3d4-0000-4000-8000-000000000001";

async function api(path, options = {}) {
  const res = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}

// One new backup a day per server.
const { attributes } = await api(`/servers/${server}/backups`, {
  method: "POST",
  body: JSON.stringify({ name: "before-the-update" }),
});

// Poll until it has finished.
let backup;
do {
  await new Promise((r) => setTimeout(r, 5000));
  backup = (await api(`/servers/${server}/backups/${attributes.uuid}`)).attributes;
} while (backup.completed_at === null);

if (!backup.is_successful) throw new Error("the backup failed");

// Download it through the signed URL.
const { attributes: link } = await api(
  `/servers/${server}/backups/${attributes.uuid}/download`
);
console.log(link.url); // fetch this URL within 15 minutes
```

The same in a shell, one step at a time:

```bash
# make it (once a day)
curl -X POST -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  -H "Content-Type: application/json" -d '{"name":"before-the-update"}' \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups"

# get the download link once it has finished
curl -H "Authorization: Bearer ptlc_a1b2c3d4e5fA1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6" \
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/backups/b1a2c3d4-0000-4000-8000-000000000002/download"
```

## Limits and rules

- **One new backup a day per server.** The response tells you when the next one can be made. A failed backup does not count.
- Restore is limited to **3 calls per 15 minutes per server**.
- List: `per_page` default **20**, maximum **50**.
- Backup name: at most **191 characters**.
- Leave-out list: at most **100 paths**, each at most 255 characters.
- Telegram `files`: at most **50** paths. The largest archive sent is in `max_bytes` (**500 MB** by default).
- A locked backup cannot be deleted until you unlock it.
- A server whose backups the panel makes answers `POST …/backups` with 400.
- The download link works for **15 minutes** on the node's own storage.

## Errors and troubleshooting

Every error uses the standard body, `{"errors": [{"code", "status", "detail"}]}`. See [Errors](/v1/reference/errors/).

The two 429s are different things:

- **429 `TooManyRequestsHttpException`** — you hit the once-a-day backup rule. The message says when the next one can be made, and `Retry-After` holds the seconds to wait.
- **429 `ThrottleRequestsException` "Too Many Attempts."** — you called one route too fast (for example more than 3 restores in 15 minutes).

Other verified cases:

- **400 `TooManyBackupsException`** — "Cannot create a new backup, this server has reached its limit of {n} backups." Delete one, or ask support for a bigger limit.
- **400 `BackupLockedException`** — "Cannot delete a backup that is marked as locked." Unlock it first, then delete.
- **400 `DisplayException`** — "Backups of this server are made automatically every {interval}." You cannot make a backup by hand on a server the panel backs up.
- **409 `DisplayException`** — "This backup is still being made. It can be deleted once it has finished or failed." Wait, then delete.
- **409 `DisplayException`** — "A backup of this server is being made. Restore once it has finished."
- **400 `BadRequestHttpException`** — "This server is not currently in a state that allows for a backup to be restored." The server is suspended, installing or already restoring.
- **422 `ValidationException`** — a field is missing or invalid. The body's `meta` names the field.
- **404 `NotFoundHttpException`** — unknown server or backup id.
- **403 `AccessDeniedHttpException`** — you lack the permission (subuser), or you are not the owner on a Telegram route.

Telegram save, 422 `DisplayException`, with the exact strings:

- "Enter your bot's token from @BotFather."
- "That is not a bot token: it looks like 123456789:AA… and comes from @BotFather."
- "Enter your Telegram user id (a number; @userinfobot tells you yours)."
- "Choose one of the intervals offered."
- "The bot cannot message you yet: open the bot in Telegram, press Start, then save again."
- "You have blocked the bot in Telegram: unblock it, then save again."
- "Telegram does not accept the bot token. Check it with @BotFather."

`total` in the backups list being larger than `backup_count` is not an error: a failed backup counts in one and not the other.

## See also

- [Backups](/v1/panel/backups/) — the same surface in the panel's UI.
- [Telegram backups](/v1/panel/telegram-backups/) — the Telegram settings in the UI.
- [API overview](/v1/api/overview/) — keys, the response envelope, pagination, rate limits.
- [Errors](/v1/reference/errors/) — the error body every route returns.
- [Limits](/v1/reference/limits/) — every measured number in one table.
