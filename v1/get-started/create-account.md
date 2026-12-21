---
title: Create an account
nav_section: get-started
nav_order: 2
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
---

Your ZeroBot account is the billing account on [zero-bot.net](https://zero-bot.net/). This page walks you through creating it: the sign-up rules, the verification email, sign-in, and how to turn on MFA.

## What it is

One account on zero-bot.net. You sign in with an email address and a password, or with Google when that option is turned on. From this one account you buy and manage your servers and open the game panel.

## When you need it

You need an account before you can buy your first server or open the game panel. You also use it for your account settings: MFA, your name, your email, your password, and linked Google or Telegram accounts.

## How it works

1. Open the [sign-up page](https://zero-bot.net/register) at zero-bot.net.
2. Fill in the form:
   - a username, 3 to 30 characters;
   - a Gmail address — sign-up accepts Gmail addresses only;
   - a password of at least 8 characters.
3. Send the form, then verify your email address. If the message does not arrive, use the resend option.
4. Sign in with your email and password. If the page also shows a Google option, you can sign in with Google instead. That option appears only when Google sign-in is enabled on the site.
5. Turn on MFA — multi-factor authentication. We recommend it. You turn it on from your account settings. After it is on, sign-in asks for a second code as well as your password.
6. Optional, from the same settings: change your name, your email or your password, and link or unlink Google or Telegram. Telegram is for notifications only — there is no sign-in with Telegram.

Your account is ready. Next step: [Your first server](/v1/get-started/first-server/).

## Examples

The whole flow as one click path:

![ZeroBot sign-up page at zero-bot.net with first name, username, Gmail address and password fields](/v1/images/zerobot-create-account-sign-up.webp "The sign-up page at zero-bot.net: username, Gmail address and password.")

1. [zero-bot.net/register](https://zero-bot.net/register) → sign-up page.
2. Username, Gmail address, password → send the form.
3. Open the verification message → verify your email. Nothing arrived? Use the resend option.
4. Back at [zero-bot.net/login](https://zero-bot.net/login) → sign in with your email and password.
5. Account settings → turn on MFA.

![ZeroBot sign-in page at zero-bot.net with email, password and a Google sign-in button](/v1/images/zerobot-sign-in-login.webp "The sign-in page at zero-bot.net; the Google option appears when Google sign-in is enabled.")

## Limits and rules

- Sign-up accepts **Gmail addresses only**.
- Username: **3 to 30 characters**.
- Password: **at least 8 characters**.
- Sign-up is limited per IP address (the internet address your network uses): **five failed tries, or one successful sign-up, per 15 minutes**.
- Login is limited to **10 tries per 15 minutes per IP address**, and **20 tries per 15 minutes per account**.
- Changing your email later requires your **current password**, and the **new address is verified again**.
- The Google sign-in option shows up **only when it is enabled**.
- Telegram can be linked for **notifications only**. There is no Telegram login.

## Errors and troubleshooting

- **The verification message never arrives.** Use the resend option.
- **Sign-up keeps failing.** Check the three rules first: a Gmail address, a username of 3 to 30 characters, a password of at least 8 characters. If those are fine, you may have hit the sign-up limit — five failed tries or one success per IP address per 15 minutes. Wait 15 minutes, or try again from another network.
- **Login fails even though the password is right.** You may have hit the login limit: 10 tries per 15 minutes per IP address, or 20 per 15 minutes per account. Wait 15 minutes and try again.
- **You forgot your password.** Use the [forgot-password option](https://zero-bot.net/forgot-password) on the sign-in page to request a reset, then set a new password with it.

## See also

- [What ZeroBot is](/v1/get-started/introduction/)
- [Your first server](/v1/get-started/first-server/) — the next step after this page
- [Telegram](/v1/apps/telegram/) — linking your account for notifications
