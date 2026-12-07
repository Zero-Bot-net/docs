---
title: Trash
nav_section: panel
nav_order: 4
verified_against: ee87b1c
verified_at: 2026-12-07
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

The Trash keeps files that were deleted or overwritten on your server, so you can bring
them back. It is a sub-tab of **Files**.

The page itself says it best:

> "What was deleted or overwritten in the file manager or over SFTP, kept on the server
> for a while. The file manager does not show it, so it cannot be deleted by accident."

SFTP is a way to copy files to and from your server outside the panel.

## When you need it

Open the Trash when:

- you deleted a file by mistake, or a file was overwritten and you want the old copy
  back;
- a backup restore or a reinstall replaced your files, and you want what was there
  before;
- your server's disk is filling up and you want the trash's room back.

A change the server itself made is not here. "Changes the server makes itself are in
History, not here."

## How it works

1. **Open it.** Go to your server, click **Files**, then click the **Trash** sub-tab.

2. **See the entries.** You get a list of entries. Each entry carries a reason:
   **Deleted**, **Before it was overwritten**, **Before a backup restore**,
   **Before a reinstall**, or **Kept**.

3. **Know how long files stay.** The page states the rule:

   > "Kept for {keepDays} day(s). The trash counts towards the server's disk, takes at
   > most half of it, and gives way when the server's own files need the room: the
   > oldest goes first. Changes the server makes itself are in History, not here."

   The page fills in the real number of days. In plain words:

   - Files stay for a number of days. The page shows the exact number.
   - The trash uses your server's disk space. It never takes more than half of it.
   - When your server's own files need the room, the trash gives way. The oldest goes
     first.
   - A usage bar shows how much of the trash's room is in use.

4. **Open an entry.** An entry opens into a small file browser. The buttons:

   - **Up** — go up one level.
   - **Restore all** — restore everything in the entry.
   - **Restore folder** — restore the folder.
   - **As copies** — restore the files as copies.
   - **Delete entry** — delete this entry.

   Each file inside has **View**, **Copy**, **Restore** and **Delete**. **Restore**
   brings back just that file.

5. **Empty everything.** Click **Empty trash**. A box asks you to make sure:

   > "Everything in the trash is deleted for good. This cannot be undone."

## Examples

**Bring back one file**

1. Open your server, click **Files**, then **Trash**.
2. Find the entry that holds your file. The reason helps you pick — for example
   **Deleted**.
3. Open the entry and find the file.
4. Click **Restore**.

<!-- screenshot: the Trash page — the keep rule, the usage bar, and the entry list with reasons -->

<!-- screenshot: an entry opened — the Up / Restore all / Restore folder / As copies / Delete entry buttons and the per-file View / Copy / Restore / Delete actions -->

**Empty the trash**

1. Open the **Trash** page.
2. Click **Empty trash**.
3. Read the box, then confirm: "Everything in the trash is deleted for good. This
   cannot be undone."

<!-- screenshot: the Empty trash confirmation box -->

## Limits and rules

- Files are kept for a number of days. The page shows it: "Kept for {keepDays}
  day(s)."
- The trash counts towards your server's disk.
- It takes at most half of that disk.
- When the server's own files need the room, the trash gives way, oldest first.
- Emptying the trash deletes everything for good. It cannot be undone.

## Errors and troubleshooting

**The page says: "The trash is not turned on for this server."**
Trash is off. The page also says: "Deleted files are gone at once." Deleting does not
leave anything in the trash to restore.

**A file left the trash before its days were up.**
The trash "gives way when the server's own files need the room: the oldest goes
first." The oldest entries are the ones that go.

**You deleted a file and cannot find it in Files.**
The file manager does not show the trash: "The file manager does not show it, so it
cannot be deleted by accident." Open the **Trash** sub-tab and look for the entry.

**You want a change the server itself made.**
That is not here: "Changes the server makes itself are in History, not here." Open
[File history](/v1/panel/history/).

## See also

- [Files](/v1/panel/files/) — the file manager. What you delete or overwrite there is
  what lands in the trash.
- [File history](/v1/panel/history/) — where changes the server itself makes are kept.
