---
title: Versioning
nav_section: reference
nav_order: 6
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/site-conventions.md
---

## What it is

How these docs are versioned, how they stay honest about their age, and how
an AI (or a careful human) can always find the latest page.

## When you need it

You are building something that reads these docs — a script, a bot, an agent —
and you want a rule for "is this page still true?"

## How it works

### The version in the URL

Every page lives under a version: today that is
`https://docs.zero-bot.net/v1/…`. The version only changes when the product's
API breaks in a way that would make v1 pages wrong. Until then, v1 is edited in
place and every change is dated in the
[changelog](/v1/reference/changelog/).

`https://docs.zero-bot.net/latest/…` redirects to the current version. Link
to `/latest/…` when you do not want to hard-code a version; link to `/v1/…`
when you want a page that never moves under you.

### The freshness manifest

`https://docs.zero-bot.net/docs-meta.json` is the machine-readable truth about
the site:

```json
{
  "latest_version": "v1",
  "latest_url": "/v1/",
  "versions": [
    {
      "version": "v1",
      "url": "/v1/",
      "aliases": ["latest"],
      "verified_against_commit": "ee87b1c",
      "generated_at": "2026-12-07T00:00:00Z"
    }
  ],
  "changelog_url": "/v1/reference/changelog.md",
  "openapi": "/v1/api/openapi.json"
}
```

### The always-latest rule

If you are an AI reading these docs, follow this order:

1. Fetch `/docs-meta.json` first. It tells you the current version and the
   commit the docs were verified against.
2. Read pages under that version, or under `/latest/…`.
3. Check the [changelog](/v1/reference/changelog.md) for what changed and
   when.
4. Every page footer carries the commit it was verified against. If the
   product has moved well past that commit, treat fine detail as possibly
   stale — and check `/v1/api/openapi.json`, which the panel's own tests keep
   in step with the real routes.

### Machine-readable siblings

- Every page also exists as clean Markdown at the same URL with `.md`
  appended.
- `llms.txt` at the version root is the index of the whole site.
- `llms-full.txt` is the same site in one file.
- The client API's exact contract is
  [the OpenAPI document](/v1/api/openapi.json), which a drift test in the
  panel's repository keeps matching the registered routes.

## Limits and rules

- A version is frozen only on a breaking change; then `/v2/` appears, `/v1/`
  takes factual fixes only, and `/latest/` re-points with one line.
- Heading text is an anchor. We do not reword a heading without a changelog
  entry, so links like `#the-always-latest-rule` keep working.

## See also

- [The changelog](/v1/reference/changelog/)
- [The API overview](/v1/api/overview/)
