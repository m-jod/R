# Security Summary

**Reviewed Files**: 21
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Unused Public Assets | `public/assets/aistudio/*` | — | Five unused files (including a 35 KB pasted troubleshooting log and four unused PNGs) were stored inside `public/` and served publicly. | Low | Fixed | Deleted all five unreferenced files so only the active portrait asset remains. |
| Dead API Endpoint | `server.ts` | 521 | An unused `POST /api/contact` route accepted requests and returned `{ success: true }` without storing or sending data. | Low | Fixed | Removed the unused route and its rate limiter so unknown API endpoints return `404`. |
| Email Link Sanitization | `src/data/siteData.ts`, `src/lib/siteService.ts`, `firestore.rules` | 109 | Email validation allowed query/separator characters (`?`, `&`, `#`, `<`, `>`) that could alter `mailto:` parameters if saved. | Low | Fixed | Tightened email regex across client validation, link builder, blueprint, and Firestore rules. |
| Missing Document Guard | `firestore.rules` | 156 | `allow get` on `/services/{serviceId}` accessed `existing().isActive` without checking `resource != null` first. | Low | Fixed | Added `resource != null` check and prioritized `isAdmin()` in the `get` rule. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `.env.example` | `GEMINI_API_KEY` is read exclusively from server `process.env` and never exposed to client bundles. |
| Admin Access Control | `firestore.rules`, `src/lib/siteService.ts`, `src/components/AdminDashboard.tsx` | Admin writes and full service reads require Firebase Auth with `email_verified == true` and exact owner email match, enforced both in UI and Firestore rules. |
| AI Input & Rate Limiting | `server.ts` | `/api/chat` enforces IP rate limiting (20 req/min), 100 KB JSON body cap, 2,000-char message cap, 12-turn bounded history with strict `user`/`model` role filtering, and isolated `systemInstruction`. |
| Security Headers & Static Routing | `server.ts` | Sets `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, disables `x-powered-by`, and avoids wildcard CORS. |
| Dependency Audit | `bun.lock` | `bun audit` checked 451 packages with 0 vulnerabilities. |

## PoC Verification

### Unsanitized `mailto:` Query Characters
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unsafe Link Parameter Handling |
| Impact | Low |
| Affected File | `src/data/siteData.ts:109` |
| Test Scenario | `say12846@gmail.com?subject=Spoof&body=Test` passed in `SiteConfigData.email` |

#### How It Was Fixed
Restricted email validation and `buildContactLinks` to reject `<`, `>`, `?`, `&`, and `#` characters in email addresses across `src/data/siteData.ts`, `src/lib/siteService.ts`, `firebase-blueprint.json`, and `firestore.rules`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload arrives at `validateSiteConfigInput` (`src/lib/siteService.ts:196`) or Firestore `isValidSiteConfig` (`firestore.rules:80`) | Regex rejects `?` and `&` |
| 2 | Even if passed directly to `buildContactLinks` (`src/data/siteData.ts:110`) | Regex check fails and falls back to `DEFAULT_SITE_CONFIG.email` |
| 3 | Rendered `mailto:` link in `ContactFooter.tsx:117` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Query parameters cannot be injected into the rendered `mailto:` link.

### Unused Public Files & Dead `/api/contact` Route
#### Summary
| Field | Value |
|---|---|
| Issue Type | Exposed Unreferenced Static Files & Dead Route Surface |
| Impact | Low |
| Affected File | `public/assets/aistudio/*`, `server.ts` |
| Test Scenario | `POST /api/contact` and `GET /assets/aistudio/Paste_December_10__2026_-_9_59PM_81f89b02` |

#### How It Was Fixed
Deleted the five unreferenced files from `public/assets/aistudio/` and removed the unused `/api/contact` handler from `server.ts`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `POST /api/contact` arrives at Express router (`server.ts:518`) | Matches `app.all("/api/*")` catch-all |
| 2 | Catch-all responds with JSON error | Returns HTTP `404` |
| 3 | Static request for deleted asset paths | **File no longer exists in `public/` or `dist/`** |

#### Conclusion
**Fix Verified** - Unreferenced files and the unused API route are no longer reachable.
