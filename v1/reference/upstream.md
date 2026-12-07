---
title: Coming from Pterodactyl
nav_section: reference
nav_order: 4
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/existing-content.md
---

## What it is

This panel is a Pterodactyl fork, and its API keeps Pterodactyl's wire shapes —
but a number of things are different, added, or removed. If you have used
Pterodactyl (or a bot that speaks its client API), this page is your
translation table: everything below was measured against the code, and where
upstream docs would mislead you, the honest version is written here instead.

## When you need it

You are porting a Pterodactyl client, script, or habit to this panel.

## Added here (not in upstream Pterodactyl)

- **Custom domains** — point your own domain at one of your server's ports,
  with DNS verification (`_zerobot` TXT record). See
  [Custom domains](/v1/panel/domains/) and [Network](/v1/api/network/).
- **The Environment tab** — a `.env` for your server, separate from startup
  variables. See [Environment](/v1/panel/environment/).
- **File history and the Trash** — per-file version history and a
  restore-from-delete trash. Upstream deletes are final. See
  [File history](/v1/panel/history/) and [Trash](/v1/panel/trash/).
- **Pinned servers** — pin and reorder servers on your dashboard.
- **Telegram backups** — your server's backups delivered to your Telegram
  chat. See [Telegram backups](/v1/panel/telegram-backups/).
- **Auto-backups** — when the panel has them on for a server, backups run on
  a schedule with a quota. See [Backups](/v1/panel/backups/).
- **The Assistant** — an AI agent that can work inside your server, with your
  approval for the risky parts. Nothing like it upstream. See
  [The Assistant](/v1/panel/assistant/) and
  [the relay API](/v1/api/agent-relay/).
- **Node-address visibility** — an admin can grant a user the node's real IP
  on the Network tab.

## Changed here (the route exists upstream, the behaviour differs)

- **Email change is disabled** — the route answers 400 with "Changing email
  addresses is disabled on this panel." Your billing account is where the
  address lives.
- **Registration is closed on the panel** — accounts come from the billing
  app.
- **The panel sends no mail** — password resets, receipts and welcome mail
  come from the billing app, not the panel.
- **Per-route creation throttles** — backups, databases, websocket tokens
  and friends have their own small rate limits on top of the shared one (see
  [Limits](/v1/reference/limits/)).
- **Backup behaviour** — creating over the limit replaces the oldest unlocked
  backup instead of refusing; restore needs an explicit `{"truncate": true}`;
  downloads are 5-minute presigned URLs.
- **Big files** — uploads and downloads are signed node URLs through
  Cloudflare: the effective upload ceiling is **100 MB** (no resume), and
  **SFTP is not reachable** on the current hostnames — use the file manager
  and Pull for big files. This is the honest replacement for upstream's
  SFTP-first story.
- **Websocket details** — the token is the first message; `uptime` is in
  milliseconds; `cpu_absolute` is per cent of the whole host; and the events
  `logs`, `logs/started`, `logs/ended`, `exit` **do not exist** in this stack.
- **No `files/search` route** — file search is client-side only.
- **Editing a file is capped at 4 MiB**.
- **Activity log filtering** — some technical events are hidden from
  customers' activity logs.
- **A hard request-body bound** — past ~250,000 JSON values or 8 MiB the
  panel answers 413 before even looking at your key.

## Removed here

The **Databases, Schedules and Users tabs were removed from the web panel**
(6 Nov 2026). The API routes still exist — see
[Databases](/v1/api/databases/), [Schedules](/v1/api/schedules/) and
[Subusers](/v1/api/subusers/) — but there is no web UI for them in this fork.

## What still transfers

Everything else in the client API is vanilla-shape, and the web panel keeps
Pterodactyl's own UI conventions — so upstream *user-guide* material largely
transfers. The lists above are exactly what makes it wrong.

## See also

- [The API overview](/v1/api/overview/)
- [Limits](/v1/reference/limits/) and [Errors](/v1/reference/errors/)
