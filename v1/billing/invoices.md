---
title: Invoices and renewals
nav_section: billing
nav_order: 3
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
---

How to read a charge on your wallet, cancel a pending one, renew a server before its term ends, and what happens when a server is not renewed.

## What it is

An invoice is a record of a wallet charge. Every invoice is in Bangladeshi taka (৳). You can read each one, and you can cancel one while it is still PENDING. This page also covers renewals: paying from the same wallet for another cycle of your server.

## When you need it

- You want to check what was charged to your wallet.
- You started a top-up and no longer want it while it is still pending.
- Your server's paid term is ending and you want to keep the server.
- You no longer want a server and want to know what happens at the end of the term.

## How it works

1. **Read your invoices.** Your billing history lists your invoices. Open one to see its details. Amounts are in ৳ (BDT). (TODO-VERIFY: the exact menu label for the invoice list in the billing UI.)

2. **Cancel a pending invoice.** You can cancel an invoice only while it is PENDING. Open the invoice and choose cancel. (TODO-VERIFY: the exact cancel control label on the invoice page.)

3. **Renew a server.** Renewing pays from your wallet for another cycle of the server. You pick the cycle length from the same choices as at purchase: a week, 15 days, a month, three months, six months, or a year. Trials are never offered a renewal — see [Trials](/v1/billing/trial/). If the node your server runs on is retiring, renewal is refused; open a [support ticket](https://zero-bot.net/tickets) to ask about your options. (TODO-VERIFY: the exact renew control in the billing UI.)

4. **Turn auto-renew on or off.** Auto-renew is a per-server toggle. When it is on, the panel pays the next cycle from your wallet automatically when the term ends. When it is off, nothing is charged automatically. (TODO-VERIFY: the exact toggle label, and what happens when the wallet cannot cover an automatic renewal.)

## When a server expires

The public FAQ says it in one line:

> "Expired services may be suspended or removed if not renewed within the required time."

In plain words: a server you do not renew is not kept for you. It may be suspended (the service stops), and it may then be removed. If you plan to let a server expire, take a copy of your files first — see [Backups](/v1/panel/backups/). (TODO-VERIFY: no published number for "the required time"; how long an expired server is kept is not in the sources.)

## Examples

**Read an invoice**

1. Sign in at [zero-bot.net/login](https://zero-bot.net/login).
2. Open your [invoices page](https://zero-bot.net/billing/invoices).
3. Open the invoice you want to check.

<!-- screenshot: the invoice list in the billing dashboard, with a few invoices -->

**Cancel a pending invoice**

1. Open the PENDING invoice you want to stop.
2. Choose cancel.

<!-- screenshot: a pending invoice with the cancel control -->

**Renew a server**

1. Open the server in your billing dashboard.
2. Choose renew.
3. Pick a cycle length — the same choices as at purchase.
4. Confirm. The cycle is paid from your wallet.

<!-- screenshot: the renew dialog with the cycle choices -->

**Turn auto-renew on**

1. Open the server in your billing dashboard.
2. Turn on auto-renew.
3. When the term ends, the panel pays the next cycle from your wallet automatically.

<!-- screenshot: the auto-renew toggle on a server page -->

## Limits and rules

- Currency: every invoice is in BDT (৳).
- Cancel: PENDING invoices only.
- Renewal cycles: a week, 15 days, a month, three months, six months, a year — the same ladder as at purchase.
- Trials are never offered a renewal.
- Renewal is refused while the node is retiring.
- Servers managed by a reseller are renewed at list price, with no coupon. See [Resellers](/v1/billing/reseller/).

### Refunds

The refund policy, in the public FAQ's exact words:

> "Payments for digital services are generally non-refundable unless specifically approved under certain service conditions."

There is no self-serve refund request in the billing app. If you believe your case qualifies, contact support through Telegram or a [support ticket](https://zero-bot.net/tickets).

## Errors and troubleshooting

- **Cancel was not offered for an invoice.** Cancel works only on PENDING invoices. An invoice that is not pending has nothing left to cancel.
- **Renewal was refused.** Two reasons are verified: the node is retiring, or the server is a trial. For a retiring node, open a [support ticket](https://zero-bot.net/tickets) to ask about your options. A trial is never renewed — see [Trials](/v1/billing/trial/).

## See also

- [Payments](/v1/billing/payments/) — the wallet, top-ups and the 2% fee
- [Plans](/v1/billing/plans/) — plans, locations and cycle prices
- [Your first server](/v1/get-started/first-server/) — the purchase path that renewals mirror
- [Trials](/v1/billing/trial/) — trials are never renewed; how a trial is kept instead
- [Resellers](/v1/billing/reseller/) — renewals for reseller-managed servers
- [FAQ](/v1/reference/faq/) — the full FAQ, including refunds and expiry
