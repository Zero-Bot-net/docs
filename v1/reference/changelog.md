---
title: Changelog
nav_section: reference
nav_order: 5
verified_against: 864d6f5
verified_at: "2026-12-21"
source_refs:
  - plan/2026-12-07_docs-site.md
---

## What it is

What changed in these docs, newest first. One entry per change, dated. Small
fixes are folded into the day's entry.

## 2026-12-21 — screenshots and image search

Screenshots are now part of the docs. Twelve captures of the site and the
game panel — sign-up, sign-in, the store, wallet top-up, the billing
dashboard, the affiliates page, the panel dashboard, console, files,
startup, network and backups — sit on the getting-started, billing and
panel guide pages, each with descriptive alt text, a caption and a
descriptive file name.

The pages and their images are made easy to find, for search engines and
AI crawlers alike:

- **Figures**: every screenshot is a figure with a visible caption.
- **Social cards**: Open Graph and Twitter tags on every page, with the
  page's lead screenshot as the share image.
- **Structured data**: a schema.org `TechArticle` carrying the page's
  `ImageObject` entries and a breadcrumb trail; `WebSite` on the home page.
- **Image sitemap**: `sitemap.xml` lists every screenshot, with its caption
  and alt text, using the image sitemap extension.
- **Large previews**: the robots meta asks for large image previews.
- **AI crawlers**: `llms-full.txt` carries the screenshots as Markdown
  images alongside the page text.

## 2026-12-07 — the site launches

The first published version of docs.zero-bot.net/v1, built from the
repository's docs pages:

- **Getting started**: what ZeroBot is, creating an account, buying a first
  server, a tour of the panel.
- **Panel guide**: fourteen pages — console, files, file history, trash,
  startup, network, custom domains, backups, telegram backups, the Assistant,
  environment variables, settings, activity, account.
- **Client API reference**: sixteen pages covering all 115 registered routes,
  plus the machine-readable OpenAPI document.
- **Billing**: plans, payments, invoices and renewal, trials, resellers,
  affiliates.
- **Apps**: the Android app, building your own assistant client, Telegram
  touchpoints, n8n workflows, the marketplace.
- **Reference**: limits, errors, the FAQ, coming from Pterodactyl, this
  changelog, versioning.

Every page records the commit it was verified against, and
`/docs-meta.json` carries the site-wide truth.

Before this date there was no public docs site; the panel's older
`AGENT-RELAY-API.md` contract document was corrected the same day to match
the code (nine fixes, including the true base URL and the events defaults).

## See also

- [Versioning](/v1/reference/versioning/) — how to find the latest page
