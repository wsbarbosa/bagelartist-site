# Decisions

Only choices that are expensive to reverse, one line each. Never delete a line: mark it as superseded.

| ID | Date | Decision | Reason | Status |
|---|---|---|---|---|
| PWA-DEC-001 | 2026-12-25 | Plain static site in this repository, reusing the brand and copy of the 2026 Next.js draft | Least upkeep; moves between hosts by copying one folder | Approved by the owner for a local prototype |
| PWA-DEC-002 | 2026-12-25 | Build in `site/` and leave the earlier root pages untouched | They are published, and four serve another app | Technical choice |
| PWA-DEC-003 | 2026-12-25 | Use only the three photos that show the shop's own products; strip their metadata | The other six have no evidence of origin | Owner confirmed the three photos on 2026-12-25 |
| PWA-DEC-004 | 2026-12-25 | Take address, hours and phone from each store's Google listing | Chosen by the owner. The two listings show phone numbers one digit apart; the owner confirmed (506) 647-4415 for both stores | Approved by the owner |
| PWA-DEC-005 | 2026-12-25 | Look for every page: the logo's easel with a real sandwich, large bold serif type, and on phones a bar with the main links at the bottom | Chosen by the owner over a centred editorial option (kept in Git history, commit 71f72ff) | Approved, then superseded by PWA-DEC-006 once a variation is chosen |
| PWA-DEC-006 | 2026-12-25 | New direction "Handmade & Happy", set in Shrikhand, Plus Jakarta Sans and Caveat, to replace the look in PWA-DEC-005. Three variations are in `previews/` | Requested by the owner | Waiting for the owner to choose one and to approve butter yellow #F4D77D |
