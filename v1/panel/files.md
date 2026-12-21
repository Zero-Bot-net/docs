---
title: Files
nav_section: panel
nav_order: 2
verified_against: ee87b1c
verified_at: 2026-12-07
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

The Files tab is your server's file manager. It shows the files inside your server's container, and you can browse, upload, edit, rename, move, archive, download and delete them.

## When you need it

Use it whenever you touch your server's files: upload a plugin or a world, edit a config, fix a permission, or clean up old files. Above the list sit three sub-tabs: **Files**, **History** and **Trash**. This page is about Files.

Some server types are headless — they hold no files of their own. Their Files tab is hidden.

## How it works

### Browse

1. Open your server and click the **Files** tab.
2. Click a directory name to enter it. Click a file's name to open it in the editor.
3. Use the breadcrumbs above the list to jump back.

When a directory holds more than 10 files, a filter box appears above the list. Type part of a name to narrow the list down.

When more than 250 files match, the list shows only the first 250 rows, with a note at the top:

> {N} files match. Showing the first 250 by name; use the filter above to narrow it down.

{N} is the number of files that match your filter. Use the filter box to narrow it down.

An empty directory shows: This directory seems to be empty.

![ZeroBot panel Files tab showing files and folders in /home/container with Create Directory, Upload and New File](/v1/images/zerobot-panel-files.webp "The Files tab: breadcrumbs and actions above the file list.")

### Upload

1. Go to the directory that should receive the files.
2. Click **Upload** and pick files. You can pick several at once. Or drag files from your computer onto the page — an overlay appears that reads "Drag and drop files to upload."
3. The files upload into the directory you are viewing. The **File Uploads** dialog shows progress for each file. Click **Cancel Uploads** to stop.

Folders cannot be uploaded. Dropping one gives the error "Folder uploads are not supported." Pack the folder into an archive on your computer, upload that archive, then use **Unarchive** on it.

<!-- screenshot: the File Uploads dialog with one file mid-upload and the Cancel Uploads button -->

### Create a directory or a file

- **Create Directory**: type a name. The dialog shows where it will land: "This directory will be created as /home/container/{name}".
- **New File**: an empty editor opens. Write your text, click **Create File**, and type the name in the dialog. The dialog's hint reads "Enter the name that this file should be saved as."

Both buttons need the `file.create` permission. Without it you do not see them.

### Edit a file

1. Click the file's name. The editor opens.
2. Pick a language from the select at the top. The editor highlights your code for that language.
3. Click **Save** (this needs the `file.update` permission).

When the file you edit is named `.pteroignore`, a note appears above the editor:

> You're editing a .pteroignore file. Any files or directories listed in here will be excluded from backups. Wildcards are supported by using an asterisk (*). You can negate a prior rule by prepending an exclamation point (!).

This file drives what your backups skip. See [Backups](/v1/panel/backups/).

### The row menu

Right-click a row, or click its ⋮ button, for actions. Items you lack the permission for are not shown.

| Menu item | What it does | Permission |
|---|---|---|
| Rename | Changes the name, in the same directory. | `file.update` |
| Move | Moves it elsewhere. The dialog's hint reads "Enter the new name and directory of this file or folder, relative to the current directory." and it previews "New location: /home/container/{path}". | `file.update` |
| Permissions | Sets the file mode — the permissions number, like 644. Field "File Mode", button **Update**. | `file.update` |
| Copy | Copies a file under a new name. Files only. | `file.create` |
| Archive | Packs the file or directory into an archive. | `file.archive` |
| Unarchive | Unpacks an archive. Shows only on archives. | `file.create` |
| Download | Downloads the file to your computer. Files only. | — |
| Delete | Deletes it. See below. | `file.delete` |

<!-- screenshot: the row menu open on a file, from Rename to Delete -->

### Delete and the trash

The trash is a per-server setting, and it changes what delete does:

- **Trash on.** The dialog is titled "Delete File" (or "Delete Directory") and asks "Delete {name}?". The button reads **Move to Trash**, and the note says: "It goes into the Trash, where it can be restored for a while." Tick the checkbox "Delete permanently (skip the Trash)" and the note changes to "It is deleted at once and cannot be recovered." — the button then reads **Delete**.
- **Trash off.** The note reads "This is a permanent action and cannot be undone." The button reads **Delete**. There is no undo.

Deleted by mistake, trash on? Restore it from the [Trash](/v1/panel/trash/).

<!-- screenshot: the delete confirm dialog with the trash note and the permanent checkbox -->

### Mass actions

1. Tick the checkbox on several rows. A bar appears above the list.
2. Pick **Move**, **Archive** or **Delete** to act on all of them at once.
3. The mass delete dialog is titled "Delete Files" and asks "Are you sure you want to delete {N} files?" It lists the first 15 names, then "and {N} others" when there are more. The same trash note and permanent checkbox appear; the button reads **Move to Trash** (trash on) or **Delete**.

The checkbox beside the breadcrumbs selects everything in the current view.

## Examples

- **Upload a plugin.** Files → click into the `plugins` directory → drag the `.jar` file onto the page → wait for the progress dialog to clear.
- **Exclude a folder from backups.** Files → **New File** → click **Create File**, name it `.pteroignore` → write a rule like `cache/` → **Create File**. Backups now skip `cache/`.
- **Move a file into a folder.** Right-click the file → **Move** → type `folder-name/file.yml` → **Move**. The dialog previews "New location: /home/container/folder-name/file.yml".
- **Fix permissions.** Right-click the file → **Permissions** → type `644` → **Update**.

## Limits and rules

- The list shows at most 250 rows. Use the filter box.
- The filter box appears only when the directory has more than 10 files.
- Folder uploads are not supported.
- The mass-delete dialog lists at most 15 names; the rest become "and N others".
- Buttons and menu items are hidden when you lack the permission for them: upload, create and copy need `file.create`; rename, move, permissions and save need `file.update`; archive needs `file.archive`; delete needs `file.delete`.
- Delete is permanent when the trash is off. See [Trash](/v1/panel/trash/).

## Errors and troubleshooting

| You see | Why | What to do |
|---|---|---|
| "Folder uploads are not supported." | You dropped a folder. | Upload files one by one, or upload an archive and use **Unarchive**. |
| The list reads: No file name contains "…". | The filter matches nothing. | Clear the filter box. |
| Some menu items are missing. | You lack that permission on this server. | Ask the server's owner. |
| The delete button reads **Move to Trash** on one server and **Delete** on another. | The trash setting differs per server. | See [Trash](/v1/panel/trash/). |
| No Files tab at all. | The server type is headless — it holds no files. | Nothing to manage there. |

## See also

- [File history](/v1/panel/history/) — old versions of a file, and how to restore them.
- [Trash](/v1/panel/trash/) — what the trash keeps, and how to restore or empty it.
- [Backups](/v1/panel/backups/) — how backups work, and what `.pteroignore` excludes from them.
- [Files in the client API](/v1/api/files/) — the same file actions over HTTP.
