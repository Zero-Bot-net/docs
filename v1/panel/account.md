---
title: Account
nav_section: panel
nav_order: 14
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/ui-inventory-part2.md
---

## What it is

The account area holds the panel pages that are about **you**, not about one
server. It has five pages:

- **Overview** — `/account`
- **API keys** — `/account/api`
- **SSH keys** — `/account/ssh`
- **Deleted servers** — `/account/deleted-servers`
- **Account activity** — `/account/activity`

## When you need it

Open the account area when you want to:

- let a script or app use the panel for you — make an **API key**;
- add an SSH key to your account;
- look at a server that was deleted;
- see what happened on your account.

## How it works

### Finding it

- **On a computer:** the top bar shows your avatar. Its tooltip says
  "Account Settings". Click it.
- **On a phone:** open the drawer menu. It shows your username and email.
  Tap **Account**.

The first page is the **overview** (`/account`). The other pages appear as
tabs in the account area.

In the drawer menu (on a phone), the **Dark mode** switch turns the dark
theme on and off.

### The overview page

The overview (`/account`) is your account's front page.

There is no way to change your email address from the panel. The form for it
is not shown anywhere in this interface, and the API behind it is switched
off.

**TODO-VERIFY:** the exact boxes on the overview page. The fact sheets record
only its route and the missing email form — the page component was not read
line by line.

### API keys

An API is a set of web addresses a program can call to do what you do by
clicking. The panel's API for customers is called the client API. An **API
key** lets a program call it as you — no browser, no password.

**What a key looks like.** A key is one string with two parts:

- The first part says who you are. It starts with `ptlc_` and then has 11
  more characters — 16 characters in all, like `ptlc_XXXXXXXXXXX`. The panel
  reads these 16 characters to find your account.
- The second part is the proof. It is a secret of 32 characters.

A program sends both parts joined together, so a full key is 48 characters.

**Making a key.** Open the **API keys** page (`/account/api`) and use its
create form. The panel hands back the key's identifier and its secret — in
the API, the secret comes back in the response as `meta.secret_token`. Keep
the secret somewhere safe. Anyone who has the full key can use the panel as
you.

**2FA and keys.** Two-factor auth (2FA) is the second step at login, a code
you enter after your password. If 2FA is on for your account, a key that is
not allowed to skip 2FA does not work: every call with it fails with error
400, named `TwoFactorAuthRequiredException` — the panel saying "two-factor
auth is required". A key can be allowed to skip 2FA. A key with that mark
keeps working while 2FA is on.

**The other kind of key.** Keys that start with `ptla_` are application keys
— a different family, not for the client API. There they are refused with
error 403. Give your program a `ptlc_` key.

**What a key can reach.** A call made with your key is treated as a call made
by you:

- Your own servers: open.
- A server you are a subuser of — someone the owner let in with limited
  permissions: your permissions are checked. A missing permission gives
  error 403.
- A server you have no relation to: error 404, as if it did not exist.

**TODO-VERIFY:** the exact button labels and fields on the `/account/api`
page, including where a key's skip-2FA mark is set, and whether the secret is
shown only once.

### SSH keys

The **SSH keys** page (`/account/ssh`) holds the SSH keys of your account.
An SSH key is a pair: you keep the private half on your device and give the
public half to the service you connect to, and it lets you in without a
password.

**TODO-VERIFY:** what the panel uses account SSH keys for, and the page's
exact controls. The fact sheets record only this page's route.

### Deleted servers

When a server of yours is deleted, it shows up here. The **Deleted servers**
page (`/account/deleted-servers`) lists your deleted servers.

You see this tab only when there is something in it. With no deleted servers
it is hidden entirely — the panel even treats a failed load the same as an
empty list, so the tab never shows.

**TODO-VERIFY:** what a deleted-server entry shows and what the page lets
you do with it. The fact sheets record the route and the hide rule only.

### Account activity

The **Account activity** page (`/account/activity`) is a log for your account
— what happened there.

For the activity log of a single server, open that server's **Activity**
page: [Activity](/v1/panel/activity/).

**TODO-VERIFY:** what an entry on the account activity page looks like and
which filters it has. The fact sheets record only this page's route.

## Examples

### Make an API key for a script

1. Click your avatar in the top bar — the tooltip says "Account Settings".
2. Open the **API keys** page (`/account/api`).
3. Create a key with the page's form.
4. Copy the identifier and the secret. Keep the secret somewhere safe.
5. In your program, send the key with each API call. The
   [API overview](/v1/api/overview/) shows the exact format.

<!-- screenshot: the account overview page -->

<!-- screenshot: the API keys page with a key in the list and the create form -->

### Find a deleted server

1. Click your avatar in the top bar.
2. If you have deleted servers, the **Deleted servers** tab is there. Open
   it.
3. The page lists them.

<!-- screenshot: the Deleted servers page with one deleted server in the list -->

## Limits and rules

- An account can hold at most **25 API keys**.
- A key is `ptlc_` plus 11 characters (who you are) plus a 32-character
  secret (the proof). A program sends both parts joined together.
- Anyone who has your full key can use the panel as you. Treat it like a
  password.
- With 2FA on, only keys allowed to skip 2FA work. Every call with another
  key fails with error 400 (`TwoFactorAuthRequiredException`).
- `ptla_` application keys do not work on the client API — error 403.
- You cannot change your email address from the panel.

## Errors and troubleshooting

**Error 400, `TwoFactorAuthRequiredException`.** 2FA is on and the key is not
allowed to skip it. Use a key that is.

**Error 403 with a `ptla_` key.** That is an application key, not a client
key. Make a `ptlc_` key on the API keys page and use that instead.

**Error 403 on a server you help manage.** You are a subuser of that server,
and your account lacks the permission for that call.

**Error 404 for a server.** Your account has no relation to that server, so
the panel answers as if the server did not exist.

**You looked for a way to change your email and found none.** There is none.
Email change is not reachable in this panel, and the API for it is off.

## See also

- [API overview](/v1/api/overview/) — how a program calls the panel: the
  base URL, the auth header, rate limits.
- [Account (client API)](/v1/api/account/) — the same account pages through
  the API.
- [Activity](/v1/panel/activity/) — the activity log of a single server.
- [Create an account](/v1/get-started/create-account/) — sign-up, sign-in,
  2FA and password reset.
