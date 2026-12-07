---
title: Maintenance
nav_section: ops
nav_order: 2
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

What you see when the machine running your server is under maintenance, and
what still works while the banner is up.

## When you need it

A banner has appeared on your server's console page and you want to know what
it means.

## How it works

When the panel's team puts a node into maintenance, the server's console page
shows a banner with the exact text:

> The node of this server is currently under maintenance and all actions are
> unavailable.

The banner takes priority over the other two banners the panel can show
(installing, transferring) — if more than one condition is true, maintenance
is the one you see.

While the banner is up, the panel does not send power actions to the node.
What still works: reading the server's details, and everything that reads the
panel's own database rather than the node. When maintenance ends the banner
clears on its own; nothing is needed from you.

If the banner stays up unusually long, or your server acts wrong after
maintenance ends, open a [support ticket](https://zero-bot.net/tickets). If your server is about to move to
another machine entirely, that is a different thing — see
[When your server moves](/v1/ops/move-server/).

## Errors and troubleshooting

- The banner blocks actions but the page loads — normal; wait.
- A wrong state after maintenance — [support ticket](https://zero-bot.net/tickets); mention the banner was up.

## See also

- [When your server moves](/v1/ops/move-server/)
- [Console](/v1/panel/console/)
