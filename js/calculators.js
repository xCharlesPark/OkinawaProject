/* =========================================================
   OkinawaProject — 계산기 2종 (빌드 없음 · 외부 라이브러리 없음)
   1) 일본 소형 부동산 실수익률 계산기  (#property-calc)
   2) 오키나와 여행 견적 시뮬레이터      (#trip-calc)
   ========================================================= */
(function (global) {
  'use strict';

  var PROPERTY_DEFAULTS = {
    priceMan: 580,       // 매입가 (만 엔) — 나하 소형 맨션 시뮬레이션 사례
    rentMan: 5,          // 월세 (만 엔)
    monthlyFeeYen: 3000, // 월 관리비·수선적립금 (엔)
    taxYen: 20000,       // 고정자산세·도시계획세 (엔/년, 연 1~3만 엔 참고)
    mgmtPct: 3,          // 임대관리 수수료 (%, 참고 범위 3~5%)
    miscYen: 60000,      // 세리사·기타 비용 (엔/년, 연 5~10만 엔대 참고)
    fx: 900,             // 엔→원 환율 (원 / 100엔)
    acqPct: 7            // 취득 부대비용률 (%) — 참고 기본값
  };

  var TRIP_DEFAULTS = {
    pax: 4,              // 인원 (1~8)
    nights: 4,           // 박수 (2~7)
    flight: 313800,      // 1인 항공권 (원) — 2026-12-27 트립닷컴 4박 5일 참고가
    stayRate: 100000,    // 숙소 1박당 (원, 전체 기준)
    carRate: 85000,      // 렌터카 1일당 (원)
    fuel: 80000,         // 유류·톨비 추정 (원, 전체 1회)
    mealPerDay: 100000,  // 식비 1인 1일 (원)
    fuelOn: true,
    mealOn: true,
    rounds: 0,           // 골프 라운딩 횟수
    roundCost: 80000     // 골프 1인 1회 (원)
  };

  /* ---------- 공통 helpers ---------- */
  function num(v, fallback) {
    var n = parseFloat(v);
    return isFinite(n) ? n : fallback;
  }
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }
  function fmt(n) {
    return Math.round(n).toLocaleString('ko-KR');
  }
  function fmtPct(n) {
    if (!isFinite(n)) return '0.00%';
    return n.toFixed(2) + '%';
  }
  function won(n) { return fmt(n) + '원'; }
  function yen(n) { return '¥' + fmt(n); }

  /* ---------- 1) 부동산 실수익률 ---------- */
  function computeProperty(inp) {
    var priceYen = Math.max(0, num(inp.priceMan, 0)) * 10000;
    var monthlyRentYen = Math.max(0, num(inp.rentMan, 0)) * 10000;
    var annualRentYen = monthlyRentYen * 12;
    var annualFeeYen = Math.max(0, num(inp.monthlyFeeYen, 0)) * 12;
    var taxYen = Math.max(0, num(inp.taxYen, 0));
    var mgmtPct = Math.max(0, num(inp.mgmtPct, 0));
    var mgmtFeeYen = annualRentYen * mgmtPct / 100;
    var miscYen = Math.max(0, num(inp.miscYen, 0));
    var acqPct = Math.max(0, num(inp.acqPct, 0));
    var fx = num(inp.fx, 900) > 0 ? num(inp.fx, 900) : 900; // 원/100엔

    var netYen = annualRentYen - annualFeeYen - taxYen - mgmtFeeYen - miscYen;
    var totalCostYen = priceYen * (1 + acqPct / 100);

    var grossYield = priceYen > 0 ? annualRentYen / priceYen * 100 : 0;
    var afterFeeYield = priceYen > 0 ? (annualRentYen - annualFeeYen) / priceYen * 100 : 0;
    var netYield = totalCostYen > 0 ? netYen / totalCostYen * 100 : 0;
    var netYieldOnPrice = priceYen > 0 ? netYen / priceYen * 100 : 0;

    var annualKrw = netYen * fx / 100;
    var monthlyKrw = annualKrw / 12;

    return {
      priceYen: priceYen,
      annualRentYen: annualRentYen,
      annualFeeYen: annualFeeYen,
      taxYen: taxYen,
      mgmtFeeYen: mgmtFeeYen,
      miscYen: miscYen,
      netYen: netYen,
      acqCostYen: priceYen * acqPct / 100,
      totalCostYen: totalCostYen,
      grossYield: grossYield,
      afterFeeYield: afterFeeYield,
      netYield: netYield,
      netYieldOnPrice: netYieldOnPrice,
      annualKrw: annualKrw,
      monthlyKrw: monthlyKrw,
      totalCostKrw: totalCostYen * fx / 100
    };
  }

  /* ---------- 2) 여행 견적 ---------- */
  function computeTrip(inp) {
    var pax = clamp(Math.round(num(inp.pax, 4)), 1, 8);
    var nights = clamp(Math.round(num(inp.nights, 4)), 2, 7);
    var days = nights + 1;
    var flightUnit = Math.max(0, num(inp.flight, 0));
    var stayRate = Math.max(0, num(inp.stayRate, 0));
    var carRate = Math.max(0, num(inp.carRate, 0));
    var fuelOn = !!inp.fuelOn && carRate > 0;
    var fuel = fuelOn ? Math.max(0, num(inp.fuel, 0)) : 0;
    var mealOn = !!inp.mealOn;
    var mealPerDay = Math.max(0, num(inp.mealPerDay, 0));
    var rounds = clamp(Math.round(num(inp.rounds, 0)), 0, 5);
    var roundCost = Math.max(0, num(inp.roundCost, 0));

    var flightTotal = flightUnit * pax;
    var stayTotal = stayRate * nights;
    var carTotal = carRate * days;        // 렌터카 기간 = 박수 + 1일
    var mealTotal = mealOn ? mealPerDay * pax * days : 0;
    var golfTotal = rounds * roundCost * pax;

    var total = flightTotal + stayTotal + carTotal + fuel + mealTotal + golfTotal;
    var perPerson = pax > 0 ? total / pax : 0;

    return {
      pax: pax,
      nights: nights,
      days: days,
      flightUnit: flightUnit,
      flightTotal: flightTotal,
      stayRate: stayRate,
      stayTotal: stayTotal,
      carRate: carRate,
      carDays: days,
      carTotal: carTotal,
      fuelOn: fuelOn,
      fuelTotal: fuel,
      mealOn: mealOn,
      mealPerDay: mealPerDay,
      mealTotal: mealTotal,
      rounds: rounds,
      roundCost: roundCost,
      golfTotal: golfTotal,
      total: total,
      perPerson: perPerson
    };
  }

  /* ---------- DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }

  function readNum(id, fallback) {
    var el = $(id);
    if (!el) return fallback;
    return num(el.value, fallback);
  }
  function setText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }
  function storeSet(key, val) {
    try { global.localStorage.setItem(key, String(val)); } catch (e) { /* noop */ }
  }
  function storeGet(key) {
    try { return global.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storeRemovePrefix(prefix) {
    try {
      var keys = [];
      for (var i = 0; i < global.localStorage.length; i++) {
        var k = global.localStorage.key(i);
        if (k && k.indexOf(prefix) === 0) keys.push(k);
      }
      for (var j = 0; j < keys.length; j++) global.localStorage.removeItem(keys[j]);
    } catch (e) { /* noop */ }
  }
  function bindPersistence(root, prefix) {
    if (!root) return;
    var fields = root.querySelectorAll('input[id], select[id]');
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      var saved = storeGet(prefix + el.id);
      if (saved !== null) {
        if (el.type === 'checkbox') el.checked = saved === '1';
        else el.value = saved;
      }
      (function (field) {
        var evt = field.type === 'checkbox' ? 'change' : 'input';
        field.addEventListener(evt, function () {
          storeSet(prefix + field.id, field.type === 'checkbox' ? (field.checked ? '1' : '0') : field.value);
        });
      })(el);
    }
  }
  function applyValues(map) {
    for (var id in map) {
      if (!Object.prototype.hasOwnProperty.call(map, id)) continue;
      var el = $(id);
      if (!el) continue;
      if (el.type === 'checkbox') el.checked = !!map[id];
      else el.value = map[id];
    }
  }

  /* ---------- 1) 부동산 계산기 초기화 ---------- */
  function initProperty() {
    var root = $('property-calc');
    if (!root) return;
    var prefix = 'op:property:';
    bindPersistence(root, prefix);

    // 프리셋 (나하 580만 엔 시뮬레이션)
    var presetBtns = root.querySelectorAll('[data-preset="naha580"]');
    for (var p = 0; p < presetBtns.length; p++) {
      presetBtns[p].addEventListener('click', function () {
        applyPresetProperty();
        storeRemovePrefix(prefix);
        renderProperty();
        syncPropertyChips();
        storeCurrentProperty();
      });
    }
    var resetBtn = $('p-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyPresetProperty();
        storeRemovePrefix(prefix);
        renderProperty();
        syncPropertyChips();
        storeCurrentProperty();
      });
    }

    var inputs = root.querySelectorAll('input[id]');
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].addEventListener('input', function () {
        renderProperty();
        syncPropertyChips();
      });
    }
    renderProperty();
    syncPropertyChips();
  }

  function applyPresetProperty() {
    applyValues({
      'p-price': PROPERTY_DEFAULTS.priceMan,
      'p-rent': PROPERTY_DEFAULTS.rentMan,
      'p-fee': PROPERTY_DEFAULTS.monthlyFeeYen,
      'p-tax': PROPERTY_DEFAULTS.taxYen,
      'p-mgmt': PROPERTY_DEFAULTS.mgmtPct,
      'p-misc': PROPERTY_DEFAULTS.miscYen,
      'p-fx': PROPERTY_DEFAULTS.fx,
      'p-acq': PROPERTY_DEFAULTS.acqPct
    });
  }

  function storeCurrentProperty() {
    var map = {
      'p-price': PROPERTY_DEFAULTS.priceMan,
      'p-rent': PROPERTY_DEFAULTS.rentMan,
      'p-fee': PROPERTY_DEFAULTS.monthlyFeeYen,
      'p-tax': PROPERTY_DEFAULTS.taxYen,
      'p-mgmt': PROPERTY_DEFAULTS.mgmtPct,
      'p-misc': PROPERTY_DEFAULTS.miscYen,
      'p-fx': PROPERTY_DEFAULTS.fx,
      'p-acq': PROPERTY_DEFAULTS.acqPct
    };
    for (var id in map) {
      var el = $(id);
      if (el) storeSet('op:property:' + id, el.value);
    }
  }

  function syncPropertyChips() {
    var presetBtns = document.querySelectorAll('[data-preset="naha580"]');
    if (!presetBtns.length) return;
    var isDefault =
      num(readNum('p-price', -1), -1) === PROPERTY_DEFAULTS.priceMan &&
      num(readNum('p-rent', -1), -1) === PROPERTY_DEFAULTS.rentMan &&
      num(readNum('p-fee', -1), -1) === PROPERTY_DEFAULTS.monthlyFeeYen;
    for (var i = 0; i < presetBtns.length; i++) {
      presetBtns[i].classList.toggle('is-active', isDefault);
    }
  }

  function renderProperty() {
    var r = computeProperty({
      priceMan: readNum('p-price', PROPERTY_DEFAULTS.priceMan),
      rentMan: readNum('p-rent', PROPERTY_DEFAULTS.rentMan),
      monthlyFeeYen: readNum('p-fee', PROPERTY_DEFAULTS.monthlyFeeYen),
      taxYen: readNum('p-tax', PROPERTY_DEFAULTS.taxYen),
      mgmtPct: readNum('p-mgmt', PROPERTY_DEFAULTS.mgmtPct),
      miscYen: readNum('p-misc', PROPERTY_DEFAULTS.miscYen),
      fx: readNum('p-fx', PROPERTY_DEFAULTS.fx),
      acqPct: readNum('p-acq', PROPERTY_DEFAULTS.acqPct)
    });

    setText('p-gross', fmtPct(r.grossYield));
    setText('p-afterfee', fmtPct(r.afterFeeYield));
    setText('p-netyield', fmtPct(r.netYield));
    setText('p-monthly-krw', won(r.monthlyKrw));
    setText('p-annual-krw', won(r.annualKrw));
    setText('p-netsub', '연 순수입(세전) ' + yen(r.netYen) + ' · 총 투자원금(' + won(r.totalCostKrw) + ') 대비');

    setText('p-bd-rent', yen(r.annualRentYen));
    setText('p-bd-fee', '− ' + yen(r.annualFeeYen));
    setText('p-bd-tax', '− ' + yen(r.taxYen));
    setText('p-bd-mgmt', '− ' + yen(r.mgmtFeeYen));
    setText('p-bd-misc', '− ' + yen(r.miscYen));
    setText('p-bd-net', yen(r.netYen));
    setText('p-bd-total', yen(r.totalCostYen) + ' (약 ' + won(r.totalCostKrw) + ')');

    var noteEl = $('p-note');
    if (noteEl) {
      noteEl.textContent =
        '매입가만 기준 순수익률은 ' + fmtPct(r.netYieldOnPrice) +
        '입니다. 공실·수선·세금 변동에 따라 실제 수익률은 달라질 수 있으며, 참고용 시뮬레이션입니다.';
    }
  }

  /* ---------- 2) 여행 견적 초기화 ---------- */
  function initTrip() {
    var root = $('trip-calc');
    if (!root) return;
    bindPersistence(root, 'op:trip:');

    // 스테퍼
    var stepBtns = root.querySelectorAll('[data-step]');
    for (var s = 0; s < stepBtns.length; s++) {
      stepBtns[s].addEventListener('click', function () {
        var targetId = this.getAttribute('data-step');
        var dir = parseInt(this.getAttribute('data-dir'), 10) || 0;
        var el = $(targetId);
        if (!el) return;
        var min = parseInt(el.getAttribute('min'), 10);
        var max = parseInt(el.getAttribute('max'), 10);
        var cur = Math.round(num(el.value, min));
        var next = clamp(cur + dir, min, max);
        el.value = String(next);
        storeSet('op:trip:' + targetId, next);
        renderTrip();
      });
    }

    // 숫자 입력 (스테퍼 포함)
    var inputs = root.querySelectorAll('input[id]');
    for (var i = 0; i < inputs.length; i++) {
      (function (el) {
        el.addEventListener('input', function () {
          renderTrip();
          syncTripChips();
        });
        el.addEventListener('change', function () {
          // 스테퍼 입력은 범위 안으로 보정
          if (el.hasAttribute('min') && el.hasAttribute('max')) {
            var min = parseInt(el.getAttribute('min'), 10);
            var max = parseInt(el.getAttribute('max'), 10);
            var v = clamp(Math.round(num(el.value, min)), min, max);
            if (String(v) !== el.value) {
              el.value = String(v);
              storeSet('op:trip:' + el.id, v);
            }
          }
          renderTrip();
          syncTripChips();
        });
      })(inputs[i]);
    }

    // 숙소·차량 프리셋 칩
    var chips = root.querySelectorAll('[data-set]');
    for (var c = 0; c < chips.length; c++) {
      chips[c].addEventListener('click', function () {
        var targetId = this.getAttribute('data-set');
        var val = this.getAttribute('data-value');
        var el = $(targetId);
        if (!el) return;
        el.value = val;
        storeSet('op:trip:' + targetId, val);
        renderTrip();
        syncTripChips();
      });
    }

    var resetBtn = $('t-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        applyValues({
          't-pax': TRIP_DEFAULTS.pax,
          't-nights': TRIP_DEFAULTS.nights,
          't-flight': TRIP_DEFAULTS.flight,
          't-stay': TRIP_DEFAULTS.stayRate,
          't-car': TRIP_DEFAULTS.carRate,
          't-fuel': TRIP_DEFAULTS.fuel,
          't-meal': TRIP_DEFAULTS.mealPerDay,
          't-rounds': TRIP_DEFAULTS.rounds,
          't-round-cost': TRIP_DEFAULTS.roundCost
        });
        applyValues({
          't-fuel-on': TRIP_DEFAULTS.fuelOn,
          't-meal-on': TRIP_DEFAULTS.mealOn
        });
        storeRemovePrefix('op:trip:');
        renderTrip();
        syncTripChips();
      });
    }

    renderTrip();
    syncTripChips();
  }

  function syncTripChips() {
    var stayVal = num(readNum('t-stay', TRIP_DEFAULTS.stayRate), TRIP_DEFAULTS.stayRate);
    var carVal = num(readNum('t-car', TRIP_DEFAULTS.carRate), TRIP_DEFAULTS.carRate);
    var chips = document.querySelectorAll('[data-set]');
    for (var i = 0; i < chips.length; i++) {
      var target = chips[i].getAttribute('data-set');
      var val = parseFloat(chips[i].getAttribute('data-value'));
      var active = (target === 't-stay' && val === stayVal) || (target === 't-car' && val === carVal);
      chips[i].classList.toggle('is-active', active);
    }
  }

  function renderTrip() {
    var fuelOnEl = $('t-fuel-on');
    var mealOnEl = $('t-meal-on');
    var r = computeTrip({
      pax: readNum('t-pax', TRIP_DEFAULTS.pax),
      nights: readNum('t-nights', TRIP_DEFAULTS.nights),
      flight: readNum('t-flight', TRIP_DEFAULTS.flight),
      stayRate: readNum('t-stay', TRIP_DEFAULTS.stayRate),
      carRate: readNum('t-car', TRIP_DEFAULTS.carRate),
      fuelOn: fuelOnEl ? fuelOnEl.checked : true,
      fuel: readNum('t-fuel', TRIP_DEFAULTS.fuel),
      mealOn: mealOnEl ? mealOnEl.checked : true,
      mealPerDay: readNum('t-meal', TRIP_DEFAULTS.mealPerDay),
      rounds: readNum('t-rounds', TRIP_DEFAULTS.rounds),
      roundCost: readNum('t-round-cost', TRIP_DEFAULTS.roundCost)
    });

    setText('t-perperson', won(r.perPerson));
    setText('t-total-sub', r.pax + '인 총액 ' + won(r.total) + ' · ' + r.nights + '박 ' + r.days + '일');
    setText('t-stat-flight', won(r.flightUnit));
    setText('t-stat-stay', won(r.stayTotal));
    setText('t-stat-car', won(r.carTotal));
    setText('t-stat-meal', won(r.mealTotal));

    setText('t-bd-flight', won(r.flightUnit) + ' × ' + r.pax + '명 = ' + won(r.flightTotal));
    setText('t-bd-stay', r.stayRate > 0
      ? won(r.stayRate) + ' × ' + r.nights + '박 = ' + won(r.stayTotal)
      : '0원 (선택 안 함)');
    setText('t-bd-car', r.carRate > 0
      ? won(r.carRate) + ' × ' + r.carDays + '일 = ' + won(r.carTotal)
      : '0원 (선택 안 함)');
    setText('t-bd-fuel', r.fuelOn
      ? won(r.fuelTotal) + ' (추정)'
      : '0원' + (r.carRate > 0 ? ' (제외)' : ' (차량 없음)'));
    setText('t-bd-meal', r.mealOn
      ? won(r.mealPerDay) + ' × ' + r.days + '일 × ' + r.pax + '명 = ' + won(r.mealTotal)
      : '0원 (제외)');
    setText('t-bd-golf', r.rounds > 0
      ? won(r.roundCost) + ' × ' + r.rounds + '회 × ' + r.pax + '명 = ' + won(r.golfTotal)
      : '0원 (선택 안 함)');
    setText('t-bd-total-amt', won(r.total));
    setText('t-bd-per-amt', won(r.perPerson));

    setText('t-note', '항공·숙소·차량 가격은 사용자가 입력한 값 기준의 참고 견적이며, ' +
      r.nights + '박 ' + r.days + '일 기준으로 계산했습니다. 렌터카 기간은 ' + r.carDays + '일(박수+1)입니다.');
  }

  /* ---------- 3) 가고 싶은 곳 체크리스트 (localStorage) ---------- */
  var WISH_LABELS = {
    taiyo: '타이요 골프',
    yuntanza: '윤탄자 파크골프',
    minosaku: '미노사쿠 소바',
    shrimp: '갈릭쉬림프',
    onsen: '아로마 온천·메가 돈키호테',
    kokusai: '국제거리',
    guesthouse: '프라이빗 비치 민박',
    property: '부동산 임장'
  };

  function initWishlist() {
    var list = $('wish-list');
    if (!list) return;
    var checks = list.querySelectorAll('.wish-check');
    var prefix = 'op:wish:';

    function update() {
      var picked = [];
      for (var i = 0; i < checks.length; i++) {
        var c = checks[i];
        var key = c.getAttribute('data-wish');
        var label = c.parentNode;
        if (label && label.classList) label.classList.toggle('is-checked', c.checked);
        if (c.checked) picked.push(WISH_LABELS[key] || key);
      }
      setText('wish-count', picked.length + '곳');
      var summary = $('wish-summary');
      if (summary) {
        summary.textContent = picked.length
          ? '선택: ' + picked.join(' · ')
          : '아직 선택한 곳이 없습니다.';
      }
    }

    for (var i = 0; i < checks.length; i++) {
      (function (c) {
        var key = c.getAttribute('data-wish');
        var saved = storeGet(prefix + key);
        if (saved === '1') c.checked = true;
        c.addEventListener('change', function () {
          storeSet(prefix + key, c.checked ? '1' : '0');
          update();
        });
      })(checks[i]);
    }

    var resetBtn = $('wish-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        for (var j = 0; j < checks.length; j++) {
          checks[j].checked = false;
          storeSet(prefix + checks[j].getAttribute('data-wish'), '0');
        }
        update();
      });
    }
    update();
  }

  /* ---------- 부트 ---------- */
  function boot() {
    initProperty();
    initTrip();
    initWishlist();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  }

  /* Node 등에서 로직만 검증할 때를 위한 export */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      PROPERTY_DEFAULTS: PROPERTY_DEFAULTS,
      TRIP_DEFAULTS: TRIP_DEFAULTS,
      computeProperty: computeProperty,
      computeTrip: computeTrip
    };
  } else if (global) {
    global.OkinawaCalc = {
      computeProperty: computeProperty,
      computeTrip: computeTrip
    };
  }
})(typeof window !== 'undefined' ? window : this);
