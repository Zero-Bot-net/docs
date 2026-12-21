---
title: Backups
nav_section: panel
nav_order: 8
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory-part2.md §1
---

## What it is

A backup is a saved copy of your server's files. The Backups tab lists every backup of your server. From there you make new ones, download them, put one back, or delete them.

## When you need it

- Make a backup before you change or delete files. The panel says the same: "No successful backup yet. Create one before you change or delete files."
- If your server uses automatic mode, the panel makes backups for you. You use this tab to check on them, download them, lock them, or put one back.

## How it works

### The two modes

Your server is set to one of two modes by the panel or by support. There is no switch on this page.

- **Manual mode.** You make each backup yourself.
- **Automatic mode.** The panel makes backups for you on a schedule. The create row is hidden, so you cannot make one by hand.

The top of the page tells you when your last good backup was made: "Last successful backup: {relative time}." Before the first one, manual mode shows "No successful backup yet. Create one before you change or delete files." and automatic mode shows "No successful backup yet. The first one is made automatically." The line is not shown when the backup limit is 0.

The page can also show a **Telegram backups** box when the panel reports it is available for your server. That box has its own page: [Telegram backups](/v1/panel/telegram-backups/).

### Reading a backup row

Each row shows:

- a yellow lock icon when the backup is locked, an archive box icon when it is not, and a small spinner while the backup is still running;
- a red **Failed** pill when the backup finished without success;
- the backup's size beside its name, and a checksum (a short code computed from the backup) under it, when it succeeded;
- "Created {relative time}" — hover it to see the exact time.

While a backup runs, its row has no ⋮ menu. The row updates on its own when the backup finishes.

### Manual mode

The page shows: "{n} of {limit} backups kept. A new one can be made once a day."

- You can make **one new backup a day**.
- At the limit, the line ends with "; it replaces the oldest unlocked backup." A new backup then replaces your oldest unlocked one. Lock a backup to keep it.
- With no backups yet, the page shows "It looks like there are no backups currently stored for this server."
- If your server's limit is 0, the page shows "Backups cannot be created for this server because the backup limit is set to 0." and there is no Create backup button.

### Automatic mode

A status box replaces the create line. It shows:

- "Backups of this server are made automatically {every N}." — the panel writes "every day", "every 3 days", "every hour", "every 6 hours" or "every 30 minutes", with your server's real interval.
- "{used} of {quota} used; when a new backup does not fit, the oldest unlocked backups are deleted. Lock a backup to keep it."
- "Next backup {relative time}." — or "The next backup starts within a minute." when the next run is overdue.
- The last error, in red, when a try failed.

There is no count limit in this mode. The limit is space instead: when a new backup does not fit, the oldest unlocked backups are deleted to make room.

### Creating a backup

Manual mode only. The button appears when the limit is greater than 0 and you have the permission to create backups.

1. Press **Create backup**. The "Create server backup" modal opens.
2. Fill in what you need:
   - **Backup name** (optional) — the name used to reference this backup. At most 191 characters.
   - **Ignored Files & Directories** (optional) — files or folders to leave out of this one backup. Wildcards (patterns that match many names) work. Prefix a path with `!` to negate a rule. Leave it blank to use the `.pteroignore` file in the root of your server directory, if present — see [Files](/v1/panel/files/).
   - **Locked** (shown only if you may delete backups) — the backup cannot be deleted until you unlock it.
3. Press **Start backup**.

The new row shows a spinner while the backup runs, then updates on its own.

### Restoring a backup

1. Open the ⋮ menu on a backup and press **Restore**.
2. Read the dialog: "Your server will be stopped. You will not be able to control the power state, access the file manager, or create additional backups until completed."
3. Choose how to restore:
   - Leave "Delete all files before restoring backup." unticked — the backup is restored without deleting all files first.
   - Tick it — all files are deleted before the backup is put back.
4. Press **Restore**.

During the restore, your server is in the `restoring_backup` state. It is stopped, and you cannot control the power, open the file manager, or create backups until the restore completes.

### Locking and unlocking

Lock a backup to keep it. A locked backup is not deleted when the quota fills up in automatic mode, and is not replaced when you make a new backup at the limit in manual mode.

1. Open the ⋮ menu and press **Lock**. Locking needs no confirmation.
2. To unlock, press **Unlock** and confirm. The dialog says: "This backup will no longer be protected from automated or accidental deletions."

A locked backup shows a yellow lock icon. Its Delete menu item is hidden until you unlock it.

### Downloading a backup

1. Open the ⋮ menu on a backup and press **Download**.
2. Your browser opens the download.

The ⋮ menu appears only on backups that succeeded.

### Deleting a backup

1. Open the ⋮ menu on a backup and press **Delete**.
2. Read the dialog: "This is a permanent operation. The backup cannot be recovered once deleted."
3. Press **Continue**.

A failed backup has no ⋮ menu. Its row shows a trash icon that opens the same delete dialog.

### What backups leave out

The "What backups leave out" box (shown when you can create backups) sets what every backup skips:

- A tick means **not backed up**. Tick only what your backups do not need — things that can be made again, like dependencies, logs and caches. Tick paths are left out of every backup and every Telegram send, so backups are smaller and quicker.
- The panel starts you with a default list: `.cache`, `.local`, `venv`, `node_modules` are left out from the start. Untick one and save to back it up. Your own list takes over the first time you save.
- Folders from this list that are found at the root appear as "Leave out {name}" buttons under "Found here:": `node_modules`, `.npm`, `.cache`, `cache`, `__pycache__`, `.venv`, `venv`, `logs`, `tmp`.
- The box also shows your server's folders as a tree. Open a folder and tick what you want left out. Tick a folder and everything inside it is left out too — rows under a ticked parent show as ticked and cannot be changed. Remove the parent first (press its × on a chip).
- Picked paths show as chips under "Left out ({n} of at most 100):". Press a chip's × to back that path up again. The hard limit is 100 paths.
- If every file and folder is ticked, a red warning shows: "Every file and folder is ticked, so every backup and Telegram send would be empty. Untick what you want backed up." **Save** stays disabled until you untick something, and the panel refuses such a list anyway.
- Press **Save**. The box confirms: "Saved. New backups leave these out." **Undo changes** (shown only when something changed) goes back to the saved list.

To send only some files to Telegram instead, list them in the Telegram box on this page: [Telegram backups](/v1/panel/telegram-backups/).

## Examples

Make your first backup (manual mode):

1. Open your server and go to the **Backups** tab.
2. Press **Create backup**.
3. Type a name, for example `before-the-update`.
4. Press **Start backup**.

![ZeroBot panel Backups tab showing the backup status and the What backups leave out box with the folder tree](/v1/images/zerobot-panel-backups.webp "The Backups tab and the What backups leave out box with the folder tree.")

Put a backup back without deleting files first:

1. On the **Backups** tab, open the ⋮ menu on the backup.
2. Press **Restore**.
3. Leave "Delete all files before restoring backup." unticked.
4. Press **Restore** and wait for it to finish.

<!-- screenshot: the Restore dialog with the "Delete all files before restoring backup." checkbox -->

Keep a backup you still need:

1. **Backups** → ⋮ → **Lock**. The row gets a yellow lock icon.

Leave a cache folder out of every backup:

1. **Backups** → "What backups leave out".
2. Tick the folder.
3. Press **Save**.

<!-- screenshot: the "What backups leave out" box with the folder tree, "Left out" chips, and the Save button -->

<!-- screenshot: the automatic-mode status box with the interval line, "{used} of {quota} used", and the next-run line -->

<!-- screenshot: the "Create server backup" modal with Backup name, Ignored Files & Directories, and the Locked switch -->

## Limits and rules

- Backup name: optional, at most **191 characters**.
- Manual mode: **one new backup a day**. At the limit, a new backup **replaces the oldest unlocked backup**.
- A server can have a backup limit of **0**. Then no backups can be created.
- Automatic mode: **no count limit**. The limit is space (a quota). When a new backup does not fit, the **oldest unlocked** backups are deleted.
- The excludes list: at most **100 paths**. The default list leaves out `.cache`, `.local`, `venv`, `node_modules`.
- The ⋮ menu is hidden while a backup runs, and appears only on backups that succeeded.
- Which menu items you see depends on your permissions on the server. Download, Restore, Lock/Unlock and Delete are separate permissions.
- A locked backup cannot be deleted until you unlock it.

## Errors and troubleshooting

- **No Create backup button in automatic mode** — by design. You cannot make a backup by hand when the panel makes them for you.
- **"Backups cannot be created for this server because the backup limit is set to 0."** — your server's limit is 0. Ask support if you need backups.
- **A red Failed pill** — the backup did not finish with success. Its only action is delete (the trash icon). Make a new backup.
- **A red error line in the automatic-mode box** — the last automatic backup failed. The line shows the last error.
- **"This folder could not be read."** in the excludes tree — the panel could not list that folder.
- **"Every file and folder is ticked, so every backup and Telegram send would be empty. Untick what you want backed up."** — untick at least one thing. Save is disabled until then.
- **"Looks like we've run out of backups to show you, try going back a page."** — you went past the last page. Go back one page.

## See also

- [Files](/v1/panel/files/) — the file manager, and the `.pteroignore` file your backups can use.
- [Telegram backups](/v1/panel/telegram-backups/) — send your server's files to your own Telegram bot on a schedule.
