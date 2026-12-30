'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const ieCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof IeSmartEnergyCalc !== 'undefined' ? IeSmartEnergyCalc : null);

if (!ieCalcMod) {
  throw new Error('IeSmartEnergyCalc (calc.js) must be loaded before app.js');
}

const {
  LAW_META,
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
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  parseStrictQuantityInt,
  parseStrictScaledDecimal,
  fmtEurCents,
  fmtCentsRateFromHc,
  fmtScaledDec2,
  fmtInt,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts
} = ieCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    selectedPlan: {
      type: 'enum',
      options: [...PLANS],
      default: DEFAULT_STATE.selectedPlan
    },
    billHorizon: {
      type: 'enum',
      options: [...HORIZONS],
      default: DEFAULT_STATE.billHorizon
    },
    annualKwh: {
      type: 'int',
      min: 0,
      max: MAX_ANNUAL_KWH,
      default: DEFAULT_STATE.annualKwh,
      v2String: true
    },
    standingAnnualCents: {
      type: 'int',
      min: 0,
      max: MAX_STANDING_CENTS,
      default: DEFAULT_STATE.standingAnnualCents,
      v2String: true
    },
    flatRateHc: {
      type: 'int',
      min: MIN_FLAT_RATE_HC,
      max: MAX_FLAT_RATE_HC,
      default: DEFAULT_STATE.flatRateHc,
      v2String: true
    },
    cashbackEur: {
      type: 'int',
      min: 0,
      max: MAX_CASHBACK_EUR,
      default: DEFAULT_STATE.cashbackEur,
      v2String: true
    },
    touDayRateHc: {
      type: 'int',
      min: MIN_DAY_RATE_HC,
      max: MAX_DAY_RATE_HC,
      default: DEFAULT_STATE.touDayRateHc,
      v2String: true
    },
    touNightRateHc: {
      type: 'int',
      min: MIN_NIGHT_RATE_HC,
      max: MAX_NIGHT_RATE_HC,
      default: DEFAULT_STATE.touNightRateHc,
      v2String: true
    },
    nightPct: {
      type: 'int',
      min: 0,
      max: MAX_PCT,
      default: DEFAULT_STATE.nightPct,
      v2String: true
    },
    evBoostPct: {
      type: 'int',
      min: 0,
      max: MAX_PCT,
      default: DEFAULT_STATE.evBoostPct,
      v2String: true
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['urban-avg', 'presetUrbanBtn'],
    ['wfh-daytime', 'presetWfhBtn'],
    ['rural-home', 'presetRuralBtn'],
    ['ev-home', 'presetEvBtn']
  ];

  // R266 guardrail: include traceRuleVal and every dynamic hint/sub-metric ID so error/draft states retract every derived DOM node.
  const DERIVED_OUTPUT_IDS = [
    'heroBillOut',
    'heroSubOut',
    'barFlatVal',
    'barTouVal',
    'barEvVal',
    'year2Out',
    'year2Sub',
    'avgRateOut',
    'avgRateSub',
    'vatPsoOut',
    'vatPsoSub',
    'savingsOut',
    'savingsSub',
    'kwhHint',
    'standingHint',
    'flatRateHint',
    'cashbackHint',
    'touDayHint',
    'touNightHint',
    'nightPctHint',
    'evBoostPctHint',
    'traceRuleVal'
  ];

  function planLabel(p, t) {
    if (p === 'flat') return t.planFlat;
    if (p === 'ev') return t.planEv;
    return t.planTou;
  }

  function horizonLabel(h, t) {
    return h === 'year2' ? t.horizonY2Label : t.horizonY1Label;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'ie-smart-energy',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    derivedOutputIds: DERIVED_OUTPUT_IDS,
    inputs: [
      {
        id: 'annualKwhInput',
        field: 'annualKwh',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_ANNUAL_KWH }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'annualKwhDown',
        stepUpId: 'annualKwhUp',
        stepDelta: 200,
        stepMin: 0,
        stepMax: MAX_ANNUAL_KWH
      },
      {
        id: 'standingAnnualInput',
        field: 'standingAnnualCents',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: 0, max: MAX_STANDING_CENTS }),
        formatDisplay: val => fmtScaledDec2(val),
        formatFocus: val => fmtScaledDec2(val),
        stepDownId: 'standingDown',
        stepUpId: 'standingUp',
        stepDelta: 1000,
        stepMin: 0,
        stepMax: MAX_STANDING_CENTS
      },
      {
        id: 'flatRateInput',
        field: 'flatRateHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: MIN_FLAT_RATE_HC, max: MAX_FLAT_RATE_HC }),
        formatDisplay: val => fmtScaledDec2(val),
        formatFocus: val => fmtScaledDec2(val),
        stepDownId: 'flatRateDown',
        stepUpId: 'flatRateUp',
        stepDelta: 50,
        stepMin: MIN_FLAT_RATE_HC,
        stepMax: MAX_FLAT_RATE_HC
      },
      {
        id: 'cashbackEurInput',
        field: 'cashbackEur',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_CASHBACK_EUR }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'cashbackDown',
        stepUpId: 'cashbackUp',
        stepDelta: 25,
        stepMin: 0,
        stepMax: MAX_CASHBACK_EUR
      },
      {
        id: 'touDayRateInput',
        field: 'touDayRateHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: MIN_DAY_RATE_HC, max: MAX_DAY_RATE_HC }),
        formatDisplay: val => fmtScaledDec2(val),
        formatFocus: val => fmtScaledDec2(val),
        stepDownId: 'touDayDown',
        stepUpId: 'touDayUp',
        stepDelta: 50,
        stepMin: MIN_DAY_RATE_HC,
        stepMax: MAX_DAY_RATE_HC
      },
      {
        id: 'touNightRateInput',
        field: 'touNightRateHc',
        parse: raw => parseStrictScaledDecimal(raw, { digits: 2, min: MIN_NIGHT_RATE_HC, max: MAX_NIGHT_RATE_HC }),
        formatDisplay: val => fmtScaledDec2(val),
        formatFocus: val => fmtScaledDec2(val),
        stepDownId: 'touNightDown',
        stepUpId: 'touNightUp',
        stepDelta: 50,
        stepMin: MIN_NIGHT_RATE_HC,
        stepMax: MAX_NIGHT_RATE_HC
      },
      {
        id: 'nightPctInput',
        field: 'nightPct',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_PCT }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'nightPctDown',
        stepUpId: 'nightPctUp',
        stepDelta: 5,
        stepMin: 0,
        stepMax: MAX_PCT
      },
      {
        id: 'evBoostPctInput',
        field: 'evBoostPct',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_PCT }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'evBoostPctDown',
        stepUpId: 'evBoostPctUp',
        stepDelta: 5,
        stepMin: 0,
        stepMax: MAX_PCT
      }
    ],
    segmented: [
      {
        selector: '[data-selected-plan]',
        datasetKey: 'selectedPlan',
        field: 'selectedPlan'
      },
      {
        selector: '[data-bill-horizon]',
        datasetKey: 'billHorizon',
        field: 'billHorizon'
      }
    ],
    renderView({ state, drafts, hasDraftError, t }) {
      const isY1 = state.billHorizon === 'year1';
      const heroLabelEl = el('heroLabelText');
      if (heroLabelEl) heroLabelEl.textContent = isY1 ? t.heroLabelYear1 : t.heroLabelYear2;
      const barsHeadingEl = el('barsHeadingText');
      if (barsHeadingEl) barsHeadingEl.textContent = isY1 ? t.barsHeadingYear1 : t.barsHeadingYear2;

      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('heroBillOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        let errTemplate = t.invalidIntFmt;
        if (res.status === 'notApplicable') errTemplate = t.dateNotApplicableHint;
        else if (res.errorKind === 'pctSum') errTemplate = t.invalidPctSumFmt;
        else if (res.errorKind === 'dec2') errTemplate = t.invalidDec2Fmt;
        else if (res.errorKind === 'rate') errTemplate = t.invalidRateFmt;
        else if (res.errorKind === 'pct') errTemplate = t.invalidPctFmt;
        const errMsg = errTemplate.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        for (const fillId of ['barFlatFill', 'barTouFill', 'barEvFill']) {
          const fNode = el(fillId);
          if (fNode) fNode.style.width = '0%';
        }
        heroOut.dataset.plan = 'paused';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const fmt = cents => fmtEurCents(cents);
      const fmtRate = hc => fmtCentsRateFromHc(hc);
      const fmtN = n => fmtInt(n);

      const selAnnual = fmt(res.selectedDisplayAnnualCents);
      const selMonthly = fmt(res.selectedDisplayMonthlyCents);
      const selUnit = fmt(res.selectedUnitCents);
      const standStr = fmt(state.standingAnnualCents);
      const effCbStr = fmt(res.selectedEffectiveCashbackCents);
      const yr2Str = fmt(res.selectedYear2Cents);
      const yr2MoStr = fmt(res.selectedYear2MonthlyCents);
      const vsCheapest = fmt(res.selectedVsCheapestCents);
      const vsRunnerUp = fmt(res.savingsVsRunnerUpCents);
      const vsHighest = fmt(res.savingsVsHighestCents);

      const selPlanName = planLabel(state.selectedPlan, t);
      const cheapestName = res.cheapestPlan === 'tie' ? t.statusExactTie : planLabel(res.cheapestPlan, t);
      const runnerUpName = planLabel(res.runnerUpPlan, t);
      const highestName = planLabel(res.highestPlan, t);

      heroOut.dataset.plan = state.selectedPlan;
      heroOut.textContent = t.heroBillFmt.replaceAll('{annual}', selAnnual);
      el('heroSubOut').textContent = (isY1 ? t.heroSubY1Fmt : t.heroSubY2Fmt)
        .replaceAll('{monthly}', selMonthly)
        .replaceAll('{unit}', selUnit)
        .replaceAll('{stand}', standStr)
        .replaceAll('{cb}', effCbStr)
        .replaceAll('{plan}', selPlanName);

      if (res.cheapestPlan === 'tie' && res.selectedVsCheapestCents === 0) {
        pill.dataset.status = 'tie';
        pill.textContent = t.statusExactTie;
      } else if (res.selectedVsCheapestCents === 0) {
        pill.dataset.status = 'best';
        pill.textContent = t.statusCheapest;
      } else {
        pill.dataset.status = state.selectedPlan;
        pill.textContent = t.statusAboveCheapestFmt
          .replaceAll('{extra}', vsCheapest)
          .replaceAll('{cheapest}', cheapestName);
      }

      const maxBarVal = Math.max(res.flatDisplayAnnualCents, res.touDisplayAnnualCents, res.evDisplayAnnualCents, 100);
      const pctW = v => (v > 0 ? Math.min(100, Math.max(5, (v / maxBarVal) * 100)) : 0);

      el('barFlatFill').style.width = `${pctW(res.flatDisplayAnnualCents).toFixed(1)}%`;
      el('barTouFill').style.width = `${pctW(res.touDisplayAnnualCents).toFixed(1)}%`;
      el('barEvFill').style.width = `${pctW(res.evDisplayAnnualCents).toFixed(1)}%`;

      el('barFlatVal').textContent = `${fmt(res.flatDisplayAnnualCents)}/yr (${fmt(res.flatDisplayMonthlyCents)}/mo)`;
      el('barTouVal').textContent = `${fmt(res.touDisplayAnnualCents)}/yr (${fmt(res.touDisplayMonthlyCents)}/mo)`;
      el('barEvVal').textContent = `${fmt(res.evDisplayAnnualCents)}/yr (${fmt(res.evDisplayMonthlyCents)}/mo)`;

      el('barRowFlat').classList.toggle('is-selected', state.selectedPlan === 'flat');
      el('barRowTou').classList.toggle('is-selected', state.selectedPlan === 'tou');
      el('barRowEv').classList.toggle('is-selected', state.selectedPlan === 'ev');

      // KPI 1: Ongoing Year-2+ Rate (discloses Year-1 cashback cliff!)
      el('year2Out').textContent = `${yr2Str}/yr`;
      el('year2Sub').textContent = res.selectedEffectiveCashbackCents > 0
        ? t.kpiYear2SubFmt.replaceAll('{moY2}', yr2MoStr).replaceAll('{cliff}', effCbStr)
        : t.kpiYear2NoCliffSub.replaceAll('{moY2}', yr2MoStr);

      // KPI 2: Weighted Unit Rate & All-In Rate
      el('avgRateOut').textContent = `${fmtRate(res.selectedAvgRateHc)}/kWh`;
      el('avgRateSub').textContent = state.annualKwh === 0
        ? t.kpiAvgRateZeroSub
        : t.kpiAvgRateSubFmt
            .replaceAll('{allIn}', fmtRate(res.effectiveAllInRateHc))
            .replaceAll('{flat}', fmtRate(state.flatRateHc))
            .replaceAll('{tou}', fmtRate(res.touAvgRateHc))
            .replaceAll('{ev}', fmtRate(res.evAvgRateHc));

      // KPI 3: 9% VAT & CRU PSO Levy
      el('vatPsoOut').textContent = `${fmt(res.selectedVatCents)}/yr`;
      el('vatPsoSub').textContent = t.kpiVatPsoSubFmt
        .replaceAll('{vat}', fmt(res.selectedVatCents))
        .replaceAll('{excl}', fmt(res.selectedExclVatCents));

      // KPI 4: Best Plan Savings
      el('savingsOut').textContent = res.savingsVsRunnerUpCents > 0
        ? `−${vsRunnerUp}/yr`
        : `${fmt(0)}/yr`;
      el('savingsSub').textContent = res.cheapestPlan === 'tie'
        ? t.kpiSavingsTieSub
        : t.kpiSavingsSubFmt
            .replaceAll('{best}', cheapestName)
            .replaceAll('{sav}', vsRunnerUp)
            .replaceAll('{runnerUp}', runnerUpName)
            .replaceAll('{maxSav}', vsHighest)
            .replaceAll('{highest}', highestName);

      // Field hints
      el('kwhHint').textContent = state.annualKwh === 0
        ? t.kwhHintZero
        : t.kwhHintFmt
            .replaceAll('{mo}', fmtN(Math.round(state.annualKwh / 12)))
            .replaceAll('{day}', fmtN(res.dayPct))
            .replaceAll('{peak}', fmtN(res.peakPct));
      el('standingHint').textContent = t.standingHintFmt
        .replaceAll('{fixed}', fmt(res.fixedAnnualInclCents));
      el('flatRateHint').textContent = t.flatRateHintFmt
        .replaceAll('{yr}', fmt(res.flatUnitCents));
      el('cashbackHint').textContent = t.cashbackHintFmt
        .replaceAll('{eff}', effCbStr);
      el('touDayHint').textContent = t.touDayHintFmt
        .replaceAll('{touPeak}', fmtRate(res.touPeakRateHc))
        .replaceAll('{evDay}', fmtRate(res.evDayRateHc))
        .replaceAll('{evPeak}', fmtRate(res.evPeakRateHc));
      el('touNightHint').textContent = t.touNightHintFmt
        .replaceAll('{evNight}', fmtRate(res.evNightRateHc));
      el('nightPctHint').textContent = t.nightPctHintFmt
        .replaceAll('{touNight}', fmtN(res.touNightTotalPct))
        .replaceAll('{day}', fmtN(res.dayPct))
        .replaceAll('{peak}', fmtN(res.peakPct));
      el('evBoostPctHint').textContent = t.evBoostPctHintFmt
        .replaceAll('{sum}', fmtN(res.touNightTotalPct));

      // Insight banner
      if (state.annualKwh === 0) {
        banner.dataset.tone = 'neutral';
        banner.textContent = t.insightZeroKwhFmt
          .replaceAll('{stand}', standStr)
          .replaceAll('{annual}', selAnnual)
          .replaceAll('{yr2}', yr2Str);
      } else if (res.cheapestPlan === 'tie') {
        banner.dataset.tone = 'neutral';
        banner.textContent = t.insightTieFmt
          .replaceAll('{kwh}', fmtN(state.annualKwh))
          .replaceAll('{annual}', fmt(res.cheapestAnnualCents))
          .replaceAll('{monthly}', fmt(res.cheapestMonthlyCents));
      } else if (state.selectedPlan === res.cheapestPlan) {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightCheapestFmt
          .replaceAll('{selected}', selPlanName)
          .replaceAll('{kwh}', fmtN(state.annualKwh))
          .replaceAll('{day}', fmtN(res.dayPct))
          .replaceAll('{peak}', fmtN(res.peakPct))
          .replaceAll('{night}', fmtN(state.nightPct))
          .replaceAll('{ev}', fmtN(state.evBoostPct))
          .replaceAll('{gap}', vsRunnerUp)
          .replaceAll('{runnerUp}', runnerUpName)
          .replaceAll('{yr2}', yr2Str);
      } else {
        banner.dataset.tone = state.selectedPlan === 'ev' ? 'warn' : 'flat';
        banner.textContent = t.insightSelectedAboveFmt
          .replaceAll('{selected}', selPlanName)
          .replaceAll('{extra}', vsCheapest)
          .replaceAll('{cheapest}', cheapestName)
          .replaceAll('{cheapestAmt}', fmt(res.cheapestAnnualCents))
          .replaceAll('{kwh}', fmtN(state.annualKwh))
          .replaceAll('{yr2}', yr2Str);
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: zero personal kWh, rates, or cashback unless explicitly opted in.
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const fmt = cents => fmtEurCents(cents);
      const summary = t.summaryTemplate
        .replaceAll('{horizon}', horizonLabel(state.billHorizon, t))
        .replaceAll('{kwh}', fmtInt(state.annualKwh))
        .replaceAll('{plan}', planLabel(state.selectedPlan, t))
        .replaceAll('{annual}', fmt(res.selectedDisplayAnnualCents))
        .replaceAll('{monthly}', fmt(res.selectedDisplayMonthlyCents))
        .replaceAll('{yr2}', fmt(res.selectedYear2Cents))
        .replaceAll('{flat}', fmt(res.flatDisplayAnnualCents))
        .replaceAll('{tou}', fmt(res.touDisplayAnnualCents))
        .replaceAll('{ev}', fmt(res.evDisplayAnnualCents))
        .replaceAll('{vat}', fmt(res.selectedVatCents));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.csvHorizon }, { kind: 'text', value: horizonLabel(state.billHorizon, t) }, { kind: 'text', value: 'IE CRU 2026-27' }],
        [{ kind: 'text', value: t.csvSelectedPlan }, { kind: 'text', value: planLabel(state.selectedPlan, t) }, { kind: 'text', value: 'IE-National' }],
        [{ kind: 'text', value: t.csvAnnualKwh }, { kind: 'validated-number', minor: BigInt(state.annualKwh), digits: 0 }, { kind: 'text', value: 'kWh/yr' }],
        [{ kind: 'text', value: t.csvStandingCharge }, { kind: 'validated-number', minor: BigInt(state.standingAnnualCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvPsoLevy }, { kind: 'validated-number', minor: 667n, digits: 2 }, { kind: 'text', value: 'EUR/yr (CRU2026107)' }],
        [{ kind: 'text', value: t.csvCashback }, { kind: 'validated-number', minor: BigInt(state.cashbackEur * 100), digits: 2 }, { kind: 'text', value: 'EUR (Nominal Year 1)' }],
        [{ kind: 'text', value: t.csvAppliedCashback }, { kind: 'validated-number', minor: BigInt(res.selectedEffectiveCashbackCents), digits: 2 }, { kind: 'text', value: 'EUR (Applied Year 1)' }],
        [{ kind: 'text', value: t.csvLoadSplit }, { kind: 'text', value: `${res.dayPct}% / ${res.peakPct}% / ${state.nightPct}% / ${state.evBoostPct}%` }, { kind: 'text', value: 'Day/Peak/Night/EV' }],
        [{ kind: 'text', value: t.csvFlatAvgRate }, { kind: 'validated-number', minor: BigInt(state.flatRateHc), digits: 2 }, { kind: 'text', value: 'c/kWh' }],
        [{ kind: 'text', value: t.csvTouAvgRate }, { kind: 'validated-number', minor: BigInt(res.touAvgRateHc), digits: 2 }, { kind: 'text', value: 'c/kWh' }],
        [{ kind: 'text', value: t.csvEvAvgRate }, { kind: 'validated-number', minor: BigInt(res.evAvgRateHc), digits: 2 }, { kind: 'text', value: 'c/kWh' }],
        [{ kind: 'text', value: t.csvSelectedUnit }, { kind: 'validated-number', minor: BigInt(res.selectedUnitCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvSelectedExclVat }, { kind: 'validated-number', minor: BigInt(res.selectedExclVatCents), digits: 2 }, { kind: 'text', value: 'EUR/yr (Excl. 9% VAT)' }],
        [{ kind: 'text', value: t.csvSelectedVat }, { kind: 'validated-number', minor: BigInt(res.selectedVatCents), digits: 2 }, { kind: 'text', value: 'EUR/yr (9% VAT)' }],
        [{ kind: 'text', value: t.csvFlatAnnual }, { kind: 'validated-number', minor: BigInt(res.flatDisplayAnnualCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvTouAnnual }, { kind: 'validated-number', minor: BigInt(res.touDisplayAnnualCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvEvAnnual }, { kind: 'validated-number', minor: BigInt(res.evDisplayAnnualCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }],
        [{ kind: 'text', value: t.csvSelectedYear2 }, { kind: 'validated-number', minor: BigInt(res.selectedYear2Cents), digits: 2 }, { kind: 'text', value: 'EUR/yr (Ongoing)' }],
        [{ kind: 'text', value: t.csvSavingsVsRunnerUp }, { kind: 'validated-number', minor: BigInt(res.savingsVsRunnerUpCents), digits: 2 }, { kind: 'text', value: 'EUR/yr' }]
      ];
    }
  });

  // Wire 4 Irish household load presets
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      workbench.applyExternalState(
        { ...preset },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = ieCalcMod;
}
})();
