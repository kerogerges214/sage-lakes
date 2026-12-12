# Sage Lakes Residence sales tool

A single-page sales tool for Sage Lakes Residence, New Capital R8, by Squares Developments. It reads the availability sheet, shows the 12, 10 and 5-year payment plans, and exports an 11-page client offer as a PDF.

Live at https://kerogerges214.github.io/sage-lakes/

## Use it

Open the link on a phone or a desktop. Pick an area or a unit type, or search a unit code, then open a unit. "Export PDF" opens the offer and the print dialog: choose Save as PDF, A4 landscape.

## What the offer contains

1. Squares Developments cover.
2. Orientation slides.
3. Unit page: the master plan with the unit's building pinned, plus the unit's plan.
4. Payment request, last.

## Prices and plans

Read live from the Sage December tab of the availability sheet on every load. If the sheet cannot be read, the page falls back to the saved snapshot in `data.js` and says so. Plans are 12 years at 15% down, 10 years and 5 years at 10% down, per the sheet headers. The balance is divided over the quarters and rounded to the Egyptian pound.

## Drawings

`plans.js` maps each unit code to its drawing. 193 units have their own drawing. 22 use their building's floor plan of record, and the page says so instead of quoting an area from it. The 10 L19-C units have no drawing in the source and show the master plan only. A saved per-unit drawing is withheld if its area no longer matches the sheet.

## Updating

Prices update on their own while the sheet is readable. To change the fallback, replace `data.js` with a fresh snapshot. To add drawings, put the files in `assets/plans` and add entries to `plans.js`.

## Hosting

Served by GitHub Pages from this public repository. Everything in it, including the availability snapshot and every drawing, is publicly readable.
