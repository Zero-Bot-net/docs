---
title: When your server moves
nav_section: ops
nav_order: 1
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

Sometimes the team moves your server to another machine — to balance load, or
as part of node maintenance. This page is what you will see while it happens
and what to do after.

You do not trigger the move yourself; the team does. If you want your server
on a different node, [ask support](https://zero-bot.net/tickets).

## When you need it

A banner has appeared on your server, or support told you a move is coming.

## How it works

### During the move

Every server page shows a banner with the exact text:

> This server is currently being transferred to another node and all actions
> are unavailable.

Actions are blocked while it runs. You can leave the page open — the panel
polls the server every 15 seconds during a transfer, so when it finishes the
page refreshes on its own with the new node and its addresses.

<!-- screenshot: the transfer banner on the console page -->

### When it finishes

The server's page comes back with the node's allocations — the address and
ports your bot listens on can be different on the new machine. Check
[Network](/v1/panel/network/) and update anything hard-coded in your bot
before restarting it.

### If it fails

A warning appears with the exact texts:

> **Transfer did not finish** — The move to the new node did not finish, and
> your server stays on its old node. If it does not start, [contact support](https://zero-bot.net/tickets).

Nothing is lost: your server stays where it was. Start it from the
[console](/v1/panel/console/), and if it will not start, open a support
ticket.

## Limits and rules

- One banner shows at a time. If more than one condition is true, the panel
  shows the most important one: node maintenance first, then installing, then
  transferring. See [Maintenance](/v1/ops/maintenance/).
- Moves are panel-side actions; there is no customer-triggered move.

## Errors and troubleshooting

- A move that seems stuck: leave the page open (it polls), or check back —
  and if the banner stays for hours, [ask support](https://zero-bot.net/tickets).
- After a completed move, a bot that cannot reconnect usually has an old
  address or port hard-coded — see [Network](/v1/panel/network/) for the
  current allocations.

## See also

- [Maintenance](/v1/ops/maintenance/)
- [Network](/v1/panel/network/)
- [Console](/v1/panel/console/)
