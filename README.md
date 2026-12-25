# Bagel Artist website

A plain HTML and CSS website for Bagel Artist customers in Saint John, New Brunswick: menu, locations, catering and contact. It has no build step, no scripts in the browser, no forms and no customer data.

**Status:** draft for owner review. The new site is not published.

| Folder | What it is |
|---|---|
| `site/` | The new customer website. This folder is everything a host needs. |
| Files in the root (`index.html`, `privacy-policy.html`, `terms.html`, `support.html`, `oauth-callback.html`) | The earlier published pages. The last four serve the BagelPromoCreator app. Do not change them without checking that app. |
| `docs/` | Specification, decisions and recovery steps |

## Commands
- `scripts/setup` installs the test tools (Node.js 22 or later).
- `scripts/check` runs every check. It needs Google Chrome.
- `scripts/run` opens the site at http://localhost:8080.

To look without installing anything, open `site/index.html` in a browser.

This repository is public. Never commit staff information, keys, server details, or photos the business does not own.
