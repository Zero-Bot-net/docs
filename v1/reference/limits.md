---
title: Limits
nav_section: reference
nav_order: 1
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
  - report/docs-research/2026-12-07/agent-relay.md
  - report/docs-research/2026-12-07/ui-inventory.md
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

Every measured limit in one place: what the panel allows, how often, and how
big. Numbers here are the panel's defaults, measured against the code and, for
the rate limit, against the live configuration.

## API limits

| Limit | Value |
|---|---|
| Client API rate limit | **256 requests/minute per user** (production-measured, 7 Dec 2026) |
| Request body | **8 MiB** on most routes, **64 MiB** on file routes |
| API keys per account | **25** |
| Websocket tokens | **5 per minute per server** |
| Websocket token life | **10 minutes** |
| Signed upload URL | valid **15 minutes** |

Pagination defaults and caps, by list: servers **50**/page (cap 100),
activity **25**/page (cap 100), backups **20**/page (cap 50).

## Per-route throttles

| Route | Limit |
|---|---|
| Creating a backup | **1 per 24 hours** |
| Restoring a backup | 3 per 15 minutes |
| Creating a database | 2 per minute |
| Subuser writes | 10 per 15 minutes |
| Websocket connections | 5 per minute |

## The Assistant

| Limit | Value |
|---|---|
| Message text | 1 to **8000 bytes** |
| Waiting messages when the agent is away | **10** (the next one gets the queue-full 429) |
| Events kept per server | **500** |
| Events per page | **100** |
| Long-poll hold | up to **25 seconds** (only when you ask with `wait`) |
| Agent considered online | polled within **60 seconds** |
| Busy flag expiry | **1 hour** |
| Conversation title | 1 to **80 characters** |
| Slow-agent notice in the web UI | **45 seconds** |

## Files, history and trash

| Limit | Value |
|---|---|
| Files shown in the web manager | first **250** by name — narrow with the filter |
| Names listed in a mass-delete confirm | **15** ("and N others" after that) |
| Command history in the web console | **32** commands |
| `.env` import in the Environment tab | **256 KB** |
| Backups excluded paths | up to **100** |
| Telegram backup files list | up to **50** files |
| Telegram backup part size | **49 MB** (larger backups split into parts) |
| Schedule name | max **191 characters** |
| Tasks per schedule | **10** (configurable panel-side; over it is a 400) |

## Notes

- The rate limit is per **user**, not per key: two keys share one bucket.
- A throttle 429 (`ThrottleRequestsException`) and the Assistant's queue-full
  429 are different errors with different bodies — the
  [errors page](/v1/reference/errors/) has both.
- These are the panel's code defaults. If a number here ever disagrees with
  what the panel answers, the panel is right — tell support and this page
  gets fixed (see [how these docs stay current](/v1/reference/versioning/)).

## See also

- [Errors](/v1/reference/errors/)
- [The API overview](/v1/api/overview/)
- [The Assistant relay](/v1/api/agent-relay/)
