---
title: Environment
nav_section: panel
nav_order: 11
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

The **Environment** tab holds your own variables for a server — like the ones on Vercel or Heroku. Your bot reads them while it runs (`process.env` in Node.js, `os.environ` in Python, `os.Getenv` in Go), so tokens and other secrets live here, not in your code.

## When you need it

- Your bot needs a token or a secret. Put it here instead of your code, so it never sits in a file someone could read or copy.
- You want to change a setting (a command prefix, a mode) without editing the bot's code.
- You already have a `.env` file on your computer and want to load it in one step.

## How it works

Open your server in the panel, then open the **Environment** tab. The box is titled "Environment variables". With no variables yet, the page says "No variables yet." and, if you can edit, "Add one, paste a .env, or upload a file."

If your account can view the server but not edit it, the table is read-only: the add, paste, upload and save controls are not shown at all.

### Reading the table

Each row is one variable:

- **Key** — the name (placeholder `KEY`).
- **Value** — the value (placeholder `value`). Values are masked, shown as dots, so no one can read them over your shoulder.
- The eye button on a row shows or hides that one value ("Show value" / "Hide value").
- The "Show all" link above the table shows every value at once, and becomes "Hide all".
- The "Remove this variable" button on a row takes that row out of the table.

The counter at the bottom right shows how many variables you have of your server's limit, plus "unsaved changes" after any change.

### Editing one variable

1. Press **Add variable**. A new row appears.
2. Type the name in the Key box and the value in the Value box.
3. Remove rows you do not want with their remove buttons.
4. Press **Save**. It stays greyed out until something has changed.

Saving sends the whole list, and the panel replaces the old list with it. So remember: **a variable you removed from the table is removed from the server when you save.** Keep a variable's row if you want to keep the variable.

After saving, the page says: "Saved. The server uses these variables the next time it starts." Restart the server to apply the change.

### Importing a .env file

There are three ways in, and all three do the same thing. The panel parses your text — reads it and splits it into variables — and adds those rows to the table. **An import saves nothing.** Rows that come from an import are stored only when you press **Save**.

If an imported name already exists in the table, the imported value replaces the old one.

1. **Paste into a name box.** Copy your whole `.env` and paste it into any row's Key box. Pasting several lines, or text that contains `=`, opens the import.
2. **The "Paste .env" box.** Press **Paste .env**. A text box opens with this placeholder:

   ```
   # paste a .env here
   DISCORD_TOKEN=your-token-here
   PREFIX=!
   ```

   Paste your text, then press **Add to the table** (or **Cancel** to close the box).
3. **Upload .env.** Press **Upload .env** and choose a file (`.env` or `.txt`). The file must be at most **256 KB**.

After an import, the page tells you how many variables it added and reminds you: they are saved when you press Save.

## Examples

### Add a Discord token

1. Open your server, then the **Environment** tab.
2. Press **Add variable**.
3. Key: `DISCORD_TOKEN`. Value: your token.
4. Press **Save**.
5. Restart the server. Your bot now reads `process.env.DISCORD_TOKEN`.

<!-- screenshot: the Environment tab with two variables in the table, values masked, the Show all link and the Add variable button visible -->

### Import an existing .env

1. Open the **Environment** tab.
2. Press **Upload .env** and pick your `.env` file.
3. The file's variables appear as rows, and the page confirms how many were added.
4. Check the rows, then press **Save**.
5. Restart the server.

<!-- screenshot: the Paste .env import box open, showing the placeholder lines and the Add to the table button -->

## Limits and rules

- An uploaded `.env` file must be at most **256 KB**. Bigger files are refused.
- Each server has a variable limit, set by the panel. The counter shows it, and **Add variable** is greyed out at the limit.
- A name may use letters, digits and `_` only, must not start with a digit, and may be at most **64 characters**. Every name must be unique.
- Some names are taken already: the variables the server gets from the Startup tab, and the panel's own ones such as `STARTUP`, cannot be set here.
- Save replaces the whole list at once. The panel either accepts all of it or refuses all of it — a refused save changes nothing.
- Changes apply the next time the server starts.

### The hidden values are not a lock

Values are hidden until you show them, but everyone who can open this tab can show them. The masking protects your screen, not the values. Treat every value here as readable by anyone who can open the tab.

## Errors and troubleshooting

The page checks each row while you type. A red message under a row names the problem:

- "Give this value a name." — the row needs a name.
- "Use letters, digits and _, and do not start with a digit."
- "The name is longer than 64 characters."
- "This name is used more than once."

If any row has a problem, Save is refused: "Nothing was saved." plus the problem. Fix the red rows, then save again. These checks run in the page; the panel has the final say and can still refuse the whole list.

Import problems:

- "{file} is too large to be an environment file." — the file is over 256 KB.
- "Could not read {file}." — the file could not be read.
- "{source} has no variables in it." — the pasted or uploaded text held no variables.

## See also

- [/v1/panel/startup/](/v1/panel/startup/) — the server's own startup variables live on the Startup tab; those names cannot be set here.
- [/v1/panel/console/](/v1/panel/console/) — restart the server there; new variables apply on the next start.
