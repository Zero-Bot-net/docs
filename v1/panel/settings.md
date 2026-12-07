---
title: Settings
nav_section: panel
nav_order: 12
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory-part2.md
  - report/docs-research/2026-12-07/existing-content.md
---

## What it is

The **Settings** tab holds the small, server-level things: the server's name and description, the SFTP connection details, a debug information block, and the reinstall button.

## When you need it

- You want a clearer name or a short description for your server, so you can tell it apart in the dashboard.
- Your server's first install went wrong, and you want to run the install script again.
- You want to move many files in or out of the server with an SFTP app on your computer. (On this platform SFTP may not connect — read the caveat under Errors and troubleshooting.)
- You are writing to support and need to quote which node your server runs on, and its Server ID.

## How it works

Open your server in the panel, then open the **Settings** tab. The page has two columns. On the left: the **SFTP Details** box and the **Debug Information** box. On the right: the **Change Server Details** box and the **Reinstall Server** box.

Which boxes you see depends on what your account may do on this server. The SFTP box needs the SFTP permission, the rename box needs the rename permission, and the reinstall box needs the reinstall permission. The **Debug Information** box always shows.

### Renaming the server

1. Find the **Change Server Details** box.
2. Type the name into **Server Name**. The name is required — it cannot be empty.
3. Type a description into **Server Description**. The description is optional.
4. Press **Save**.

When the save works, the name in the page header changes right away. There is no success message. If the save fails, a red error message appears on the page.

### Reinstalling the server

Reinstalling stops your server and runs the installation script again — the same script that first set the server up. In plain words: the files on the server are handed back to that script, and it may delete or change them. Back up anything you want to keep first. The box says it in its own words:

> Reinstalling your server will stop it, and then re-run the installation script that initially set it up. Some files may be deleted or modified during this process, please back up your data before continuing.

1. Press the red **Reinstall Server** button.
2. A dialog opens, titled "Confirm server reinstallation". It asks: "Your server will be stopped and some files may be deleted or modified during this process, are you sure you wish to continue?"
3. Press **Yes, reinstall server**. That exact button starts the reinstall. Nothing happens before you press it.
4. The page confirms: "Your server has begun the reinstallation process."

When reinstall is the right move:

- The first install broke and the server never came up cleanly. Reinstall runs the install script again from the start.
- A startup variable had a wrong value when the server was installed, so the files the install built are wrong too.

If you only want to change how your server starts — the startup command, the Docker image, a variable — you do not need a reinstall. Edit the **Startup** tab instead: [/v1/panel/startup/](/v1/panel/startup/).

### SFTP details

The **SFTP Details** box shows what an SFTP app on your computer needs to reach your server's files:

- **Server Address** — the address in the form `sftp://{ip}:{port}`.
- **Username** — your panel username with the server id after it: `{username}.{server id}`.
- The password — the box notes: "Your SFTP password is the same as the password you use to access this panel."

Both the address and the username copy when you click them.

To connect, put those three things into your SFTP app: the address as the host, the username as the user, and your panel password as the password. Or use the **Command** line the box gives:

```
sftp -P {port} {username}.{id}@{ip}
```

With invented values filled in, that command looks like `sftp -P 2022 ash.a1b2c3d4-0000-4000-8000-000000000001@10.0.0.1`.

The **Launch SFTP** button opens the address as a link (`sftp://…`). It only works if an app that handles `sftp://` links — FileZilla or WinSCP — is installed on your computer. The box's own help text says: "Launch SFTP opens FileZilla or WinSCP if one is installed. If nothing opens, run this command in a terminal, or enter the address, port, username and password above in your SFTP app."

Before you rely on SFTP, read the caveat under Errors and troubleshooting. On this platform the connection may not work at all.

### Debug information

The **Debug Information** box always shows. It holds two facts about your server:

- **Node** — the name of the node, the machine your server runs on.
- **Server ID** — the server's id, a UUID.

Both copy when you click them. This is the box to quote when you write to [support](https://zero-bot.net/tickets) about this server: click each field, paste both into your message, and support knows exactly which machine and which server you mean.

## Examples

### Rename a server and give it a description

1. Open your server, then the **Settings** tab.
2. In **Change Server Details**, type the name — for example `My Discord bot`.
3. Type a short description — for example `Main bot, renewal on the 1st`.
4. Press **Save**. The header at the top of the page now shows the new name.

<!-- screenshot: the Change Server Details box with a name and description filled in and the Save button visible -->

### Reinstall a broken install

1. Back up what you want to keep first (see Backups).
2. Open **Settings** and press the red **Reinstall Server** button.
3. In the dialog, press **Yes, reinstall server**.
4. The page says: "Your server has begun the reinstallation process."

<!-- screenshot: the Reinstall Server box with its warning text and the red reinstall button -->
<!-- screenshot: the "Confirm server reinstallation" dialog with the "Yes, reinstall server" button -->

### Find your SFTP details

1. Open **Settings**.
2. In **SFTP Details**, click **Server Address** to copy it.
3. Click **Username** to copy it.
4. In your SFTP app, enter the address as the host, the username, and your panel password.

<!-- screenshot: the SFTP Details box showing Server Address, Username, the password note, the Launch SFTP button and the command line -->

### Quote your server to support

1. Open **Settings**.
2. In **Debug Information**, click **Node** to copy the node name.
3. Click **Server ID** to copy the server id.
4. Paste both into your message.

<!-- screenshot: the Debug Information box with the Node and Server ID fields -->

## Limits and rules

- The server name is required — at least 1 character. The description is optional.
- Reinstalling can delete or change files on the server. There is no undo, so back up first.
- A reinstall stops the server while it runs.
- Nothing else lives on this tab. There is no SFTP key management, no Docker image picker (that is on the **Startup** tab), and no subuser management.

## Errors and troubleshooting

### Pressing Launch SFTP does nothing

No app that handles `sftp://` links is installed on your computer. Run the command line from the box in a terminal instead, or enter the address, port, username and password by hand in your SFTP app.

### SFTP will not connect

This is the important caveat on this platform. The panel shows SFTP details for your server as if SFTP were ready to use. It may not be.

A platform audit found SFTP unreachable through the current hostnames: every node sits behind the Cloudflare proxy, the proxy does not pass the SFTP port (2022), and the port it does pass (2053) speaks HTTPS, not SSH. So your SFTP app may accept the address and then fail to connect. The audit's honest answer: use the panel's file manager for files up to **100 MB** (the proxy's upload cap), and use Pull for anything bigger — see [/v1/panel/files/](/v1/panel/files/).

TODO-VERIFY: whether the SFTP address shown in the panel connects for your server. The two sources for this page disagree here — the panel's own interface presents SFTP as a working feature, while the platform audit says the SFTP port is unreachable through the proxy. No live connection test was run for this page. Until one is, treat SFTP as not available and use the file manager.

### A rename save fails

If the panel refuses the rename, a red error message appears on the page. Check that the name is not empty — the form does not accept an empty name — and try again.

## See also

- [/v1/panel/startup/](/v1/panel/startup/) — the startup command, the Docker image and the startup variables. Change these instead of reinstalling when only the start is wrong.
- [/v1/panel/files/](/v1/panel/files/) — the file manager. Move files in and out through the panel instead of SFTP.
- [/v1/panel/backups/](/v1/panel/backups/) — make a backup before you reinstall.
