'use strict';

// Single-source-of-truth adapter delegating all Ireland CRU 2026-2027 Smart Meter
// Electricity Plan calculations (24-Hr Flat vs Smart TOU vs Smart EV Boost +
// Standing Charge + CRU PSO Levy €6.67/yr incl. 9% VAT + 9% VAT + Year-1 Cashback)
// to calculator-kit + descriptor (exact BigInt EUR cents, HALF_UP, zero floats).
const IeSmartEnergyCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const PARAMS = DESCRIPTOR.params.cru2026_27;

// Annual Oct 1 CRU PSO Levy & statutory review checkpoint (R130/R196).
const LAW_META = Object.freeze({
  region: 'IE',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getIrelandIsoDate(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Dublin',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  return getIrelandIsoDate(now) >= LAW_META.reviewDue;
}

const PLANS = Object.freeze(['flat', 'tou', 'ev']);
const HORIZONS = Object.freeze(['year1', 'year2']);

const MAX_ANNUAL_KWH = Number(PARAMS.maxAnnualKwh);
const MAX_STANDING_CENTS = Number(PARAMS.maxStandingCents);
const MIN_FLAT_RATE_HC = Number(PARAMS.minFlatRateHc);
const MAX_FLAT_RATE_HC = Number(PARAMS.maxFlatRateHc);
const MAX_CASHBACK_EUR = Number(PARAMS.maxCashbackEur);
const MIN_DAY_RATE_HC = Number(PARAMS.minDayRateHc);
const MAX_DAY_RATE_HC = Number(PARAMS.maxDayRateHc);
const MIN_NIGHT_RATE_HC = Number(PARAMS.minNightRateHc);
const MAX_NIGHT_RATE_HC = Number(PARAMS.maxNightRateHc);
const MAX_PCT = Number(PARAMS.maxPct);
const PSO_ANNUAL_EXCL_CENTS = Number(PARAMS.psoAnnualExclCents);
const PSO_ANNUAL_INCL_CENTS = Number(PARAMS.psoAnnualInclCents);
const EV_BOOST_RATE_HC = Number(PARAMS.evBoostRateHc);

const DEFAULT_STATE = Object.freeze({
  selectedPlan: 'tou',
  billHorizon: 'year1',
  annualKwh: 4200,
  standingAnnualCents: 26800,
  flatRateHc: 3350,
  cashbackEur: 150,
  touDayRateHc: 3450,
  touNightRateHc: 1850,
  nightPct: 25,
  evBoostPct: 0
});

const PRESET_SCENARIOS = Object.freeze({
  'urban-avg': Object.freeze({
    selectedPlan: 'tou',
    billHorizon: 'year1',
    annualKwh: 4200,
    standingAnnualCents: 26800,
    flatRateHc: 3350,
    cashbackEur: 150,
    touDayRateHc: 3450,
    touNightRateHc: 1850,
    nightPct: 25,
    evBoostPct: 0
  }),
  'wfh-daytime': Object.freeze({
    selectedPlan: 'flat',
    billHorizon: 'year1',
    annualKwh: 4000,
    standingAnnualCents: 26800,
    flatRateHc: 3350,
    cashbackEur: 150,
    touDayRateHc: 3450,
    touNightRateHc: 1850,
    nightPct: 10,
    evBoostPct: 0
  }),
  'rural-home': Object.freeze({
    selectedPlan: 'tou',
    billHorizon: 'year1',
    annualKwh: 5200,
    standingAnnualCents: 33800,
    flatRateHc: 3350,
    cashbackEur: 150,
    touDayRateHc: 3450,
    touNightRateHc: 1850,
    nightPct: 28,
    evBoostPct: 0
  }),
  'ev-home': Object.freeze({
    selectedPlan: 'ev',
    billHorizon: 'year1',
    annualKwh: 7500,
    standingAnnualCents: 26800,
    flatRateHc: 3350,
    cashbackEur: 200,
    touDayRateHc: 3450,
    touNightRateHc: 1850,
    nightPct: 20,
    evBoostPct: 35
  })
});

function parseStrictQuantityInt(raw, { min = 0, max = MAX_ANNUAL_KWH } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/,/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'grouping-disabled', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseStrictScaledDecimal(raw, { digits = 2, min = 0, max = MAX_STANDING_CENTS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/,/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'grouping-disabled', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function fmtEurCents(cents, { signed = false } = {}) {
  return CK.formatMoneyBidi(cents, {
    symbol: '€',
    digits: 2,
    forceDecimals: true,
    signed,
    locale: 'en-IE',
    isRtl: false
  });
}

function fmtSignedEurCents(cents) {
  return fmtEurCents(cents, { signed: true });
}

function fmtCentsRateFromHc(hc) {
  const val = Math.round(Number(hc) || 0);
  return `${(val / 100).toFixed(2)}c`;
}

function fmtScaledDec2(minor) {
  const val = Math.round(Number(minor) || 0);
  return (val / 100).toFixed(2);
}

function fmtInt(n) {
  const num = Math.round(Number(n) || 0);
  const mag = Math.abs(num);
  const neg = num < 0 && mag > 0 ? '−' : '';
  return `${neg}${new Intl.NumberFormat('en-IE', { maximumFractionDigits: 0 }).format(mag)}`;
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const nightPct = clampInt(obj.nightPct, 0, MAX_PCT, DEFAULT_STATE.nightPct);
  const evBoostPct = clampInt(obj.evBoostPct, 0, MAX_PCT, DEFAULT_STATE.evBoostPct);
  return {
    selectedPlan: PLANS.includes(obj.selectedPlan) ? obj.selectedPlan : DEFAULT_STATE.selectedPlan,
    billHorizon: HORIZONS.includes(obj.billHorizon) ? obj.billHorizon : DEFAULT_STATE.billHorizon,
    annualKwh: clampInt(obj.annualKwh, 0, MAX_ANNUAL_KWH, DEFAULT_STATE.annualKwh),
    standingAnnualCents: clampInt(obj.standingAnnualCents, 0, MAX_STANDING_CENTS, DEFAULT_STATE.standingAnnualCents),
    flatRateHc: clampInt(obj.flatRateHc, MIN_FLAT_RATE_HC, MAX_FLAT_RATE_HC, DEFAULT_STATE.flatRateHc),
    cashbackEur: clampInt(obj.cashbackEur, 0, MAX_CASHBACK_EUR, DEFAULT_STATE.cashbackEur),
    touDayRateHc: clampInt(obj.touDayRateHc, MIN_DAY_RATE_HC, MAX_DAY_RATE_HC, DEFAULT_STATE.touDayRateHc),
    touNightRateHc: clampInt(obj.touNightRateHc, MIN_NIGHT_RATE_HC, MAX_NIGHT_RATE_HC, DEFAULT_STATE.touNightRateHc),
    nightPct,
    evBoostPct
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.annualKwh === p.annualKwh &&
      st.standingAnnualCents === p.standingAnnualCents &&
      st.flatRateHc === p.flatRateHc &&
      st.cashbackEur === p.cashbackEur &&
      st.touDayRateHc === p.touDayRateHc &&
      st.touNightRateHc === p.touNightRateHc &&
      st.nightPct === p.nightPct &&
      st.evBoostPct === p.evBoostPct
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    p: s.selectedPlan,
    h: s.billHorizon,
    k: String(s.annualKwh),
    sc: fmtScaledDec2(s.standingAnnualCents),
    fr: fmtScaledDec2(s.flatRateHc),
    cb: String(s.cashbackEur),
    dr: fmtScaledDec2(s.touDayRateHc),
    nr: fmtScaledDec2(s.touNightRateHc),
    np: String(s.nightPct),
    ev: String(s.evBoostPct)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('k') && !p.has('p') && !p.has('np') && !p.has('ev')) return null;

    const selectedPlan = p.get('p') ?? DEFAULT_STATE.selectedPlan;
    const billHorizon = p.get('h') ?? DEFAULT_STATE.billHorizon;
    if (!PLANS.includes(selectedPlan) || !HORIZONS.includes(billHorizon)) return null;

    let annualKwh = DEFAULT_STATE.annualKwh;
    if (p.has('k')) {
      const pk = parseStrictQuantityInt(p.get('k'), { min: 0, max: MAX_ANNUAL_KWH });
      if (!pk.ok) return null;
      annualKwh = pk.value;
    }

    let standingAnnualCents = DEFAULT_STATE.standingAnnualCents;
    if (p.has('sc')) {
      const ps = parseStrictScaledDecimal(p.get('sc'), { digits: 2, min: 0, max: MAX_STANDING_CENTS });
      if (!ps.ok) return null;
      standingAnnualCents = ps.value;
    }

    let flatRateHc = DEFAULT_STATE.flatRateHc;
    if (p.has('fr')) {
      const pf = parseStrictScaledDecimal(p.get('fr'), { digits: 2, min: MIN_FLAT_RATE_HC, max: MAX_FLAT_RATE_HC });
      if (!pf.ok) return null;
      flatRateHc = pf.value;
    }

    let cashbackEur = DEFAULT_STATE.cashbackEur;
    if (p.has('cb')) {
      const pc = parseStrictQuantityInt(p.get('cb'), { min: 0, max: MAX_CASHBACK_EUR });
      if (!pc.ok) return null;
      cashbackEur = pc.value;
    }

    let touDayRateHc = DEFAULT_STATE.touDayRateHc;
    if (p.has('dr')) {
      const pd = parseStrictScaledDecimal(p.get('dr'), { digits: 2, min: MIN_DAY_RATE_HC, max: MAX_DAY_RATE_HC });
      if (!pd.ok) return null;
      touDayRateHc = pd.value;
    }

    let touNightRateHc = DEFAULT_STATE.touNightRateHc;
    if (p.has('nr')) {
      const pn = parseStrictScaledDecimal(p.get('nr'), { digits: 2, min: MIN_NIGHT_RATE_HC, max: MAX_NIGHT_RATE_HC });
      if (!pn.ok) return null;
      touNightRateHc = pn.value;
    }

    let nightPct = DEFAULT_STATE.nightPct;
    if (p.has('np')) {
      const pnp = parseStrictQuantityInt(p.get('np'), { min: 0, max: MAX_PCT });
      if (!pnp.ok) return null;
      nightPct = pnp.value;
    }

    let evBoostPct = DEFAULT_STATE.evBoostPct;
    if (p.has('ev')) {
      const pev = parseStrictQuantityInt(p.get('ev'), { min: 0, max: MAX_PCT });
      if (!pev.ok) return null;
      evBoostPct = pev.value;
    }

    if (nightPct + evBoostPct > 100) return null;

    return normalizeStateRuntime({
      selectedPlan,
      billHorizon,
      annualKwh,
      standingAnnualCents,
      flatRateHc,
      cashbackEur,
      touDayRateHc,
      touNightRateHc,
      nightPct,
      evBoostPct
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  { stateKey: 'annualKwh', domId: 'annualKwhInput', kind: 'int', min: 0, max: MAX_ANNUAL_KWH },
  { stateKey: 'standingAnnualCents', domId: 'standingAnnualInput', kind: 'dec2', min: 0, max: MAX_STANDING_CENTS },
  { stateKey: 'flatRateHc', domId: 'flatRateInput', kind: 'rate', min: MIN_FLAT_RATE_HC, max: MAX_FLAT_RATE_HC },
  { stateKey: 'cashbackEur', domId: 'cashbackEurInput', kind: 'int', min: 0, max: MAX_CASHBACK_EUR },
  { stateKey: 'touDayRateHc', domId: 'touDayRateInput', kind: 'rate', min: MIN_DAY_RATE_HC, max: MAX_DAY_RATE_HC },
  { stateKey: 'touNightRateHc', domId: 'touNightRateInput', kind: 'rate', min: MIN_NIGHT_RATE_HC, max: MAX_NIGHT_RATE_HC },
  { stateKey: 'nightPct', domId: 'nightPctInput', kind: 'pct', min: 0, max: MAX_PCT },
  { stateKey: 'evBoostPct', domId: 'evBoostPctInput', kind: 'pct', min: 0, max: MAX_PCT }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k] && typeof out[k] === 'object' ? out[k].value : out[k]);
  const cheapestCode = intOut('cheapestCode');
  const cheapestPlan = cheapestCode === 0 ? 'flat' : (cheapestCode === 1 ? 'tou' : (cheapestCode === 2 ? 'ev' : 'tie'));
  const flatDisplayAnnualCents = intOut('flatDisplayAnnualCents');
  const touDisplayAnnualCents = intOut('touDisplayAnnualCents');
  const evDisplayAnnualCents = intOut('evDisplayAnnualCents');
  const cheapestAnnualCents = intOut('cheapestAnnualCents');
  const ranked = [
    { id: 'flat', annualCents: flatDisplayAnnualCents },
    { id: 'tou', annualCents: touDisplayAnnualCents },
    { id: 'ev', annualCents: evDisplayAnnualCents }
  ].sort((a, b) => a.annualCents - b.annualCents);

  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    dayPct: intOut('dayPct'),
    peakPct: intOut('peakPct'),
    touNightTotalPct: intOut('touNightTotalPct'),
    touPeakRateHc: intOut('touPeakRateHc'),
    evDayRateHc: intOut('evDayRateHc'),
    evPeakRateHc: intOut('evPeakRateHc'),
    evNightRateHc: intOut('evNightRateHc'),
    touAvgRateHc: intOut('touAvgRateHc'),
    evAvgRateHc: intOut('evAvgRateHc'),
    selectedAvgRateHc: intOut('selectedAvgRateHc'),
    effectiveAllInRateHc: intOut('effectiveAllInRateHc'),
    flatUnitCents: intOut('flatUnitCents'),
    touUnitCents: intOut('touUnitCents'),
    evUnitCents: intOut('evUnitCents'),
    selectedUnitCents: intOut('selectedUnitCents'),
    fixedAnnualInclCents: intOut('fixedAnnualInclCents'),
    flatYear2Cents: intOut('flatYear2Cents'),
    touYear2Cents: intOut('touYear2Cents'),
    evYear2Cents: intOut('evYear2Cents'),
    flatYear1Cents: intOut('flatYear1Cents'),
    touYear1Cents: intOut('touYear1Cents'),
    evYear1Cents: intOut('evYear1Cents'),
    flatDisplayAnnualCents,
    touDisplayAnnualCents,
    evDisplayAnnualCents,
    flatDisplayMonthlyCents: intOut('flatDisplayMonthlyCents'),
    touDisplayMonthlyCents: intOut('touDisplayMonthlyCents'),
    evDisplayMonthlyCents: intOut('evDisplayMonthlyCents'),
    selectedYear2Cents: intOut('selectedYear2Cents'),
    selectedYear2MonthlyCents: intOut('selectedYear2MonthlyCents'),
    selectedYear1Cents: intOut('selectedYear1Cents'),
    selectedDisplayAnnualCents: intOut('selectedDisplayAnnualCents'),
    selectedDisplayMonthlyCents: intOut('selectedDisplayMonthlyCents'),
    selectedExclVatCents: intOut('selectedExclVatCents'),
    selectedVatCents: intOut('selectedVatCents'),
    selectedEffectiveCashbackCents: intOut('selectedEffectiveCashbackCents'),
    cheapestAnnualCents,
    cheapestMonthlyCents: intOut('cheapestMonthlyCents'),
    runnerUpAnnualCents: intOut('runnerUpAnnualCents'),
    highestAnnualCents: intOut('highestAnnualCents'),
    savingsVsRunnerUpCents: intOut('savingsVsRunnerUpCents'),
    savingsVsHighestCents: intOut('savingsVsHighestCents'),
    selectedVsCheapestCents: intOut('selectedVsCheapestCents'),
    cheapestCode,
    cheapestPlan,
    runnerUpPlan: ranked[1].id,
    highestPlan: ranked[2].id
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const rawObj = state && typeof state === 'object' ? state : {};
  const hasPctDraft = Object.hasOwn(drafts, 'nightPct') || Object.hasOwn(drafts, 'evBoostPct');
  const effectiveEvalDate = options.evaluationDate ?? LAW_META.effectiveFrom;
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, effectiveEvalDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorField: null,
      errorKind: null,
      actionsAllowed: false,
      dateCtx,
      snapshot: null
    };
  }

  const parsedValues = {};
  for (const spec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, spec.stateKey)) {
      const rawStr = drafts[spec.stateKey];
      const p = (spec.kind === 'dec2' || spec.kind === 'rate')
        ? parseStrictScaledDecimal(rawStr, { digits: 2, min: spec.min, max: spec.max })
        : parseStrictQuantityInt(rawStr, { min: spec.min, max: spec.max });
      if (!p.ok) {
        return {
          ok: false,
          status: p.status,
          errorDomId: spec.domId,
          errorField: spec.stateKey,
          errorKind: spec.kind,
          actionsAllowed: false,
          dateCtx,
          snapshot: null
        };
      }
      parsedValues[spec.stateKey] = p.value;
    } else {
      const fallback = DEFAULT_STATE[spec.stateKey];
      const rawVal = rawObj[spec.stateKey];
      parsedValues[spec.stateKey] = (typeof rawVal === 'number' && Number.isFinite(rawVal))
        ? Math.round(rawVal)
        : fallback;
    }
  }

  if (parsedValues.nightPct + parsedValues.evBoostPct > 100) {
    return {
      ok: false,
      status: 'invalid',
      errorDomId: Object.hasOwn(drafts, 'nightPct') ? 'nightPctInput' : 'evBoostPctInput',
      errorField: Object.hasOwn(drafts, 'nightPct') ? 'nightPct' : 'evBoostPct',
      errorKind: 'pctSum',
      actionsAllowed: false,
      dateCtx,
      snapshot: null
    };
  }

  const cleanState = normalizeStateRuntime({
    selectedPlan: rawObj.selectedPlan ?? DEFAULT_STATE.selectedPlan,
    billHorizon: rawObj.billHorizon ?? DEFAULT_STATE.billHorizon,
    ...parsedValues
  });

  const engineInput = {
    selectedPlan: cleanState.selectedPlan,
    billHorizon: cleanState.billHorizon,
    annualKwh: String(cleanState.annualKwh),
    standingAnnualEur: fmtScaledDec2(cleanState.standingAnnualCents),
    flatRateCents: fmtScaledDec2(cleanState.flatRateHc),
    cashbackEur: String(cleanState.cashbackEur),
    touDayRateCents: fmtScaledDec2(cleanState.touDayRateHc),
    touNightRateCents: fmtScaledDec2(cleanState.touNightRateHc),
    nightPct: String(cleanState.nightPct),
    evBoostPct: String(cleanState.evBoostPct)
  };

  const snap = kitEngine.evaluate(engineInput, { evaluationDate: dateCtx.evaluationDate });
  if (snap.status !== 'ok') {
    const firstErr = snap.errors[0] || {};
    const fieldMap = {
      annualKwh: ['annualKwhInput', 'int'],
      standingAnnualEur: ['standingAnnualInput', 'dec2'],
      flatRateCents: ['flatRateInput', 'rate'],
      cashbackEur: ['cashbackEurInput', 'int'],
      touDayRateCents: ['touDayRateInput', 'rate'],
      touNightRateCents: ['touNightRateInput', 'rate'],
      nightPct: ['nightPctInput', 'pct'],
      evBoostPct: ['evBoostPctInput', hasPctDraft ? 'pctSum' : 'pct']
    };
    const mapped = fieldMap[firstErr.field] || [null, null];
    return {
      ok: false,
      status: snap.status,
      errorDomId: mapped[0],
      errorField: firstErr.field || null,
      errorKind: mapped[1],
      actionsAllowed: false,
      dateCtx,
      snapshot: snap
    };
  }

  return projectSnapshotToResult(cleanState, snap, dateCtx);
}

function computeIrelandSmartEnergy(overrides = {}, options = {}) {
  const merged = { ...DEFAULT_STATE, ...overrides };
  return evaluateRuntimeWithDrafts(merged, {}, options);
}

const api = {
  LAW_META,
  getIrelandIsoDate,
  isLawReviewDue,
  PLANS,
  HORIZONS,
  MAX_ANNUAL_KWH,
  MAX_STANDING_CENTS,
  MIN_FLAT_RATE_HC,
  MAX_FLAT_RATE_HC,
  MAX_CASHBACK_EUR,
  MIN_DAY_RATE_HC,
  MAX_DAY_RATE_HC,
  MIN_NIGHT_RATE_HC,
  MAX_NIGHT_RATE_HC,
  MAX_PCT,
  PSO_ANNUAL_EXCL_CENTS,
  PSO_ANNUAL_INCL_CENTS,
  EV_BOOST_RATE_HC,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  parseStrictQuantityInt,
  parseStrictScaledDecimal,
  fmtEurCents,
  fmtSignedEurCents,
  fmtCentsRateFromHc,
  fmtScaledDec2,
  fmtInt,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeIrelandSmartEnergy
};

if (typeof module !== 'undefined') {
  module.exports = api;
}
return api;
})();
