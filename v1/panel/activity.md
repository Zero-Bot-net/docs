---
title: Activity
nav_section: panel
nav_order: 13
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
  - report/docs-research/2026-12-07/client-api-part2.md
---

## What it is

The Activity tab is a log for one server. Each entry is one thing that happened to the server, and it can name the account that did it. Use it to look back and see what happened, and when.

## When you need it

You need this tab when you:

- want to see what has happened on your server;
- want to know when something happened;
- want to know who did something on the server.

## How it works

Open the tab:

1. Open the panel at panel.zero-bot.net.
2. Click your server.
3. Click **Activity** in the top bar. It is the last tab on the bar.

The tab loads its list from the panel's client API: `GET /api/client/servers/{uuid}/activity`.

<!-- TODO-VERIFY: what one entry shows (event name, time, actor) — the fact sheets cover the endpoint, the empty state, Clear Filters and pagination, not the row layout of ServerActivityLogContainer.tsx. -->

### One entry, one event

Each entry is one event — one thing that happened to the server. The account that did it is called the actor. The endpoint behind the tab can send the actor along with the entries; in the API that is the `include=actor` option.

<!-- TODO-VERIFY: the exact kinds of events that appear in the log (for example power actions or file changes) — not enumerated in ui-inventory.md §2 or client-api-part2.md §1f; extend the sheets from the code, then list them here. -->

### Filter the list

You can narrow the list to one kind of event with the event filter. To remove all filters and see the full list again, click **Clear Filters**.

### Move back through the log

The list comes in pages. One page holds 25 entries by default. Use the pagination controls to move to the next page, and then further back. Entries are ordered by time.

<!-- TODO-VERIFY: whether the newest entry is shown first — the fact sheet says the endpoint sorts by timestamp, but not the direction. -->

## Examples

<!-- screenshot: the Activity tab open — the list of entries, the event filter and the Clear Filters button -->

To read the log:

1. Open your server.
2. Click **Activity**.
3. Read down the list.

To look at one kind of event only:

1. Open the **Activity** tab.
2. Set the event filter to the kind you want.
3. Click **Clear Filters** when you want the full list back.

<!-- screenshot: the empty state — the text "No activity logs available for this server." -->

## Limits and rules

- One page holds 25 entries by default. The endpoint behind the tab can return up to 100 entries per page.
- Entries are ordered by time.
- The event filter picks entries by event name (the `filter[event]` option on the endpoint).
- Opening this tab needs the activity permission. An account with limited access to your server may not have it.
- This log is for one server only. It is not the log for your account as a whole.

## Errors and troubleshooting

**The tab says "No activity logs available for this server."**

Then the panel has no entries to show for this server. If you have filters on, click **Clear Filters** and look again.

**Something happened on the server, but there is no entry for it.**

Then the panel wrote no entry for it in this log. The exact kinds of events that get entries are not listed in these docs yet.

## See also

- [Account](/v1/panel/account/) — activity for your account as a whole, plus your account settings.
- [Limits](/v1/reference/limits/) — every measured number in the panel, in one table.
