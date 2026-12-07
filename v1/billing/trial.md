---
title: Trials
nav_section: billing
nav_order: 4
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
---

What a ZeroBot trial is, how to ask for one, and how to keep the server when the trial ends.

## What it is

A trial is a working server, granted to your account for a short time. It runs like any other server. Nothing is charged when a trial is granted. A trial is 24 hours by default, sometimes longer.

There is no self-serve trial. You cannot sign up for one on the site. We sometimes grant trials on request; [ask support](https://zero-bot.net/tickets).

## When you need it

- You want to try a server before you pay for one. [Ask support](https://zero-bot.net/tickets). A trial may be granted; it is not promised.
- Your trial was granted and you got a notification that it is ready. This page tells you what happens next.
- Your trial is ending and you want to keep the server. You claim it (see below).

## How it works

1. **[Ask support](https://zero-bot.net/tickets).** There is no trial button and no signup form. Our team grants trials on request.
2. **The team grants the trial.** A server is created for your account. No money moves.
3. **You get a notification when the trial is ready.** The server appears in your account and runs like any server.
4. **Use it.** The trial runs for its granted length — 24 hours by default, at most 14 days.
5. **The trial does not renew.** To keep the server, you claim it. A dialog in the [billing dashboard](https://zero-bot.net/) at zero-bot.net shows you a quote: the price of one billing cycle. (TODO-VERIFY: the exact place and labels of the trial quote and claim dialog in the billing UI.)
6. **Claim the server.** Claiming charges one cycle from your wallet. The paid term starts at the moment you claim — the trial's leftover hours are not added on top. The server becomes a normal paid server.

## Examples

**Ask for a trial**

1. [Contact support](https://zero-bot.net/tickets) and ask for a trial. Say which plan you want to try.
2. If the team grants it, you get a notification when the trial is ready.
3. Open the server and use it like any server.

**Keep the trial server**

1. Open the trial server. (TODO-VERIFY: the button or menu that opens the claim dialog.)
2. Read the quote. It shows the price of one billing cycle.
3. Claim the server. One cycle is charged from your wallet.
4. Your paid term starts at the moment you claim. The server is now a normal server.

<!-- screenshot: the trial claim dialog showing the one-cycle quote -->

## Limits and rules

- A trial is granted by our team, on request. There is no self-serve trial.
- Length: 24 hours by default, at most 14 days.
- One live trial per account. A second trial is not granted while your first one is still live.
- Nothing is charged when a trial is granted.
- Trials never renew. Renewing a trial is refused; claiming is the way to keep it.
- A trial server cannot be cloned.
- Claiming charges one billing cycle from your wallet. The paid term starts at the moment you claim.

## Errors and troubleshooting

- **The claim was refused: "The price to keep this server is now …"** The live price went up after the quote was shown to you. You were not charged. Check the new price and confirm again.
- **Renewal refused: "This is a free trial. Claim it to keep it."** Trials are never renewed. Claim the server instead (see above).
- **I asked for a trial and did not get one.** Trials are sometimes granted on request. They are not promised to everyone who asks.
- **What happens to a trial I never claim?** TODO-VERIFY: the suspension and deletion timing for an unclaimed trial after its hours run out.

## See also

- [Payments](/v1/billing/payments/) — top up your wallet before you claim
- [Invoices and renewals](/v1/billing/invoices/) — how normal paid servers renew
