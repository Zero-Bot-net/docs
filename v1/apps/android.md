---
title: The WaifuHost app
nav_section: apps
nav_order: 1
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/agent-relay.md
---

The Android app for the panel: what it can do today, how you sign in, and how to get it.

## What it is

**WaifuHost** (`com.waifuhost.app`, version 1.0.0) is the Android app for the panel at panel.zero-bot.net — the panel this documentation is about. You install it on your phone and manage your servers without a computer.

The panel's address is built into the app. You never type a URL. You sign in with one API key from your panel account — not your panel password.

## What it can do today

Today the app covers three things:

- **Files** — a file manager for your server's files.
- **Downloads** — the app's downloads screen.
- **The Assistant** — the AI helper, described next.

### The Assistant on your phone

Each server has an **Assistant** section that reads like a coding agent's terminal:

- a `>` prompt you type into, with replies in Markdown;
- every step the assistant takes, shown as a paired tool-call and result row;
- an approval block when the assistant wants to run one of the five tools that can destroy data: delete files, restore a backup, delete a backup, change the environment, or force-stop the server;
- your chats grouped by conversation — **New chat** starts a fresh one, **Compact** shortens the current one;
- a slash menu (type `/`) carrying the assistant's own commands.

<!-- screenshot: the Assistant section in the app, with the > prompt, a Markdown reply and a tool-call/result pair -->

<!-- screenshot: an approval block in the app's Assistant section for one of the five destructive tools -->

**What is still on the way.** The assistant inside the app uses the four original assistant endpoints. Some newer features are planned but not in the released app yet: the assistant's busy and queued states, a deny that reaches the server, and the saved-conversations list with rename and delete.

## Signing in

You sign in with an **API key**, not your panel password.

1. Open the panel in a browser and go to your account's **API keys** page. The [Account](/v1/panel/account/) page of this documentation shows you where it is and how to make a key.
2. Make a client key. It starts with `ptlc_`.
3. Paste that one key into the app. That is the whole sign-in — no username, no URL.

<!-- screenshot: the app's sign-in screen asking for an API key -->

## Getting it

The app is **an APK you install yourself**. It is not published in an app store — no store listing is recorded for it.

**TODO-VERIFY:** where the APK is published. The fact sheets record no distribution channel. Until a link belongs here, [ask support](https://zero-bot.net/tickets) for the current APK.

Before you install:

- The app needs **Android 8.0 or newer**.
- The release APK is **unsigned** — it must be signed before it can be installed. If you are not building the app yourself, [ask support](https://zero-bot.net/tickets) for a build that is ready to install.

You can also build the app from source yourself with Gradle. That build needs JDK 17.

## Is it for me

The browser panel is where everything lives. The app is a companion for when you are away from a computer: a quick look at a server, a small file fix, a question for the assistant from your phone. If that sounds useful, [ask support](https://zero-bot.net/tickets) for the APK and try it. If you only ever manage your servers from a computer, you can skip it.

## See also

- [Account](/v1/panel/account/) — where API keys are made, and what a key can reach.
- [Assistant](/v1/panel/assistant/) — the assistant in the browser panel: the slash commands and approvals the app mirrors.
- [Building your own Assistant client](/v1/apps/agent-clients/) — for writing your own app against the same endpoints.
