---
title: A tour of the panel
nav_section: get-started
nav_order: 4
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

A five-minute walk around the panel at [panel.zero-bot.net](https://panel.zero-bot.net/): the top bar, the dashboard with your server list, the account pages, and the tabs inside a server. No steps to follow here — just the map, so every other page in this guide is easy to find.

## When you need it

Read this once, right after your first login. It is written for a brand-new customer. Come back to the table at the end any time you forget where something lives.

## How it works

### The top bar

A dark bar sits at the top of every page. From left to right:

- The **brand name** (the wordmark) — click it to go back to the dashboard.
- A **search box** to find your servers.
- Icon links: **Dashboard**, **Account Settings** (your avatar), and **Sign Out**. Sign Out logs you out and returns you to the dashboard.
- On a phone, the icons become a **hamburger button** and an **avatar button**. Both open the drawer (see below).

<!-- screenshot: the top bar on a desktop page — brand name, search box, Dashboard / Account Settings / Sign Out icons -->

### The dashboard: your server list

The dashboard is the first page you see. Its address is `/`, and it lists your servers — one row per server. Click a row to open that server.

Each row has a **star**. Click it to keep that server at the top of the list (its tooltip reads "Pin to the top"). Click it again to unpin ("Unpin from the top"). You can reorder pinned servers by dragging, or with the arrow buttons. The panel saves your pins and their order to your account, so they follow you to another browser.

![ZeroBot game panel dashboard showing one server row with its pin star, address and live resource use](/v1/images/zerobot-panel-dashboard.webp "The dashboard at /: one row per server, with its pin star, address and resource use.")

<!-- TODO-VERIFY: what else a dashboard row shows (status pill, resource use, icons) — not stated in ui-inventory.md §1/§3; extend the sheet, then fill this in -->

### The server view: the tab bar

Open a server and the address changes to `/server/<server id>`. A row of tabs appears under the top bar, always in this order: **Console, Files, Startup, Network, Backups, Assistant, Environment, Settings, Activity**.

![ZeroBot game panel server page tab bar: Console, Files, Startup, Network, Backups, Assistant, Environment, Settings and Activity](/v1/images/zerobot-panel-console.webp "A server page: the tab bar runs Console, Files, Startup, Network, Backups, Assistant, Environment, Settings and Activity.")

One line per tab:

- **Console** — start, restart and stop the server, read the live terminal, type commands, and watch CPU, memory, disk and network use. Full guide: [Console](/v1/panel/console/).
- **Files** — browse, upload, edit, rename and delete the server's files. A second row of sub-tabs here reads **Files, History, Trash**. Full guides: [Files](/v1/panel/files/), [File history](/v1/panel/history/), [Trash](/v1/panel/trash/).
- **Startup** — the startup command, the Docker image (the software package the server runs on), and the variables the server starts with. Full guide: [Startup](/v1/panel/startup/).
- **Network** — the server's addresses (an allocation is an IP and a port), which one is primary, notes, and custom domains. Full guides: [Network](/v1/panel/network/), [Custom domains](/v1/panel/domains/).
- **Backups** — make, download, restore, lock and delete backups; choose what they leave out; send them to Telegram. Full guides: [Backups](/v1/panel/backups/), [Telegram backups](/v1/panel/telegram-backups/).
- **Assistant** — an AI assistant that works inside the server with your permissions, and watches the console for trouble. Full guide: [Assistant](/v1/panel/assistant/).
- **Environment** — your own variables for this server, like the ones on Vercel or Heroku. Add them one by one, paste a whole `.env`, or upload one. Full guide: [Environment](/v1/panel/environment/).
- **Settings** — rename the server, reinstall it, and read your SFTP details. Full guide: [Settings](/v1/panel/settings/).
- **Activity** — the log of what happened on this server. Full guide: [Activity](/v1/panel/activity/).

Sometimes a warning banner sits above all of this, for example while the server is installing, being moved to another node, or its node is under maintenance. It tells you what is going on, and actions are unavailable until it is done.

### The account area

Click your avatar (or the **Account Settings** icon) in the top bar to reach the account pages:

- **Overview** at `/account` — your account's front page.
- **API keys** at `/account/api` — the keys scripts and bots use to talk to the panel's client API.
- **SSH keys** at `/account/ssh` — the SSH keys saved on your account.
- **Account activity** at `/account/activity` — the log of what happened on your account.
- **Deleted servers** at `/account/deleted-servers` — only appears when there is something in it.

There is no way to change your email address inside the panel. Full guide: [Account](/v1/panel/account/).

### The mobile drawer

On a phone, tap the hamburger or your avatar in the top bar. A drawer slides in:

- On a server page it shows a back arrow to the dashboard, the server name, a status pill, and the same tab list as the tab bar.
- Everywhere else it shows your avatar, username and email, and a **Dashboard** link.
- At the bottom: the **Dark mode** switch, an **Account** link, and a red **Sign Out**.

<!-- screenshot: the mobile drawer open on a server page — back arrow, server name, status pill, the tab list, Dark mode switch at the bottom -->

### Dark mode

The **Dark mode** switch lives in the drawer. Open the drawer and flip it.

## Examples

Click paths for the three things new customers look for first:

1. **Open your server** — click its row on the dashboard. The Console tab opens first.
2. **Pin a server** — click the star on its row ("Pin to the top"). It stays at the top of the list. Click it again to unpin.
3. **Find your SFTP details** — open the server, open the **Settings** tab, and copy the address from the SFTP Details box.
4. **Switch to dark mode** — open the drawer and flip the **Dark mode** switch.

## Limits and rules

- Tabs are permission-gated. You only see a tab when your account may use it on that server.
- Some servers are marked headless in the panel. On those, the **Files** and **Backups** tabs are hidden.
- **History** is hidden when file history is not turned on for the server; **Trash** is hidden when the trash is off and empty.
- The **Deleted servers** account page only appears when the list is not empty.
- The **Assistant** tab can be off for a server. Its page then reads "The assistant is not turned on for this server." and tells you to [ask support](https://zero-bot.net/tickets).

## Errors and troubleshooting

- **A tab from these docs is missing** — it is hidden, not broken. Check the list above: headless servers hide Files and Backups, a server without file history hides History, and permissions gate every tab. If the Assistant page says it is not turned on, [ask support](https://zero-bot.net/tickets).
- **A red banner across the top says "We're having some trouble connecting to your server, please wait..."** — the panel lost the live connection to the server. Wait; the banner clears on its own. If it asks you to refresh the page, refresh.

## Where everything lives

| Where | What you do there | Full guide |
|---|---|---|
| Dashboard | Your server list; pin with the star | — |
| Console tab | Power, terminal, live stats | [Console](/v1/panel/console/) |
| Files tab | Browse, upload, edit, delete files | [Files](/v1/panel/files/) |
| History sub-tab | Snapshots and old versions of files | [File history](/v1/panel/history/) |
| Trash sub-tab | Deleted files, kept for a while | [Trash](/v1/panel/trash/) |
| Startup tab | Startup command, Docker image, variables | [Startup](/v1/panel/startup/) |
| Network tab | Addresses and primary allocation | [Network](/v1/panel/network/) |
| Custom domains box | Point your own domain at the server | [Custom domains](/v1/panel/domains/) |
| Backups tab | Make, restore, lock backups | [Backups](/v1/panel/backups/) |
| Telegram backups box | Send backups to your Telegram bot | [Telegram backups](/v1/panel/telegram-backups/) |
| Assistant tab | The AI helper inside the server | [Assistant](/v1/panel/assistant/) |
| Environment tab | Your `.env`-style variables | [Environment](/v1/panel/environment/) |
| Settings tab | Rename, reinstall, SFTP details | [Settings](/v1/panel/settings/) |
| Activity tab | The server's change log | [Activity](/v1/panel/activity/) |
| Account area | Overview, API keys, SSH keys, activity | [Account](/v1/panel/account/) |

## See also

- [Your first server](/v1/get-started/first-server/) — how to buy a server and open the panel.
- [Console](/v1/panel/console/) — the first tab you will use, in full.
- [Account](/v1/panel/account/) — the account pages, including API keys and two-factor login.
- [Coming from Pterodactyl](/v1/reference/upstream/) — where this panel differs from upstream.
