---
title: Errors
nav_section: reference
nav_order: 2
verified_against: ee87b1c
verified_at: "2026-12-07"
source_refs:
  - report/docs-research/2026-12-07/client-api.md
  - report/docs-research/2026-12-07/client-api-part2.md
  - report/docs-research/2026-12-07/agent-relay.md
---

## What it is

How the panel says no. Every API in these docs shares one error shape, so you
learn it once.

## The error body

```json
{
  "errors": [
    {
      "code": "ValidationException",
      "status": "422",
      "detail": "The given data was invalid.",
      "meta": { "source_field": "text", "rule": "max:8000" }
    }
  ]
}
```

The `meta.source_field` and `meta.rule` appear on 422s to name the field and
the rule that failed.

## The standard codes

| Status | Code string | Meaning |
|---|---|---|
| 400 | `TwoFactorAuthRequiredException` | Two-factor authentication is required on your account and this route insists on it. |
| 400 | `ValidationException` | A validation rule failed; see `meta.source_field`. |
| 401 | `AuthenticationException` | No key, or a bad key. |
| 403 | `AccessDeniedHttpException` | You can see the server but lack the permission. |
| 404 | `NotFoundHttpException` | The resource does not exist — or is not visible to your account. |
| 409 | `ConflictHttpException` / `ServerStateConflictException` | The action conflicts with the server's current state. |
| 419 | `AuthenticationException` | The session expired (web sessions). |
| 422 | `ValidationException` | Same as 400's; 422 is the validation-specific status. |
| 429 | `ThrottleRequestsException` | Too many requests. Detail: "Too Many Attempts." |
| 500 | `Exception` | Something broke on the panel's side. |
| 502 | `DaemonConnectionException` | The panel could not reach the server's node. |

## Special cases worth knowing

**403 vs 404.** A server you have no relation to answers **404** — as far as
your key can tell, it does not exist. A **403** means the panel knows you can
see the server but the permission check failed. Same rule everywhere in this
API.

**Two 429s.** The shared rate limit answers
`{"errors":[{"code":"ThrottleRequestsException","status":"429","detail":"Too Many Attempts."}]}`.
The Assistant's queue answers a different body:
`{"error":"queue full"}` — see
[the agent relay](/v1/api/agent-relay/).

**The headless 403.** On a headless server, file-ish routes answer 403 with
the code `headless` and the detail "Files are not available on this server."

**The product-server 403.** Changing a hosted-product server's reinstall or
Docker image answers 403 with the code `product_server` and the detail "This
server runs a hosted product; that setting is managed for it."

**The agent-offline 409.** The Assistant's approve, when the agent has not
polled within its 24-hour session window, answers
`{"error":"agent offline"}`.

## Reading a 422 fast

Look at `errors[0].meta.source_field` first — it names the exact body field,
and `rule` tells you which rule broke (`required`, `max:8000`, `in:...`).
Fix that field and retry.

## See also

- [Limits](/v1/reference/limits/) — the numbers behind the throttles
- [The API overview](/v1/api/overview/)
