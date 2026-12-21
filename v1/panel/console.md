---
title: Console
nav_section: panel
nav_order: 1
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

The Console tab is the first tab on your server's page in the panel. It holds the power buttons, your server's live terminal, and its live resource stats.

## When you need it

Use this tab to:

- start, restart or stop your server;
- type a command straight into your server;
- watch your server's output as it happens;
- check CPU, memory, disk and network use;
- see why your server is not taking actions right now (maintenance, install, or a move to another node).

## How it works

Open the panel and click your server on the dashboard. You land on the Console tab. The top of the page shows your server's name and description.

Everything on this tab — power, terminal output, commands, stats — travels over one live connection to the machine your server runs on (its *node*). The panel opens this connection with a token when the page loads, and replaces the token when it expires. If the connection drops, the page reconnects on its own.

### The power buttons

Three buttons sit at the top of the page: **Start**, **Restart** and **Stop**. Each button needs its own permission on your account: Start needs `control.start`, Restart needs `control.restart`, Stop needs `control.stop`. You may see some buttons and not others.

The buttons send the power command over the live connection, so the effect shows in the terminal at once.

While your server is stopping, the Stop button becomes **Kill**. Kill does not wait for your server to shut down on its own; it ends the process at once. A dialog opens first, titled "Forcibly Stop Process", with the warning "Forcibly stopping a server can lead to data corruption." and a **Continue** button.

### The terminal

Your server's output appears in the terminal area. The prompt line reads `container@zero-bot.net~`.

Under the terminal is the command box, with the placeholder "Type a command...". It shows only if your account has the `control.console` permission. Type a command and press **Enter**. The command goes to your server, and its output appears in the terminal. The box remembers your last 32 commands.

![ZeroBot panel Console tab with a live Telegram bot log, the Type a command box and live resource stats](/v1/images/zerobot-panel-console.webp "The Console tab: power buttons, live terminal output, the command box and live stats.")

### The live stats

Seven stat blocks show your server's live numbers:

- **Address** — the address and port your server listens on. Others use it to connect to your server.
- **Uptime** — how long the server has been running. When the server is off, this block shows "Offline".
- **CPU Load** — the share of your server's CPU limit in use, as a percentage.
- **Memory** — the RAM your server is using.
- **Disk** — the disk space your server's files use.
- **Network (Inbound)** — data your server has received.
- **Network (Outbound)** — data your server has sent.

Below the blocks are three line charts: CPU, Memory and Network use over time. All of these numbers are fed live over the same connection as the terminal.

<!-- screenshot: the seven stat blocks and the CPU, Memory and Network charts with live values -->

### The warning banners

A warning banner can appear at the top of the page. Only one banner shows at a time. The order is: node maintenance, then installing, then transferring.

- **Node maintenance** — "The node of this server is currently under maintenance and all actions are unavailable." The machine your server runs on is under maintenance. All actions are unavailable until it ends. There is nothing to fix on your side.
- **Installing** — "This server is currently running its installation process and most actions are unavailable." Your server is running its installation process. Stay on the page: when the install finishes, the page becomes usable again by itself, with no refresh needed.
- **Transferring** — "This server is currently being transferred to another node and all actions are unavailable." Your server is moving to another node. The page re-checks with the panel every 15 seconds during the move, so it updates by itself when the move completes.

<!-- screenshot: the installing warning banner at the top of the console -->

## Examples

**Start your server**

1. Open the panel and click your server.
2. Click **Start**.

The terminal shows your server starting up, and the stat blocks fill in as it runs.

**Force a stuck server to stop**

1. Click **Stop** and give your server a moment to stop.
2. While it is stopping, the button reads **Kill**. Click **Kill**.
3. The dialog "Forcibly Stop Process" opens. Read the warning: "Forcibly stopping a server can lead to data corruption."
4. Click **Continue**.

**Run a command**

1. Click the box under the terminal ("Type a command...").
2. Type your command and press **Enter**.

## Limits and rules

- Each power button has its own permission: `control.start`, `control.restart`, `control.stop`. The command box needs `control.console`.
- The command box keeps your last **32** commands.
- The panel may ask for a new connection token at most **5 times a minute**. When that limit is hit, the page waits 30 seconds before trying again.
- Only one warning banner shows at a time: node maintenance first, then installing, then transferring.
- Power, terminal, commands and stats all need the live connection. When it is down, nothing on this page works until it is back.

## Errors and troubleshooting

**The console is empty or nothing updates.** Look for the red banner across the top of the page. "We're having some trouble connecting to your server, please wait..." means the panel is retrying on its own — first after 2 seconds, then doubling the wait up to 30 seconds. Wait it out. If the banner reads "Failed to connect to websocket instance after multiple attempts: try refreshing the page.", "There was an error validating the credentials provided for the websocket. Please refresh the page." or "Failed to connect to the websocket. Please refresh the page." — refresh the page.

**The command box is greyed out.** The live connection is down. See the red banner above and wait or refresh.

**The command box is not there at all.** Your account does not have the `control.console` permission for this server.

**Some or all power buttons are missing.** Each button needs its own permission (`control.start`, `control.restart`, `control.stop`). Without the permission for a button, that button does not show.

**The banner says the server is installing.** Most actions are unavailable. Stay on the page; it becomes usable again by itself when the install finishes.

**A move did not finish.** A warning appears, titled "Transfer did not finish": "The move to the new node did not finish, and your server stays on its old node. If it does not start, contact support." Your server did not move; it is still on its old node. Try to start it, and contact support if it does not start.

**The banner says the node is under maintenance.** All actions are unavailable until the maintenance ends. Nothing is broken on your side; nothing needs a refresh.

## See also

- [A tour of the panel](/v1/get-started/panel-tour/) — where the Console tab sits, and the panel layout.
- [Power and console](/v1/api/power-and-console/) — the same power and command actions over the client API.
- [WebSocket](/v1/api/websocket/) — the live connection behind the terminal and the stats.
- [When your server moves](/v1/ops/move-server/) — what a move between nodes means for you.
- [Maintenance](/v1/ops/maintenance/) — what still works while a node is under maintenance.
