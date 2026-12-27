# Decisions

Only choices that are expensive to reverse, one line each. Never delete a line: mark it as superseded.

| ID | Date | Decision | Reason | Status |
|---|---|---|---|---|
| PWA-DEC-001 | 2026-12-25 | Plain static site in this repository, reusing the brand and copy of the 2026 Next.js draft | Least upkeep; moves between hosts by copying one folder | Approved by the owner for a local prototype |
| PWA-DEC-002 | 2026-12-25 | Build in `site/` and leave the earlier root pages untouched | They are published, and four serve another app | Technical choice |
| PWA-DEC-003 | 2026-12-25 | Use only the three photos that show the shop's own products, and the portrait the owner supplied; strip their metadata | The other six have no evidence of origin | Owner confirmed the three photos on 2026-12-25 |
| PWA-DEC-004 | 2026-12-25 | Take address, hours and phone from each store's Google listing | Chosen by the owner. The two listings show phone numbers one digit apart; the owner confirmed (506) 647-4415 for both stores | Approved by the owner |
| PWA-DEC-005 | 2026-12-25 | Look for every page: the logo's easel with a real sandwich, large bold serif type, and on phones a bar with the main links at the bottom | Chosen by the owner over a centred editorial option (kept in Git history, commit 71f72ff) | Superseded by PWA-DEC-006 (kept in Git history, commit 7bf0e6f) |
| PWA-DEC-006 | 2026-12-25 | New direction "Handmade & Happy", set in Shrikhand, Plus Jakarta Sans and Caveat, to replace the look in PWA-DEC-005. Of three variations (kept in Git history, commit 324ffdf), Handmade Classic is applied to every page, with butter yellow #F4D77D as an accent | Requested and chosen by the owner | Approved by the owner |
| PWA-DEC-007 | 2026-12-26 | Show no prices on the site. Menu items come from the menus the owner supplied | Requested by the owner; a test guards it | Approved by the owner |
| PWA-DEC-008 | 2026-12-26 | Tell the story on its own page, in chapters that slide sideways with the browser's own scrolling and no script. Angeli's photo and story may be in this public repository before launch | Requested by the owner | Approved by the owner |
| PWA-DEC-009 | 2026-12-26 | "Order online" links to each store's DoorDash pickup page, the first option on its Google listing | The owner asked for the ordering link on Google. Uber Eats is listed there too but its pages could not be checked | Superseded by PWA-DEC-010 (links kept in Git history, commit 3d64e03) |
| PWA-DEC-010 | 2026-12-26 | "Order online" opens each store's Google page, where the customer picks a delivery app | The shop has no ordering page of its own; the owner uses the Google page for this | Approved by the owner |
| PWA-DEC-011 | 2026-12-26 | One small script, `site/js/site.js`, for the Order group and the journey marker. Pages, cards and links work without it | The owner asked for a slide-out menu and a reliable timeline in every browser | Requested by the owner |
| PWA-DEC-012 | 2026-12-26 | Navigation option A in `site/`; B and C only in the preview | Option A is the owner's recommended starting point | Superseded by PWA-DEC-015 (A and B kept in Git history, commit 92531f1) |
| PWA-DEC-013 | 2026-12-26 | Milestone labels show seasons, not months. Exact dates on record: summer 2022, November 2022, 2023, November 2024, 2025, June 2026. The story text itself is unchanged | Requested by the owner | Approved by the owner |
| PWA-DEC-014 | 2026-12-26 | Photos live in `site/img/photos/` under fixed names, so a final photo replaces a temporary one without page changes | The owner prepares the photos separately | Requested by the owner |
| PWA-DEC-015 | 2026-12-26 | Navigation option C: on phones, Home (added at the owner's request, 2026-12-27), Menu, Locations and Our Story in a bar at the bottom, Order at the top right, no slide-out menu. Computers show the same links at the top, without Home, because the logo leads there | Chosen by the owner over A and B | Approved by the owner |
