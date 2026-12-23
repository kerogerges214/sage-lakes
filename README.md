# Sage Lakes Residence sales tool

A single-page sales tool for Sage Lakes Residence, New Capital R8, by Squares Developments. It reads the availability sheet, shows the 12, 10 and 5-year payment plans, and builds an 11-page client offer as a downloadable PDF.

Live at https://kerogerges214.github.io/sage-lakes/

## Use it

Open the link on a phone or a desktop.

- **Search by code** first: type `L8-E81`, `L8E81` or just `E81`. A code search looks through every available unit, whatever the view, type or area filters say.
- **View / Type / Area (m²)** narrow the list. The three duplex types are one entry, `Duplexes`, so every duplex sits in a single tab. `Area (m²)` filters on the unit's own area in square metres.
- Open a unit to see its three payment plans.

Then:

- **Download PDF** builds the offer in the browser and saves it as `Sage-Lakes-<code>.pdf`. It works on a laptop as well as on a phone.
- **Print** opens the print dialog (A4 landscape, Save as PDF) for anyone who prefers that route.
- **Client sheet** shows the same pages on screen before anything goes out.

## What the offer contains

1. Squares Developments cover.
2. Orientation slides.
3. Unit page: the master plan with the unit's building pinned, plus the unit's plan.
4. Payment request, last, with the date and time the prices were read from the sheet.

## Prices and plans

Read live from the Sage December tab of the availability sheet on every load. Plans are 12 years at 15% down, 10 years and 5 years at 10% down, per the sheet headers. The balance is divided over the quarters and rounded to the Egyptian pound.

Three states are kept apart on purpose:

- **Live read** - the sheet answered with its expected columns. The page says when it was read.
- **Live read, nothing available** - the sheet answered and no unit is available. The page says so and shows no units. It never fills in the saved snapshot, so sold-out stock cannot reappear.
- **Read failed or the sheet changed shape** - the page falls back to the snapshot in `data.js`, marks it `HISTORICAL` at the top and at the bottom, and locks Download PDF, Print and Client sheet. A historical copy cannot go out as an offer; refresh once the sheet reads again.

## Drawings

`plans.js` maps each unit code to its drawing. 193 units have their own drawing. 22 use their building's floor plan of record, and the page says so instead of quoting an area from it. The 10 L19-C units have no drawing in the source and show the master plan only. A saved per-unit drawing is withheld if its area no longer matches the sheet.

## The PDF

`assets/vendor/jspdf.umd.min.js` (jsPDF 2.5.1) and `assets/vendor/html2canvas.min.js` (html2canvas 1.4.1) build the file in the browser. The eight orientation slides are embedded as their original JPEGs; the cover, unit and payment pages are rendered from the same markup the print view uses. Nothing is uploaded anywhere.

## Updating

Prices update on their own while the sheet is readable. To change the fallback, replace `data.js` with a fresh snapshot. To add drawings, put the files in `assets/plans` and add entries to `plans.js`.

## Hosting

Served by GitHub Pages from this public repository. Everything in it, including the availability snapshot and every drawing, is publicly readable.
