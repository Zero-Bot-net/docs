---
title: Your first server
nav_section: get-started
nav_order: 3
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
  - report/docs-research/2026-12-07/ui-inventory.md
---

How to go from an empty account to a running server: add funds to your wallet, pick a plan, buy, open the panel, and press Start.

## What it is

The whole purchase path in one page. You pay from a wallet, the server is created for you, and you manage it at [panel.zero-bot.net](https://panel.zero-bot.net/). No second account, no second password.

## When you need it

Use this page when you have a ZeroBot account and no servers yet. If you do not have an account, start with [Create an account](/v1/get-started/create-account/).

Want to look before you pay? We sometimes grant trials on request; [ask support](https://zero-bot.net/tickets). There is no self-serve trial.

## How it works

1. **[Add funds](https://zero-bot.net/recharge).** Servers are paid from your wallet, so top it up first. Pick an amount of at least ৳10. A 2% gateway fee is added, and you see the fee and the total before you pay. You pay through the EPS gateway, with bKash, Nagad or Rocket. When you return from the payment page, the site asks the gateway whether the payment went through — it never takes the browser's word for it — and the money lands in your wallet a short time after the payment is confirmed. A manual check can add time. (TODO-VERIFY: the exact wallet top-up menu label in the billing UI.)

2. **Pick a plan.** Open the [store](https://zero-bot.net/store) — [pricing](https://zero-bot.net/pricing) opens the same page. Plans start from ৳100 a month. You also pick a billing cycle: a week, 15 days, a month, three months, six months, or a year. Longer cycles can carry a discount, capped at 10%.

3. **Buy.** Confirm your plan, location, server type and cycle at checkout. The total you saw is checked again when you buy: if it changed, the purchase is refused and you are not charged. The price leaves your wallet, a panel account is created for you if you do not have one, and the system picks a node with room. The server appears in your server list in the billing dashboard, and you get a "server deployed" email. If creation fails, the order is rolled back and your wallet is refunded. (TODO-VERIFY: exact checkout field labels and button text.)

4. **Open the panel.** Your server is managed at [panel.zero-bot.net](https://panel.zero-bot.net/). From your billing dashboard, use the panel button and you are signed in automatically — this is SSO, one sign-in that carries you into the panel, with no second password. The panel opens on your server list, and your new server is in it. (TODO-VERIFY: the exact button label in the billing UI.)

5. **Start it.** Open the server, go to the Console tab, and press Start. The terminal shows the server booting. See [Console](/v1/panel/console/) for power, terminal and stats.

## Examples

**Add funds**

1. Sign in at [zero-bot.net/login](https://zero-bot.net/login).
2. Open your [wallet](https://zero-bot.net/recharge) and choose to top up. (TODO-VERIFY: menu label.)
3. Enter the amount — at least ৳10.
4. Check the 2% fee and the total shown before you pay.
5. Pay with bKash, Nagad or Rocket through EPS.
6. Return to the payment page. The wallet updates after the gateway confirms.

![ZeroBot Add Funds wallet top-up page showing a ৳500 amount, the 2% gateway fee and a ৳510 total](/v1/images/zerobot-wallet-add-funds.webp "The wallet top-up page at zero-bot.net: amount, the 2% gateway fee and the total before paying.")

**Buy a server**

1. Open the [store](https://zero-bot.net/store). [Pricing](https://zero-bot.net/pricing) opens the same page.
2. Pick a plan, a location, a server type and a billing cycle.
3. Confirm at checkout and buy.
4. The server appears in your server list. A "server deployed" email arrives.

![ZeroBot Hosting Plans store page with bot hosting plan cards, including Mini-v1 at ৳100 per month](/v1/images/zerobot-store-hosting-plans.webp "The Hosting Plans store page at zero-bot.net — pick a plan and a billing cycle.")
![ZeroBot billing dashboard with a running telegram-bot server in the server list and wallet balance](/v1/images/zerobot-billing-dashboard.webp "The billing dashboard: wallet balance, Panel Access and your server list.")

**Open the panel and start the server**

1. In the billing dashboard, use the panel button (SSO).
2. [panel.zero-bot.net](https://panel.zero-bot.net/) opens with you signed in.
3. Open the server and press Start on the Console tab.

![ZeroBot game panel dashboard at panel.zero-bot.net showing a running telegram-bot server with CPU, memory and disk use](/v1/images/zerobot-panel-dashboard.webp "The game panel dashboard, reached through SSO from the billing dashboard, with one server.")

## Limits and rules

Costs, in one place:

- Plans: from ৳100/mo.
- Wallet top-up: at least ৳10.
- Top-up fee: 2% of the amount, shown before you pay.
- The store states no other fee: the 2% top-up fee is the only extra it names.
- Currency: BDT (৳).
- Duration discounts on longer cycles are capped at 10%.

## Errors and troubleshooting

- **The purchase was refused because the total changed.** The total is re-checked when you buy. Nothing is charged. Reload the checkout and try again.
- **The purchase was refused for not enough credit.** Your wallet could not cover the total. Top up, then buy again.
- **The wallet did not update after you paid.** Go back to the payment page: it asks the gateway again. A manual verification can add time.
- **The server did not appear after buying.** If creation failed, the order was rolled back and your wallet refunded. Refresh your server list. If it is still missing, open a [support ticket](https://zero-bot.net/tickets).

## See also

- [Create an account](/v1/get-started/create-account/)
- [Plans](/v1/billing/plans/) — the catalog, locations and cycles
- [Payments](/v1/billing/payments/) — the wallet, EPS and the 2% fee in detail
- [Console](/v1/panel/console/) — power, terminal and stats
- [A tour of the panel](/v1/get-started/panel-tour/)
- [FAQ](/v1/reference/faq/) — activation, refunds, expiry
