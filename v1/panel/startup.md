---
title: Startup
nav_section: panel
nav_order: 5
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

The Startup tab shows the command your server starts with, the Docker image it runs in, and the variables that go with it. A Docker image is the ready-made software package your server runs on.

## When you need it

- You want to see the command your server starts with.
- Your server's type offers more than one Docker image and you want to pick one.
- Support or a setup guide asks you to change a variable.

## How it works

Open the tab:

1. Open the panel.
2. Click your server.
3. Click the **Startup** tab.

The page has three areas. Read them top to bottom.

### Startup Command

The first box is called **Startup Command**. It shows the full command your server starts with. You cannot type in this box — it is a display, not a field. The command here updates by itself when you change a variable below, so there is nothing to edit in it.

### Docker Image

Next to it sits the **Docker Image** box.

- If your server's type offers more than one image, you get a drop-down list. Pick an image and the panel saves it. The box carries this note: "This is an advanced feature allowing you to select a Docker image to use when running this server instance." Leave it as it is unless you know why you are changing it.
- If there is only one image, there is no list. You just see the image name in a locked field.
- If an administrator has set a custom image for your server, the list is gone as well, and you see this note: "This server's Docker image has been manually set by an administrator and cannot be changed through this UI." That note means an administrator picked the image by hand for this server. You cannot change it here. [Ask support](https://zero-bot.net/tickets) if you need a different one.

### Variables

Below the two boxes you find one box per variable. A variable is a named setting for your server, and each one holds a value. When you change a variable, the command in the **Startup Command** box updates too.

Each variable shows up in one of three shapes, depending on the rules set for it:

- a **switch**, for values that are on or off;
- a **drop-down list**, when the variable only allows fixed choices;
- a **text box**, for everything else.

Some variables carry a **Read Only** badge on their name. You cannot change those.

There is no Save button. The panel saves every change by itself, about half a second (500 ms) after you make it. For a text box, the save waits until you stop typing.

## Examples

![ZeroBot panel Startup tab showing the Startup Command box, the Docker Image drop-down set to Nodejs 25 and startup variables](/v1/images/zerobot-panel-startup.webp "The Startup tab: startup command, Docker image and variables.")

To change a variable:

1. Click the **Startup** tab.
2. Find the variable's box.
3. Change the value — flip the switch, pick from the list, or type in the box.
4. Wait a moment. The save happens by itself.

<!-- screenshot: a variable box with the Read Only badge on its title -->

To look at your server's start command:

1. Click the **Startup** tab.
2. Read the **Startup Command** box.

<!-- screenshot: three variable boxes side by side — one a switch, one a drop-down list, one a text box -->

## Limits and rules

- The Docker image drop-down appears only when your server's type has more than one image and no administrator has set a custom one.
- A variable with a **Read Only** badge cannot be changed from this tab.
- Your account needs the `startup.update` permission to change values. Without it, the fields are locked.
- There is no Save button. Every change saves by itself, about half a second (500 ms) after you make it.

## Errors and troubleshooting

**You changed a variable and the server will not start.**

A wrong value can keep your server from starting. Put the old value back, then try to start the server again. To see what your server prints when it starts, go to the [Console](/v1/panel/console/) page. A reinstall is not the first answer — it has its own caution on the [Settings](/v1/panel/settings/) page. Read that caution before you touch it.

**The panel does not accept your value.**

The panel shows an error message when a value is not accepted. Read the message and fix the value.

**You want a different Docker image, but there is no list.**

Then your server's type has only one image, or an administrator has set a custom one. [Ask support](https://zero-bot.net/tickets).

## See also

- [Environment](/v1/panel/environment/) — the Environment tab is a separate tab with its own page.
- [Console](/v1/panel/console/) — what to check after a change goes wrong.
- [Settings](/v1/panel/settings/) — where the reinstall caution lives.
