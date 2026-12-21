---
title: Payments
nav_section: billing
nav_order: 2
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
---

How to put money into your ZeroBot wallet, what a top-up costs, and when the credit is ready to use.

## What it is

Your wallet is the credit in your ZeroBot account. You add money once, it lands as credit, and you pay for your servers from it. Top-ups go through the EPS payment gateway: you pay with bKash, Nagad or Rocket, in BDT. A 2% gateway fee is added to every top-up, and you see it before you pay.

## When you need it

- You are about to buy a server and your wallet is empty. The whole path — top up, pick a plan, buy — is on [Your first server](/v1/get-started/first-server/).
- A renewal is coming up and your wallet is short. Renewals are covered on [Invoices and renewals](/v1/billing/invoices/).
- You want to check what you have paid. Your payment history is also on [Invoices and renewals](/v1/billing/invoices/).

## How it works

1. **Open the wallet.** In the [billing dashboard](https://zero-bot.net/), open your [wallet](https://zero-bot.net/recharge) and choose to top up. (TODO-VERIFY: the exact wallet and top-up menu labels in the billing UI.)
2. **Enter the amount.** At least ৳10. Top-ups are in BDT (৳) only.
3. **Check the fee.** A 2% gateway fee is added. The fee and the total are shown before you pay.
4. **Pay.** You are redirected to the payment page. Pay with bKash, Nagad or Rocket through the EPS gateway. The methods you see are the ones enabled for your account.
5. **Come back.** When you return from the payment page, the site does not take the browser's word for it: it asks the gateway directly whether the payment went through. The gateway also tells the site on its own when a payment lands, and that settles it too.
6. **Wait for the credit.** The credit does not land the moment you pay. It lands after the payment is confirmed — automatically, usually within a short time. A manual verification can add time.

## Examples

**Add funds**

1. Sign in at [zero-bot.net/login](https://zero-bot.net/login).
2. Open your [wallet](https://zero-bot.net/recharge) and choose to top up. (TODO-VERIFY: menu label.)
3. Enter the amount — at least ৳10.
4. Check the 2% fee and the total shown before you pay.
5. Pay with bKash, Nagad or Rocket through EPS.
6. Return to the site. Your wallet is credited after the gateway confirms the payment.

![ZeroBot Add Funds wallet top-up page with the amount field, 2% fee and ৳510 total](/v1/images/zerobot-wallet-add-funds.webp "The wallet top-up page: choose an amount, read the 2% gateway fee and pay the total.")
<!-- screenshot: the gateway payment page with the bKash, Nagad and Rocket choices -->

## Limits and rules

- Minimum top-up: ৳10.
- Top-up fee: 2% of the amount, added to the top-up and shown before you pay.
- Currency: BDT (৳). Top-ups are in BDT only.
- Payment methods: bKash, Nagad and Rocket, through the EPS gateway. What you see is what is enabled for your account.

## Errors and troubleshooting

- **The wallet did not update after I paid.** The credit lands after the payment is confirmed, usually within a short time. Go back to the payment page on the site: it asks the gateway again. A manual verification can add time. If the money is still missing after that, [contact support](https://zero-bot.net/tickets).
- **My top-up was refused.** The minimum is ৳10. Enter ৳10 or more and try again.
- **My usual payment method is not shown.** The methods you see are the ones enabled for your account. Use another one, and check again later.

## See also

- [Your first server](/v1/get-started/first-server/) — top up, pick a plan, buy, start
- [Plans](/v1/billing/plans/) — the catalog, locations and billing cycles
- [Invoices and renewals](/v1/billing/invoices/) — your payment history, invoices and renewals
