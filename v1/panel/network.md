---
title: Network
nav_section: panel
nav_order: 6
verified_against: ee87b1c
verified_at: 2026-12-07
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

The Network tab lists your server's allocations. An allocation is an address plus a port that your bot or app can listen on. Your server has an allowance of allocations, and this tab is where you use it.

## When you need it

You need this tab when you:

- set up a bot or an app and need to know where it should listen;
- want to tell someone the address to connect to;
- have room left and want another port.

## How it works

Open your server in the panel, then click **Network** in the top bar.

Each row is one allocation. A row has four parts:

1. **The address.** The small label under it says **Hostname** or **IP Address**. Click the address to copy it. When the label says **Hostname** and the hostname is not the same as the IP, a second value follows, also labeled **IP Address** — that is the raw IP.
2. **The port.** The port that goes with the address above it.
3. **Notes.** A text box for your own note, for example what you use this port for. The note saves by itself after you stop typing. There is no save button.
4. **The buttons.** One row shows a greyed-out **Primary** button. That row is the primary allocation. Every other row shows **Make Primary** and **Delete**.

**Make one primary.** Click **Make Primary** on a row. That allocation becomes the primary one. The primary allocation is the address the outside world should use to reach your server. Only one allocation can be primary at a time.

**Add one.** The bottom of the tab shows a line like "You are currently using X of Y allowed allocations for this server." X is how many you use. Y is your allowance. Click **Create Allocation** to get a new allocation. The new row appears right away. The button is only there while you still have room.

**Delete one.** Click **Delete** on a row to remove that allocation.

<!-- TODO-VERIFY: the Delete confirmation dialog text (DeleteAllocationButton.tsx was not read; the fact sheet does not cover it). -->

Below the allocations you may also see a **Custom domains** box. It has its own page: [Custom domains](/v1/panel/domains/).

## Examples

![ZeroBot panel Network tab showing the server's allocation hostname, port, notes field and Primary button](/v1/images/zerobot-panel-network.webp "The Network tab: the server's allocation with its hostname, port and notes.")

**Find the address for your bot.**

1. Open your server, then click **Network**.
2. Find the row with the greyed-out **Primary** button.
3. Click the address to copy it, and note the port next to it.

**Connect a Telegram bot (invented example).**

Say the primary row shows the address `10.0.0.1` and the port `25565`. This is an example — your own address and port will differ. Run your bot so that it listens on the port of the primary allocation. The address the outside world then uses for your bot is `10.0.0.1:25565`.

<!-- screenshot: the bottom of the Network tab — the "You are currently using X of Y allowed allocations for this server." line and the Create Allocation button -->

**Add a second port and make it primary.**

1. At the bottom, click **Create Allocation**. A new row appears.
2. Click **Make Primary** on the new row. It is now the primary allocation.

## Limits and rules

- Your allowance is per server. The "X of Y" line shows your numbers. There is no fixed number for all servers.
- When your allowance is full, the count line stays but the **Create Allocation** button is gone.
- Only one allocation is primary at a time.
- What you see depends on your permissions. Create, make primary and delete are separate permissions. Without the create permission you see no count line and no **Create Allocation** button. Without delete or update, the row buttons are hidden.

## Errors and troubleshooting

- **A button is missing.** You may not have that permission on this server. Create, make primary and delete each have their own permission.
- No other error case on this tab is verified yet.

## See also

- [Custom domains](/v1/panel/domains/) — point a domain name at your server.
- [Network in the client API](/v1/api/network/) — do the same things over the API.
