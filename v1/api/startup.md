---
title: Startup
nav_section: api
nav_order: 11
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

The startup API reads how your server starts: the command it runs, the Docker image it runs in, and the variables that go with it. A Docker image is the ready-made software package your server runs on. Two of the three things can also be changed from here: one variable, or the Docker image.

## When you need it

Use these routes when you want to:

- read the startup command, the images or the variables without opening the panel;
- change a variable from a script, a bot or your own tool;
- switch the Docker image when your server type offers more than one;
- build a client of your own that behaves like the panel's Startup page.

## How it works

1. **The base.** All calls go to the panel: `https://panel.zero-bot.net`.
2. **The path.** Every route here lives under `/api/client/servers/{server}`,
   where `{server}` is the id of one of your servers. See
   [Servers](/v1/api/servers/) for listing your servers.
3. **The key.** Send your client key as a bearer token:
   `Authorization: Bearer <key>`. Client keys start with `ptlc_`. See
   [Account](/v1/panel/account/) and the [API overview](/v1/api/overview/) for
   keys, the response envelope, and the shared rate limit.

The examples below use two variables:

```bash
export KEY="ptlc_0000000000100000000000000000000000000000000"   # invented key
export URL="https://panel.zero-bot.net/api/client/servers/a1b2c3d4-0000-4000-8000-000000000001"
```

Three routes: one read, two writes. Every method and path below is the exact
call the panel's own Startup page makes, verified against the panel's code.

| Method | Path | What it does |
|---|---|---|
| GET | `/startup` | Read the startup configuration |
| PUT | `/startup/variable` | Change one variable |
| PUT | `/settings/docker-image` | Change the Docker image |

Where the research notes do not yet carry a route's response shape or its
per-route permission, this page says **TODO-VERIFY** instead of guessing.

### Read the startup configuration

`GET /api/client/servers/{server}/startup` reads the startup configuration.

The panel's own Startup page calls this when it opens.

```bash
curl "$URL/startup" -H "Authorization: Bearer $KEY"
```

The answer wraps things a bit differently from the usual `object` +
`attributes` envelope: it carries `object`, `data` and `meta`.

- `data` — your server's variables, as a list. The fields each variable
  carries: **TODO-VERIFY**.
- `meta` — the startup configuration, in three fields:

| Field | What it holds |
|---|---|
| `startup_command` | the startup command |
| `docker_images` | the Docker images, as name-to-image pairs |
| `raw_startup_command` | the raw startup command |

```json
{
  "object": "…",
  "data": [],
  "meta": {
    "startup_command": "java -Xms128M -Xmx1024M -jar server.jar",
    "docker_images": { "Java 21": "ghcr.io/example/java:21" },
    "raw_startup_command": "java -Xms128M -Xmx1024M -jar server.jar"
  }
}
```

`data` is shown empty here. The values are invented; yours will differ. The
value of `object`, and what separates `raw_startup_command` from
`startup_command`: **TODO-VERIFY**.

### Change a variable

`PUT /api/client/servers/{server}/startup/variable` sets one variable.

The panel's own Startup page makes this call when you change a variable box.
The boxes look different per variable: a yes/no switch, a choice list or a
text field, following each variable's rules. Some variables are read-only and
marked with a Read Only badge. What this route answers if you send a
read-only one: **TODO-VERIFY**.

The call sends two fields:

| Field | What it holds |
|---|---|
| `key` | the variable to change |
| `value` | the new value |

```bash
curl -X PUT "$URL/startup/variable" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d '{"key":"SERVER_JARFILE","value":"server.jar"}'
```

From the answer, the panel's own page reads the updated variable and the
startup command (`meta.startup_command`), and refreshes the command it
shows. The rest of the answer's shape: **TODO-VERIFY**.

### Change the Docker image

`PUT /api/client/servers/{server}/settings/docker-image` switches the Docker
image. Note the path: this route lives under `settings/`, not under
`startup/`.

The panel's own Startup page makes this call when you pick an image from its
Docker Image list. The call sends one field:

| Field | What it holds |
|---|---|
| `docker_image` | the image to switch to |

```bash
curl -X PUT "$URL/settings/docker-image" \
  -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d '{"docker_image":"ghcr.io/example/java:21"}'
```

The panel's own page ignores this answer. Its shape: **TODO-VERIFY**.

The image list on the panel's page shows only when your server type offers
more than one image, and no administrator has set the image by hand. When an
administrator has set it, the page shows this note instead of a list:

> This server's Docker image has been manually set by an administrator and
> cannot be changed through this UI.

In API terms: the request succeeds or fails by the panel's own rules.
Whether the panel refuses a change to a hand-set image, and with what status
and error, is not carried in the research notes: **TODO-VERIFY**.

## Examples

Read the configuration, change a variable, switch the image — from
JavaScript:

```js
const API = "https://panel.zero-bot.net/api/client";
const KEY = "ptlc_…";                                   // your client key
const SERVER = "a1b2c3d4-0000-4000-8000-000000000001"; // invented id

// 1. Read the startup configuration.
const read = await fetch(`${API}/servers/${SERVER}/startup`, {
  headers: { Authorization: `Bearer ${KEY}` },
});
const body = await read.json();

console.log(body.meta.startup_command);             // the startup command
console.log(Object.keys(body.meta.docker_images));  // the images you can pick from

// 2. Change one variable.
const put = await fetch(`${API}/servers/${SERVER}/startup/variable`, {
  method: "PUT",
  headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify({ key: "SERVER_JARFILE", value: "server.jar" }),
});
const changed = await put.json();
// The answer carries the updated variable and meta.startup_command;
// the rest of its shape: TODO-VERIFY.

// 3. Change the Docker image (field docker_image; path under settings/).
await fetch(`${API}/servers/${SERVER}/settings/docker-image`, {
  method: "PUT",
  headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify({ docker_image: "ghcr.io/example/java:21" }),
});
```

<!-- screenshot: none — this page documents HTTP calls, not the panel UI -->

## Limits and rules

- **Bodies.** These routes are not file routes, so the general cap applies:
  request bodies up to 8 MiB.
- **Rate.** All client routes share one limit: 256 requests per minute, per
  user. Over it, the API answers 429.
- **Permissions.** Subuser keys are checked against the subuser's
  permissions; a missing one is a 403. Owner and root-admin keys bypass the
  checks. Which exact permission each route here needs for a subuser:
  **TODO-VERIFY** — the panel's own UI gates its Startup pages behind the
  `startup.*` permissions, but the research notes do not name the per-route
  API permission.
- **The image list.** The panel's image list shows only when the server type
  offers more than one image and no administrator has set the image by hand.

## Errors and troubleshooting

Every error comes back in the standard error body — an `errors` array whose
items carry `code`, `status` and `detail`. The full code list lives on the
[Errors](/v1/reference/errors/) page. What you can meet on these routes:

| Status | When you see it |
|---|---|
| 400 | Your account has two-factor on and the key does not skip it. The `code` is `TwoFactorAuthRequiredException`. |
| 403 | An application key (`ptla_`) used on a client route. Or a subuser key without the permission the route needs. |
| 404 | No relation between the key's account and that server id. |
| 429 | More than 256 client requests in one minute from your user. |

**The image list does not appear on the panel's page.** The server type
offers one image only, or an administrator set the image by hand — in that
case the note above shows instead. What the API answers if you PUT a new
image anyway: **TODO-VERIFY** (see the Docker image section).

**A variable will not change.** It may be read-only — the panel marks those
with a Read Only badge. What the API answers for one: **TODO-VERIFY**.

**I get 403 with a subuser key.** The route needs a permission the subuser
lacks. Which one: **TODO-VERIFY** above. The server's owner can grant it, or
you can use an owner key.

## See also

- [Startup in the panel](/v1/panel/startup/) — the same settings as a page
  you click through.
- [Client API overview](/v1/api/overview/) — keys, the response envelope, the
  shared rate limit.
- [Servers](/v1/api/servers/) — listing your servers, to find the id for
  `{server}`.
- [Errors](/v1/reference/errors/) — the full error-code list.
