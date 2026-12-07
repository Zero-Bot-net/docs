---
title: Telegram backups
nav_section: panel
nav_order: 9
verified_against: ee87b1c
verified_at: 2026-12-07
source_refs:
  - report/docs-research/2026-12-07/ui-inventory-part2.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

Telegram backups send your server's files to your own Telegram chat on a schedule. You make your own bot for it, so the files go to you only.

## When you need it

Set it up when you want your files delivered to you, not only stored on the panel. Only the server's owner can set it up. Subusers cannot: the panel refuses them.

## How it works

Setup is two steps in Telegram, then one form in the panel.

In Telegram:

1. Make a bot with **@BotFather**. It shows you the new bot's token.
2. Open your new bot and press **Start**.
3. Open **@userinfobot**. It shows your user id, a number.

In the panel:

4. Open your server. Click the **Backups** tab. Find the **Telegram backups** box.
5. Fill the form:
   - **Bot token** — paste the token BotFather gave you. The field hides what you type.
   - **Your Telegram user id** — the number from @userinfobot.
   - **How often** — pick one from the list. The choices read "Every day", "Every N days" or "Every N hours"; the panel fills in the numbers it allows.
   - **Send on schedule** — tick it to send on the schedule. Untick it to stop the automatic sends. You can still send by hand.
   - **Files and folders to send** — one path per line, like `world` or `plugins/config.yml`. Empty means the whole server.
6. Press **Save**. The button lights up only when the form has a user id — and a token, the first time. The first save also sends a test message to your Telegram, so you can see it works.

After you save:

- The status line tells you where things stand. It says "Nothing sent yet." at the start, "Sending now…" while a send runs, "Last sent…" with the size and parts after a good send, or "Last try… failed." after a bad one. With the schedule on, it also says "Next…". An error, if there is one, shows in yellow under the line.
- Your bot token is stored, but it is never shown again. The token field only shows its last four characters and says "leave empty to keep". Leave it empty when you change other settings.
- Press **Send now** to send one right away. The box answers "Sending; it arrives in a few minutes." Only one send runs at a time. While one runs, the status says "Sending now…", and a second press is refused (409). Wait for it to finish, then press again.
- A send over 49 MB does not arrive as one file. It arrives in parts, named like `backup.tar.gz.part1`, `backup.tar.gz.part2`. Join them on your computer with `cat backup.tar.gz.part* > backup.tar.gz`.
- Press **Remove** (the red button) to turn the feature off. It deletes the bot token from the panel.

## Examples

Turn it on:

1. Open your server in the panel.
2. Click the **Backups** tab.
3. Scroll to the **Telegram backups** box.
4. Paste the bot token, type your user id, pick how often, and press **Save**.

<!-- screenshot: the Backups page with the Telegram backups box empty, before the first save -->

Send only two folders:

- **Files and folders to send**:

```
world
plugins/config.yml
```

- **How often**: "Every day".

<!-- screenshot: the Telegram backups box after saving, with the status line and the Send now and Remove buttons -->

Then press **Send now** to get one copy right away.

## Limits and rules

- Only the server's owner can save these settings. Subusers are refused (403), and the box stays hidden for them.
- The files list holds up to 50 paths. Empty means the whole server.
- The interval choices come from the panel. You pick from the list; you cannot type your own.
- A send over 49 MB arrives in parts.
- The box shows the size limit for one backup.
- One send runs at a time (409 while one is running).
- Pressing **Send now** too often gets a 429 answer with a wait time.
- The bot token is stored, but only its last four characters are ever shown.

## Errors and troubleshooting

- **The box is not on the page.** Either Telegram backups are turned off for this panel, or you are not this server's owner. [Ask support](https://zero-bot.net/tickets) if you think it should be there.
- **"Last try… failed."** The last send failed. Read the yellow error line under the status. Check the token and the user id, then press **Send now** to try again.
- **Nothing arrived after Send now.** It takes a few minutes. If the status line then ends with "failed.", read the yellow error line.
- **A second Send now while one runs.** The panel refuses it (409). Wait until the running send finishes, then press again.
- **Too many sends.** The panel answers 429 and says how long to wait. Wait that long, then try again.
- **Send now with no saved setup.** The panel answers 400 when nothing is configured. In the panel the button only appears after your first save; through the API, save first.

## See also

- [Backups](/v1/panel/backups/) — manual and automatic backups on the same tab.
- [The backups API](/v1/api/backups/) — the same Telegram settings through the client API.
