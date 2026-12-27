/* West View unit positions on the floor plans.
   x / y are fractions of the plan image for that floor (assets/plans/*.jpg),
   measured from the top-left corner. The offer draws its marker with the tip
   at that point, so each pair marks the middle of the unit's own box.
   A code that is not listed here keeps the "position not marked" caption
   rather than carrying a guessed pin.

   Batches done so far:
     ground floor (assets/plans/ground.jpg) - all 6 units in the live sheet
*/
window.PROJECT_PINS = {
  /* ground floor */
  "WV-C-GR02(1/2) A": { x: 0.7441, y: 0.6703 },
  "WV-C-GR03": { x: 0.7159, y: 0.6754 },
  "WV-C-GR13": { x: 0.6682, y: 0.5154 },
  "WV-C-GR14": { x: 0.9545, y: 0.2988 },
  "WV-C-GR16": { x: 0.8995, y: 0.3021 },
  "WV-C-GR26": { x: 0.6591, y: 0.2879 }
};
