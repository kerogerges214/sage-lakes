# Sage Lakes Residence sales tool

Private working build. Do not publish or share the folder without confirming the audience for the complete availability snapshot and every included drawing. Individual offers are separate files.

## Open

Use `index.html` to open the saved snapshot, or serve the folder from an approved static web host for phone access. There is no build step. Keep `data.js`, `plans.js`, and `assets/` alongside `index.html`. The status line says if availability is live or from the saved snapshot. Fonts and the live sheet need a connection; the saved data and drawings are local.

Pick an area or unit type, search by code, select a unit and payment plan, then choose Export PDF. In the print dialog, save as PDF. The offer contains a Squares cover, orientation slides 9 to 16, the unit page, and the payment request. Slides keep their original aspect ratio. Select Arabic for right-to-left offer text; the original drawings and slides stay unchanged.

## Pricing and drawings

Prices come from Live Availability, tab Sage December. Plans are 12 years with 15% down, 10 years with 10% down, and 5 years with 10% down per the sheet headers. The remaining amount is divided by the number of quarters and rounded to the nearest Egyptian pound for display.

The current snapshot has 225 available units. `plans.js` covers 215 of them: 193 per-unit drawings that passed the identifier checks (apartment floor, unit and gross area; townhouse block and unit on the multi-floor plan artwork) and 22 units that use their building's floor plan of record, labelled as such on the page. A live change in the sheet area causes a saved per-unit drawing to be withheld. The remaining 10 units, all in L19-C, show the master plan with the unit's location pin and figures and no floor plan panel at all, because no L19-C drawing exists in the source folder. A pin describes the mapped building location, not an exact unit survey. Where no building pin was checked, the page shows the project overview without a pin.

Floor plan of record: for buildings with no per-unit drawings (L11-C, L13-D, L14-D, L15-D, L17-D, L20-C) the page shows the building's floor sheet, which marks every unit on that floor. These sheets do not carry a per-unit gross area, so the page says the unit is drawn on the floor plan instead of quoting an area from the drawing.

## Hosting

A public GitHub Pages site would make the availability snapshot, linked source sheet endpoint, and included drawings accessible. A private repository alone does not make the site private. Do not push these files to a public repository as a deployment test.
