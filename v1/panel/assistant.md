---
title: Assistant
nav_section: panel
nav_order: 10
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/agent-relay.md
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

The Assistant is an AI helper that works inside your server. You talk to it in a chat tab, and it runs commands, reads and edits files, restarts the server and makes backups, showing you every step. Anything that can change or remove your data pauses for your approval first.

## When you need it

Use it when one sentence is faster than many clicks: "check my status", "read the log", "fix that file", "restart it".

- The Assistant belongs to the server's owner. A root administrator of the panel can open it too. There is no permission that shares it with anyone else.
- It is switched on per server, and only our side can switch it on. You cannot enable it yourself.
- If the tab says "The assistant is not turned on for this server." with "It comes with your plan; ask support to enable it." — [ask support](https://zero-bot.net/tickets). We enable it where we can.
- One exception: product servers. The panel refuses to switch the assistant on for a product server.

## How it works

Open your server in the panel and click the **Assistant** tab.

1. The chat opens. When it is fresh, it asks "What should I do on this server?" and shows four suggestion buttons.
2. Type your request in your own words and press **Enter**. `Shift+Enter` makes a new line. Your words sit on the right in a cyan bubble; replies come in the assistant's own bubble and may use code blocks, `code` and **bold**.
3. Every command the assistant runs shows up as a step row. Click a row to open it and see the exact arguments and the result. A checkmark on a row means the step finished.
4. If a step can change or remove data, the chat shows an approval card. Read it, then press **Approve** or **Deny**.
5. Press **New chat** when you want to start over.

The tab's header sums it up: "Works inside this server with your permissions, nothing more — and watches its console for trouble."

### The slash commands

Type `/` in the chat box to open the command menu. Press **Tab** to take the first one.

| Command | What it does |
|---|---|
| `/help` | Show the commands |
| `/clear` | Start a new conversation |
| `/compact` | Shorten the conversation now |
| `/context` | How full the conversation is, what the agent knows |
| `/tools` | What the agent can do, what needs your approval |
| `/env` | Look at the server again |
| `/watch` | Console watch: show its state, or `/watch on` / `/watch off` |

`/reset` and `/new` do the same as `/clear`. The **New chat** button (tooltip "Start a new conversation") does the same too: the chat empties and the assistant starts a fresh conversation.

### What it does on its own, and what needs your approval

Most steps run straight away: reading files and logs, checking status and resource use, editing files, restarting the server, making a backup.

Five tools always wait for your approval first. The card names them like this:

| Tool on the card | What it is |
|---|---|
| delete files | removes files from your server |
| delete backup | deletes one of your backups |
| restore backup | restores your server from a backup |
| set environment | changes your server's environment variables |
| kill | stops a process running in the server |

Not sure what the assistant may do? Type `/tools` and it lists its tools and which ones need your approval.

### The approval card

The card's title is "Approval needed: {tool}", for example "Approval needed: delete backup". Under the title it says: "This can change or remove data on your server. Nothing happens until you approve." Then it shows exactly what the assistant plans to do.

- **Approve** sends your yes. The card changes to "Approved. Running…" and the step continues. Approve is disabled while the assistant is offline.
- **Deny** closes the card, which then reads "Denied.". In this web panel Deny is local: it only dismisses the card on your screen, and the assistant is not told that you said no. Either way, a tool from the list above cannot run without your **Approve**.

<!-- screenshot: An approval card "Approval needed: delete backup" showing the planned arguments, with the Approve and Deny buttons -->

### Watching the console

The assistant can watch the server's console and speak up on its own when something breaks. Such a reply stands out with an amber border and the label "Noticed on its own · console watch".

`/watch` shows the current state of the watch. `/watch on` turns it on, `/watch off` turns it off.

### Offline, Working, Ready

The pill next to the title shows one of three states:

- **Ready** (green): online and waiting for your message.
- **Working** (amber): busy with your last request. You see bouncing dots and "Thinking", then "Working on it" once a step is running. A seconds counter appears after 3 seconds. If the AI service is slow, an amber note appears after 45 seconds: "Slow answer from the AI service; it gives up after 2 minutes."
- **Offline** (grey): not running. The assistant runs inside your server, so this usually means the server is stopped. The chat tells you: "The assistant is asleep" — "It runs inside your server. Start the server and it wakes up in a few seconds."

You do not need to refresh the page. It re-checks the status every 15 seconds, and new messages arrive on their own.

## Examples

Four ready-made questions sit under the empty chat. Click one to send it:

- "How is my server doing? Show status and resource use."
- "Show the last lines of the console."
- "List the files in the root folder."
- "Which startup command and environment variables does it use?"

<!-- screenshot: The Assistant tab with an empty chat: robot avatar, green "Ready" pill, the question "What should I do on this server?" and the four suggestion buttons -->

A delete that waits for you:

1. Ask the assistant to delete an old backup.
2. Step rows appear for the steps that lead up to it.
3. The chat shows "Approval needed: delete backup" with the backup's name in the plan.
4. Press **Approve**. The card reads "Approved. Running…" and the step finishes.

Turn on the console watch: type `/watch on`. When the assistant notices trouble on its own, the reply carries the label "Noticed on its own · console watch".

<!-- screenshot: A reply with an amber border and the label "Noticed on its own · console watch" -->

## Limits and rules

- Only the server's owner (and a root admin) can use the Assistant.
- A message can be up to 8000 characters.
- A step row shows at most 2000 characters of the arguments and of the result. Anything longer is cut with a note like "… (128 more characters)".
- The panel keeps the last 500 events per server — chat lines, steps and cards together. When newer events push older ones out, the old chat is gone.
- The status pill refreshes every 15 seconds. After a connection error the page retries every 3 seconds.
- The four suggestion buttons appear only while the assistant is online.
- **New chat** is disabled while the assistant is offline, while a message is being sent, or while the chat is still empty.

## Errors and troubleshooting

- **A turn failed.** You see a red box with a warning icon and a **Try again** link. Press it and the panel resends your last message.
- **The answer is slow.** After 45 seconds the chat shows "Slow answer from the AI service; it gives up after 2 minutes." Nothing is broken; wait for it.
- **The pill is Offline.** Start the server. The assistant runs inside it and wakes up a few seconds later.
- **Approve failed.** The card goes back to awaiting your choice and an error message shows. Press **Approve** again once the pill is Ready.
- **The tab says the assistant is not turned on.** [Ask support](https://zero-bot.net/tickets) to enable it. Product servers cannot have it at all.

## See also

- [Console](/v1/panel/console/) — the console the assistant watches.
- [Backups](/v1/panel/backups/) — the backups it can restore or delete for you.
- [Environment](/v1/panel/environment/) — the variables its "set environment" tool changes.
- [Agent relay API](/v1/api/agent-relay/) — the same chat over HTTP, for building your own client.
- [The WaifuHost app](/v1/apps/android/) — the Android app carries the same Assistant.
- [Building your own Assistant client](/v1/apps/agent-clients/)
