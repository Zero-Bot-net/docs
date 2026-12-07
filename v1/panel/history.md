---
title: File history
nav_section: panel
nav_order: 3
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

File history keeps old versions of your server's files. It takes snapshots on a schedule, it keeps the files that were deleted, and it stores only what changed. The history is stored encrypted.

## When you need it

Use file history when:

- you changed a file and want to go back to how it was before;
- a file was deleted and you want it back;
- you want to see what changed on the server lately.

File history is per-server, and it may be off. If it is off, the page says:

> File history is not turned on for this server.

The same is true when your server has a **Files** tab but no **History** sub-tab: history is off for that server.

To open it: your server → **Files** → **History**.

## How it works

History is one of the three sub-tabs above the file pages: **Files**, **History**, **Trash**. Its URL is `/server/<id>/history`.

The top box tells you what is kept, in the panel's own words: "Snapshots of the files on this server, and the files that were deleted. Only what changed is stored." It also tells you how often a snapshot runs and when the last one ran. A snapshot keeps every file that changed since the one before it. The box carries a "Stored encrypted." badge.

<!-- screenshot: the History top box — the summary line, the snapshot cadence and retention line with the Stored encrypted badge, and the three tabs below -->

### The three tabs

- **Changes** — what changed, in order. **Show older changes** loads older entries.
- **Deleted files** — the files that were deleted. This tab has a name filter.
- **Recently changed** — the files that changed lately, with the same name filter.

### Reading a change

Click a change in the **Changes** tab. Every file in it carries one mark:

- **A** — the first version kept of this file;
- **M** — the file was changed;
- **D** — the file was deleted.

Every change also says where it came from: "saved in the panel", "taken by a snapshot", "deleted", "kept before a backup restore" or "kept before a reinstall".

The change view shows the difference between two versions, with counts of lines added (+) and removed (−). Two buttons pick what you compare:

- **What this change did** — the change itself.
- **Compare with the file now** — the old version against what the file holds today.

If the change deleted the file, the view says: "This change deleted the file. Below is the last version kept of it." A file that is not text has no diff. The view says: "This is not a text file, so it cannot be shown here. Restore it to get it back."

**All versions** opens the list of every kept version of one file. Each version says when it was made and why: Snapshot, Before it was overwritten, Before it was deleted, Before a backup restore, Before a reinstall, or Saved in the panel. Each row has **View**, **Compare**, **Copy** and **Restore** buttons. A version that matches what the file holds now carries a green **current** badge.

You can also deep-link straight to one file: `/server/<id>/history?path=/config.json`.

### Restoring

Restoring always asks first. There are two ways:

1. **Restore as a copy.** Nothing is overwritten. The dialog is titled "Restore as a copy?" and says: "A copy of `<path>` from this version is written next to it under a new name. Nothing is overwritten." The confirm button is **Restore copy**.
2. **Restore this version.** The dialog is titled "Restore this version?" and says: "`<path>` is put back as it was in this version." Then one more line:
   - with the Trash on: "What the file holds now goes to the Trash first, when the Trash has room.";
   - with the Trash off: "What the file holds now is replaced; it can be brought back only from a snapshot that took it.";
   - nothing more, if the file was deleted — there is nothing to replace.

   The confirm button is **Restore**.

In the change view the buttons read **Restore as a copy** and **Restore this version** — or **Bring back** when the change deleted the file. In the version list they read **Copy** and **Restore** — or **Bring back**. Both places open the same two dialogs.

When it is done, the panel says "Restored `<path>`." or "Restored a copy to `<name>`." With the Trash on it adds: "What it held before is in the Trash, unless the Trash was full."

### How long versions are kept

The panel says it in one line: "Every version of the last day is kept, then one a day for 30 days, then one a week." In plain words:

1. Every version from the last day is kept.
2. After that, one version a day is kept, for 30 days.
3. After that, one version a week.

The page shows two more numbers for your server: how many days back the history goes in all, and how many days a deleted file is kept.

### What is never kept

- Files over a maximum size. The page shows the size for your server.
- Core dumps.
- Paths your server rebuilds itself, or only writes for the moment. The page lists them for your server.

A database file (`.db`, `.sqlite`) is kept as it was at the moment the snapshot read it — even while the server was writing it. Such a version carries a yellow **may be mid-write** badge. The panel's advice: stop the server before you restore it, and restore its `-wal` and `-journal` files from the same snapshot.

<!-- screenshot: a version list — the reason labels, the green current badge, the yellow may be mid-write badge, and the View / Compare / Copy / Restore buttons -->

## Examples

### Go back to an older version of a file

1. Open **Files** → **History** → **Changes**.
2. Click the change that touched your file. Or open `/server/<id>/history?path=` followed by the file's path.
3. Read the change with **What this change did**, or see the gap with **Compare with the file now**.
4. Click **Restore this version**, then **Restore**.

<!-- screenshot: the change view — file path, + and − counts, the compare toggle, and the two restore buttons -->

### Get a deleted file back

1. Open **Files** → **History** → **Deleted files**. Use the name filter if the list is long.
2. Click the file.
3. Click **Bring back**, then **Restore**.

<!-- screenshot: the Deleted files tab with the name filter, and the deleted-file view with the Bring back button -->

## Limits and rules

- Only what changed is stored. The first snapshot takes every file.
- Old versions fall off as the ladder above runs out: every version for one day, then one a day for 30 days, then one a week. Your server's total days are shown on the page.
- Files over the maximum size, core dumps, and rebuilt paths are never kept.
- History storage has a quota. When it is full, new changes are not kept until older versions expire.

## Errors and troubleshooting

- **"File history is not turned on for this server."** — history is off for this server.
- **"Nothing yet. The first snapshot takes every file; after it, each snapshot shows what changed."** — there is nothing in the **Changes** tab yet.
- **"The history is full: new changes are not kept until older versions expire."** — the history quota is full. Changes made now are not kept until old versions age out.
- **"Today's snapshots reached their daily limit: what changed since is taken by tomorrow's."** — snapshots have a daily limit. What changed after the limit is taken by tomorrow's snapshot.
- **"The node had no room to keep every change for a while: some were not kept."** — the node was short on room for a time. Some changes from that time are gone.
- **"The files are too different to compare line by line."** — the compare view cannot line up two very different files. Use **What this change did** to read the old version on its own.

## See also

- [The file manager](/v1/panel/files/) — where the History sub-tab lives.
- [Trash](/v1/panel/trash/) — what a restore replaces goes to the Trash first, when the Trash is on and has room.
