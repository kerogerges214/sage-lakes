/* Remeny — units released by the developer on 27 Dec 2026 that are not in the
   REMENY tab of the availability sheet yet, with the five Remeny payment plans.

   The page reads the sheet live and then merges these rows in, skipping any code
   the sheet already carries, so a unit added to the sheet later is never shown
   twice and the sheet stays the source of truth.

   Prices are exactly as the developer's list gave them: area x the rate on the
   list. Administrative and medical rates are marked "after discount" there;
   the commercial rate is marked "original". Maintenance is not in that list, so
   it stays empty rather than guessed.

   Plans: down payment percent and term only. The total price is the same in all
   five plans, as the list gives one total per unit. */
window.PROJECT_EXTRA = {
  asOf: '2026-12-27',
  source: {
    en: "From the developer's 27 December unit list",
    ar: 'من قائمة وحدات المطور بتاريخ 27 ديسمبر'
  },
  cols: ['UNIT CODE', 'Type', 'Floor', 'GSA area', 'Garden/open area', 'Price/M2', 'OUTDOOR PRICE', 'UNIT PRICE', 'Maintenance', 'Unit Status'],
  plans: [
    { id: 'p8', years: 8, dp: 0.05 },
    { id: 'p9', years: 9, dp: 0.10 },
    { id: 'p10', years: 10, dp: 0.15 },
    { id: 'p11', years: 11, dp: 0.20 },
    { id: 'p12', years: 12, dp: 0.25 }
  ],
  rows: [
    ['RG-A-0308', 'Administrative', '3rd floor', 31, null, 85000, null, 2635000, null, 'Available'],
    ['RG-A-0310/0311', 'Administrative', '3rd floor', 48, null, 85000, null, 4080000, null, 'Available'],
    ['RG-A-0329', 'Administrative', '3rd floor', 29, null, 85000, null, 2465000, null, 'Available'],
    ['RG-A-0344', 'Administrative', '3rd floor', 47.25, null, 85000, null, 4016250, null, 'Available'],
    ['RG-A-0359', 'Administrative', '3rd floor', 32, null, 85000, null, 2720000, null, 'Available'],
    ['RG-M-0406', 'Medical', '4th floor', 32, null, 85000, null, 2720000, null, 'Available'],
    ['RG-M-0407', 'Medical', '4th floor', 32, null, 85000, null, 2720000, null, 'Available'],
    ['RG-M-0454/0455', 'Medical', '4th floor', 50, null, 85000, null, 4250000, null, 'Available'],
    ['RG-M-0456', 'Medical', '4th floor', 34, null, 85000, null, 2890000, null, 'Available'],
    ['RG-M-0457', 'Medical', '4th floor', 33, null, 85000, null, 2805000, null, 'Available'],
    ['RG-C-0101', 'Commercial', '1st floor', 57, null, 185000, null, 10545000, null, 'Available'],
    ['RG-C-0106', 'Commercial', '1st floor', 42, null, 185000, null, 7770000, null, 'Available'],
    ['RG-C-0122', 'Commercial', '1st floor', 33, null, 185000, null, 6105000, null, 'Available'],
    ['RG-C-0135', 'Commercial', '1st floor', 53, null, 185000, null, 9805000, null, 'Available'],
    ['RG-C-0137', 'Commercial', '1st floor', 41, null, 185000, null, 7585000, null, 'Available']
  ]
};
