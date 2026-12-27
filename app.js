/* Sage Lakes Residence — sales tool
   Data: Google Sheet "Live Availability" > tab "Sage December" (read live, snapshot fallback).
   Offer PDF: payment request page, Squares orientation slides 9-16, unit page (master plan pin + floor plan). */
(function () {
  'use strict';

  var SHEET_ID = '17Gez5TR6kgxtPjy6yJATixu3nQh1i4jXIB3LTvCvgbo';
  var TAB = 'Sage December';
  /* The tab is read through its own gid rather than by name: gviz by sheet name respects a
     filter applied inside the tab and can answer with a handful of rows, which once made the
     page show 7 units out of 244. The export endpoint by gid returns the tab as it is. */
  var GID = '1524107232';
  var SNAP = window.SAGE_SNAPSHOT || { rows: [], asOf: null };

  /* Plan rule, taken from the sheet's own column headers:
     "Price Per M2 15% Dp over 12 years"  -> 15% down payment, 12 years
     "Price Per M2 over 10% & 10 years"   -> 10% down payment, 10 years
     "Price Per M2 over 10% & 5 years"    -> 10% down payment, 5 years
     The remainder is paid in quarterly installments (4 per year). */
  var PLANS = [
    { id: '12', years: 12, dp: 0.15, total: 't12', m2: 't12m2' },
    { id: '10', years: 10, dp: 0.10, total: 't10', m2: 't10m2' },
    { id: '5', years: 5, dp: 0.10, total: 't5', m2: 't5m2' }
  ];

  /* Building label on the master plan -> [x%, y%] of the plan image.
     Labels and positions read off "master plan sage.jpg". */
  var PINS = {
    'L1-C': [0.300, 0.2112], 'L2-C': [0.268, 0.2406], 'L3-C': [0.267, 0.3299], 'L4-C': [0.292, 0.3615],
    'L5-C': [0.314, 0.3974], 'L6-E': [0.355, 0.4649], 'L7-E': [0.375, 0.5008], 'L8-E': [0.404, 0.5683],
    'L9-E': [0.420, 0.6064], 'L10-C': [0.441, 0.6881], 'L11-C': [0.449, 0.7186], 'L12-C': [0.458, 0.7578],
    'L13-D': [0.387, 0.8122], 'L14-D': [0.376, 0.7741], 'L15-D': [0.365, 0.7327], 'L16-D': [0.346, 0.6609],
    'L17-D': [0.331, 0.6217], 'L18-C': [0.304, 0.5563], 'L19-C': [0.285, 0.5193], 'L20-C': [0.250, 0.4562],
    'L21-C': [0.227, 0.4333], 'L22-C': [0.182, 0.3571], 'L23-C': [0.155, 0.3255], 'L24-C': [0.170, 0.2243],
    'L25-C': [0.202, 0.1971], 'L26-C': [0.237, 0.1786],
    'P1-S': [0.335, 0.2559], 'P2-C': [0.361, 0.3397], 'P3-C': [0.385, 0.3767], 'P4-A': [0.426, 0.4475],
    'P5-A': [0.462, 0.5226], 'P6-A': [0.496, 0.6032], 'P7-B': [0.587, 0.6326], 'P8-B': [0.621, 0.5879],
    'P9-B': [0.643, 0.4823], 'P10-B': [0.633, 0.4301], 'P11-C': [0.582, 0.3495], 'P12-C': [0.529, 0.3342],
    'P13-C': [0.465, 0.3048], 'P14-C': [0.422, 0.2885],
    'Y7': [0.681, 0.6162], 'Y8': [0.6254, 0.677], 'Y9': [0.557, 0.7458], 'Y10': [0.488, 0.8166],
    'Y15': [0.684, 0.7795], 'Y17': [0.8029, 0.6497],
    'Z2': [0.777, 0.3571], 'Z3': [0.715, 0.3495], 'Z4': [0.6868, 0.4227], 'Z5': [0.696, 0.4856],
    'Z6': [0.704, 0.5553], 'X13': [0.536, 0.9276]
  };

  /* Unit code -> floor plan. ref is the code printed in the plan's own title block. */
  var PLAN_INDEX = window.SAGE_PLANS || {};

  var SLIDES = ['09', '10', '11', '12', '13', '14', '15', '16'];

  var T = {
    en: {
      eyebrow: 'Squares Developments',
      h1: 'Availability & payment plans',
      lead: 'Live from the Sage December availability sheet. Search a code, or filter by view, type or area.',
      step1: 'View', step2: 'Type', step3: 'Area (m²)', step0: 'Search by code',
      allAreas: 'All views', allTypes: 'All types', allSizes: 'All areas',
      sizeOption: '{a} m²',
      view: 'View',
      searchPh: 'Search unit code — e.g. L10-C13',
      units: '{n} units',
      oneUnit: '1 unit',
      empty: 'No available units match. Try another type or area.',
      blocked: 'Blocked',
      shortNoPrice: 'no price',
      shortMismatch: 'plans disagree',
      shortDuplicate: 'duplicate code',
      whyNoPrice: 'The sheet has no price for one or more of the three plans on this row, so there is nothing to quote.',
      whyMismatch: 'The three plan totals on this row do not agree with each other for this area. One plan is still priced on the old area, so any offer built from it would carry a wrong price.',
      whyDuplicate: 'This code appears twice in the sheet with different data. The tool will not choose between them.',
      whyNotAvailable: 'This unit is in the sheet but it is not marked Available, so there is no price to quote.',
      blockedTitle: 'No offer for this unit',
      fixSheet: 'This is a sheet problem, not a tool problem. Fix the row and the unit quotes again on the next refresh.',
      blockedCount: '{n} cannot be quoted',
      showMore: 'Show {n} more units',
      unitCode: 'Unit code', area: 'Area', type: 'Type', building: 'Building',
      floor: 'Floor', unitNo: 'Unit no.', gsa: 'GSA area', garden: 'Garden / open area',
      priceM2: 'Price / m²',
      plans: 'Payment plans',
      planYears: '{n} years',
      downPct: '{p}% down',
      totalPrice: 'Total price', downPayment: 'Down payment',
      remaining: 'Remaining', quarterly: 'Quarterly installment',
      quarters: '{n} installments',
      exportPdf: 'Download PDF', viewSheet: 'Client sheet', printSave: 'Print',
      preparing: 'Preparing PDF…', pdfSaved: 'Saved {f}', pdfFail: 'Could not build the PDF here. Use Print instead.',
      back: 'Back', retry: 'Refresh',
      live: 'Live from the availability sheet', offline: 'Historical copy — sheet data from {d}',
      historical: 'HISTORICAL',
      notVerified: 'Not verified against the live sheet. Offers and PDFs stay locked until the sheet reads again.',
      noStock: 'The live sheet shows no available units right now.',
      exportLocked: 'Export is locked while the sheet cannot be read, so a historical copy cannot go out as an offer. Tap Refresh.',
      checked: 'checked {t}',
      sheetTitle: 'Payment Request', sheetPrepared: 'Prepared {d}', priceAsOf: 'Prices read {d} at {t}',
      unitDetails: 'Unit details', planDetails: 'Payment plan',
      installments: 'Installments', term: 'Term', yearsWord: 'years',
      note: 'All amounts in Egyptian Pounds (EGP). Prices are read from the live availability sheet and are subject to unit availability and management approval. Quarterly installments are rounded to the nearest pound.',
      date: 'Date', asOf: 'Availability as of {d}',
      project: 'Project',
      unitPage: 'Unit location & plan', planRef: 'Plan {ref}', grossArea: 'Gross area {a} m²',
      floorPlanRef: 'Floor plan · {ref}', floorPlanNote: 'this unit is drawn on the floor plan',
      planOnRequest: 'Floor plan available on request.',
      planOnRequestNote: 'This unit’s plan has not been added to the bundle yet.',
      mapCaption: 'Master plan · building location', mapOverview: 'Master plan · project overview',
      close: 'Sage Lakes Residence · New Capital – R8 · Squares Developments',
      clientName: 'Client name', signature: 'Signature', dateLabel: 'Date', egp: 'EGP', gardenShort: 'Garden',
      perM2: 'Price / m²', downShort: 'Down payment', quarterShort: 'Quarterly installment'
    },
    ar: {
      eyebrow: 'سكويرز للتطوير العقاري',
      h1: 'الوحدات المتاحة وخطط السداد',
      lead: 'مباشر من شيت توافر ديسمبر. ابحث بالكود أو فلتر بالإطلالة أو النوع أو المساحة.',
      step1: 'الإطلالة', step2: 'نوع الوحدة', step3: 'المساحة (م²)', step0: 'البحث بالكود',
      allAreas: 'كل الإطلالات', allTypes: 'كل الأنواع', allSizes: 'كل المساحات',
      sizeOption: '{a} م²',
      view: 'الإطلالة',
      searchPh: 'ابحث بكود الوحدة — مثال L10-C13',
      units: '{n} وحدة',
      oneUnit: 'وحدة واحدة',
      empty: 'لا توجد وحدات متاحة مطابقة. جرّب نوعاً أو منطقة أخرى.',
      blocked: 'مقفولة',
      shortNoPrice: 'بدون سعر',
      shortMismatch: 'الخطط مختلفة',
      shortDuplicate: 'كود مكرر',
      whyNoPrice: 'الشيت مفيهوش سعر لواحدة أو أكتر من الخطط التلاتة في الصف ده، فمفيش حاجة تتقال للعميل.',
      whyMismatch: 'إجماليات الخطط التلاتة في الصف ده مش متوافقة مع بعضها على المساحة دي. خطة منهم لسه محسوبة على المساحة القديمة، فأي أوفر منها هيطلع بسعر غلط.',
      whyDuplicate: 'الكود ده متكرر مرتين في الشيت ببيانات مختلفة، والأداة مش هتختار واحدة منهم.',
      whyNotAvailable: 'الوحدة دي موجودة في الشيت بس مش متسجلة متاحة، فمفيش سعر يتقال.',
      blockedTitle: 'مفيش أوفر للوحدة دي',
      fixSheet: 'المشكلة في الشيت مش في الأداة. صلّح الصف والوحدة هترجع تتقال عادي مع أول تحديث.',
      blockedCount: '{n} مش هيتقالوا',
      showMore: 'عرض {n} وحدة أخرى',
      unitCode: 'كود الوحدة', area: 'المنطقة', type: 'النوع', building: 'المبنى',
      floor: 'الدور', unitNo: 'رقم الوحدة', gsa: 'مساحة الوحدة', garden: 'الحديقة / المساحة المفتوحة',
      priceM2: 'سعر المتر',
      plans: 'خطط السداد',
      planYears: '{n} سنة',
      downPct: 'مقدم {p}%',
      totalPrice: 'إجمالي السعر', downPayment: 'الدفعة المقدمة',
      remaining: 'المتبقي', quarterly: 'القسط الربع سنوي',
      quarters: '{n} قسط',
      exportPdf: 'تحميل PDF', viewSheet: 'ورقة العميل', printSave: 'طباعة',
      preparing: 'جاري تجهيز الـ PDF…', pdfSaved: 'تم حفظ {f}', pdfFail: 'تعذر تجهيز الـ PDF. استخدم طباعة.',
      back: 'رجوع', retry: 'تحديث',
      live: 'مباشر من شيت التوافر', offline: 'نسخة تاريخية — بيانات الشيت بتاريخ {d}',
      historical: 'تاريخية',
      notVerified: 'غير متحقق منها على الشيت المباشر. تصدير الأوفرات وملفات PDF مقفول لحد ما الشيت يقرأ تاني.',
      noStock: 'الشيت المباشر مالوش وحدات متاحة دلوقتي.',
      exportLocked: 'التصدير مقفول طالما الشيت مش مقروء، عشان النسخة التاريخية متطلعش أوفر. اضغط تحديث.',
      checked: 'آخر تحديث {t}',
      sheetTitle: 'طلب سداد', sheetPrepared: 'بتاريخ {d}', priceAsOf: 'الأسعار مقروءة {d} الساعة {t}',
      unitDetails: 'تفاصيل الوحدة', planDetails: 'خطة السداد',
      installments: 'عدد الأقساط', term: 'المدة', yearsWord: 'سنة',
      note: 'جميع المبالغ بالجنيه المصري. الأسعار مقروءة من شيت التوافر المباشر وتخضع لتوافر الوحدة وموافقة الإدارة. يتم تقريب الأقساط الربع سنوية إلى أقرب جنيه.',
      date: 'التاريخ', asOf: 'بيانات التوافر بتاريخ {d}',
      project: 'المشروع',
      unitPage: 'موقع الوحدة والمخطط', planRef: 'مخطط {ref}', grossArea: 'المساحة الإجمالية {a} م²',
      floorPlanRef: 'مخطط الدور · {ref}', floorPlanNote: 'الوحدة مرسومة على هذا المخطط',
      planOnRequest: 'المخطط متاح عند الطلب.',
      planOnRequestNote: 'لم يُضف مخطط هذه الوحدة إلى الحزمة بعد.',
      mapCaption: 'المخطط العام · موقع المبنى', mapOverview: 'المخطط العام · نظرة عامة على المشروع',
      close: 'سيج ليكس ريزيدنس · العاصمة الجديدة – R8 · سكويرز للتطوير',
      clientName: 'اسم العميل', signature: 'التوقيع', dateLabel: 'التاريخ', egp: 'ج.م', gardenShort: 'الحديقة',
      perM2: 'سعر المتر', downShort: 'الدفعة المقدمة', quarterShort: 'القسط الربع سنوي'
    }
  };

  var AREA_AR = { 'Lake View': 'إطلالة على البحيرة', 'Park View': 'إطلالة على الحديقة', 'TH- Lake View': 'تاون هاوس — إطلالة على البحيرة' };
  var TYPE_AR = { 'Villa': 'فيلا', '1 Bedroom': 'غرفة واحدة', '2 Bedrooms': 'غرفتان', '3 Bedrooms': '3 غرف', '4 Bedrooms': '4 غرف', 'Duplex': 'دوبلكس', 'Duplex Ground': 'دوبلكس أرضي', 'Duplex Roof': 'دوبلكس روف', 'Duplexes': 'دوبلكس' };
  /* the three duplex types are shown as one filter entry */
  var DUPLEX = 'Duplexes';
  var FLOOR_AR = { 'Ground': 'الأرضي', 'First': 'الأول', 'Second': 'الثاني', 'Third': 'الثالث', 'Fourth': 'الرابع', 'Fifth': 'الخامس', 'Sixth': 'السادس', 'Seventh': 'السابع', 'Eighth': 'الثامن' };
  var FLOOR_ORDER = { 'Ground': 0, '0': 0, 'First': 1, 'Second': 2, 'Third': 3, 'Fourth': 4, 'Fifth': 5, 'Sixth': 6, 'Seventh': 7, 'Eighth': 8 };

  var S = { lang: 'en', area: 'all', type: 'all', size: 'all', q: '', code: null, plan: '12', view: 'list', limit: 30 };
  var DATA = { units: [], live: false, at: null, verified: false, loaded: false, empty: false, reason: null, sheet: null };

  var app = document.getElementById('app');
  var sheetWrap = document.getElementById('print-sheet');
  var sheetEl = document.getElementById('sheet');

  /* ---------------- helpers ---------------- */

  function t(key, vars) {
    var s = (T[S.lang] && T[S.lang][key]) || T.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  }
  var nf = new Intl.NumberFormat('en-US');
  function num(n) { return n === null || n === undefined || n === '' ? '—' : nf.format(Math.round(n)); }
  function money(n) { return (S.lang === 'ar' ? 'ج.م ' : 'EGP ') + num(n); }
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }

  function normType(raw) {
    var s = String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (s === 'villa') return 'Villa';
    var m = s.match(/^(\d)\s*bedrooms?$/);
    if (m) return m[1] + ' Bedroom' + (m[1] === '1' ? '' : 's');
    if (s === 'duplex ground') return 'Duplex Ground';
    if (s === 'duplex roof') return 'Duplex Roof';
    if (s === 'duplex') return 'Duplex';
    return String(raw || '').trim();
  }
  function areaLabel(a) { return S.lang === 'ar' ? (AREA_AR[a] || a) : a; }
  function typeLabel(x) { return S.lang === 'ar' ? (TYPE_AR[x] || x) : x; }
  function floorLabel(f) {
    if (f === '0' || f === 0 || f === '' || f === null) return S.lang === 'ar' ? 'الأرضي' : 'Ground';
    return S.lang === 'ar' ? (FLOOR_AR[f] || f) : f;
  }
  function dstr(d) {
    try { return d.toLocaleDateString(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return d.toDateString(); }
  }
  function tstr(d) {
    try { return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }

  /* ---------------- data ---------------- */

  var LABELS = {
    code: 'unit code', area: 'phase', type: 'type', building: 'building', floor: 'floor',
    unitNo: 'unit number', gsa: 'gsa area', garden: 'garden/open area',
    t12m2: 'price per m2 15% dp over 12 years', t12: 'total price 12 years',
    t10m2: 'price per m2 over 10% & 10 years', t10: 'total price 10 years',
    t5m2: 'price per m2 over 10% & 5 years', t5: 'total price 5 years'
  };
  var POS = { code: 1, area: 2, type: 3, building: 4, floor: 5, unitNo: 6, gsa: 7, garden: 8, t12m2: 9, t12: 10, t10m2: 11, t10: 12, t5m2: 13, t5: 14 };

  function toUnit(get) {
    var u = {};
    Object.keys(LABELS).forEach(function (k) {
      var v = get(k);
      if (v === '' || v === undefined) v = null;
      u[k] = v;
    });
    if (!u.code) return null;
    u.type = normType(u.type);
    /* three villa rows have a blank phase in the sheet; every other villa sits in "TH- Lake View" */
    if (!u.area && u.type === 'Villa') u.area = 'TH- Lake View';
    u.gsa = u.gsa === null ? null : Number(u.gsa);
    u.garden = u.garden === null ? null : Number(u.garden);
    ['t12', 't10', 't5', 't12m2', 't10m2', 't5m2'].forEach(function (k) { if (u[k] !== null) u[k] = Number(u[k]); });
    u.unitNo = u.unitNo === null ? '' : String(u.unitNo).replace(/\.0+$/, '');
    u.floor = u.floor === null ? '' : String(u.floor);
    return u;
  }

  function mapGviz(table) {
    var idx = {};
    (table.cols || []).forEach(function (c, i) {
      var lab = String(c.label || '').trim().toLowerCase();
      Object.keys(LABELS).forEach(function (k) { if (LABELS[k] === lab && idx[k] === undefined) idx[k] = i; });
    });
    var out = [];
    (table.rows || []).forEach(function (r) {
      var cells = (r.c || []).map(function (c) { return c ? c.v : null; });
      var status = String(cells[0] || '').trim().toLowerCase();
      if (status !== 'available') return;
      var u = toUnit(function (k) { var i = idx[k] === undefined ? POS[k] : idx[k]; return cells[i]; });
      if (u) out.push(u);
    });
    return out;
  }

  function mapSnapshot(snap) {
    var cols = snap.cols || ['code', 'area', 'type', 'building', 'floor', 'unitNo', 'gsa', 'garden', 't12m2', 't12', 't10m2', 't10', 't5m2', 't5'];
    var out = [];
    (snap.rows || []).forEach(function (row) {
      var u = toUnit(function (k) { return row[cols.indexOf(k)]; });
      if (u) out.push(u);
    });
    return out;
  }

  function sortUnits(list) {
    var areaOrder = { 'Lake View': 0, 'Park View': 1, 'TH- Lake View': 2 };
    var typeOrder = { '1 Bedroom': 0, '2 Bedrooms': 1, '3 Bedrooms': 2, '4 Bedrooms': 3, 'Duplex': 4, 'Duplex Ground': 5, 'Duplex Roof': 6, 'Villa': 7 };
    return list.sort(function (a, b) {
      var d = (areaOrder[a.area] === undefined ? 9 : areaOrder[a.area]) - (areaOrder[b.area] === undefined ? 9 : areaOrder[b.area]);
      if (d) return d;
      d = (typeOrder[a.type] === undefined ? 9 : typeOrder[a.type]) - (typeOrder[b.type] === undefined ? 9 : typeOrder[b.type]);
      if (d) return d;
      d = String(a.building).localeCompare(String(b.building), undefined, { numeric: true });
      if (d) return d;
      d = (FLOOR_ORDER[a.floor] === undefined ? 9 : FLOOR_ORDER[a.floor]) - (FLOOR_ORDER[b.floor] === undefined ? 9 : FLOOR_ORDER[b.floor]);
      if (d) return d;
      return Number(a.unitNo || 0) - Number(b.unitNo || 0);
    });
  }

  /* The live read is trusted only when the tab answers with the Sage December columns.
     A read that parses and has the expected columns but lists no available unit is a real
     empty result (everything sold or reserved) and must not be replaced by the snapshot. */
  var REQUIRED_COLS = ['unit code', 'gsa area', 'total price 12 years'];

  /* quoted fields, commas and line breaks inside values */
  function parseCSV(text) {
    var rows = [], row = [], field = '', inQuotes = false, i = 0, ch;
    while (i < text.length) {
      ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
          inQuotes = false; i++; continue;
        }
        field += ch; i++; continue;
      }
      if (ch === '"') { inQuotes = true; i++; continue; }
      if (ch === ',') { row.push(field); field = ''; i++; continue; }
      if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; continue; }
      if (ch === '\r') { i++; continue; }
      field += ch; i++;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  function num2(v) {
    if (v === null || v === undefined) return null;
    var s = String(v).replace(/[\s,]/g, '').replace(/\u00a0/g, '');
    if (s === '' || s === '-') return null;
    var n = Number(s);
    return isNaN(n) ? null : n;
  }

  function unitsFromCSV(text) {
    var rows = parseCSV(text);
    if (!rows.length) throw new Error('empty answer');
    var head = -1, i, j;
    for (i = 0; i < Math.min(rows.length, 10); i++) {
      var low = rows[i].map(function (c) { return String(c || '').trim().toLowerCase(); });
      if (low.indexOf('unit code') !== -1) { head = i; break; }
    }
    if (head === -1) throw new Error('unexpected sheet layout');
    var labels = rows[head].map(function (c) { return String(c || '').trim().toLowerCase(); });
    if (labels[0].indexOf('status') !== 0) throw new Error('no status column');
    var missing = REQUIRED_COLS.filter(function (need) { return labels.indexOf(need) === -1; });
    if (missing.length) throw new Error('missing columns: ' + missing.join(', '));
    var idx = {};
    Object.keys(LABELS).forEach(function (k) {
      var at = labels.indexOf(LABELS[k]);
      if (at !== -1) idx[k] = at;
    });
    var out = [], all = [];
    for (j = head + 1; j < rows.length; j++) {
      var cells = rows[j];
      if (!cells || !cells.length) continue;
      var status = String(cells[0] || '').trim().toLowerCase();
      var u = toUnit(function (k) {
        var at = idx[k];
        if (at === undefined) return null;
        var v = cells[at];
        if (k === 'code' || k === 'area' || k === 'type' || k === 'building' || k === 'floor' || k === 'unitNo') return v;
        return num2(v);
      });
      if (!u) continue;
      all.push({ code: u.code, status: status, priced: u.t12 !== null && u.t10 !== null && u.t5 !== null });
      if (status === 'available') out.push(u);
    }
    return { units: out, all: all };
  }

  /* ---------------- which rows may be quoted ----------------
     A unit is quoted only when the sheet gives a total for all three plans and the three
     totals agree with each other for the row's area. The sheet prices the same area at
     three different rates, so for a sound row  total / (price per m2 x area)  is one
     constant k across the three plans; a row where one plan is still priced on an old
     area shows a k that is off by a factor, which is exactly how the fourteen converted
     duplexes look. Rows with no price-per-m2 columns at all (the townhouses) are checked
     by the ratio between the three totals instead: the sheet's own plan rates put those
     ratios between 1.04 and 1.11, and between 1.14 and 1.38. */
  var K_SPREAD = 0.015;
  var R1 = [1.0, 1.16], R2 = [1.06, 1.45];

  function checkUnit(u) {
    var t = [u.t12, u.t10, u.t5];
    var blank = t.some(function (x) { return x === null || x === undefined || !isFinite(x) || x <= 0; });
    if (blank || !u.gsa || !isFinite(u.gsa) || u.gsa <= 0) return 'noprice';
    if (!(t[0] > t[1] && t[1] > t[2])) return 'mismatch';
    var m = [u.t12m2, u.t10m2, u.t5m2];
    if (m.every(function (x) { return x !== null && isFinite(x) && x > 0; })) {
      var k = [t[0] / (m[0] * u.gsa), t[1] / (m[1] * u.gsa), t[2] / (m[2] * u.gsa)];
      var lo = Math.min.apply(null, k), hi = Math.max.apply(null, k);
      if (hi / lo - 1 > K_SPREAD) return 'mismatch';
    } else {
      var r1 = t[0] / t[1], r2 = t[1] / t[2];
      if (r1 < R1[0] || r1 > R1[1] || r2 < R2[0] || r2 > R2[1]) return 'mismatch';
    }
    return null;
  }

  function applyChecks(list) {
    var counts = {};
    list.forEach(function (u) { var k = normCode(u.code); counts[k] = (counts[k] || 0) + 1; });
    list.forEach(function (u) {
      var k = normCode(u.code);
      u.dupCount = counts[k];
      u.block = counts[k] > 1 ? 'duplicate' : checkUnit(u);
    });
    return list;
  }

  function indexSheet(all) {
    var idx = {};
    (all || []).forEach(function (r) {
      var k = normCode(r.code);
      if (!k) return;
      if (!idx[k]) idx[k] = { code: r.code, status: r.status, priced: r.priced, rows: 0 };
      idx[k].rows++;
      if (r.priced) idx[k].priced = true;
    });
    return idx;
  }

  function load() {
    var url = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/export?format=csv&gid=' + GID + '&t=' + Date.now();
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (txt) {
        if (/^\s*</.test(txt)) throw new Error('the sheet answered with a web page');
        var read = unitsFromCSV(txt);
        DATA = {
          units: sortUnits(applyChecks(read.units)), live: true, at: new Date(), verified: true,
          loaded: true, empty: read.units.length === 0, reason: null, sheet: indexSheet(read.all)
        };
      })
      .catch(function (err) {
        DATA = {
          units: sortUnits(applyChecks(mapSnapshot(SNAP))), live: false, sheet: null,
          at: SNAP.asOf ? new Date(SNAP.asOf) : null,
          verified: false, loaded: true, empty: false, reason: String((err && err.message) || err || 'read failed')
        };
      });
  }

  function unit() { if (!S.code) return null; return DATA.units.filter(function (u) { return u.code.toUpperCase() === S.code.toUpperCase(); })[0] || null; }
  function areas() {
    var seen = {}, out = [];
    DATA.units.forEach(function (u) { if (u.area && !seen[u.area]) { seen[u.area] = 1; out.push(u.area); } });
    return out;
  }
  function typesIn(area) {
    var seen = {}, out = [];
    DATA.units.forEach(function (u) {
      if (area !== 'all' && u.area !== area) return;
      var k = isDuplex(u.type) ? DUPLEX : u.type;
      if (!seen[k]) seen[k] = 0;
      seen[k]++;
    });
    Object.keys(seen).forEach(function (k) { out.push([k, seen[k]]); });
    var typeOrder = { '1 Bedroom': 0, '2 Bedrooms': 1, '3 Bedrooms': 2, '4 Bedrooms': 3, 'Duplexes': 4, 'Villa': 7 };
    return out.sort(function (a, b) { return (typeOrder[a[0]] === undefined ? 9 : typeOrder[a[0]]) - (typeOrder[b[0]] === undefined ? 9 : typeOrder[b[0]]); });
  }
  /* distinct unit areas in m² under the current view and type, smallest first */
  function sizesIn(area, type) {
    if (area === undefined) area = S.area;
    if (type === undefined) type = S.type;
    var seen = {}, out = [];
    DATA.units.forEach(function (u) {
      if (area !== 'all' && u.area !== area) return;
      if (!matchesType(u, type)) return;
      if (u.gsa === null || u.gsa === undefined || isNaN(u.gsa)) return;
      if (!seen[u.gsa]) seen[u.gsa] = 0;
      seen[u.gsa]++;
    });
    Object.keys(seen).forEach(function (k) { out.push([Number(k), seen[k]]); });
    return out.sort(function (a, b) { return a[0] - b[0]; });
  }
  function isDuplex(type) { return /^duplex/i.test(String(type || '')); }
  function normCode(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function matchesType(u, type) {
    if (!type || type === 'all') return true;
    if (type === DUPLEX) return isDuplex(u.type);
    return u.type === type;
  }
  function filtered() {
    var qc = normCode(S.q);
    /* a code search looks through every available unit, so a client's code is never
       hidden by a view or type filter that happens to be selected */
    if (qc) return DATA.units.filter(function (u) { return normCode(u.code).indexOf(qc) !== -1; });
    return DATA.units.filter(function (u) {
      if (S.area !== 'all' && u.area !== S.area) return false;
      if (!matchesType(u, S.type)) return false;
      if (S.size !== 'all' && Number(u.gsa) !== Number(S.size)) return false;
      return true;
    });
  }
  function keepSizeValid() {
    if (S.size === 'all') return;
    var ok = sizesIn().some(function (p) { return String(p[0]) === String(S.size); });
    if (!ok) S.size = 'all';
  }

  function planMath(u, plan) {
    var total = u[plan.total];
    if (!total) return null;
    var dp = Math.round(total * plan.dp);
    var quarters = plan.years * 4;
    var q = Math.round((total - dp) / quarters);
    return { total: total, dp: dp, remaining: total - dp, quarterly: q, quarters: quarters, years: plan.years, dpPct: Math.round(plan.dp * 100), m2: u[plan.m2] };
  }
  function planById(id) { return PLANS.filter(function (p) { return p.id === id; })[0] || PLANS[0]; }

  /* unit code -> master plan building label, e.g. L10-C13 -> L10-C, TH-Y17-2/17 -> Y17 */
  function pinLabel(code) {
    var c = String(code || '').trim();
    var town = c.match(/^TH-([XYZ][0-9]+)-/i);
    if (town) return town[1].toUpperCase();
    var m = c.match(/^([A-Za-z]+\d+)-([A-Za-z])/);
    return m ? (m[1] + '-' + m[2]).toUpperCase() : null;
  }
  function planFor(code) { return PLAN_INDEX[String(code || '').trim().toUpperCase()] || null; }

  /* ---------------- views ---------------- */

  function headerHTML() {
    return '<div class="topbar"><div class="topbar-in">' +
      '<img class="brand-logo" src="assets/logo-burgundy.png" alt="Sage Lakes Residence">' +
      '<div class="brand-meta"></div>' +
      '<div class="lang">' +
      '<button type="button" data-act="lang" data-val="en" class="' + (S.lang === 'en' ? 'on' : '') + '">EN</button>' +
      '<button type="button" data-act="lang" data-val="ar" class="' + (S.lang === 'ar' ? 'on' : '') + '">ع</button>' +
      '</div></div></div>';
  }

  function listHTML() {
    var as = areas();
    var ts = typesIn(S.area);
    var n = filtered().length;
    var html = headerHTML();
    html += '<div class="wrap">';
    html += '<div class="intro"><div class="eyebrow">' + esc(t('eyebrow')) + '</div>' +
      '<h1>' + esc(t('h1')) + '</h1>' +
      '<p>' + esc(t('lead')) + '</p></div>';

    html += histBannerHTML();
    html += '<div class="section"><div class="section-head"><span class="step">01</span><h2>' + esc(t('step0')) + '</h2></div>' +
      '<div class="search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input id="q" type="search" inputmode="search" autocomplete="off" placeholder="' + esc(t('searchPh')) + '" value="' + esc(S.q) + '"></div></div>';

    html += '<div class="section"><div class="section-head"><span class="step">02</span><h2>' + esc(t('step1')) + '</h2></div><div class="chips" id="area-chips">';
    html += '<button type="button" class="chip' + (S.area === 'all' ? ' on' : '') + '" data-act="area" data-val="all">' + esc(t('allAreas')) + '<span class="n">' + num(DATA.units.length) + '</span></button>';
    as.forEach(function (a) {
      var c = DATA.units.filter(function (u) { return u.area === a; }).length;
      html += '<button type="button" class="chip' + (S.area === a ? ' on' : '') + '" data-act="area" data-val="' + esc(a) + '">' + esc(areaLabel(a)) + '<span class="n">' + c + '</span></button>';
    });
    html += '</div></div>';

    html += '<div class="section"><div class="section-head"><span class="step">03</span><h2>' + esc(t('step2')) + '</h2></div><div class="chips" id="type-chips">';
    html += '<button type="button" class="chip gold' + (S.type === 'all' ? ' on' : '') + '" data-act="type" data-val="all">' + esc(t('allTypes')) + '</button>';
    ts.forEach(function (p) {
      html += '<button type="button" class="chip gold' + (S.type === p[0] ? ' on' : '') + '" data-act="type" data-val="' + esc(p[0]) + '">' + esc(typeLabel(p[0])) + '<span class="n">' + p[1] + '</span></button>';
    });
    html += '</div></div>';
    html += '<div class="section"><div class="section-head"><span class="step">04</span><h2>' + esc(t('step3')) + '</h2></div>' +
      '<div class="sizes"><select id="size" aria-label="' + esc(t('step3')) + '">' +
      '<option value="all"' + (S.size === 'all' ? ' selected' : '') + '>' + esc(t('allSizes')) + ' · ' + num(sizesIn().reduce(function (a, p) { return a + p[1]; }, 0)) + '</option>' +
      sizesIn().map(function (p) {
        return '<option value="' + esc(p[0]) + '"' + (String(S.size) === String(p[0]) ? ' selected' : '') + '>' + esc(t('sizeOption', { a: num(p[0]) })) + ' · ' + p[1] + '</option>';
      }).join('') +
      '</select></div></div>';

    html += '<div class="section"><div class="section-head"><h2 id="result-count" style="font-size:15px">' + countText(n) + '</h2></div><div class="list" id="results">' + resultsHTML() + '</div></div>';

    html += statusHTML();
    html += '</div>';
    return html;
  }

  function countText(n) {
    var base = n === 1 ? esc(t('oneUnit')) : esc(t('units', { n: num(n) }));
    var nb = filtered().filter(function (u) { return !!u.block; }).length;
    if (!nb) return base;
    return base + '<span class="blocked-note"> · ' + esc(t('blockedCount', { n: num(nb) })) + '</span>';
  }

  function blockShort(kind) {
    return t(kind === 'mismatch' ? 'shortMismatch' : kind === 'duplicate' ? 'shortDuplicate' : 'shortNoPrice');
  }

  function resultsHTML() {
    var all = filtered();
    if (!all.length) {
      var hit = DATA.sheet && normCode(S.q) ? DATA.sheet[normCode(S.q)] : null;
      if (hit && hit.status !== 'available') {
        return '<div class="blocked-panel"><div class="bp-t">' + esc(t('blockedTitle')) + ' · ' + esc(hit.code) + '</div>' +
          '<div class="bp-r">' + esc(t('whyNotAvailable')) + '</div>' +
          '<div class="bp-f">' + esc(t('fixSheet')) + '</div></div>';
      }
      if (DATA.live && DATA.empty) return '<div class="empty">' + esc(t('noStock')) + '</div>';
      return '<div class="empty">' + esc(t('empty')) + '</div>';
    }
    var list = all.slice(0, S.limit);
    var more = all.length > list.length
      ? '<button type="button" class="btn btn-ghost" data-act="more">' + esc(t('showMore', { n: num(all.length - list.length) })) + '</button>'
      : '';
    return list.map(function (u) {
      var tags = '';
      if (u.garden) tags += '<span class="tag g">' + esc(t('gardenShort')) + ' ' + num(u.garden) + ' m²</span>';
      if (u.gsa) tags += '<span class="tag">' + num(u.gsa) + ' m²</span>';
      tags += '<span class="tag d">' + esc(floorLabel(u.floor)) + ' · ' + esc(u.building) + '</span>';
      if (u.block) tags += '<span class="tag x">' + esc(t('blocked')) + ' · ' + esc(blockShort(u.block)) + '</span>';
      var price = u.block
        ? '<span class="blocked-price">' + esc(t('blocked')) + '</span>'
        : num(u.t12) + '<small>' + (S.lang === 'ar' ? 'ج.م · 12 سنة' : 'EGP · 12 yrs') + '</small>';
      return '<button type="button" class="unit' + (u.block ? ' blocked' : '') + '" data-act="open" data-val="' + esc(u.code) + '">' +
        '<div><div class="unit-code">' + esc(u.code) + '</div>' +
        '<div class="unit-meta">' + esc(typeLabel(u.type)) + ' · ' + esc(areaLabel(u.area)) + '</div></div>' +
        '<div class="unit-price">' + price + '</div>' +
        '<div class="unit-tags">' + tags + '</div></button>';
    }).join('') + more;
  }

  function unitHTML() {
    var u = unit();
    if (!u) return listHTML();
    var plan = planById(S.plan);
    var html = headerHTML();
    html += '<div class="wrap">';
    html += histBannerHTML();
    html += '<button type="button" class="back" data-act="back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>' + esc(t('back')) + '</button>';
    html += '<div class="detail-head"><div class="code">' + esc(u.code) + '</div><div class="sub">' + esc(typeLabel(u.type)) + ' · ' + esc(areaLabel(u.area)) + '</div></div>';
    html += '<div class="facts">' +
      fact(t('building'), esc(u.building)) +
      fact(t('floor'), esc(floorLabel(u.floor))) +
      fact(t('unitNo'), esc(u.unitNo || '—')) +
      fact(t('gsa'), u.gsa ? num(u.gsa) + ' m²' : '—') +
      fact(t('garden'), u.garden ? num(u.garden) + ' m²' : '—') +
      fact(t('priceM2'), (u.t12m2 && !u.block) ? num(u.t12m2) : '—') +
      '</div>';
    if (u.block) {
      html += '<div class="blocked-panel"><div class="bp-t">' + esc(t('blockedTitle')) + '</div>' +
        '<div class="bp-r">' + esc(t(u.block === 'mismatch' ? 'whyMismatch' : u.block === 'duplicate' ? 'whyDuplicate' : 'whyNoPrice')) + '</div>' +
        '<div class="bp-f">' + esc(t('fixSheet')) + '</div></div>';
      html += statusHTML();
      html += '</div>';
      return html;
    }
    html += '<div class="section"><div class="section-head"><h2>' + esc(t('plans')) + '</h2></div><div class="plans">';
    PLANS.forEach(function (p) {
      var m = planMath(u, p);
      if (!m) return;
      html += '<button type="button" class="plan' + (p.id === plan.id ? ' on' : '') + '" data-act="plan" data-val="' + p.id + '">' +
        '<div class="plan-top"><span class="plan-name">' + esc(t('planYears', { n: p.years })) + '</span>' +
        '<span class="plan-dp">' + esc(t('downPct', { p: m.dpPct })) + '</span>' +
        '<span class="plan-radio"></span></div>' +
        '<div class="plan-rows">' +
        '<div class="prow big"><span class="k">' + esc(t('totalPrice')) + '</span><span class="v">' + money(m.total) + '</span></div>' +
        '<div class="prow"><span class="k">' + esc(t('downPayment')) + '</span><span class="v">' + money(m.dp) + '</span></div>' +
        '<div class="prow"><span class="k">' + esc(t('remaining')) + '</span><span class="v">' + money(m.remaining) + '</span></div>' +
        '<div class="prow"><span class="k">' + esc(t('quarterly')) + ' × ' + m.quarters + '</span><span class="v">' + money(m.quarterly) + '</span></div>' +
        (m.m2 ? '<div class="prow"><span class="k">' + esc(t('priceM2')) + '</span><span class="v">' + num(m.m2) + '</span></div>' : '') +
        '</div></button>';
    });
    html += '</div></div>';
    var locked = !DATA.verified;
    var dis = locked ? ' disabled aria-disabled="true"' : '';
    html += '<div class="actions">' +
      '<button type="button" class="btn btn-primary" data-act="download"' + dis + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 12v6"/><path d="M9 15l3 3 3-3"/></svg>' + esc(t('exportPdf')) + '</button>' +
      '<div class="actions-row">' +
      '<button type="button" class="btn btn-ghost" data-act="sheet"' + dis + '>' + esc(t('printSave')) + '</button>' +
      '<button type="button" class="btn btn-ghost" data-act="sheet-view"' + dis + '>' + esc(t('viewSheet')) + '</button>' +
      '</div>' +
      '</div>' +
      (locked ? '<div class="lock-note">' + esc(t('exportLocked')) + '</div>' : '');
    html += statusHTML();
    html += '</div>';
    return html;
  }

  function fact(k, v) { return '<div class="fact"><div class="k">' + esc(k) + '</div><div class="v">' + v + '</div></div>'; }

  /* shown above everything while the page is running on the bundled snapshot */
  function histBannerHTML() {
    if (DATA.verified || !DATA.loaded) return '';
    return '<div class="hist-banner"><b>' + esc(t('historical')) + '</b><span>' + esc(t('notVerified')) + '</span></div>';
  }

  function statusHTML() {
    var when = DATA.at ? tstr(DATA.at) : '';
    var day = DATA.at ? dstr(DATA.at) : '';
    var label = DATA.live ? (t('live') + ' · ' + t('checked', { t: when })) : t('offline', { d: day });
    var txt = DATA.live ? esc(label) : esc(label) + ' · <b class="histb">' + esc(t('historical')) + '</b>';
    var note = DATA.live ? '' : '<div class="hist-note">' + esc(t('notVerified')) + '</div>';
    return '<div class="status' + (DATA.live ? '' : ' hist') + '"><span class="dot' + (DATA.live ? '' : ' off') + '"></span><span>' + txt + '</span>' +
      '<button type="button" data-act="reload" style="margin-inline-start:auto">' + esc(t('retry')) + '</button></div>' + note;
  }

  /* ---------------- offer document (print / PDF) ---------------- */

  /* the date and time the prices on this page were read from the sheet */
  function priceStamp() {
    if (!DATA.at) return '';
    return t('priceAsOf', { d: dstr(DATA.at), t: tstr(DATA.at) });
  }

  function paymentPageHTML(u) {
    var now = new Date();
    var plan = planById(S.plan);
    var m = planMath(u, plan) || { total: 0, dp: 0, quarterly: 0, quarters: 0, m2: 0, dpPct: 0, years: plan.years };
    var rows = [
      [t('unitCode'), esc(u.code), t('view'), esc(areaLabel(u.area))],
      [t('type'), esc(typeLabel(u.type)), t('building'), esc(u.building)],
      [t('floor'), esc(floorLabel(u.floor)), t('unitNo'), esc(u.unitNo || '—')],
      [t('gsa'), u.gsa ? '<span dir="ltr">' + num(u.gsa) + ' m²</span>' : '—', t('gardenShort'), u.garden ? '<span dir="ltr">' + num(u.garden) + ' m²</span>' : '—']
    ];
    var h = '<section class="pg pg-cover">';
    h += '<div class="cover-top"><img src="assets/logo-burgundy.png" alt="Sage Lakes Residence">' +
      '<div class="cover-brand"><div class="p1">' + esc(t('eyebrow')) + '</div><div class="p2">Sage Lakes Residence</div></div></div>';
    h += '<div class="cover-title">' + esc(t('sheetTitle')) + '</div>';
    h += '<div class="cover-sub">' + esc(t('sheetPrepared', { d: dstr(now) })) + ' · ' + esc(t(DATA.live ? 'priceAsOf' : 'offline', { d: DATA.at ? dstr(DATA.at) : dstr(now), t: tstr(DATA.at || now) })) + '</div>';

    h += '<div class="sum-strip">';
    h += '<div class="sum hi"><div class="k">' + esc(t('totalPrice')) + ' · ' + plan.years + ' ' + esc(t('yearsWord')) + '</div><div class="v">' + num(m.total) + '</div><div class="c">' + esc(t('egp')) + '</div></div>';
    h += '<div class="sum"><div class="k">' + esc(t('downPayment')) + ' · ' + m.dpPct + '%</div><div class="v">' + num(m.dp) + '</div><div class="c">' + esc(t('egp')) + '</div></div>';
    h += '<div class="sum"><div class="k">' + esc(t('quarterShort')) + ' × ' + m.quarters + '</div><div class="v">' + num(m.quarterly) + '</div><div class="c">' + esc(t('egp')) + '</div></div>';
    h += '<div class="sum"><div class="k">' + esc(t('perM2')) + '</div><div class="v">' + (m.m2 ? num(m.m2) : '—') + '</div><div class="c">' + esc(t('egp')) + '</div></div>';
    h += '</div>';

    h += '<div class="cover-body">';
    h += '<div class="cover-col-l"><h3>' + esc(t('unitDetails')) + '</h3><table class="sheet-facts">' +
      rows.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + r[1] + '</td><th>' + esc(r[2]) + '</th><td>' + r[3] + '</td></tr>'; }).join('') +
      '</table></div>';
    h += '<div class="cover-col-r"><h3>' + esc(t('planDetails')) + '</h3><table class="plans-table"><thead><tr><th></th>' +
      PLANS.map(function (p) { return '<th class="' + (p.id === plan.id ? 'on' : '') + '">' + esc(t('planYears', { n: p.years })) + '</th>'; }).join('') +
      '</tr></thead><tbody>';
    var rowDefs = [
      ['totalPrice', function (x) { return num(x.total); }],
      ['downPayment', function (x) { return num(x.dp); }],
      ['quarterShort', function (x) { return num(x.quarterly); }],
      ['installments', function (x) { return String(x.quarters); }],
      ['term', function (x) { return x.years + ' ' + t('yearsWord'); }],
      ['perM2', function (x) { return x.m2 ? num(x.m2) : '—'; }]
    ];
    rowDefs.forEach(function (rd, i2) {
      h += '<tr class="' + (i2 === 0 ? 'total' : '') + '"><th>' + esc(t(rd[0])) + '</th>' +
        PLANS.map(function (p) {
          var x = planMath(u, p);
          return '<td class="' + (p.id === plan.id ? 'on' : '') + '">' + (x ? esc(rd[1](x)) : '—') + '</td>';
        }).join('') + '</tr>';
    });
    h += '</tbody></table><div class="cover-note">' + esc((priceStamp() ? priceStamp() + ' · ' : '') + t('note')) + '</div></div></div>';

    h += '<div class="accept"><div class="af"><div class="f"></div><div class="lab">' + esc(t('clientName')) + '</div></div>' +
      '<div class="af"><div class="f"></div><div class="lab">' + esc(t('signature')) + '</div></div>' +
      '<div class="af narrow"><div class="f"></div><div class="lab">' + esc(t('dateLabel')) + '</div></div></div>';
    h += '<div class="cover-foot"><img src="assets/logo-cream.png" alt=""><span>' + esc(t('close')) + '</span></div>';
    h += '</section>';
    return h;
  }

  function slidePageHTML(name) {
    return '<section class="pg pg-slide"><img src="assets/print/s-' + name + '.jpg" alt=""></section>';
  }

  function unitPageHTML(u) {
    var label = pinLabel(u.code);
    var pin = label && PINS[label];
    var plan = planFor(u.code);
    if (plan && plan.kind !== 'floor' && Number(plan.sheetArea) !== Number(u.gsa)) plan = null;
    var plan0 = planById(S.plan);
    var m = planMath(u, plan0);
    var solo = !plan;
    var h = '<section class="pg pg-unit' + (solo ? ' solo' : '') + '">';
    h += '<div class="unit-head"><div class="unit-head-l"><div class="eyebrow">' + esc(t('eyebrow')) + '</div>' +
      '<div class="unit-title">' + esc(t('unitPage')) + ' · <span class="mono">' + esc(u.code) + '</span></div></div>' +
      '<div class="unit-head-r">' + esc(typeLabel(u.type)) + ' · ' + esc(areaLabel(u.area)) + ' · ' + esc(fll(u)) +
      (priceStamp() ? '<div class="stamp">' + esc(priceStamp()) + '</div>' : '') + '</div></div>';
    h += '<div class="unit-body' + (solo ? ' solo' : '') + '">';
    h += '<div class="map-col"><div class="map-frame"><img src="assets/print/master-plan.jpg" alt="">' +
      (pin ? '<img class="pin" src="assets/print/pin.png" alt="" style="left:' + (pin[0] * 100).toFixed(2) + '%;top:' + (pin[1] * 100).toFixed(2) + '%">' : '') +
      '</div><div class="cap">' + esc(t(pin ? 'mapCaption' : 'mapOverview')) + (pin ? ' · ' + esc(/^TH-/i.test(u.code) ? label.slice(1) + '-' + label[0] : label) : '') + '</div></div>';
    if (plan) {
      h += '<div class="plan-col">' +
        '<img class="plan-img" src="' + esc(plan.src) + '" alt="">' +
        '<div class="cap">' + esc(t(plan.kind === 'floor' ? 'floorPlanRef' : 'planRef', { ref: "\u2066" + plan.ref + "\u2069" })) +
        (plan.kind === 'floor' ? ' · ' + esc(t('floorPlanNote')) : (plan.area == null ? '' : ' · ' + esc(t('grossArea', { a: num(plan.area) })))) + '</div>' +
        '</div>';
    }
    var stats = m ? '<div class="unit-stats">' +
        '<div class="s"><div class="k">' + esc(t('gsa')) + '</div><div class="v">' + (u.gsa ? '<span dir="ltr">' + num(u.gsa) + ' m²</span>' : '—') + '</div></div>' +
        '<div class="s"><div class="k">' + esc(t('totalPrice')) + ' · ' + plan0.years + ' ' + esc(t('yearsWord')) + '</div><div class="v">' + money(m.total) + '</div></div>' +
        '<div class="s"><div class="k">' + esc(t('downPayment')) + ' · ' + m.dpPct + '%</div><div class="v">' + money(m.dp) + '</div></div>' +
        '<div class="s"><div class="k">' + esc(t('quarterShort')) + ' × ' + m.quarters + '</div><div class="v">' + money(m.quarterly) + '</div></div>' +
        '</div>' : '';
    if (solo && stats) { h += '<div class="solo-facts">' + stats + '</div>'; }
    h += '</div>';
    if (!solo) h += stats;
    h += '<div class="cover-foot unit-foot"><img src="assets/logo-cream.png" alt=""><span>' + esc(t('close')) + '</span></div>';
    h += '</section>';
    return h;
  }
  function fll(u) { return floorLabel(u.floor); }

  function brandPageHTML() {
    return '<section class="pg pg-brand">' +
      '<div class="brand-mid">' +
      '<img class="sq-mark" src="assets/sq-logo-cream.png" alt="Squares Developments">' +
      '<div class="brand-rule"></div>' +
      '<div class="brand-project">Sage Lakes Residence</div>' +
      '<div class="brand-place">New Capital – R8</div>' +
      '</div>' +
      '</section>';
  }

  function docHTML() {
    var u = unit();
    if (!u) return '';
    var h = brandPageHTML();
    SLIDES.forEach(function (n) { h += slidePageHTML(n); });
    h += unitPageHTML(u);
    h += paymentPageHTML(u);
    return h;
  }

  function showSheet() {
    if (!DATA.verified) return;
    var cu = unit();
    if (!cu || cu.block) return; /* a historical copy never becomes a client offer */
    sheetEl.innerHTML = docHTML();
    sheetEl.className = 'doc' + (S.lang === 'ar' ? ' ar' : '');
    sheetEl.setAttribute('dir', S.lang === 'ar' ? 'rtl' : 'ltr');
    sheetWrap.classList.add('on');
    fitSheet();
  }
  function fitSheet() {
    var holder = document.getElementById('sheet-holder');
    var natural = 1122.5; /* 297mm in CSS px */
    var avail = sheetWrap.clientWidth - 24;
    var f = Math.min(1, avail / natural);
    sheetEl.style.transform = 'scale(' + f + ')';
    sheetEl.style.transformOrigin = 'top left';
    holder.style.height = (sheetEl.offsetHeight * f + 24) + 'px';
    holder.style.width = (natural * f) + 'px';
    holder.style.margin = '0 auto';
  }
  function waitImages() {
    var imgs = [].slice.call(document.querySelectorAll('#print-sheet img'));
    return Promise.all(imgs.map(function (im) {
      return im.complete ? Promise.resolve() : new Promise(function (res) { im.onload = res; im.onerror = res; });
    }));
  }

  /* ---------------- PDF download ----------------
     Builds a real .pdf file in the browser: the eight orientation slides are embedded as
     their original JPEGs, the cover, unit and payment pages are rendered from the same
     markup the print view uses. The print dialog stays available as a second route. */

  var PDF_BUSY = false;

  function imageBytes(src) {
    return fetch(src, { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('image ' + src); return r.arrayBuffer(); })
      .then(function (b) { return new Uint8Array(b); });
  }

  function renderPage(node) {
    return window.html2canvas(node, {
      scale: 2.5, backgroundColor: '#ffffff', useCORS: true, logging: false, imageTimeout: 20000
    }).then(function (canvas) { return canvas.toDataURL('image/jpeg', 0.92); });
  }

  function buildOfferPdf() {
    var JsPDF = (window.jspdf || {}).jsPDF;
    if (!JsPDF || !window.html2canvas) return Promise.reject(new Error('pdf engine not loaded'));
    var doc = new JsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
    var pages = [].slice.call(sheetEl.querySelectorAll('.pg'));
    var i = 0;
    function step() {
      if (i >= pages.length) return Promise.resolve(doc);
      var node = pages[i];
      if (i > 0) doc.addPage('a4', 'landscape');
      var work;
      if (node.classList.contains('pg-slide')) {
        work = imageBytes(node.querySelector('img').src).then(function (bytes) {
          doc.addImage(bytes, 'JPEG', 0, 0, 297, 210);
        });
      } else {
        work = renderPage(node).then(function (data) { doc.addImage(data, 'JPEG', 0, 0, 297, 210); });
      }
      i++;
      return work.then(step);
    }
    return step();
  }

  function toast(msg, bad) {
    var el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    el.className = 'toast on' + (bad ? ' bad' : '');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.className = 'toast'; }, 6000);
  }

  function downloadOffer() {
    if (!DATA.verified || PDF_BUSY) return;
    var u = unit();
    if (!u || u.block) return;
    PDF_BUSY = true;
    var back = S.view;
    S.view = 'sheet';
    render();
    var btn = document.querySelector('[data-act="print"]');
    if (btn) { btn.disabled = true; btn.textContent = t('preparing'); }
    sheetEl.style.transform = 'none';
    var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    Promise.all([waitImages(), fonts]).then(buildOfferPdf).then(function (doc) {
      var name = 'Sage ' + u.code + '.pdf';
      doc.save(name);
      toast(t('pdfSaved', { f: name }));
    }).catch(function (err) {
      toast(t('pdfFail'), true);
      if (window.console) console.error(err);
    }).then(function () {
      PDF_BUSY = false;
      sheetEl.style.transform = '';
      S.view = back;
      render();
    });
  }

  /* ---------------- render ---------------- */

  function render() {
    document.documentElement.lang = S.lang;
    document.body.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    if (DATA.loaded && !DATA.verified && S.view === 'sheet') S.view = S.code && unit() ? 'unit' : 'list';
    var cur = S.code ? unit() : null;
    if (S.view === 'sheet' && cur && cur.block) S.view = 'unit';
    if (S.view === 'sheet' && S.code) {
      app.innerHTML = '<div class="wrap offer-toolbar">' +
        '<div style="display:flex;gap:8px;align-items:center">' +
        '<button type="button" class="btn btn-ghost" style="width:auto;padding:0 16px;flex:none" data-act="sheet-back">' + esc(t('back')) + '</button>' +
        '<button type="button" class="btn btn-primary" style="height:44px" data-act="print">' + esc(t('printSave')) + '</button>' +
        '</div></div>';
      showSheet();
      return;
    }
    sheetWrap.classList.remove('on');
    app.innerHTML = S.view === 'unit' ? unitHTML() : listHTML();
  }

  function refreshResults() {
    var el = document.getElementById('results');
    if (el) el.innerHTML = resultsHTML();
    var c = document.getElementById('result-count');
    if (c) c.innerHTML = countText(filtered().length);
  }

  /* ---------------- events ---------------- */

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.dataset.act, val = el.dataset.val;
    if (act === 'lang') { S.lang = val; render(); }
    else if (act === 'area') { S.area = val; S.limit = 30; if (S.type !== 'all' && !typesIn(val).some(function (p) { return p[0] === S.type; })) S.type = 'all'; keepSizeValid(); render(); }
    else if (act === 'type') { S.type = val; S.limit = 30; keepSizeValid(); render(); }
    else if (act === 'more') { S.limit += 30; refreshResults(); }
    else if (act === 'open') { S.code = val; S.view = 'unit'; render(); window.scrollTo(0, 0); }
    else if (act === 'back') { S.view = 'list'; render(); window.scrollTo(0, 0); }
    else if (act === 'plan') { S.plan = val; render(); }
    else if (act === 'download') { downloadOffer(); }
    else if (act === 'sheet') { if (!DATA.verified) return; S.view = 'sheet'; render(); window.scrollTo(0, 0); waitImages().then(function () { setTimeout(function () { window.print(); }, 120); }); }
    else if (act === 'sheet-view') { if (!DATA.verified) return; S.view = 'sheet'; render(); window.scrollTo(0, 0); }
    else if (act === 'sheet-back') { S.view = 'unit'; render(); window.scrollTo(0, 0); }
    else if (act === 'print') { if (!DATA.verified) return; waitImages().then(function () { window.print(); }); }
    else if (act === 'reload') { load().then(render); }
  });

  app.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'q') { S.q = e.target.value; S.limit = 30; refreshResults(); }
  });

  app.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'size') { S.size = e.target.value; S.limit = 30; render(); }
  });

  window.addEventListener('resize', function () { if (S.view === 'sheet') fitSheet(); });

  /* deep links: #unit=L10-C13&plan=12&lang=ar&sheet=1 (or &print=1 to open the print dialog) */
  function fromHash() {
    var h = location.hash.replace(/^#/, '');
    if (!h) return;
    var q = {};
    h.split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
    if (q.lang === 'ar' || q.lang === 'en') S.lang = q.lang;
    if (q.plan) S.plan = q.plan;
    if (q.q) S.q = q.q;
    if (q.unit) { S.code = q.unit.toUpperCase(); S.view = (q.print || q.sheet) ? 'sheet' : 'unit'; }
  }

  /* ---------------- boot ---------------- */

  fromHash();
  render();
  load().then(function () {
    if (S.code && !unit()) { S.code = null; S.view = 'list'; }
    render();
    if (S.view === 'sheet' && DATA.verified && /print=1/.test(location.hash)) {
      waitImages().then(function () { setTimeout(function () { window.print(); }, 200); });
    }
  });
})();
