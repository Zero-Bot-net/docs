---
title: Custom domains
nav_section: panel
nav_order: 7
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/ui-inventory.md
---

## What it is

A custom domain lets you open your server through a name you own — for example `bots.example.com` — instead of the address ZeroBot gives you. You point the name at one of your server's ports. Once the panel has verified it, your domain opens your app over HTTPS.

## When you need it

Use this when an app or bot on your server needs its own address, on a domain you control.

The feature lives in the **Network** tab of your server, in a box titled **Custom Domains**, below your allocations. The box appears only when custom domains are turned on for your server, or when you are signed in as a root admin (a ZeroBot staff account). If you do not see the box, custom domains are not turned on for your server.

<!-- screenshot: the Network tab with allocation rows on top and the Custom Domains box below them -->

## How it works

There are two halves: create DNS records at your DNS manager, then add and verify the domain in the panel. The box itself shows a numbered list, "How to Connect Your Domain", that walks you through both halves.

### Create the DNS records

Go to your domain registrar or DNS manager (the box names Cloudflare and Namecheap as examples) and add:

1. **A CNAME record** pointing your name at the address shown in the box. A CNAME is a DNS record that points a name at another name.
2. **A TXT record** named `_zerobot`, holding your server's UUID — a long id that identifies your server, shown in the box so you can copy it. A TXT record is a DNS record that holds a short piece of text. This one proves the domain is yours.

Add the TXT record when your domain sits behind the Cloudflare proxy (the orange cloud). With the proxy on, the CNAME cannot be seen from outside, so the TXT record is what proves the domain is yours. With the proxy off (grey cloud, "DNS Only") the CNAME alone is enough.

Example: your domain is `bots.example.com`, and the box shows the address `node.example.net` and the UUID `a1b2c3d4-0000-4000-8000-000000000001`.

| Record | Host | Value |
|---|---|---|
| CNAME | `bots` | `node.example.net` |
| TXT | `_zerobot.bots` | `a1b2c3d4-0000-4000-8000-000000000001` |

The host names above fit a DNS zone for `example.com`. If your DNS manager treats `bots.example.com` as its own zone, drop the `bots` part: the CNAME host is `@` and the TXT host is `_zerobot`.

If the box does not show a CNAME address, it asks for an A record pointing at your server's allocation IP address instead. An A record points a name at an IP address.

<!-- screenshot: the "How to Connect Your Domain" numbered steps inside the Custom Domains box, with the copyable CNAME target and UUID -->

### Add the domain in the panel

1. Open your server and click the **Network** tab.
2. Scroll down to the **Custom Domains** box.
3. Type your domain under **Domain Name** (the box suggests `e.g., bot1.yourdomain.com`).
4. Pick a **Target Port**. The list shows the ports your server already has.
5. Click **Add Domain**. The button stays greyed out until both fields are filled.

<!-- screenshot: the Custom Domains form with the Domain Name field, the Target Port select and the Add Domain button -->

The domain appears as a row with an **Unverified** badge and a "Proxies to Port" line showing the port you picked.

### Verify the domain

Click **Verify Now** on the row. The panel checks your DNS. When the check passes, the badge turns to **Verified** and the row shows the live DNS status of your domain. As the box puts it: "Once verified, your domain opens your app over HTTPS."

<!-- screenshot: a domain row with the Verified badge, "Proxies to Port: 25565" and the status text "DNS OK — resolves to this server." -->

### What the status texts mean

Every verified domain shows one of four status texts:

- **"DNS OK — resolves to this server."** — the domain points at your server. Nothing left to do.
- **"Behind a proxy (Cloudflare). Keep SSL/TLS on Full."** — the domain resolves through the Cloudflare proxy. This still works. Keep Cloudflare's SSL/TLS mode on Full (see below).
- **"Resolves to the wrong address — point it at {dns_target}."** — the domain points somewhere else. Point the CNAME at the address shown in the text.
- **"No DNS record — add a CNAME pointing to {dns_target}. Until then this address does not open."** — no DNS record was found. Add the CNAME; until then this address does not open.

`{dns_target}` is a placeholder. In the panel it is replaced with the address your domain must point at.

### Using Cloudflare?

Either proxy status works. In the box's own words: "Either works. With DNS Only (Grey Cloud) we get your HTTPS certificate for you. With Proxied (Orange Cloud), set SSL/TLS to Full."

If you turn on the proxy and the page keeps redirecting, go to Cloudflare, open **SSL/TLS → Overview**, and set the encryption mode to **Full**. **Flexible** sends visitors back and forth between HTTP and HTTPS.

### Removing a domain

Each domain row has a trash icon. Click it and the domain is removed from your server at once — there is no confirmation dialog. If you want it back, add it again with the same steps.

## Examples

The whole flow, using the example records from above:

1. At your DNS manager, create the two records: CNAME `bots` → `node.example.net`, and TXT `_zerobot.bots` → `a1b2c3d4-0000-4000-8000-000000000001`.
2. In the panel, open your server → **Network** → **Custom Domains**.
3. Domain Name: `bots.example.com`. Target Port: `25565`. Click **Add Domain**.
4. The row appears as **Unverified**, "Proxies to Port: 25565".
5. Click **Verify Now**. The badge turns to **Verified**.
6. The status reads "DNS OK — resolves to this server." Your app now answers at `https://bots.example.com`.

## Limits and rules

- The box appears only when custom domains are turned on for your server. Root admins always see it.
- A domain must point at one of your server's existing ports. You pick the port from the **Target Port** list.
- The TXT record must hold exactly the UUID shown in the box.
- DNS changes can take a few minutes to spread.
- The buttons you see depend on your permissions on the server. If **Verify Now** or the trash icon is missing, you do not have the permission that action needs.
- The panel does all of this through the client API: the `network/domains` endpoints (list, add, verify, delete).

## Errors and troubleshooting

**Verify keeps failing.** DNS changes can take a few minutes. With the Cloudflare proxy on, the CNAME cannot be seen from outside, so the `_zerobot` TXT record is needed. Check that it holds exactly the value shown in the box, then click **Verify Now** again.

**The status says "Resolves to the wrong address".** Your domain points somewhere else. Point the CNAME at the address shown in the status text, then verify again.

**The status says "No DNS record".** The CNAME is missing. Add it, wait a few minutes, then verify again. Until then the address does not open.

**The status says "Behind a proxy (Cloudflare)".** This is not an error. Keep Cloudflare's SSL/TLS mode on Full. If pages keep redirecting, set **SSL/TLS → Overview** to **Full**; **Flexible** sends visitors back and forth between HTTP and HTTPS.

## See also

- [Network](/v1/panel/network/) — allocations and ports, the other half of the Network tab.
- [Network API](/v1/api/network/) — list, add, verify and delete domains through the client API.
