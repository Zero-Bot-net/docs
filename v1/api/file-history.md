---
title: File history
nav_section: api
nav_order: 6
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

The HTTP endpoints behind file history: the panel feature that keeps old versions of your server's files, and the files that were deleted. Seven routes live under the server. Four more live under your account, for the history of servers you deleted.

The panel's History tab runs on these routes. The click-by-click view is on the [File history](/v1/panel/history/) page.

## When you need it

Use these routes when you want to:

- list, read or restore old versions of a file from a script or your own app;
- bring a deleted file back without opening the panel;
- see everything that changed on your server, in order (the timeline);
- reach the files of a server you deleted.

## How it works

Every route answers JSON. Single things come as an object with `object` and `attributes`. Lists come as `object: "list"` with `data` and `meta`.

Authenticate like every client API call: an `Authorization` header with your `ptlc_` client key. The rules are on the [API overview](/v1/api/overview/) page. A subuser can call these routes when their permission list has the permission the route needs; each route names it below.

**File history can be off.** It is off or on per server. When it is off for a server, every route under that server, and the account routes below, answers 404:

```json
{"errors":[{"code":"NotFoundHttpException","status":"404","detail":"File history is not enabled."}]}
```

There is no route that says "it is off" — the status route answers 404 too. None of the routes on this page turns it on. The panel's History tab shows the state ([File history](/v1/panel/history/)).

All examples below use an invented server UUID, an invented key and invented values. Put yours in.

### The server's status

```
GET /api/client/servers/{server}/file-versions
```

One object with what is kept and the limits. Needs `file.read`. No parameters.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/file-versions' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

```json
{
  "object": "file_versions_status",
  "attributes": {
    "enabled": true,
    "stored_bytes": 41234567,
    "quota_bytes": 1073741824,
    "files": 312,
    "deleted": 27,
    "versions": 1502,
    "last_change_at": "2026-12-06T18:40:00+00:00",
    "snapshot_minutes": 15,
    "last_snapshot_at": "2026-12-06T18:30:00+00:00",
    "max_age_days": 60,
    "deleted_keep_days": 14,
    "max_file_size": 268435456,
    "encrypted": true,
    "notices": {"quota_full": false, "daily_full": false, "staging_full": false},
    "not_kept": []
  }
}
```

- `files`, `deleted`, `versions` — how many tracked files, deleted files and kept versions the server has.
- `stored_bytes`, `quota_bytes` — how much the history holds, and its quota.
- `snapshot_minutes`, `last_snapshot_at` — how often a snapshot runs, and when the last one ran (`null` before the first).
- `max_age_days`, `deleted_keep_days` — how far back versions go, and how long a deleted file is kept.
- `max_file_size` — files over this size are never kept.
- `encrypted` — whether the stored history is encrypted.
- `notices` — what keeps the history from being whole right now: `quota_full` (the quota is full; new changes are not kept), `daily_full` (today's snapshot limit is reached) and `staging_full` (the node had no room for a time). A key can be absent when the node has not reported it.
- `not_kept` — the paths a snapshot never keeps. Your server's own list is shown in the panel's History tab.

### One file's versions

```
GET /api/client/servers/{server}/file-versions/files?path=/config.json
```

Every kept version of one file, newest first. Needs `file.read`. One parameter: `path` — the file's path, with or without the leading slash. No paging; the answer holds the whole list.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/file-versions/files?path=/config.json' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

```json
{
  "object": "list",
  "data": [
    {
      "object": "file_version",
      "attributes": {
        "id": 184,
        "path": "/config.json",
        "sha256": "6f4a2b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1",
        "size": 219,
        "mode": "644",
        "modified_at": "2026-12-06T18:02:00+00:00",
        "reason": "…",
        "created_at": "2026-12-06T18:30:12+00:00",
        "is_newest": true,
        "may_be_mid_write": false
      }
    }
  ],
  "meta": {"path": "/config.json", "tracked": true, "deleted_at": null}
}
```

- `mode` — the file's permissions, as an octal string.
- `modified_at` — when the file was last written, as the snapshot saw it. `created_at` — when this version was recorded.
- `reason` — why this version was kept.
- `is_newest` — true for the newest version of a file that is not deleted. That is not always what the disk holds now: a process may have written the file since.
- `may_be_mid_write` — true when the file is of a kind that is written often (a database file): the version may have been read while the server was writing it.
- `meta` — the cleaned path, whether the file is tracked at all, and the time it was deleted (`null` while it exists).

Without `path` the answer is 422: `The path field is required.`

### Deleted files

```
GET /api/client/servers/{server}/file-versions/deleted
```

A page of the files that were deleted, most recently deleted first. Needs `file.read`.

Parameters: `page` (from 1); `directory` — only paths under it; `search` — text that must appear in the path, any case, up to 255 characters. The page size is fixed at 50; there is no `per_page`.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/file-versions/deleted?search=config' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

Each entry is one path, with the newest version kept of it:

```json
{
  "object": "file_version_path",
  "attributes": {
    "path": "/old/config.yml",
    "name": "config.yml",
    "deleted_at": "2026-12-05T09:14:00+00:00",
    "last_change_at": "2026-12-05T09:10:00+00:00",
    "versions": 3,
    "latest": {"id": 172, "size": 198, "reason": "…", "created_at": "2026-12-04T22:00:00+00:00"}
  }
}
```

`meta.pagination` carries `total`, `count`, `per_page` (50), `current_page` and `total_pages`.

### Recently changed files

```
GET /api/client/servers/{server}/file-versions/recent
```

The same answer shape and the same parameters as the deleted-files route, but every tracked file, most recently changed first. `deleted_at` is `null` for a file that still exists.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/file-versions/recent' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

### The timeline

```
GET /api/client/servers/{server}/file-versions/timeline
```

The server's whole history as one list, newest first: every kept version and every deletion. Needs `file.read`. One parameter: `page`. The page size is fixed at 100.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/file-versions/timeline' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

A kept version:

```json
{
  "object": "file_history_entry",
  "attributes": {
    "kind": "put",
    "path": "/config.json",
    "reason": "…",
    "at": "2026-12-06T18:30:12+00:00",
    "version": {"id": 184, "size": 219, "sha256": "…"},
    "previous": {"id": 171, "size": 205}
  }
}
```

A deletion:

```json
{
  "object": "file_history_entry",
  "attributes": {
    "kind": "delete",
    "path": "/old/config.yml",
    "reason": "delete",
    "at": "2026-12-05T09:14:00+00:00",
    "version": {"id": 172},
    "previous": null
  }
}
```

- `kind` — `put` for a kept version, `delete` for a deletion.
- `previous` — the version kept just before this one, for comparing.
- On a `delete` entry, `version.id` names the last version kept of the path. Restore that id to bring the file back.

### One version's content

```
GET /api/client/servers/{server}/file-versions/versions/{version}/content
```

The stored bytes of one version, as plain text. Needs `file.read-content`. One path parameter: `version` — the id from a listing.

```sh
curl 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/file-versions/versions/184/content' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

The answer is the file's content, not JSON. A version id that is not one of this server's, or not a number, answers 404: `That version does not exist on this server.`

### Restoring a version

```
POST /api/client/servers/{server}/file-versions/restore
```

Writes a version's bytes back onto the server. Send the body as JSON:

- `version` — required. The version id, a number.
- `mode` — `replace` (the default) or `copy`.
- `to` — where a copy goes. Used only with `mode: copy`. At most 4096 characters.

**replace** puts the content back at the file's original path. Needs `file.create` and `file.update`. A file that was deleted is not deleted any more after it.

**copy** never replaces a file. Needs `file.create`. Without `to`, the copy lands next to the original under a marked name — `config (restored 2026-12-04 22.00).json` — numbered from 2 when that name is taken. With `to`, it lands at your path, and a file already there is refused.

```sh
curl -X POST 'https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/file-versions/restore' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d' \
  -H 'Content-Type: application/json' \
  -d '{"version":184}'
```

```json
{"object": "file_version_restore", "attributes": {"path": "/config.json", "version": 184, "size": 219}}
```

`path` is where the bytes went — the copy's path in copy mode.

### Deleted servers on your account

Four routes under `/api/client/account/file-history` hold the history of servers you deleted. **Only the account that owned the server can call them**: not its subusers, not another account. The account routes also answer 404 `File history is not enabled.` when the feature is off. A server that is not yours, or whose history is gone, answers 404: `There is no history of that server on this account.`

**List your deleted servers**

```
GET /api/client/account/file-history
```

```sh
curl 'https://panel.zero-bot.net/api/client/account/file-history' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

```json
{
  "object": "list",
  "data": [
    {
      "object": "deleted_server_history",
      "attributes": {
        "uuid": "a1b2c3d4-0000-4000-8000-000000000002",
        "name": "my-old-bot",
        "deleted_at": "2026-11-20T12:00:00+00:00",
        "kept_until": "2026-12-04T12:00:00+00:00",
        "files": 214,
        "stored_bytes": 35120000
      }
    }
  ]
}
```

`kept_until` is when that server's history falls off.

**The files it held**

```
GET /api/client/account/file-history/{uuid}/files
```

A page of the files the server held when it was deleted, with the last version of each — the same entry shape as the deleted-files route, the same `page`, `directory` and `search` parameters, 50 per page, ordered by path.

```sh
curl 'https://panel.zero-bot.net/api/client/account/file-history/a1b2c3d4-0000-4000-8000-000000000002/files' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

**One version's content**

```
GET /api/client/account/file-history/{uuid}/versions/{version}/content
```

The bytes of one version, as a download (an attachment, not plain text).

```sh
curl -OJ 'https://panel.zero-bot.net/api/client/account/file-history/a1b2c3d4-0000-4000-8000-000000000002/versions/172/content' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

**The whole server, as it was when it was deleted**

```
GET /api/client/account/file-history/{uuid}/download
```

One zip: the last version of every file the server held when it was deleted. A file whose content can no longer be read is named in `NOT-RESTORED.txt` inside the zip.

```sh
curl -OJ 'https://panel.zero-bot.net/api/client/account/file-history/a1b2c3d4-0000-4000-8000-000000000002/download' \
  -H 'Authorization: Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d'
```

## Examples

Bring a deleted file back, without opening the panel.

```sh
SERVER=a1b2c3d4-0000-4000-8000-000000000001
KEY=ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d
BASE="https://panel.zero-bot.net/api/client/servers/$SERVER/file-versions"

# 1. Find the deleted file.
curl "$BASE/deleted?search=config.json" -H "Authorization: Bearer $KEY"

# 2. Read its versions, newest first.
curl "$BASE/files?path=/config.json" -H "Authorization: Bearer $KEY"

# 3. Put the newest version back where it was.
curl -X POST "$BASE/restore" -H "Authorization: Bearer $KEY" \
  -H 'Content-Type: application/json' -d '{"version":184}'
```

The same three steps in JavaScript:

```js
const base = "https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/file-versions";
const auth = { Authorization: "Bearer ptlc_a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d" };

// 1. Find the deleted file.
const list = await (await fetch(`${base}/deleted?search=config.json`, { headers: auth })).json();
const path = list.data[0].attributes.path;

// 2. Read its versions, newest first.
const versions = await (await fetch(`${base}/files?path=${encodeURIComponent(path)}`, { headers: auth })).json();
const version = versions.data[0].attributes.id;

// 3. Put the newest version back where it was.
const done = await (await fetch(`${base}/restore`, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({ version }),
})).json();
console.log(`restored ${done.attributes.path}`);
```

## Limits and rules

- Page sizes are fixed: 50 for the file lists (deleted, recent, account files) and 100 for the timeline. `page` is the only paging parameter.
- `search` is at most 255 characters. `to` is at most 4096.
- Files over the server's `max_file_size` are never kept, and a kept version over it cannot be restored — restore answers with the unreadable error below.
- The history has a quota (`quota_bytes`). When `notices.quota_full` is true, new changes are not kept until older versions fall off.
- The permissions are the file manager's own: `file.read` for listings, `file.read-content` for content, `file.create` for restore, and `file.update` too when a restore replaces a file. A subuser needs them in their permission list.
- The account routes are owner-only. No permission list can widen them.
- The general client API limits apply: 256 requests per minute per user, and the body caps on the [API overview](/v1/api/overview/) page.

## Errors and troubleshooting

The exact texts, in the order a request meets them:

- **401** — your client key is missing or not valid.
- **403** — your account (or the subuser) lacks the permission the route needs.
- **404** — `The requested resource does not exist on this server.` — the server does not exist, or your account has no relation to it. The panel does not tell those two apart. TODO-VERIFY: this detail string, which comes from the panel's shared error table and not from the file-versions sheets.
- **404** — `File history is not enabled.` — history is off for the server, or the feature is off. Every route on this page answers it then.
- **422** — `The path field is required.` — the versions-of-a-file route without `?path=`.
- **404** — `That version does not exist on this server.` — the version id is not one of this server's, or not a number.
- **410** — `The content of this version is no longer stored.` (`FileVersionGoneException`) — the version is recorded, but its bytes are gone. A restore of it answers 410 too.
- **500** — `The stored content of this version could not be read.` (`FileVersionUnreadableException`) — the bytes are stored but unreadable; also the answer when a version is over the server's `max_file_size` and you try to restore it.
- **422** — `The to field is not a valid path.`
- **422** — `A file is already at that path; a copy never replaces one. Choose another name.`
- **404** — `There is no history of that server on this account.` — on the account routes: wrong uuid, a server you did not own, or a history that has fallen off.
- **429** — the per-user rate limit. See the [API overview](/v1/api/overview/).

A 422 answer names the field in `meta.source_field`.

**Every route answers 404 "File history is not enabled."** — history is off for that server. Look at the panel's History tab to confirm. None of these routes turns it on.

**Content answers 410.** — the version's record is kept, its bytes are not. Pick another version of the file; the listings still work.

**Restore answers 403, but listings answer 200.** — a replace needs `file.update` as well as `file.create`. A copy needs only `file.create`: switch to `"mode":"copy"`.

## See also

- [File history](/v1/panel/history/) — the same feature in the panel: the diff view, the snapshot cadence and how long versions are kept, in plain words.
- [API overview](/v1/api/overview/) — client keys, the envelope, the rate limit and the body caps.
- [Files](/v1/api/files/) — the file routes these versions belong to.
