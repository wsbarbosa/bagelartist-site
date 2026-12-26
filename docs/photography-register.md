# BA-WEB-IMAGE-ASSET-REGISTER, website working copy (v0.2 draft)

Every image on the draft website, page by page. Version 0.1 was not available when this was written, so the IDs below are provisional: when v0.1 arrives, map them here and in the `data-asset` attributes in `site/`. A test fails if a photo place or an image file is missing from this list.

## How to replace a photo
1. Export the final photo at the pixel size below, as WebP, without location data.
2. Save it over the file with the same name in `site/img/photos/`. Nothing else has to change: cropping, gradients and phone layouts stay.
3. Update the status and the alternative text here, put that text in the page, and remove `data-note="Photo to come"` from the photo place.

**Status:** `Approved` = confirmed by the owner. `Interim` = the shop's own approved photo, standing in until the owner picks the final one. `Missing` = the page shows a drawn shape labelled "Photo to come".

## Shared look
Warm natural light from one side, soft shadows, about 5000 K. Surfaces in cream, warm wood or checkered paper. Real products made in the shop, no added garnish, no text or logo overlays, no visible prices. Originals at 3000 px or more on the long side, not social media downloads.

**Product cutouts (all four):** same camera height (about 30° above the table), same lens and distance, transparent background, product 80% to 85% of the frame width, light from the upper left, no cast shadow.

## Photo places

| ID | File, size | Page and section | Purpose | Subject and composition | Ratio | Background and light | Source now, and best source | Status | Final alternative text |
|---|---|---|---|---|---|---|---|---|---|
| BA-WEB-HOME-001 | `img/photos/home-hero-wide.webp` 1600×900, `img/photos/home-hero-phone.webp` 960×720 | Home, opening | Appetite and first impression | One hero bagel or a small group. Computer: subject in the right half, left 40% calm because it fades to cream behind the headline. Phone: subject centred, lower quarter fades out | 16:9 and 4:3 | Checkered paper or warm wood, side light | Now: the shop's plain bagel. Best: new photography | Interim | A golden plain bagel on black and white checkered paper |
| BA-WEB-MENU-001 | `img/photos/menu-hero-wide.webp` 1600×900, `img/photos/menu-hero-phone.webp` 960×720 | Menu, opening | Show the food before the list | A sandwich or a spread of real menu items, right half on computer, centred on phone | 16:9 and 4:3 | Shop counter, softly blurred, tidy | Now: the shop's Prime Beef Bagel. Best: new photography | Interim | Prime Beef Bagel: roast beef, Swiss cheese and arugula on a toasted bagel |
| BA-WEB-NAV-001 | `img/photos/drawer.webp` 800×400 | Slide-out menu, top | Warmth; optional | Close crop of bagels. The lower half fades out | 2:1 | As the home opening | Now: the shop's plain bagel | Interim | Empty (decorative) |
| BA-WEB-SAND-001 | `img/photos/card-sandwiches.webp` 640×640 | Home and menu, Sandwiches card | Category picture | One sandwich, cutout rules above | 1:1 | Transparent | Now: Prime Beef Bagel. Best: reshoot with the other three | Interim | Empty (the heading names it) |
| BA-WEB-SAND-002 | `img/photos/module-sandwiches.webp` 1200×675 | Home and menu, Sandwiches when open | Background of the open card | Sandwich centred; top and bottom fade | 16:9 | Shop counter | Now: Prime Beef Bagel | Interim | Empty (decorative) |
| BA-WEB-BAGL-001 | `img/photos/card-bagels.webp` 640×640 | Home and menu, Bagels card | Category picture | One bagel, or two overlapping flavours | 1:1 | Transparent | Now: plain bagel. Best: reshoot with the other three | Interim | Empty (the heading names it) |
| BA-WEB-BAGL-002 | `img/photos/module-bagels.webp` 1200×675 | Home and menu, Bagels when open | Background of the open card | Tray or basket with several flavours | 16:9 | Bakery tray, warm | Now: plain bagel | Interim | Empty (decorative) |
| BA-WEB-CREM-001 | `img/photos/card-cream-cheese.webp` 640×640 | Home and menu, Cream cheese card | Category picture | The actual retail container with its label, lid on or beside it. No bowl, no utensil | 1:1 | Transparent | Best: new photography of the container. The bowls on Instagram do not show the container | Missing | Empty (the heading names it) |
| BA-WEB-CREM-002 | `img/photos/module-cream-cheese.webp` 1200×675 | Home and menu, Cream cheese when open | Background of the open card | Row of containers in several flavours | 16:9 | Fridge shelf or counter | Best: new photography | Missing | Empty (decorative) |
| BA-WEB-DRNK-001 | `img/photos/card-drinks.webp` 640×640 | Home and menu, Coffee and drinks card | Category picture | One real takeaway cup, 12 oz, as served | 1:1 | Transparent | Best: new photography | Missing | Empty (the heading names it) |
| BA-WEB-DRNK-002 | `img/photos/module-drinks.webp` 1200×675 | Home and menu, Coffee and drinks when open | Background of the open card | Latte being poured, or a hot and an iced drink together | 16:9 | Counter with the coffee machine | Best: new photography, or the original file behind an Instagram coffee post if it is a real photo of the shop | Missing | Empty (decorative) |
| BA-WEB-STORY-001 | `img/angeli-1100.webp` 1100×1100, `img/angeli-640.webp` 640×640 | Home, Our Story; journey, Fall 2024 | Introduce Angeli | Approved portrait | 1:1 | Kitchen window light | Supplied by the owner | Approved | Angeli in a striped apron and red oven mitts, smiling and holding a large baking tray |
| BA-WEB-STORY-002 | `img/photos/bakery-2025.webp` 1200×1200 | Journey, 2025 | Show the relocated bakery | Authentic photo of the ground-floor bakery at 615 Rothesay Avenue, Unit 103: entrance or counter, level horizon | 1:1 | Daylight, open sign visible, no customers identifiable without consent | Best: owner's photos, or the original of a photo on the store's Google page | Missing | To write from the final photo, for example: The entrance of the Bagel Artist bakery on Rothesay Avenue |
| BA-WEB-STORY-003 | `img/photos/craft.webp` 1200×900 | Journey, Our Craft | Prove the handmade claim | Hands shaping, boiling or topping bagels in the shop's own kitchen | 4:3, soft organic edge, keep the subject central | Kitchen light, flour and dough visible | Best: new photography. Real process only | Missing | To write from the final photo, for example: Hands shaping bagel dough at the Rothesay Avenue bakery |
| BA-WEB-STORY-004 | `img/photos/community.webp` 1200×900 | Journey, More Than a Bagel | Warmth and community | Team and customers at the counter or the City Market stall, with written consent from anyone recognisable | 4:3, soft organic edge | Warm, busy, natural | Best: owner's photos or new photography | Missing | To write from the final photo |
| BA-WEB-CATR-001 | `img/photos/catering.webp` 1200×1200 | Catering and contact, opening | Show what a group order looks like | A real catering order as delivered: bagels, spreads, sandwiches | 1:1, in a white print frame | Table or counter, warm | Best: original file behind the catering posts on Instagram and Facebook, only if it shows a real order | Missing | To write from the final photo |

## Illustrations and brand files

| ID | File | Page and section | What it is | Status |
|---|---|---|---|---|
| BA-WEB-ILL-001 | drawn in the page | Journey, Summer 2022 | Farmers' market stall, kept as it was | Approved |
| BA-WEB-ILL-002 | drawn in the page | Journey, Fall 2022 and Summer 2026 | Rothesay Avenue bakery front, symbolic, not a portrait of the building | Owner to review |
| BA-WEB-ILL-003 | drawn in the page | Journey, 2023 | Plane from Brazil to Saint John | Owner to review |
| BA-WEB-ILL-004 | drawn in the page | Journey, Summer 2026 | City Market hall with a stall, same size as ILL-002 | Owner to review |
| BA-WEB-ILL-005 | `img/bagel-620.webp` | Journey opening | The shop's plain bagel, cut out, inside the lettering ring | Interim |
| BA-WEB-BRAND-001 | `img/logo.png`, files in `icons/` | Header and app icons | Official logo | Approved |
| BA-WEB-BRAND-002 | `img/paper.webp` | Every page | Paper texture | Approved with the look |

## Proposed, no place on the pages yet
- Locations page: one authentic photo of each store front or counter, 3:2, to help customers recognise the place.
- Link preview image for social media and messages, 1200×630, needed only at launch.

## Retired
The bagged-bagel and frozen-bagel photos (`bagged-bagels`, `dozen-square`), the stack cut from them, and the line drawings in the food cards. They remain in Git history, commit d22a4f3.
