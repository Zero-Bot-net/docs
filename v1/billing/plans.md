---
title: Plans
nav_section: billing
nav_order: 1
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/billing-inventory.md
---

How server plans are priced: the price depends on the location, you pay in cycles, and a longer commitment can earn a discount capped at 10%. The store always shows the live price.

## What it is

A plan is a server size you rent. It sets what your server gets — CPU, memory (RAM) and disk — and the price of one billing cycle (a block of time you pay for, like a month). The same plan can cost differently at different locations.

Prices are in Bangladeshi taka (৳, BDT).

## When you need it

Read this before you buy, so the numbers at checkout make sense. To buy a server from start to finish, follow [Your first server](/v1/get-started/first-server/).

## How it works

Four things build the total you pay:

1. **The cycle.** You pay in blocks of time called cycles. A plan's price is quoted for one cycle. Six lengths are sold — the table below lists them.

2. **The location.** You pick a location when you buy. Each location has its own price for the same plan. A location can also carry a small extra charge, called a surcharge, so one location can simply cost more than another. The store shows what each location costs and whether it is in stock.

3. **Discounts.** Committing for a longer duration can earn a discount. It is capped at 10% — no commitment ever takes more than that off.

4. **A re-check at buy time.** The total you saw is checked again when you buy. If the price changed, the purchase is refused and you are not charged.

In one line: what you pay is the plan's price at your location, times the cycles you pay for, minus any discount, plus the location's surcharge if it has one. (TODO-VERIFY: whether the price a location shows in the store already includes that location's surcharge.)

## The six cycles

| Cycle | How long it lasts |
|---|---|
| Weekly | 1 week |
| 15 Days | 15 days |
| Monthly | 1 month |
| 3 Months | 3 months |
| 6 Months | 6 months |
| 1 Year | 1 year |

## What the store shows

Open the store at [zero-bot.net/store](https://zero-bot.net/store) — `/pricing` opens the same page.

The store shows what each location costs and whether it is in stock. It also lists each plan's resources, so compare plans there before you buy. Locations that are retired or in maintenance are not listed.

Without an account you see the plan list, and each plan's price range — the lowest and highest price one cycle costs across the locations that sell the plan. To see the per-location prices and stock, sign in.

If a plan is out of stock at a location, you can pre-order it: an admin deploys it later, and you can cancel the pre-order and get your money back.

## Prices today

Plans start from ৳100 per month. That is where pricing starts today — not a price list. Prices are per location and can change; the live prices are always what the store shows.

## Examples

**Compare locations before you buy**

1. Sign in at [zero-bot.net/login](https://zero-bot.net/login).
2. Open the [store](https://zero-bot.net/store). [Pricing](https://zero-bot.net/pricing) opens the same page.
3. Open a plan.
4. Read the location list: what each location costs, and whether it is in stock. (TODO-VERIFY: the exact labels the store uses for the location list and stock.)

![ZeroBot Hosting Plans store page with bot hosting plans and monthly prices in BDT](/v1/images/zerobot-store-hosting-plans.webp "The store at zero-bot.net lists every plan with its monthly price in BDT.")

## Limits and rules

- Prices are in BDT (Bangladeshi taka).
- The same plan can cost differently at different locations, and a location can carry a surcharge.
- Six cycles are sold: 1 week, 15 days, 1 month, 3 months, 6 months, 1 year.
- A discount for committing longer is capped at 10%.
- Plans start from ৳100 per month. The store shows the live prices; this page does not freeze a price list.
- The total you confirm is checked again when you buy. If the price changed, the purchase is refused and you are not charged.

## Errors and troubleshooting

**Your purchase was refused because the price changed.** The total is re-checked when you buy. If it changed, you are not charged. Start over: the store now shows the new price.

**A location you remember is not in the store.** The store does not list locations that are retired or in maintenance. Pick another location.

**A price on this page does not match the store.** The store wins. It shows the live price for each location; this page does not freeze a price list.

## See also

- [Your first server](/v1/get-started/first-server/)
- [Payments](/v1/billing/payments/)
