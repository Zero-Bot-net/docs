---
title: Files
nav_section: api
nav_order: 5
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

The file routes of the client API. They let a program do what the panel's file
manager does: list a folder, read and write files, rename, copy, archive,
delete, and upload.

## When you need it

- You want a script or a bot to put files on your server for you — deploy code,
  change a config, upload a plugin.
- You want to read a log or a file from your own tooling.
- You are building your own client for ZeroBot instead of using the panel.

## How it works

Every call is the same three parts:

1. **The base.** All calls go to the panel: `https://panel.zero-bot.net`.
2. **The path.** Every route here lives under
   `/api/client/servers/{server}/files`, where `{server}` is the id of one of
   your servers. See [Servers](/v1/api/servers/) for listing your servers.
3. **The key.** Send your client key as a bearer token:
   `Authorization: Bearer <key>`. Client keys start with `ptlc_`. See
   [Account](/v1/panel/account/) and the [API overview](/v1/api/overview/) for
   keys, the response envelope, and the shared rate limit.

The examples below use two variables:

```bash
export KEY="ptlc_0000000000100000000000000000000000000000000"   # invented key
export URL="https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001/files"
```

The panel registers 13 routes for files: eleven native file routes, the list
route, and the upload-signing route. Every method and path below is verified
against the panel code. Where the fact sheets do not yet carry a route's request fields or
its response shape, the page says **TODO-VERIFY** instead of guessing.

| Method | Path | What it does |
|---|---|---|
| GET | `/files/list` | List a folder |
| GET | `/files/contents` | Read a file |
| POST | `/files/write` | Write a file |
| PUT | `/files/rename` | Rename a file or folder |
| POST | `/files/copy` | Copy a file |
| POST | `/files/delete` | Delete files or folders |
| POST | `/files/create-folder` | Create a folder |
| POST | `/files/compress` | Make an archive |
| POST | `/files/decompress` | Unpack an archive |
| POST | `/files/chmod` | Change file permissions |
| GET | `/files/download` | Get a file out |
| POST | `/files/pull` | **TODO-VERIFY** what it does |
| GET | `/files/upload` | Sign an upload URL |

### List a folder

`GET /files/list` lists what is in one folder of your server.

It takes one query parameter: `directory`, the folder to list. The parameter
is optional and may be empty. (`%2F` is the URL-encoded form of `/`.)

```bash
curl "$URL/list?directory=%2F" -H "Authorization: Bearer $KEY"
```

Response shape: **TODO-VERIFY** — the sheets carry the route and its
`directory` parameter, not yet the response attributes.

### Read a file

`GET /files/contents` reads the contents of one file.

```bash
curl "$URL/contents" -H "Authorization: Bearer $KEY"
```

Which request field names the file, and what the response looks like:
**TODO-VERIFY**.

### Write a file

`POST /files/write` writes a file on your server. The request body carries the
file's content.

```bash
curl -X POST "$URL/write" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json"
  # add the file's content as the body — request fields: TODO-VERIFY
```

### Rename

`PUT /files/rename` renames a file or a folder. Note the method: this route
uses PUT.

```bash
curl -X PUT "$URL/rename" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json"
  # request fields: TODO-VERIFY
```

### Copy

`POST /files/copy` copies a file.

```bash
curl -X POST "$URL/copy" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json"
  # request fields: TODO-VERIFY
```

### Delete

`POST /files/delete` deletes files or folders.

A normal delete leaves the files in your server's trash when the trash is
turned on for the server (see [Trash](/v1/panel/trash/)). Pass
`"permanent": true` and the files skip the trash: they are deleted for good.
That flag is this panel's own — verified in the code.

```bash
curl -X POST "$URL/delete" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d '{"permanent": true}'
  # the fields that pick which files to delete: TODO-VERIFY
```

### Create a folder

`POST /files/create-folder` creates a folder.

```bash
curl -X POST "$URL/create-folder" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json"
  # request fields: TODO-VERIFY
```

### Compress

`POST /files/compress` makes an archive out of files or a folder.

```bash
curl -X POST "$URL/compress" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json"
  # request fields: TODO-VERIFY
```

### Decompress

`POST /files/decompress` unpacks an archive.

```bash
curl -X POST "$URL/decompress" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json"
  # request fields: TODO-VERIFY
```

### Change permissions

`POST /files/chmod` changes a file's permissions — who may read, write or run
it.

```bash
curl -X POST "$URL/chmod" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json"
  # request fields: TODO-VERIFY
```

### Download

`GET /files/download` gets a file out of your server. Whether it answers with
a link or with the file itself: **TODO-VERIFY**.

```bash
curl "$URL/download" -H "Authorization: Bearer $KEY"
```

### Pull

`POST /files/pull` is registered and answered by the panel, but the web UI
never calls it — it is for API users. What it does, and the value of its own
resource limit, are **TODO-VERIFY**.

### Upload — the two-step flow

`GET /files/upload` does not take the file. It hands you a signed URL that
does. This is the only route on this page whose response shape the fact
sheets carry.

1. **Get the signed URL.** Call `GET /files/upload`. The panel answers with a
   signed URL that lives 15 minutes. A subuser key needs the `file.create`
   permission for this; owner keys bypass permission checks.
2. **Put the file to that URL.** Send the file there within the 15 minutes.

```bash
# 1. Get the signed URL (it lives 15 minutes).
curl "$URL/upload" -H "Authorization: Bearer $KEY"

# 2. Put the file to the url from the response.
curl -X PUT "https://files.example.com/upload/a1b2c3d4e5f6g7h8i9j0" \
  --data-binary @plugin.jar
```

The response:

```json
{
  "object": "signed_url",
  "attributes": {
    "url": "https://files.example.com/upload/a1b2c3d4e5f6g7h8i9j0"
  }
}
```

## Examples

Upload one file from JavaScript, both steps:

```js
const API = "https://panel.zero-bot.net/api/client";
const KEY = "ptlc_…";                                       // your client key
const SERVER = "a1b2c3d4-0000-4000-8000-000000000001";      // invented id

// Step 1: get the signed URL (lives 15 minutes).
const signed = await fetch(`${API}/servers/${SERVER}/files/upload`, {
  headers: { Authorization: `Bearer ${KEY}` },
});
const { attributes } = await signed.json();   // { object: "signed_url", attributes: { url } }

// Step 2: put the file to it (file = the File or Blob to upload).
await fetch(attributes.url, { method: "PUT", body: file });
```

<!-- screenshot: none — this page documents HTTP calls, not the panel UI -->

## Limits and rules

- **Bodies.** The file routes take request bodies up to 64 MiB — a body can be
  a file's content. Every other client route caps bodies at 8 MiB.
- **Rate.** All client routes share one limit: 256 requests per minute, per
  user. Over it, the API answers 429.
- **Upload URLs.** A signed upload URL lives 15 minutes. Get a fresh one after
  that.
- **Permissions.** Subuser keys are checked against the subuser's
  permissions; a missing one is a 403. Which permission each files route needs
  is **TODO-VERIFY** — only upload's is carried: `file.create`.
- **Trash.** A normal delete can leave files in the server's trash;
  `"permanent": true` skips it.

## Errors and troubleshooting

Every error comes back in the standard error body (see
[Errors](/v1/reference/errors/)):

```json
{ "errors": [{ "code": "NotFoundHttpException", "status": 404, "detail": "…" }] }
```

| Status | `code` | When you see it |
|---|---|---|
| 401 | `AuthenticationException` | No key, or a bad key. The token is the key's identifier plus its secret — send the whole key. |
| 400 | `TwoFactorAuthRequiredException` | Your account has two-factor on and the key does not skip it. |
| 403 | `AccessDeniedHttpException` | The key may not do this — a subuser without the permission, or an application key (`ptla_`) used on a client route. |
| 404 | `NotFoundHttpException` | No relation between the key's account and that server id. |
| 422 | `ValidationException` | A field is missing or bad. The body's `meta` names the field and the rule. |
| 429 | `ThrottleRequestsException` | Too many calls — "Too Many Attempts." |

Other codes the client API can answer with: `ServerStateConflictException`,
`DaemonConnectionException`, `BadRequestHttpException`,
`ConflictHttpException`, `Exception`. The full list lives on the
[Errors](/v1/reference/errors/) page.

**Your upload link stopped working.**
Signed upload URLs live 15 minutes. Ask for a fresh one and PUT the file
again.

**A big write or upload failed.**
File routes take bodies up to 64 MiB. The exact status the API returns for an
oversized body is **TODO-VERIFY**; keep bodies under the caps.

**You deleted with `"permanent": true` and want the file back.**
A permanent delete skips the trash. There is nothing to restore. A normal
delete keeps the files in the server's trash — see
[Trash](/v1/panel/trash/).

## See also

- [Files in the panel](/v1/panel/files/) — the same file manager as a page
  you click through.
- [File history API](/v1/api/file-history/) — every saved version of a file,
  and restoring one.
- [Trash](/v1/panel/trash/) — where a normal delete lands. The trash also has
  [API routes](/v1/api/trash/).
- [Client API overview](/v1/api/overview/) — keys, the response envelope, the
  rate limit.
- [Errors](/v1/reference/errors/) — the full error-code list.
