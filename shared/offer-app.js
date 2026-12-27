/* Squares Developments — project offer tool (shared engine)
   Used by /remeny/ and /west-view/. Each page supplies window.PROJECT (project.js)
   and window.PROJECT_SNAPSHOT (data.js). Prices are read live from the project's tab
   of the availability sheet; the snapshot is only a fallback and is never offered
   to a client as if it were live. */
(function () {
  'use strict';

  var P = window.PROJECT || {};
  var SNAP = window.PROJECT_SNAPSHOT || { cols: [], rows: [] };
  var SHEET_ID = P.sheetId;
  var TAB = P.tab;
  /* The tab is read through its own gid, not by name: gviz by sheet name answers with a
     filtered subset of the tab (it once returned 9 rows out of 244), so the page showed a
     fraction of the stock. The CSV export endpoint by gid returns the tab as it is. */
  var GID = P.gid;
  /* Units the developer released after the tab last changed (remeny/extra-units.js).
     They are merged in after the live read, and a code the sheet already carries wins,
     so a unit added to the sheet later is never listed twice. */
  var EXTRA = window.PROJECT_EXTRA || null;

  /* column labels (lower case) -> unit fields */
  var ALIASES = {
    code: ['unit code'],
    type: ['type'],
    activity: ['activity'],
    floor: ['floor'],
    gsa: ['gsa area'],
    garden: ['garden/open area'],
    pm2: ['price/m2'],
    outdoor: ['outdoor price'],
    price: ['unit price', 'price'],
    maintenance: ['maintenance'],
    status: ['unit status'],
    share: ['operation type']
  };

  var T = {
    en: {
      eyebrow: 'Squares Developments',
      h1: 'Availability & prices',
      lead: 'Live from the {p} availability sheet. Search a code, or filter by type, floor or area.',
      step0: 'Search by code', step1: '{t}', step2: 'Floor', step3: 'Area (m²)',
      all: 'All', allSizes: 'All areas', sizeOption: '{a} m²',
      searchPh: 'Search unit code — e.g. {c}',
      units: '{n} units', oneUnit: '1 unit',
      empty: 'No available units match. Try another filter.',
      noStock: 'The live sheet shows no available units right now.',
      showMore: 'Show {n} more units',
      price: 'Total price', priceM2: 'Price / m²', maintenance: 'Maintenance', outdoor: 'Outdoor area price',
      gsa: 'GSA area', garden: 'Garden / open area', gardenShort: 'Garden', floor: 'Floor', type: 'Type', activity: 'Activity',
      unitNo: 'Unit number', share: 'Operation', shared: 'Shared',
      facts: 'Unit details', priceCard: 'Price',
      noPlans: 'Installment plans for this project are not in the availability sheet yet.',
      planDetails: 'Payment plans', downPayment: 'Down payment', remaining: 'Remaining',
      quarterly: 'Quarterly installment', installments: 'Installments',
      term: 'Term', planYears: '{n} years', downPct: '{p}% down',
      downloadPdf: 'Download PDF', print: 'Print', clientSheet: 'Client sheet',
      back: 'Back', retry: 'Refresh',
      live: 'Live from the availability sheet', offline: 'Historical copy — sheet data from {d}',
      historical: 'HISTORICAL',
      notVerified: 'Not verified against the live sheet. Offers and PDFs stay locked until the sheet reads again.',
      exportLocked: 'Export is locked while the sheet cannot be read, so a historical copy cannot go out as an offer. Tap Refresh.',
      checked: 'checked {t}',
      preparing: 'Preparing PDF…', pdfSaved: 'Saved {f}', pdfFail: 'Could not build the PDF here. Use Print instead.',
      sheetTitle: 'Price Offer', sheetPrepared: 'Prepared {d}', priceAsOf: 'Prices read {d} at {t}',
      note: 'All amounts in Egyptian Pounds (EGP). Prices are read from the live availability sheet and are subject to unit availability and management approval.',
      clientName: 'Client name', signature: 'Signature', dateLabel: 'Date', egp: 'EGP',
      close: 'Squares Developments', unitPage: 'Unit location & plan', planRef: 'Floor plan · {f}',
      mapCaption: 'Project location', mapOverview: 'Project location',
      area: 'Area', asOf: 'Availability as of {d}'
    },
    ar: {
      eyebrow: 'سكويرز للتطوير العقاري',
      h1: 'الوحدات المتاحة والأسعار',
      lead: 'مباشر من شيت توافر {p}. ابحث بالكود أو فلتر بالنوع أو الدور أو المساحة.',
      step0: 'البحث بالكود', step1: '{t}', step2: 'الدور', step3: 'المساحة (م²)',
      all: 'الكل', allSizes: 'كل المساحات', sizeOption: '{a} م²',
      searchPh: 'ابحث بكود الوحدة — مثال {c}',
      units: '{n} وحدة', oneUnit: 'وحدة واحدة',
      empty: 'لا توجد وحدات متاحة مطابقة. جرّب فلتر آخر.',
      noStock: 'الشيت المباشر مالوش وحدات متاحة دلوقتي.',
      showMore: 'عرض {n} وحدة أخرى',
      price: 'إجمالي السعر', priceM2: 'سعر المتر', maintenance: 'الصيانة', outdoor: 'سعر المساحة الخارجية',
      gsa: 'مساحة الوحدة', garden: 'الحديقة / المساحة المفتوحة', gardenShort: 'حديقة', floor: 'الدور', type: 'النوع', activity: 'النشاط',
      unitNo: 'رقم الوحدة', share: 'نوع التعامل', shared: 'مشتركة',
      facts: 'تفاصيل الوحدة', priceCard: 'السعر',
      noPlans: 'خطط السداد للمشروع دا لسه مش موجودة في شيت التوافر.',
      planDetails: 'خطط السداد', downPayment: 'الدفعة المقدمة', remaining: 'المتبقي',
      quarterly: 'القسط الربع سنوي', installments: 'عدد الأقساط',
      term: 'المدة', planYears: '{n} سنوات', downPct: 'مقدم {p}%',
      downloadPdf: 'تحميل PDF', print: 'طباعة', clientSheet: 'ورقة العميل',
      back: 'رجوع', retry: 'تحديث',
      live: 'مباشر من شيت التوافر', offline: 'نسخة تاريخية — بيانات الشيت بتاريخ {d}',
      historical: 'تاريخية',
      notVerified: 'غير متحقق منها على الشيت المباشر. تصدير الأوفرات وملفات PDF مقفول لحد ما الشيت يقرأ تاني.',
      exportLocked: 'التصدير مقفول طالما الشيت مش مقروء، عشان النسخة التاريخية متطلعش أوفر. اضغط تحديث.',
      checked: 'آخر تحديث {t}',
      preparing: 'جاري تجهيز الـ PDF…', pdfSaved: 'تم حفظ {f}', pdfFail: 'تعذر تجهيز الـ PDF. استخدم طباعة.',
      sheetTitle: 'عرض سعر', sheetPrepared: 'بتاريخ {d}', priceAsOf: 'الأسعار مقروءة {d} الساعة {t}',
      note: 'جميع المبالغ بالجنيه المصري. الأسعار مقروءة من شيت التوافر المباشر وتخضع لتوافر الوحدة وموافقة الإدارة.',
      clientName: 'اسم العميل', signature: 'التوقيع', dateLabel: 'التاريخ', egp: 'ج.م',
      close: 'سكويرز للتطوير', unitPage: 'موقع الوحدة والمخطط', planRef: 'مخطط الدور · {f}',
      mapCaption: 'موقع المشروع', mapOverview: 'موقع المشروع',
      area: 'المساحة', asOf: 'بيانات التوافر بتاريخ {d}'
    }
  };

  var S = { lang: 'en', primary: 'all', special: false, floor: 'all', size: 'all', q: '', code: null, view: 'list', limit: 30 };
  var DATA = { units: [], live: false, at: null, verified: false, loaded: false, empty: false, reason: null };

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
  function num(n) { return n === null || n === undefined || n === '' || isNaN(n) ? '—' : nf.format(Math.round(n)); }
  function money(n) { return n === null || n === undefined || isNaN(n) ? '—' : (S.lang === 'ar' ? 'ج.م ' : 'EGP ') + num(n); }
  /* Areas are not rounded: a 47.25 m² unit must not read 47 m² on a client sheet. */
  var nfA = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  function numA(n) { return n === null || n === undefined || isNaN(n) ? '—' : nfA.format(n); }
  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function dstr(d) { try { return d.toLocaleDateString(S.lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d.toDateString(); } }
  function tstr(d) { try { return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function num2(v) {
    if (v === null || v === undefined) return null;
    var s = String(v).replace(/[\s,\u00a0]/g, '');
    if (s === '' || s === '-') return null;
    var n = Number(s);
    if (isNaN(n)) {
      s = s.replace(/[^0-9.\-]/g, '');
      if (s === '' || s === '-' || s === '.') return null;
      n = Number(s);
    }
    return isNaN(n) ? null : n;
  }
  function normCode(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function isShare(u) { return /share/i.test(String(u.share || '')) || / A$/i.test(String(u.code || '')); }

  /* ---------------- data ---------------- */

  function indexOfLabel(cols, aliases) {
    for (var a = 0; a < aliases.length; a++) {
      for (var i = 0; i < cols.length; i++) {
        if (String(cols[i] || '').trim().toLowerCase() === aliases[a]) return i;
      }
    }
    return -1;
  }

  function buildIndex(cols) {
    var idx = {};
    Object.keys(ALIASES).forEach(function (k) { idx[k] = indexOfLabel(cols, ALIASES[k]); });
    return idx;
  }

  function toUnit(row, idx) {
    var u = {};
    Object.keys(ALIASES).forEach(function (k) {
      var i = idx[k];
      var v = i === -1 ? null : row[i];
      if (v === '' || v === undefined) v = null;
      u[k] = v;
    });
    if (!u.code) return null;
    ['gsa', 'garden', 'pm2', 'outdoor', 'price', 'maintenance'].forEach(function (k) {
      u[k] = num2(u[k]);
    });
    u.code = String(u.code).trim();
    u.floor = u.floor === null ? '' : String(u.floor).trim();
    u.type = u.type === null ? '' : String(u.type).trim();
    u.activity = u.activity === null ? '' : String(u.activity).trim();
    return u;
  }

  /* ---------------- csv (the live read) ---------------- */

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

  /* The tab has a title block above the header, so the header row is found rather than
     assumed, and every column is checked before a single price is read. */
  function unitsFromCSV(text) {
    var rows = parseCSV(text);
    if (!rows.length) throw new Error('empty answer');
    var head = -1, i;
    for (i = 0; i < Math.min(rows.length, 10); i++) {
      var low = rows[i].map(function (c) { return String(c || '').trim().toLowerCase(); });
      if (low.indexOf('unit code') !== -1) { head = i; break; }
    }
    if (head === -1) throw new Error('unexpected sheet layout');
    var cols = rows[head];
    if (!looksLikeSheet(cols)) throw new Error('unexpected sheet layout');
    var idx = buildIndex(cols);
    if (idx.status === -1) throw new Error('no status column');
    if (idx.code === -1) throw new Error('no unit code column');
    var out = [];
    for (var j = head + 1; j < rows.length; j++) {
      var cells = rows[j];
      if (!cells || !cells.length) continue;
      var status = String(cells[idx.status] === undefined ? '' : cells[idx.status]).trim().toLowerCase();
      if (status !== 'available') continue;
      var u = toUnit(cells, idx);
      if (u) out.push(u);
    }
    return out;
  }

  function rowsToUnits(cols, rows) {
    var idx = buildIndex(cols);
    var out = [];
    rows.forEach(function (row) {
      var status = idx.status === -1 ? 'available' : String(row[idx.status] === null || row[idx.status] === undefined ? '' : row[idx.status]).trim().toLowerCase();
      if (status !== 'available') return;
      var u = toUnit(row, idx);
      if (u) out.push(u);
    });
    return out;
  }

  /* ---------------- units released outside the sheet ---------------- */

  function extrasUnits() {
    if (!EXTRA || !EXTRA.cols || !EXTRA.rows) return [];
    return rowsToUnits(EXTRA.cols, EXTRA.rows).map(function (u) { u.extra = true; return u; });
  }

  function mergeExtras(units) {
    var have = {};
    units.forEach(function (u) { have[normCode(u.code)] = true; });
    extrasUnits().forEach(function (u) { if (!have[normCode(u.code)]) { have[normCode(u.code)] = true; units.push(u); } });
    return units;
  }

  /* Every unit on a project that carries plans gets all of them. A project without
     window.PROJECT_EXTRA (West View) keeps its single price card. */
  function plansFor(u) {
    if (!u || u.price === null || u.price === undefined) return null;
    if (EXTRA && EXTRA.plans && EXTRA.plans.length) return EXTRA.plans;
    /* no plan rows in the sheet, but the project has a stated rule: show that one plan */
    var r = P.plan || null;
    if (!r) return null;
    var ground = /^ground/i.test(String(u.floor || ''));
    return [{ years: r.years || 10, dp: ground ? r.groundPct : r.otherPct }];
  }

  /* Same convention as the Sage Lakes page: the down payment is a percentage of the
     total, the balance is split over four installments a year, rounded to the pound. */
  function planMath(u, plan) {
    if (!u || !plan || u.price === null || u.price === undefined) return null;
    var total = Number(u.price);
    var dp = Math.round(total * plan.dp);
    var quarters = plan.years * 4;
    return {
      total: total, dp: dp, remaining: total - dp, quarters: quarters,
      quarterly: Math.round((total - dp) / quarters), dpPct: Math.round(plan.dp * 100), years: plan.years
    };
  }

  function planCounts(u, plans) {
    var n = plans.map(function (p) { return planMath(u, p); }).filter(Boolean).map(function (m) { return m.quarters; });
    if (!n.length) return '';
    return Math.min.apply(null, n) === Math.max.apply(null, n) ? String(n[0]) : Math.min.apply(null, n) + '–' + Math.max.apply(null, n);
  }

  function extraSourceText() {
    var s = EXTRA && EXTRA.source;
    if (!s) return '';
    return s[S.lang] || s.en || '';
  }

  function looksLikeSheet(cols) {
    var l = cols.map(function (c) { return String(c || '').trim().toLowerCase(); });
    return l.indexOf('unit code') !== -1 && l.indexOf('gsa area') !== -1 && l.indexOf('unit status') !== -1 && (l.indexOf('price') !== -1 || l.indexOf('unit price') !== -1);
  }

  function sortUnits(list) {
    var order = (P.floorOrder || []);
    return list.sort(function (a, b) {
      var d = order.indexOf(a.floor) - order.indexOf(b.floor);
      if (d) return d;
      d = String(a.code).localeCompare(String(b.code), undefined, { numeric: true });
      return d;
    });
  }

  function load() {
    var url = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/export?format=csv&gid=' + GID + '&t=' + Date.now();
    return fetch(url, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (txt) {
        if (/^\s*</.test(txt)) throw new Error('the sheet answered with a web page');
        var units = mergeExtras(unitsFromCSV(txt));
        DATA = { units: sortUnits(units), live: true, at: new Date(), verified: true, loaded: true, empty: units.length === 0, reason: null };
      })
      .catch(function (err) {
        DATA = {
          units: sortUnits(mergeExtras(rowsToUnits(SNAP.cols || [], SNAP.rows || []))), live: false,
          at: SNAP.asOf ? new Date(SNAP.asOf) : null,
          verified: false, loaded: true, empty: false, reason: String((err && err.message) || err || 'read failed')
        };
      });
  }

  function unit() {
    if (!S.code) return null;
    return DATA.units.filter(function (u) { return normCode(u.code) === normCode(S.code); })[0] || null;
  }

  function primaryOf(u) { return P.primary === 'activity' ? (u.activity || '—') : (u.type || '—'); }

  function primaries() {
    var seen = {}, out = [];
    DATA.units.forEach(function (u) {
      var k = primaryOf(u);
      if (!seen[k]) { seen[k] = 0; }
      seen[k]++;
    });
    Object.keys(seen).forEach(function (k) { out.push([k, seen[k]]); });
    var order = P.primaryOrder || [];
    return out.sort(function (a, b) {
      var d = (order.indexOf(a[0]) === -1 ? 99 : order.indexOf(a[0])) - (order.indexOf(b[0]) === -1 ? 99 : order.indexOf(b[0]));
      return d || a[0].localeCompare(b[0]);
    });
  }

  function floors() {
    var seen = {}, out = [];
    DATA.units.forEach(function (u) { if (!seen[u.floor]) { seen[u.floor] = 0; } seen[u.floor]++; });
    Object.keys(seen).forEach(function (k) { out.push([k, seen[k]]); });
    var order = P.floorOrder || [];
    return out.sort(function (a, b) {
      var d = (order.indexOf(a[0]) === -1 ? 99 : order.indexOf(a[0])) - (order.indexOf(b[0]) === -1 ? 99 : order.indexOf(b[0]));
      return d || a[0].localeCompare(b[0]);
    });
  }

  function sizesIn() {
    var seen = {}, out = [];
    DATA.units.forEach(function (u) {
      if (S.primary !== 'all' && primaryOf(u) !== S.primary) return;
      if (S.special && !isShare(u)) return;
      if (S.floor !== 'all' && u.floor !== S.floor) return;
      if (u.gsa === null) return;
      if (!seen[u.gsa]) { seen[u.gsa] = 0; }
      seen[u.gsa]++;
    });
    Object.keys(seen).forEach(function (k) { out.push([Number(k), seen[k]]); });
    return out.sort(function (a, b) { return a[0] - b[0]; });
  }

  function filtered() {
    var qc = normCode(S.q);
    if (qc) return DATA.units.filter(function (u) { return normCode(u.code).indexOf(qc) !== -1; });
    return DATA.units.filter(function (u) {
      if (S.primary !== 'all' && primaryOf(u) !== S.primary) return false;
      if (S.special && !isShare(u)) return false;
      if (S.floor !== 'all' && u.floor !== S.floor) return false;
      if (S.size !== 'all' && Number(u.gsa) !== Number(S.size)) return false;
      return true;
    });
  }

  function keepSizeValid() {
    if (S.size === 'all') return;
    var ok = sizesIn().some(function (p) { return String(p[0]) === String(S.size); });
    if (!ok) S.size = 'all';
  }

  /* ---------------- views ---------------- */

  function headerHTML() {
    return '<div class="topbar"><div class="topbar-in">' +
      '<a class="brand-link" href="../"><span class="brand-mark">' + esc(P.name) + '</span></a>' +
      '<div class="brand-meta"><div class="brand-name">' + esc(P.fullName || P.name) + '</div><div class="brand-sub">' + esc(P.sub || '') + '</div></div>' +
      '<div class="lang">' +
      '<button type="button" data-act="lang" data-val="en" class="' + (S.lang === 'en' ? 'on' : '') + '">EN</button>' +
      '<button type="button" data-act="lang" data-val="ar" class="' + (S.lang === 'ar' ? 'on' : '') + '">ع</button>' +
      '</div></div></div>';
  }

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

  function listHTML() {
    var ps = primaries();
    var fs = floors();
    var n = filtered().length;
    var html = headerHTML();
    html += '<div class="wrap">';
    html += '<div class="intro"><div class="eyebrow">' + esc(t('eyebrow')) + '</div>' +
      '<h1>' + esc(t('h1')) + '</h1>' +
      '<p>' + esc(t('lead', { p: P.name })) + '</p></div>';
    html += histBannerHTML();

    html += '<div class="section"><div class="section-head"><span class="step">01</span><h2>' + esc(t('step0')) + '</h2></div>' +
      '<div class="search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input id="q" type="search" inputmode="search" autocomplete="off" placeholder="' + esc(t('searchPh', { c: P.exampleCode || 'RG-C-GR40-S41' })) + '" value="' + esc(S.q) + '"></div></div>';

    html += '<div class="section"><div class="section-head"><span class="step">02</span><h2>' + esc(t('step1', { t: P.primaryLabel || 'Type' })) + '</h2></div><div class="chips" id="primary-chips">';
    html += '<button type="button" class="chip' + (S.primary === 'all' && !S.special ? ' on' : '') + '" data-act="primary" data-val="all">' + esc(t('all')) + '<span class="n">' + num(DATA.units.length) + '</span></button>';
    ps.forEach(function (p) {
      html += '<button type="button" class="chip' + (S.primary === p[0] && !S.special ? ' on' : '') + '" data-act="primary" data-val="' + esc(p[0]) + '">' + esc(p[0]) + '<span class="n">' + p[1] + '</span></button>';
    });
    if (P.special) {
      var sc = DATA.units.filter(isShare).length;
      html += '<button type="button" class="chip gold' + (S.special ? ' on' : '') + '" data-act="special">' + esc(P.special) + '<span class="n">' + sc + '</span></button>';
    }
    html += '</div></div>';

    html += '<div class="section"><div class="section-head"><span class="step">03</span><h2>' + esc(t('step2')) + '</h2></div><div class="chips" id="floor-chips">';
    html += '<button type="button" class="chip' + (S.floor === 'all' ? ' on' : '') + '" data-act="floor" data-val="all">' + esc(t('all')) + '</button>';
    fs.forEach(function (f) {
      html += '<button type="button" class="chip' + (S.floor === f[0] ? ' on' : '') + '" data-act="floor" data-val="' + esc(f[0]) + '">' + esc(f[0]) + '<span class="n">' + f[1] + '</span></button>';
    });
    html += '</div></div>';

    html += '<div class="section"><div class="section-head"><span class="step">04</span><h2>' + esc(t('step3')) + '</h2></div>' +
      '<div class="sizes"><select id="size" aria-label="' + esc(t('step3')) + '">' +
      '<option value="all"' + (S.size === 'all' ? ' selected' : '') + '>' + esc(t('allSizes')) + ' · ' + num(sizesIn().reduce(function (a, p) { return a + p[1]; }, 0)) + '</option>' +
      sizesIn().map(function (p) {
        return '<option value="' + esc(p[0]) + '"' + (String(S.size) === String(p[0]) ? ' selected' : '') + '>' + esc(t('sizeOption', { a: numA(p[0]) })) + ' · ' + p[1] + '</option>';
      }).join('') +
      '</select></div></div>';

    html += '<div class="section"><div class="section-head"><h2 id="result-count" style="font-size:15px">' + (n === 1 ? esc(t('oneUnit')) : esc(t('units', { n: num(n) }))) + '</h2></div><div class="list" id="results">' + resultsHTML() + '</div></div>';
    html += statusHTML();
    html += '</div>';
    return html;
  }

  function resultsHTML() {
    var all = filtered();
    if (!all.length) {
      if (DATA.live && DATA.empty) return '<div class="empty">' + esc(t('noStock')) + '</div>';
      return '<div class="empty">' + esc(t('empty')) + '</div>';
    }
    var list = all.slice(0, S.limit);
    var more = all.length > list.length
      ? '<button type="button" class="btn btn-ghost" data-act="more">' + esc(t('showMore', { n: num(all.length - list.length) })) + '</button>'
      : '';
    return list.map(function (u) {
      var tags = '';
      if (u.garden) tags += '<span class="tag g">' + esc(t('gardenShort')) + ' ' + numA(u.garden) + ' m²</span>';
      if (u.gsa) tags += '<span class="tag">' + numA(u.gsa) + ' m²</span>';
      if (isShare(u)) tags += '<span class="tag s">' + esc(t('shared')) + '</span>';
      tags += '<span class="tag d">' + esc(u.floor) + '</span>';
      return '<button type="button" class="unit" data-act="open" data-val="' + esc(u.code) + '">' +
        '<div><div class="unit-code">' + esc(u.code) + '</div>' +
        '<div class="unit-meta">' + esc(primaryOf(u)) + (P.primary === 'activity' && u.type ? ' · ' + esc(u.type) : '') + '</div></div>' +
        '<div class="unit-price">' + num(u.price) + '<small>' + esc(t('egp')) + '</small></div>' +
        '<div class="unit-tags">' + tags + '</div></button>';
    }).join('') + more;
  }

  function fact(k, v) { return '<div class="fact"><div class="k">' + esc(k) + '</div><div class="v">' + v + '</div></div>'; }

  function unitHTML() {
    var u = unit();
    if (!u) return listHTML();
    var html = headerHTML();
    html += '<div class="wrap">';
    html += histBannerHTML();
    html += '<button type="button" class="back" data-act="back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>' + esc(t('back')) + '</button>';
    html += '<div class="detail-head"><div class="code">' + esc(u.code) + '</div><div class="sub">' + esc(primaryOf(u)) + (P.primary === 'activity' && u.type ? ' · ' + esc(u.type) : '') + ' · ' + esc(u.floor) + '</div></div>';
    html += '<div class="facts">' +
      fact(t('type'), esc(P.primary === 'activity' ? (u.activity || '—') : (u.type || '—'))) +
      fact(t('floor'), esc(u.floor || '—')) +
      fact(t('gsa'), u.gsa ? numA(u.gsa) + ' m²' : '—') +
      fact(t('garden'), u.garden ? numA(u.garden) + ' m²' : '—') +
      fact(t('priceM2'), u.pm2 ? num(u.pm2) : '—') +
      fact(t('outdoor'), u.outdoor ? num(u.outdoor) : '—') +
      '</div>';
    var plans = plansFor(u);
    html += '<div class="section"><div class="section-head"><h2>' + esc(t(plans ? 'planDetails' : 'priceCard')) + '</h2></div>';
    if (plans) {
      html += '<div class="plans">';
      plans.forEach(function (p) {
        var m = planMath(u, p);
        if (!m) return;
        html += '<div class="plan"><div class="plan-top"><span class="plan-name">' + esc(t('planYears', { n: p.years })) + '</span>' +
          '<span class="plan-dp">' + esc(t('downPct', { p: m.dpPct })) + '</span></div>' +
          '<div class="plan-rows">' +
          '<div class="prow big"><span class="k">' + esc(t('price')) + '</span><span class="v">' + money(m.total) + '</span></div>' +
          '<div class="prow"><span class="k">' + esc(t('downPayment')) + '</span><span class="v">' + money(m.dp) + '</span></div>' +
          '<div class="prow"><span class="k">' + esc(t('remaining')) + '</span><span class="v">' + money(m.remaining) + '</span></div>' +
          '<div class="prow"><span class="k">' + esc(t('quarterly')) + ' × ' + m.quarters + '</span><span class="v">' + money(m.quarterly) + '</span></div>' +
          '</div></div>';
      });
      html += '</div>';
      if (extraSourceText()) html += '<div class="lock-note">' + esc(extraSourceText()) + '</div>';
    } else {
      html += '<div class="plans">' +
        '<div class="plan on"><div class="plan-top"><span class="plan-name">' + esc(t('price')) + '</span><span class="plan-radio"></span></div>' +
        '<div class="plan-rows">' +
        '<div class="prow big"><span class="k">' + esc(t('price')) + '</span><span class="v">' + money(u.price) + '</span></div>' +
        '<div class="prow"><span class="k">' + esc(t('maintenance')) + '</span><span class="v">' + money(u.maintenance) + '</span></div>' +
        '<div class="prow"><span class="k">' + esc(t('priceM2')) + '</span><span class="v">' + (u.pm2 ? num(u.pm2) : '—') + '</span></div>' +
        '</div></div></div>' +
        '<div class="lock-note">' + esc(t('noPlans')) + '</div>';
    }
    html += '</div>';
    var locked = !DATA.verified;
    var dis = locked ? ' disabled aria-disabled="true"' : '';
    html += '<div class="actions">' +
      '<button type="button" class="btn btn-primary" data-act="download"' + dis + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 12v6"/><path d="M9 15l3 3 3-3"/></svg>' + esc(t('downloadPdf')) + '</button>' +
      '<div class="actions-row">' +
      '<button type="button" class="btn btn-ghost" data-act="sheet"' + dis + '>' + esc(t('print')) + '</button>' +
      '<button type="button" class="btn btn-ghost" data-act="sheet-view"' + dis + '>' + esc(t('clientSheet')) + '</button>' +
      '</div></div>' +
      (locked ? '<div class="lock-note">' + esc(t('exportLocked')) + '</div>' : '');
    html += statusHTML();
    html += '</div>';
    return html;
  }

  /* ---------------- offer document ---------------- */

  function priceStamp() {
    if (!DATA.at) return '';
    return t('priceAsOf', { d: dstr(DATA.at), t: tstr(DATA.at) });
  }

  function planFor(u) {
    var m = P.floorPlans || {};
    var key = u.floor;
    return m[key] || null;
  }

  function pricePageHTML(u) {
    var now = new Date();
    var plans = plansFor(u);
    var h = '<section class="pg pg-cover">';
    h += '<div class="cover-top"><div class="cover-brand-left"><div class="p1">' + esc(t('eyebrow')) + '</div><div class="p2">' + esc(P.fullName || P.name) + '</div></div>' +
      '<div class="cover-brand"><div class="p1">' + esc(P.sub || '') + '</div></div></div>';
    h += '<div class="cover-title">' + esc(t('sheetTitle')) + '</div>';
    h += '<div class="cover-sub">' + esc(t('sheetPrepared', { d: dstr(now) })) + ' · ' + esc(priceStamp()) + '</div>';

    h += '<div class="sum-strip">';
    h += '<div class="sum hi"><div class="k">' + esc(t('price')) + '</div><div class="v">' + num(u.price) + '</div><div class="c">' + esc(t('egp')) + '</div></div>';
    h += '<div class="sum"><div class="k">' + esc(t('priceM2')) + '</div><div class="v">' + num(u.pm2) + '</div><div class="c">' + esc(t('egp')) + '</div></div>';
    if (u.maintenance !== null && u.maintenance !== undefined) {
      h += '<div class="sum"><div class="k">' + esc(t('maintenance')) + '</div><div class="v">' + num(u.maintenance) + '</div><div class="c">' + esc(t('egp')) + '</div></div>';
    } else if (plans) {
      h += '<div class="sum"><div class="k">' + esc(t('installments')) + '</div><div class="v" dir="ltr">' + esc(planCounts(u, plans)) + '</div><div class="c"></div></div>';
    } else {
      h += '<div class="sum"><div class="k">' + esc(t('maintenance')) + '</div><div class="v">' + num(u.maintenance) + '</div><div class="c">' + esc(t('egp')) + '</div></div>';
    }
    h += '<div class="sum"><div class="k">' + esc(t('gsa')) + '</div><div class="v">' + numA(u.gsa) + '</div><div class="c">m²</div></div>';
    h += '</div>';

    var gsaCell = u.gsa ? '<span dir="ltr">' + numA(u.gsa) + ' m²</span>' : '—';
    var rows = [
      [t('unitNo') === 'Unit number' ? 'Unit code' : 'كود الوحدة', esc(u.code), t('type'), esc(P.primary === 'activity' ? (u.activity || '—') : (u.type || '—'))],
      [t('floor'), esc(u.floor || '—'), t('priceM2'), u.pm2 ? '<span dir="ltr">' + num(u.pm2) + '</span>' : '—']
    ];
    if (u.garden !== null && u.garden !== undefined) {
      rows.push([t('gsa'), gsaCell, t('garden'), '<span dir="ltr">' + numA(u.garden) + ' m²</span>']);
    } else if (plans) {
      rows.push([t('gsa'), gsaCell, t('installments'), '<span dir="ltr">' + esc(planCounts(u, plans)) + '</span>']);
    } else {
      rows.push([t('gsa'), gsaCell, t('garden'), '—']);
    }
    if ((u.outdoor !== null && u.outdoor !== undefined) || (u.maintenance !== null && u.maintenance !== undefined)) {
      rows.push([t('outdoor'), u.outdoor !== null && u.outdoor !== undefined ? '<span dir="ltr">' + num(u.outdoor) + '</span>' : '—',
        t('maintenance'), u.maintenance !== null && u.maintenance !== undefined ? '<span dir="ltr">' + num(u.maintenance) + '</span>' : '—']);
    }

    h += '<div class="cover-body">';
    h += '<div class="cover-col-l"><h3>' + esc(t('facts')) + '</h3><table class="sheet-facts">' +
      rows.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + r[1] + '</td><th>' + esc(r[2]) + '</th><td>' + r[3] + '</td></tr>'; }).join('') +
      '</table></div>';
    h += '<div class="cover-col-r"><h3>' + esc(t(plans ? 'planDetails' : 'priceCard')) + '</h3>';
    if (plans) {
      h += '<table class="plans-table"><thead><tr><th>' + esc(t('term')) + '</th><th>' + esc(t('downPayment')) + '</th>' +
        '<th>' + esc(t('quarterly')) + '</th><th>' + esc(t('installments')) + '</th></tr></thead><tbody>' +
        plans.map(function (p) {
          var m = planMath(u, p);
          if (!m) return '';
          return '<tr><td>' + esc(t('planYears', { n: p.years })) + '<br><span dir="ltr">' + m.dpPct + '%</span></td>' +
            '<td>' + num(m.dp) + '</td><td>' + num(m.quarterly) + '</td><td>' + m.quarters + '</td></tr>';
        }).join('') +
        '</tbody></table>';
    } else {
      h += '<table class="plans-table"><tbody>' +
        '<tr class="total"><th>' + esc(t('price')) + '</th><td class="on">' + money(u.price) + '</td></tr>' +
        '<tr><th>' + esc(t('priceM2')) + '</th><td>' + num(u.pm2) + '</td></tr>' +
        '<tr><th>' + esc(t('maintenance')) + '</th><td>' + num(u.maintenance) + '</td></tr>' +
        '<tr><th>' + esc(t('gsa')) + '</th><td>' + numA(u.gsa) + ' m²</td></tr>' +
        '<tr><th>' + esc(t('garden')) + '</th><td>' + (u.garden ? numA(u.garden) + ' m²' : '—') + '</td></tr>' +
        '</tbody></table>';
    }
    h += '<div class="cover-note">' + esc((priceStamp() ? priceStamp() + ' · ' : '') + (u.extra && extraSourceText() ? extraSourceText() + ' · ' : '') + t('note')) + '</div></div></div>';

    h += '<div class="accept"><div class="af"><div class="f"></div><div class="lab">' + esc(t('clientName')) + '</div></div>' +
      '<div class="af"><div class="f"></div><div class="lab">' + esc(t('signature')) + '</div></div>' +
      '<div class="af narrow"><div class="f"></div><div class="lab">' + esc(t('dateLabel')) + '</div></div></div>';
    h += '<div class="cover-foot"><img src="../shared/print/sq-logo-cream.png" alt=""><span>' + esc(t('close')) + '</span></div>';
    h += '</section>';
    return h;
  }

  function unitPageHTML(u) {
    var plan = planFor(u);
    var h = '<section class="pg pg-unit' + (plan ? '' : ' solo') + '">';
    h += '<div class="unit-head"><div class="unit-head-l"><div class="eyebrow">' + esc(t('eyebrow')) + '</div>' +
      '<div class="unit-title">' + esc(t('unitPage')) + ' · <span class="mono">' + esc(u.code) + '</span></div></div>' +
      '<div class="unit-head-r">' + esc(primaryOf(u)) + ' · ' + esc(u.floor) +
      (priceStamp() ? '<div class="stamp">' + esc(priceStamp()) + '</div>' : '') + '</div></div>';
    h += '<div class="unit-body' + (plan ? '' : ' solo') + '">';
    h += '<div class="map-col"><div class="map-frame"><img src="assets/location.jpg" alt=""></div>' +
      '<div class="cap">' + esc(t('mapCaption')) + '</div></div>';
    if (plan) {
      h += '<div class="plan-col"><img class="plan-img" src="' + esc(plan) + '" alt="">' +
        '<div class="cap">' + esc(t('planRef', { f: u.floor })) + '</div></div>';
    }
    var stats = '<div class="unit-stats">' +
      '<div class="s"><div class="k">' + esc(t('gsa')) + '</div><div class="v">' + (u.gsa ? '<span dir="ltr">' + numA(u.gsa) + ' m²</span>' : '—') + '</div></div>' +
      '<div class="s"><div class="k">' + esc(t('price')) + '</div><div class="v">' + money(u.price) + '</div></div>' +
      '<div class="s"><div class="k">' + esc(t('priceM2')) + '</div><div class="v">' + (u.pm2 ? num(u.pm2) : '—') + '</div></div>' +
      '<div class="s"><div class="k">' + esc(t('maintenance')) + '</div><div class="v">' + money(u.maintenance) + '</div></div>' +
      '</div>';
    if (!plan) { h += '<div class="solo-facts">' + stats + '</div>'; }
    h += '</div>';
    if (plan) h += stats;
    h += '<div class="cover-foot unit-foot"><img src="../shared/print/sq-logo-cream.png" alt=""><span>' + esc(t('close')) + '</span></div>';
    h += '</section>';
    return h;
  }

  function brandPageHTML() {
    return '<section class="pg pg-brand">' +
      '<div class="brand-mid">' +
      '<img class="sq-mark" src="../shared/print/sq-logo-cream.png" alt="Squares Developments">' +
      '<div class="brand-rule"></div>' +
      '<div class="brand-project">' + esc(P.fullName || P.name) + '</div>' +
      '<div class="brand-place">' + esc(P.sub || '') + '</div>' +
      '</div></section>';
  }

  function slidePageHTML(name) {
    return '<section class="pg pg-slide"><img src="../shared/print/s-' + name + '.jpg" alt=""></section>';
  }


  /* ---------------- brochure-style offer (West View) ----------------
     The pages Kero approved: the project's own brochure cover, the brochure pages
     worth keeping, a unit page with the unit's floor plan and its pin, and the
     price page last. Only used when project.js supplies `brochure`. */

  function planRule(u) {
    var r = P.plan || null;
    if (!r || !u || u.price === null || u.price === undefined) return null;
    var total = Number(u.price);
    var pct = /^ground/i.test(String(u.floor || '')) ? r.groundPct : r.otherPct;
    var years = r.years || 10;
    var quarters = years * 4;
    var dp = Math.round(total * pct);
    var bal = total - dp;
    /* rounded to the pound, the last instalment absorbing the difference (Sage convention) */
    var q = Math.round(bal / quarters);
    var last = bal - q * (quarters - 1);
    return { total: total, dp: dp, dpPct: Math.round(pct * 100), remaining: bal,
             years: years, quarters: quarters, quarterly: q, last: last };
  }

  /* The sheet writes some shared units with a trailing " A" ("WV-C-0320 A")
     while the pin table is keyed by the bare code, so match on a normalised
     form as well as on the exact string. */
  function pinNorm(code) {
    return String(code == null ? '' : code).trim().toUpperCase().replace(/\s+A$/, '');
  }

  function pinFor(u) {
    var t = window.PROJECT_PINS || null;
    if (!t || !u) return null;
    var p = t[u.code] || t[String(u.code).toUpperCase()] || null;
    if (!p) {
      var want = pinNorm(u.code), k;
      for (k in t) {
        if (Object.prototype.hasOwnProperty.call(t, k) && pinNorm(k) === want) { p = t[k]; break; }
      }
    }
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') return null;
    return p;
  }

  function brCoverHTML() {
    return '<section class="pg br br-cover"><img src="' + esc(P.brochure.cover) + '" alt=""></section>';
  }

  function brPageHTML(src) {
    return '<section class="pg br br-spread"><img src="' + esc(src) + '" alt=""></section>';
  }

  function brHeadHTML(kicker, right) {
    return '<div class="br-head"><img class="br-logo" src="assets/print/logo.png" alt="West View">' +
      '<div class="br-kicker">' + esc(kicker) + '<small>' + esc(right) + '</small></div></div>' +
      '<div class="br-rule"></div>';
  }

  function brFootHTML() {
    return '<div class="br-foot">West View Business Complex — New Capital<span>Squares Developments</span></div>';
  }

  function brUnitHTML(u) {
    var plan = planFor(u);
    var pin = pinFor(u);
    var h = '<section class="pg br br-unit">';
    h += brHeadHTML('Unit offer', 'West View Business Complex · New Capital');
    h += '<div class="br-map"><img src="' + esc(plan || 'assets/location.jpg') + '" alt="">';
    if (pin && plan) {
      h += '<span class="br-pin" style="left:' + (pin.x * 100).toFixed(3) + '%;top:' + (pin.y * 100).toFixed(3) + '%">' +
        '<svg viewBox="0 0 100 100"><path d="M50 100 C50 100 11 60 11 40 A39 39 0 1 1 89 40 C89 60 50 100 50 100 Z" fill="' +
        esc(P.brochure.gold) + '" stroke="#FFFFFF" stroke-width="7"/><circle cx="50" cy="40" r="13.5" fill="' +
        esc(P.brochure.bg) + '"/></svg></span>';
    }
    h += '</div>';
    h += '<div class="br-site"><img src="assets/location.jpg" alt=""></div>';
    h += '<div class="br-cap" style="left:216mm;top:99mm;">Plot on the West Axis</div>';
    h += '<div class="br-cap" style="left:14mm;top:172mm;">' + (plan ? esc(u.floor) + ' plan' : 'Project location') +
      (pin && plan ? ' — <b>unit ' + esc(u.code) + ' marked</b>' : (plan ? ' — <b>position not marked on this plan</b>' : '')) + '</div>';
    h += '<div class="br-data"><div class="br-type">' + esc(primaryOf(u)) + '</div>' +
      '<div class="br-code">' + esc(u.code) + '</div>' +
      '<div class="br-sub">' + esc(primaryOf(u)) + ' unit · ' + esc(u.floor) + '</div>';
    h += '<table class="br-facts">' +
      '<tr><td>Unit type</td><td>' + esc(primaryOf(u)) + '</td></tr>' +
      '<tr><td>Floor</td><td>' + esc(u.floor) + '</td></tr>' +
      '<tr><td>Unit area (GSA)</td><td>' + (u.gsa ? numA(u.gsa) + ' m²' : '—') + '</td></tr>' +
      '<tr><td>Price per m²</td><td>' + money(u.pm2) + '</td></tr>' +
      '<tr><td>Total unit price</td><td class="hi">' + money(u.price) + '</td></tr>' +
      '<tr><td>Maintenance</td><td>' + money(u.maintenance) + '</td></tr>' +
      '<tr><td>Status</td><td>' + esc(u.status || '—') + '</td></tr>' +
      '</table></div>';
    h += brFootHTML();
    h += '</section>';
    return h;
  }

  function brPriceHTML(u) {
    var m = planRule(u);
    var h = '<section class="pg br br-price">';
    h += brHeadHTML('Unit price', 'West View Business Complex · New Capital');
    h += '<div class="br-left"><div class="br-eyebrow">' + esc(primaryOf(u)) + ' · ' + esc(u.floor) + '</div>' +
      '<div class="br-title">Unit price</div><div class="br-code">' + esc(u.code) + '</div>' +
      '<div class="br-total"><div class="lbl">Total unit price</div><div class="amt">' + (m ? num(m.total) : '—') + '</div>' +
      '<div class="cur">Egyptian pound</div></div>' +
      '<table class="br-facts">' +
      '<tr><td>Unit area (GSA)</td><td>' + (u.gsa ? numA(u.gsa) + ' m²' : '—') + '</td></tr>' +
      '<tr><td>Price per m²</td><td>' + money(u.pm2) + '</td></tr>' +
      '<tr><td>Maintenance</td><td>' + money(u.maintenance) + '</td></tr>' +
      '<tr><td>Status</td><td>' + esc(u.status || '—') + '</td></tr>' +
      '</table></div>';
    h += '<div class="br-plan-box"><h3>Payment plan</h3>';
    if (m) {
      h += '<table class="br-plan">' +
        '<tr><td>Total price</td><td>' + money(m.total) + '</td></tr>' +
        '<tr><td>Down payment · ' + m.dpPct + '%</td><td>' + money(m.dp) + '</td></tr>' +
        '<tr><td>Remaining, over ' + m.years + ' years</td><td>' + money(m.remaining) + '</td></tr>' +
        '<tr class="last"><td>Quarterly instalment · ' + m.quarters + ' payments</td><td class="hi">' + money(m.quarterly) + '</td></tr>' +
        '</table>';
    } else {
      h += '<p class="br-none">Price not available for this unit.</p>';
    }
    h += '</div>';
    h += '<div class="br-sign"><div class="h">Reservation</div>' +
      '<div class="row"><div class="f"></div><div class="f"></div></div>' +
      '<div class="row lbl"><div>Client name</div><div>Signature</div></div>' +
      '<div class="row"><div class="f short"></div></div>' +
      '<div class="row lbl"><div>Date</div></div></div>';
    h += '<div class="br-dev"><div class="h">Developer</div><p>Squares Developments · 340 A, South Teseen, New Cairo<br>info@squaresdev.com · squaresdev.com</p></div>';
    h += '<div class="br-note">' + esc(priceStamp() ? priceStamp() + '. ' : '') +
      'Prices are in Egyptian pounds and subject to the developer\'s confirmation at the time of reservation.</div>';
    h += brFootHTML();
    h += '</section>';
    return h;
  }

  function brochureDocHTML(u) {
    var h = brCoverHTML();
    (P.brochure.pages || []).forEach(function (src) { h += brPageHTML(src); });
    h += brUnitHTML(u);
    h += brPriceHTML(u);
    return h;
  }

  function docHTML() {
    var u = unit();
    if (!u) return '';
    if (P.brochure) return brochureDocHTML(u);
    var h = brandPageHTML();
    ['09', '10', '11', '12', '13', '14', '15', '16'].forEach(function (n) { h += slidePageHTML(n); });
    h += unitPageHTML(u);
    h += pricePageHTML(u);
    return h;
  }

  function showSheet() {
    if (!DATA.verified) return;
    sheetEl.innerHTML = docHTML();
    sheetEl.className = 'doc' + (S.lang === 'ar' ? ' ar' : '');
    sheetEl.setAttribute('dir', S.lang === 'ar' ? 'rtl' : 'ltr');
    sheetWrap.classList.add('on');
    fitSheet();
  }

  function fitSheet() {
    var holder = document.getElementById('sheet-holder');
    var natural = sheetEl.offsetWidth || 1122.5;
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

  /* ---------------- PDF ---------------- */

  var PDF_BUSY = false;

  function imageBytes(src) {
    return fetch(src, { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('image ' + src); return r.arrayBuffer(); })
      .then(function (b) { return new Uint8Array(b); });
  }

  function renderPage(node) {
    return window.html2canvas(node, { scale: 2.5, backgroundColor: '#ffffff', useCORS: true, logging: false, imageTimeout: 20000 })
      .then(function (canvas) { return canvas.toDataURL('image/jpeg', 0.92); });
  }

  function buildPdf() {
    var JsPDF = (window.jspdf || {}).jsPDF;
    if (!JsPDF || !window.html2canvas) return Promise.reject(new Error('pdf engine not loaded'));
    var PW = (P.page && P.page.w) || 297, PH = (P.page && P.page.h) || 210;
    var ORI = PW >= PH ? 'landscape' : 'portrait';
    var doc = new JsPDF({ orientation: ORI, unit: 'mm', format: [PW, PH], compress: true });
    var pages = [].slice.call(sheetEl.querySelectorAll('.pg'));
    var i = 0;
    function step() {
      if (i >= pages.length) return Promise.resolve(doc);
      var node = pages[i];
      if (i > 0) doc.addPage([PW, PH], ORI);
      var work;
      if (node.classList.contains('pg-slide')) {
        work = imageBytes(node.querySelector('img').src).then(function (bytes) { doc.addImage(bytes, 'JPEG', 0, 0, PW, PH); });
      } else {
        work = renderPage(node).then(function (data) { doc.addImage(data, 'JPEG', 0, 0, PW, PH); });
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
    if (!u) return;
    PDF_BUSY = true;
    var back = S.view;
    S.view = 'sheet';
    render();
    var btn = document.querySelector('[data-act="print"]');
    if (btn) { btn.disabled = true; btn.textContent = t('preparing'); }
    sheetEl.style.transform = 'none';
    var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    Promise.all([waitImages(), fonts]).then(buildPdf).then(function (doc) {
      var name = (P.filePrefix || 'Offer') + ' ' + u.code + '.pdf';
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
    if (S.view === 'sheet' && S.code) {
      app.innerHTML = '<div class="wrap offer-toolbar">' +
        '<div style="display:flex;gap:8px;align-items:center">' +
        '<button type="button" class="btn btn-ghost" style="width:auto;padding:0 16px;flex:none" data-act="sheet-back">' + esc(t('back')) + '</button>' +
        '<button type="button" class="btn btn-primary" style="height:44px" data-act="print">' + esc(t('print')) + '</button>' +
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
    if (c) { var n = filtered().length; c.textContent = n === 1 ? t('oneUnit') : t('units', { n: num(n) }); }
  }

  /* ---------------- events ---------------- */

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.dataset.act, val = el.dataset.val;
    if (act === 'lang') { S.lang = val; render(); }
    else if (act === 'primary') { S.primary = val; S.special = false; S.limit = 30; keepSizeValid(); render(); }
    else if (act === 'special') { S.special = !S.special; S.primary = 'all'; S.limit = 30; keepSizeValid(); render(); }
    else if (act === 'floor') { S.floor = val; S.limit = 30; keepSizeValid(); render(); }
    else if (act === 'more') { S.limit += 30; refreshResults(); }
    else if (act === 'open') { S.code = val; S.view = 'unit'; render(); window.scrollTo(0, 0); }
    else if (act === 'back') { S.view = 'list'; render(); window.scrollTo(0, 0); }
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

  /* deep link: #unit=RG-C-GR40-S41&lang=ar&sheet=1 */
  function fromHash() {
    var h = location.hash.replace(/^#/, '');
    if (!h) return;
    var q = {};
    h.split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); });
    if (q.lang === 'ar' || q.lang === 'en') S.lang = q.lang;
    if (q.unit) { S.code = q.unit.toUpperCase(); S.view = (q.print || q.sheet) ? 'sheet' : 'unit'; }
  }

  if (P.page) {
    var st = document.createElement('style');
    st.textContent = '@media print{@page{size:' + P.page.w + 'mm ' + P.page.h + 'mm;margin:0;} .doc{width:' + P.page.w + 'mm !important;}}';
    document.head.appendChild(st);
  }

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
