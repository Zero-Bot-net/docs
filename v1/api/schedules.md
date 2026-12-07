---
title: Schedules
nav_section: api
nav_order: 9
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md §1 (schedules routes), §2-3 (auth, envelope)
  - report/docs-research/2026-12-07/client-api-part2.md §1c (full detail), §1f (list and single reads)
  - report/docs-research/2026-12-07/ui-inventory.md (Schedules tab removed from the web UI)
---

## What it is

A schedule is a cron-style timer that runs tasks on your server when its time comes. A task can run a command, send a power action, or make a backup. You manage schedules through the client API.

**The web UI has no Schedules tab.** The tab was removed from this panel, so the API on this page is the only way to manage schedules today.

## When you need it

- You want something to happen on its own at set times: a restart every morning, a backup every night, a script every hour.
- You want to test a schedule before its time arrives. The run-now endpoint starts it at once.
- You build your own tool on top of the API. The web UI cannot manage schedules for you — there is no tab.

## How it works

1. Create the schedule with a name and five time fields. The panel stores them and works out the next run time (`next_run_at`).
2. Add one or more tasks to it. Each task runs a command, sends a power action, or makes a backup. Each task also has a wait in seconds and a place in the order.
3. When the schedule's time comes, the panel runs the tasks in order. Each task starts after its own wait.
4. In a hurry? The execute endpoint runs the whole schedule at once, without waiting for the time.
5. Every call needs a client API key (`ptlc_…`). See the [API overview](/v1/api/overview/) for keys, headers and the response envelope.

### The time fields

You do **not** send one cron string like `30 6 * * *`. The panel takes each time field on its own, as a string. A number means "only this one". A `*` means "every".

| Field | Plain words | Rule |
|---|---|---|
| `minute` | The minute(s) of the hour. `30` = at minute 30. `*` = every minute. | Required. A string. |
| `hour` | The hour(s) of the day. `6` = in the morning, by the panel's clock. | Required. A string. |
| `day_of_month` | The day(s) of the month. | Required. A string. |
| `month` | The month(s) of the year. | Accepted like the others. Always send it — see [Errors](#errors-and-troubleshooting). |
| `day_of_week` | The day(s) of the week. | Required. A string. |

<!-- TODO-VERIFY: the number values day_of_week and month accept (which number is which day or month) are not in the fact sheets and are left out on purpose. Verify against the panel's cron parser before adding them. -->

The panel works out `next_run_at` in its own time zone, not yours. If the five fields together are not a valid time pattern, the create and update calls fail.

### Tasks

A task is one step of a schedule. Send these fields when you create or update a task:

| Field | Plain words | Rule |
|---|---|---|
| `action` | What kind of step it is: `command`, `power`, or `backup`. | Required. One of the three. |
| `payload` | What the step does. For `command`, the console command to run. For `power`, the power action to send (see [Power and console](/v1/api/power-and-console/)). For `backup`, optional: if you send it, each line is a file or folder to leave out of the backup. | Required — unless `action` is `backup`. |
| `time_offset` | How many seconds to wait before this task starts. 0 to 900 (15 minutes). | Required. A number. |
| `sequence_id` | The task's place in the order. Leave it out on create and the task goes last. Leave it out on update and the task keeps its place. | Optional. A number, 1 or more. |
| `continue_on_failure` | `true` = the next task still runs when this one fails. | Optional. `true` or `false`. |

Two more fields you can set on the schedule itself:

- `is_active` — optional, `true` or `false`. Leave it out and the schedule is created **inactive**: it does not run until you set it to `true`.
- `only_when_online` — optional, `true` or `false`. With `true`, a run does not happen when the server is offline or stopping; it is marked finished without running the tasks.

### The response objects

Create, update and get return one schedule object:

```json
{
  "object": "server_schedule",
  "attributes": {
    "id": 3,
    "name": "Daily maintenance",
    "cron": {
      "day_of_week": "*",
      "day_of_month": "*",
      "month": "*",
      "hour": "6",
      "minute": "30"
    },
    "is_active": true,
    "is_processing": false,
    "only_when_online": false,
    "last_run_at": null,
    "next_run_at": "2026-12-08T06:30:00+00:00",
    "created_at": "2026-12-07T10:15:00+00:00",
    "updated_at": "2026-12-07T10:15:00+00:00",
    "relationships": {
      "tasks": {
        "object": "list",
        "data": [
          {
            "object": "schedule_task",
            "attributes": {
              "id": 7,
              "sequence_id": 1,
              "action": "command",
              "payload": "say hi",
              "time_offset": 0,
              "is_queued": false,
              "continue_on_failure": false,
              "created_at": "2026-12-07T10:16:00+00:00",
              "updated_at": "2026-12-07T10:16:00+00:00"
            }
          }
        ]
      }
    }
  }
}
```

`is_processing` is `true` while a run is in progress, `false` when it is done. `is_queued` on a task is `true` while that task is waiting in a run. `last_run_at` is `null` until the first run.

The create and update task calls return the task object on its own: `{"object": "schedule_task", "attributes": { …the same task fields as above… }}`.

### The endpoints

All paths are under `/api/client/servers/{server}/schedules` on `https://panel.zero-bot.net`. `{server}` is your server's identifier: the 8-character short id, or the full UUID. `{schedule}` and `{task}` are the numeric `id` values from the responses.

| Method | Path | What it does | Subuser permission |
|---|---|---|---|
| GET | `/schedules` | List the schedules | `schedule.read` |
| GET | `/schedules/{schedule}` | One schedule with its tasks | `schedule.read` |
| POST | `/schedules` | Create a schedule | `schedule.create` |
| POST | `/schedules/{schedule}` | Update a schedule | `schedule.update` |
| POST | `/schedules/{schedule}/execute` | Run the schedule now | `schedule.update` |
| DELETE | `/schedules/{schedule}` | Delete the schedule | `schedule.delete` |
| POST | `/schedules/{schedule}/tasks` | Add a task | `schedule.update` |
| POST | `/schedules/{schedule}/tasks/{task}` | Update a task | `schedule.update` |
| DELETE | `/schedules/{schedule}/tasks/{task}` | Delete a task | `schedule.update` |

The server owner needs no permission. A subuser who lacks the named permission gets 403. A caller with no relation to the server gets 404.

### List schedules

`GET /api/client/servers/{server}/schedules`

No parameters.

```sh
curl -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules
```

Response: `{"object": "list", "data": [ …schedule objects… ]}` — one object per schedule, each in the shape above.

### Get one schedule

`GET /api/client/servers/{server}/schedules/{schedule}`

`{schedule}` is the numeric `id` from the list. No other parameters.

```sh
curl -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3
```

Response: the schedule object from [the response objects](#the-response-objects), with its tasks.

### Create a schedule

`POST /api/client/servers/{server}/schedules`

Body:

| Field | Rule |
|---|---|
| `name` | Required. A string, at most 191 characters. |
| `is_active` | Optional. `true` or `false`. Left out, it is `false`. |
| `minute` | Required. A string. |
| `hour` | Required. A string. |
| `day_of_month` | Required. A string. |
| `day_of_week` | Required. A string. |
| `month` | Accepted like the others. Always send it. |
| `only_when_online` | Optional. `true` or `false`. |

```sh
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  -H "Content-Type: application/json" \
  -d '{"name":"Daily maintenance","is_active":true,"minute":"30","hour":"6","day_of_month":"*","month":"*","day_of_week":"*","only_when_online":false}' \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules
```

Response: the new schedule object, with an empty `tasks` list.

Errors: [422 validation](#errors-and-troubleshooting) · 400 `DisplayException` "The cron data provided does not evaluate to a valid expression." · 500 `TypeError` if `month` is missing · 429 `ThrottleRequestsException` if you create more than two schedules in a minute on the same server.

### Update a schedule

`POST /api/client/servers/{server}/schedules/{schedule}`

Same body and rules as create. Send **every** time field again, even the ones you are not changing — the panel reads all five each time.

```sh
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  -H "Content-Type: application/json" \
  -d '{"name":"Weekly maintenance","is_active":true,"minute":"30","hour":"6","day_of_month":"*","month":"*","day_of_week":"0"}' \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3
```

Response: the updated schedule object.

Errors: the same set as create, plus 404 for an unknown `{schedule}`.

### Run a schedule now

`POST /api/client/servers/{server}/schedules/{schedule}/execute`

No body. The schedule needs at least one task. The first task runs at once; the rest follow in order, each after its own wait.

```sh
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3/execute
```

Response: `202 Accepted`, body `[]`. The run is queued — the panel does not wait for the tasks to finish before answering.

Errors: 400 `DisplayException` "Cannot process schedule for task execution: no tasks are registered." · 404 for an unknown `{schedule}`.

### Delete a schedule

`DELETE /api/client/servers/{server}/schedules/{schedule}`

No body. This deletes the schedule and its tasks.

```sh
curl -X DELETE \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3
```

Response: `204 No Content`, no body.

Errors: 404 for an unknown `{schedule}`.

### Add a task

`POST /api/client/servers/{server}/schedules/{schedule}/tasks`

Body: the task fields from [Tasks](#tasks) — `action`, `payload`, `time_offset`, and optionally `sequence_id` and `continue_on_failure`.

```sh
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  -H "Content-Type: application/json" \
  -d '{"action":"command","payload":"say hi","time_offset":0,"continue_on_failure":false}' \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3/tasks
```

Response: the new task object: `{"object": "schedule_task", "attributes": { … }}`.

Errors: 400 `ServiceLimitExceededException` "Schedules may not have more than 10 tasks associated with them. Creating this task would put this schedule over the limit." · 403 `HttpForbiddenException` "A backup task cannot be created when the server's backup limit is set to 0." · [422 validation](#errors-and-troubleshooting) · 404.

### Update a task

`POST /api/client/servers/{server}/schedules/{schedule}/tasks/{task}`

Same body and rules as add. Leave `sequence_id` out and the task keeps its place; send a new one to move it.

```sh
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  -H "Content-Type: application/json" \
  -d '{"action":"command","payload":"say good morning","time_offset":0,"continue_on_failure":false}' \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3/tasks/7
```

Response: the updated task object.

Errors: the same 403 backup-limit string as add · [422 validation](#errors-and-troubleshooting) · 404 for an unknown `{schedule}` or `{task}`.

### Delete a task

`DELETE /api/client/servers/{server}/schedules/{schedule}/tasks/{task}`

No body. The tasks after it move up — there is no gap in the order.

```sh
curl -X DELETE \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3/tasks/7
```

Response: `204 No Content`, no body.

Errors: 404 for an unknown `{schedule}` or `{task}`.

## Examples

A full evening, in order: create the schedule, give it two tasks, then test it with a run-now.

```sh
# 1. Create the schedule: 06:30 every day.
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  -H "Content-Type: application/json" \
  -d '{"name":"Daily maintenance","is_active":true,"minute":"30","hour":"6","day_of_month":"*","month":"*","day_of_week":"*","only_when_online":false}' \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules
# Note the "id" in the response — you need it for the tasks. Say it is 3.

# 2. First task: say hi, right away.
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  -H "Content-Type: application/json" \
  -d '{"action":"command","payload":"say hi","time_offset":0}' \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3/tasks

# 3. Second task: a backup, one minute later. No payload needed.
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  -H "Content-Type: application/json" \
  -d '{"action":"backup","time_offset":60}' \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3/tasks

# 4. Test it now, without waiting for 06:30.
curl -X POST \
  -H "Authorization: Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456" \
  https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules/3/execute
# -> 202 with body []
```

The same create call in JavaScript:

```js
const res = await fetch(
  "https://panel.zero-bot.net/api/client/servers/a1b2c3d4/schedules",
  {
    method: "POST",
    headers: {
      Authorization: "Bearer ptlc_EXAMPLE1234abcdefghijklmnopqrstuvwxyz123456",
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      name: "Daily maintenance",
      is_active: true,
      minute: "30",
      hour: "6",
      day_of_month: "*",
      month: "*",
      day_of_week: "*",
      only_when_online: false,
    }),
  }
);
const schedule = await res.json();
console.log(schedule.attributes.id, schedule.attributes.next_run_at);
```

<!-- screenshot: none — this page has no web UI. The panel's server view has no Schedules tab. -->

## Limits and rules

- Schedule name: at most **191 characters**.
- Send all **five** time fields on create and on update. A missing `month` is not caught by validation — the panel answers 500 with code `TypeError`.
- `is_active` left out means `false`: the schedule does not run.
- `time_offset`: **0 to 900** seconds.
- Tasks per schedule: **10 by default** (a panel setting). Above it, create answers 400 `ServiceLimitExceededException`.
- Schedule creates: **2 per minute** per server, on top of the general API limit of 256 requests per minute (see the [API overview](/v1/api/overview/)).
- A `backup` task on a server with backup limit 0 is refused with 403.

## Errors and troubleshooting

Every error is one body:

```json
{
  "errors": [
    {
      "code": "ServiceLimitExceededException",
      "status": 400,
      "detail": "Schedules may not have more than 10 tasks associated with them. Creating this task would put this schedule over the limit."
    }
  ]
}
```

A 422 validation error adds the failing field and rule under `meta`:

```json
{
  "errors": [
    {
      "code": "…",
      "status": 422,
      "detail": "…",
      "meta": { "source_field": "name", "rule": "max:191" }
    }
  ]
}
```

The exact strings you can meet on this page:

- 400 `ServiceLimitExceededException` — "Schedules may not have more than 10 tasks associated with them. Creating this task would put this schedule over the limit."
- 403 `HttpForbiddenException` — "A backup task cannot be created when the server's backup limit is set to 0."
- 400 `DisplayException` — "The cron data provided does not evaluate to a valid expression."
- 400 `DisplayException` — "Cannot process schedule for task execution: no tasks are registered."
- 429 `ThrottleRequestsException` — "Too Many Attempts."
- 500 `TypeError` — you left out `month`. Send all five time fields.
- 404 — the schedule or task id does not exist, or you have no relation to the server.
- 403 — a subuser without the named permission. See the [API overview](/v1/api/overview/) for keys, 2FA and the subuser model.

- **My schedule never runs** — check `is_active` is `true` on the schedule and that it has tasks. If both look right and runs still do not happen, ask support to check the scheduler for your server.
- **My task ran but the backup did not appear** — a `backup` task obeys the same rules as a backup made by hand: the server's backup limit and the one-a-day rule for manual backups still apply. See [Backups](/v1/api/backups/).

## See also

- [API overview](/v1/api/overview/) — keys, headers, the response envelope, rate limits.
- [Power and console](/v1/api/power-and-console/) — the power actions a `power` task sends.
- [Backups](/v1/api/backups/) — backups, and the backup limit behind the 403 above.
- [Console](/v1/panel/console/) — run a command by hand in the web console, the same commands a `command` task runs.

<!-- TODO-VERIFY: the power payload's allowed values (the exact words a power task accepts) are not in the schedules fact sheets; this page links to /v1/api/power-and-console/ instead of naming them. -->

<!-- TODO-VERIFY: "when the time comes the panel runs the tasks" describes the model the fields encode; the fact sheets verify the execute path end to end but not the background scheduler firing on production. Confirm with an ops fact sheet before promising automatic runs. -->
