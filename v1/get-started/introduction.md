---
title: What ZeroBot is
nav_section: get-started
nav_order: 1
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/existing-content.md
  - report/docs-research/2026-12-07/billing-inventory.md
---

ZeroBot is a hosting service for Telegram bots, Discord bots and small apps — websites, APIs and Telegram Mini Apps. You rent an always-on server, run it from your browser, and pay in BDT.

## What it is

ZeroBot gives your bot or small app a server that stays online around the clock. Your code runs in Node.js, Python, Go or Bun. You control the server from a browser, and you pay in BDT.

## What you get with a server

Each server is a container — its own small space with a set amount of memory and CPU. You get:

- **Console** — a live console in your browser. Watch the logs, type commands, and start, stop or restart the server.
- **Files** — a web file manager. Upload and edit files in the browser.
- **SFTP** — SFTP (a standard way to copy files to a server) is not reachable on our current hostnames. Use the file manager instead. See [Limits and rules](#limits-and-rules).
- **Backups** — you can make a backup yourself. Some servers also get automatic backups; an admin sets that schedule.
- **Ports** — extra ports your bot or app can listen on.

For the rest of the screen — startup variables, network, the assistant — start with [A tour of the panel](/v1/get-started/panel-tour/).

## What it is not

Know this before you buy:

- **Not a root VPS.** You get a container, not a full machine. No root access.
- **No GPU.**
- **No Windows.**
- **No uptime SLA.** We do not publish one; containers run 24/7.

## When you need it

Use ZeroBot when you have a bot or small app that must stay online around the clock, and you do not want to run your own machine for it. It also fits when you want to pay in BDT instead of using an international card.

Pick something else if you need root access, a GPU, or Windows.

## How it works

Two sites, one account:

- **[zero-bot.net](https://zero-bot.net/)** — the billing site. You sign up there, add funds to your wallet, and buy the server.
- **[panel.zero-bot.net](https://panel.zero-bot.net/)** — the panel. Your server lives there. You open it from the billing site; one click signs you in.

The life of a server, step by step:

1. [Create an account](https://zero-bot.net/register) at zero-bot.net.
2. [Add funds](https://zero-bot.net/recharge) to your wallet. Top-ups carry a 2% payment gateway fee, shown before you pay.
3. [Pick a plan](https://zero-bot.net/pricing) and buy. Plans start at ৳100 per month. Activation is usually automatic a short time after your payment is confirmed; a payment that needs a manual check takes longer.
4. [Open the panel](https://panel.zero-bot.net/). Your new server is there, ready to run.
5. Run it. Containers run 24/7. Watch logs in the console, edit files, make backups — from your browser or through the client API.
6. Renew before it expires. If you stop renewing, the server is suspended and later removed.

## How to use these docs

Every page stands on its own, so read in any order. Use the search box at the top of any page to find what you need. New here? Start with [Create an account](/v1/get-started/create-account/), then [Your first server](/v1/get-started/first-server/). If you would rather script the panel than click through it, read the client API reference, starting with [Client API overview](/v1/api/overview/). The footer of every page shows the commit and date it was verified against. These docs are versioned — see [Versioning](/v1/reference/versioning/) for how that works. If you have used Pterodactyl before, most of what you know still applies; the differences are listed in [Coming from Pterodactyl](/v1/reference/upstream/).

## Examples

**Example: a Telegram bot that must never sleep.** You wrote a bot in Python. It should answer users at 3 a.m. too. You create an account, top up your wallet, and buy a plan. A short time later the server appears on the panel. You upload the bot's files, put the bot token in the startup variables, and press Start. The console shows the bot connecting. You close your laptop. The bot keeps running.

![ZeroBot game panel Console tab with a Node.js Telegram bot's live terminal output and resource stats](/v1/images/zerobot-panel-console.webp "The Console tab in the game panel: a Telegram bot's live logs, power buttons and resource stats.")

## Limits and rules

- Plans start at ৳100 per month.
- Wallet top-ups carry a 2% payment gateway fee, shown before you pay.
- Trials: there is no self-serve trial. We sometimes grant trials on request — [ask support](https://zero-bot.net/tickets).
- Payments for digital services are generally non-refundable unless specifically approved.
- If you stop renewing, your server is suspended and later removed.
- Web uploads are capped at 100 MB per file, with no resume. SFTP is not reachable on the current hostnames, so move files with the file manager.
- Spam, phishing and malware are prohibited.

## Errors and troubleshooting

**You cannot create an account on the panel site.** That is expected. Registration on the panel is closed. Your account is created on the billing site, [zero-bot.net](https://zero-bot.net/register), and it carries over when you buy a server. Start with [Create an account](/v1/get-started/create-account/).

**You paid, but no server appeared yet.** Activation is usually automatic a short time after payment confirmation. A payment that needs a manual check takes longer. If nothing appears after a while, [ask support](https://zero-bot.net/tickets).

## See also

- [Create an account](/v1/get-started/create-account/)
- [Your first server](/v1/get-started/first-server/)
- [A tour of the panel](/v1/get-started/panel-tour/)
- [Client API overview](/v1/api/overview/)
- [Coming from Pterodactyl](/v1/reference/upstream/)
- [FAQ](/v1/reference/faq/)
- [Versioning](/v1/reference/versioning/)
