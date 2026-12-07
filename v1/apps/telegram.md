---
title: Telegram
nav_section: apps
nav_order: 3
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

Telegram appears in two places in ZeroBot, and they are different things.
This page tells them apart so you link the right one.

## When you need it

You want notifications where you already are, or you want your server's
backups dropped into a Telegram chat.

## How it works

### 1. Billing notifications

In the billing app, your account settings can link a Telegram account. Once
linked, the billing app can notify you there. Linking and unlinking happen
from the [account settings page](https://zero-bot.net/settings).

Telegram is **not a login method** — you still sign in with your email and
password (or Google, when it is offered).

### 2. Backups delivered to your Telegram chat

Separately, each server can send its backups to a Telegram chat of yours, on
a schedule or on demand. That is a per-server feature set up in the panel:

- How to set it up, step by step: [Telegram backups](/v1/panel/telegram-backups/)
- What it costs you in limits (49 MB parts, up to 50 files): see
  [Limits](/v1/reference/limits/)

The two use different bots: the notifications link is one setting on your
billing account; the backup bot is a bot **you** create for your server.

## Errors and troubleshooting

- "I linked Telegram but get nothing" — the billing link is for billing
  notifications, not server alerts; check the server's own backup page for
  backup delivery.
- "My server has no Telegram option" — the per-server Telegram backup feature
  can be off for a server; [ask support](https://zero-bot.net/tickets) if you want it.

## See also

- [Telegram backups](/v1/panel/telegram-backups/)
- [Your account](/v1/panel/account/)
