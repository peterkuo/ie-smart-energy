import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, matchLanguage, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  normalizeStateRuntime,
  parseStrictQuantityInt,
  parseStrictScaledDecimal,
  fmtEurCents,
  fmtSignedEurCents,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeIrelandSmartEnergy
} = require('../app.js');
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and distinguishes draft from verified coverage', t => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  if (plan.status !== 'planned') t.diagnostic('R219 scope pending. Structural verification only. Run test-profile.mjs --require-confirmed before delivery.');
});

test('manual update instructions require a visible update control and IE data-region', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="en"[^>]*\bdata-region="IE"/);
  assert.doesNotMatch(page, /class="compare-bars"[^>]*aria-hidden="true"/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('(A) class IE-National region UI: single-language [en] locale, complete labels, safe fallback', () => {
  assert.deepEqual(Object.keys(messages), ['en']);
  const t = messages.en;
  for (const field of Object.keys(t)) assert.ok(t[field]?.trim(), 'en ' + field);
  for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field], field);
  assert.equal(matchLanguage('en-IE'), 'en');
  assert.equal(detectLanguage(['ga-IE']), 'en');
  assert.equal(detectLanguage(['zh-TW']), 'en');
});

test('Ireland CRU 2026-2027 Smart Meter (Flat vs TOU vs EV Boost) + PSO €6.67 + 9% VAT + Cashback accuracy', () => {
  // 1. Default CRU Urban Average (4,200 kWh, €268 standing, €150 cashback, 25% night, 0% EV)
  const std = computeIrelandSmartEnergy();
  assert.equal(std.ok, true);
  assert.equal(std.dayPct, 60);
  assert.equal(std.peakPct, 15);
  assert.equal(std.touAvgRateHc, 3155);
  assert.equal(std.evAvgRateHc, 3330);
  assert.equal(std.fixedAnnualInclCents, 27467);
  assert.equal(std.selectedYear2Cents, 159977);
  assert.equal(std.selectedYear1Cents, 144977);
  assert.equal(std.selectedDisplayAnnualCents, 144977);
  assert.equal(std.selectedDisplayMonthlyCents, 12081);
  assert.equal(std.selectedExclVatCents, 146768);
  assert.equal(std.selectedVatCents, 13209);
  assert.equal(std.flatDisplayAnnualCents, 153167);
  assert.equal(std.evDisplayAnnualCents, 152327);
  assert.equal(std.cheapestPlan, 'tou');
  assert.equal(std.savingsVsRunnerUpCents, 7350);

  // 2. Year-2 Ongoing horizon discloses full renewal rate without €150 cashback
  const yr2 = computeIrelandSmartEnergy({ billHorizon: 'year2' });
  assert.equal(yr2.selectedDisplayAnnualCents, 159977);
  assert.equal(yr2.selectedDisplayMonthlyCents, 13331);

  // 3. Daytime WFH (10% night, 0% EV) -> 24-Hr Flat wins!
  const wfh = computeIrelandSmartEnergy(PRESET_SCENARIOS['wfh-daytime']);
  assert.equal(wfh.ok, true);
  assert.equal(wfh.cheapestPlan, 'flat');

  // 4. EV Home (7,500 kWh, 20% night, 35% EV Boost 02:00-05:00 @ 9.50c) -> Smart EV Boost wins!
  const ev = computeIrelandSmartEnergy(PRESET_SCENARIOS['ev-home']);
  assert.equal(ev.ok, true);
  assert.equal(ev.evAvgRateHc, 2470);
  assert.equal(ev.cheapestPlan, 'ev');
  assert.equal(ev.selectedYear2Cents, 212717);
  assert.equal(ev.selectedYear1Cents, 192717);

  // 5. Zero kWh exact tie & cashback floor at €0.00
  const zeroTie = computeIrelandSmartEnergy({ annualKwh: 0, cashbackEur: 0 });
  assert.equal(zeroTie.ok, true);
  assert.equal(zeroTie.cheapestCode, 3);
  assert.equal(zeroTie.cheapestPlan, 'tie');
  assert.equal(zeroTie.selectedDisplayAnnualCents, 27467);
  assert.equal(zeroTie.effectiveAllInRateHc, 0);

  const zeroFloor = computeIrelandSmartEnergy({ annualKwh: 0, cashbackEur: 400 });
  assert.equal(zeroFloor.selectedYear1Cents, 0);
  assert.equal(zeroFloor.selectedYear2Cents, 27467);

  // 6. Night % + EV Boost % > 100% preserves both inputs without silent clamp & rejects cleanly (P1-01)
  const normOverflow = normalizeStateRuntime({ ...DEFAULT_STATE, nightPct: 90, evBoostPct: 11 });
  assert.equal(normOverflow.nightPct, 90);
  assert.equal(normOverflow.evBoostPct, 11);
  const badPct = computeIrelandSmartEnergy({ nightPct: 90, evBoostPct: 11 });
  assert.equal(badPct.ok, false);
  assert.equal(badPct.actionsAllowed, false);
  assert.equal(badPct.errorKind, 'pctSum');

  // 7. Single HALF_UP on annual energy cost without pre-rounding weighted rate (P1-02)
  const noPreRound = computeIrelandSmartEnergy({
    annualKwh: 30000,
    flatRateHc: 3156,
    touDayRateHc: 3450,
    touNightRateHc: 1852,
    nightPct: 25,
    evBoostPct: 0,
    cashbackEur: 150
  });
  assert.equal(noPreRound.ok, true);
  assert.equal(noPreRound.touDisplayAnnualCents, 959117);
  assert.equal(noPreRound.flatDisplayAnnualCents, 959267);
  assert.equal(noPreRound.cheapestPlan, 'tou');
  assert.equal(noPreRound.savingsVsRunnerUpCents, 150);

  // 8. 2-way lowest tie uses tied lowest plan's monthly cost, not non-lowest selected plan (P1-03)
  const twoWayTie = computeIrelandSmartEnergy({
    selectedPlan: 'ev',
    flatRateHc: 3155
  });
  assert.equal(twoWayTie.ok, true);
  assert.equal(twoWayTie.cheapestCode, 3);
  assert.equal(twoWayTie.cheapestPlan, 'tie');
  assert.equal(twoWayTie.cheapestAnnualCents, 144977);
  assert.equal(twoWayTie.cheapestMonthlyCents, 12081);
  assert.equal(twoWayTie.selectedDisplayMonthlyCents, 12694);

  // 9. All 4 presets evaluate cleanly
  for (const preset of Object.values(PRESET_SCENARIOS)) {
    const r = computeIrelandSmartEnergy(preset);
    assert.equal(r.ok, true);
    assert.ok(r.selectedDisplayAnnualCents > 0);
  }
});

test('strict numeric parsing & R266 EUR cents formatting (no negative zero)', () => {
  assert.equal(parseStrictQuantityInt('4200', { min: 0, max: 30000 }).value, 4200);
  for (const bad of ['', '-1', '4,200', '4200.5', '30001']) {
    assert.equal(parseStrictQuantityInt(bad, { min: 0, max: 30000 }).ok, false, 'should reject ' + bad);
  }
  assert.equal(parseStrictScaledDecimal('268.00', { digits: 2, min: 0, max: 60000 }).value, 26800);
  for (const bad of ['', '-1.00', '268.005', '600.01', '1,200.00']) {
    assert.equal(parseStrictScaledDecimal(bad, { digits: 2, min: 0, max: 60000 }).ok, false, 'should reject ' + bad);
  }
  assert.equal(fmtEurCents(0), '€0.00');
  assert.equal(fmtEurCents(-0), '€0.00');
  assert.equal(fmtSignedEurCents(0), '€0.00');
  assert.equal(fmtSignedEurCents(-7350), '−€73.50');
  assert.equal(fmtSignedEurCents(7350), '+€73.50');
});

test('scenario hash encode/decode round-trips cleanly and rejects tampered hashes', () => {
  const hash = encodeScenarioHash(PRESET_SCENARIOS['ev-home']);
  const parsed = parseScenarioHash(hash);
  assert.deepEqual(parsed, PRESET_SCENARIOS['ev-home']);
  assert.equal(parseScenarioHash('#np=70&ev=40'), null);
  assert.equal(parseScenarioHash('#k=-10'), null);
  assert.equal(parseScenarioHash('#p=invalid'), null);
});

test('LAW_META & R130/R196 review checkpoint', () => {
  assert.equal(LAW_META.region, 'IE');
  assert.equal(LAW_META.jurisdiction, 'IE-National');
  assert.equal(LAW_META.effectiveFrom, '2026-10-01');
  assert.equal(LAW_META.reviewDue, '2027-10-01');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2027-10-02T12:00:00Z')), true);

  const draftBad = evaluateRuntimeWithDrafts(DEFAULT_STATE, { annualKwh: '' });
  assert.equal(draftBad.ok, false);
  assert.equal(draftBad.actionsAllowed, false);
});

test('version history and offline HTML are in sync and valid', () => {
  const offline = read('offline.html');
  assert.equal(offline, offlineHTML(), 'Run node tools/offline.mjs to refresh offline.html');
  assert.match(offline, /<meta name="robots" content="noindex">/);
  assert.match(offline, /id="moreApps"/);
  assert.ok(existsSync('history/index.json'));
  const history = JSON.parse(read('history/index.json'));
  assert.ok(Array.isArray(history));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('calc.js'), true);
  assert.equal(isAllowedPreviewFile('../secret.txt'), false);
  assert.equal(typeof fixedHTML, 'function');
});

test('service worker caches every local HTML asset and offline.html', () => {
  const swText = read('sw.js');
  const ctx = {
    self: {
      registration: { scope: 'https://peterkuo.github.io/ie-smart-energy/' },
      addEventListener() {},
      skipWaiting() {}
    }
  };
  runInNewContext(swText + '\nglobalThis.__swFiles = files;', ctx);
  const swFiles = new Set(ctx.__swFiles);
  for (const required of ['./', './index.html', './style.css', './app.js', './calc-kit.js', './calc-descriptor.js', './calc.js', './locales.js', './version.js', './offline.html', './manifest.webmanifest']) {
    assert.ok(swFiles.has(required), 'SW missing ' + required);
  }
  const icons = readdirSync('icons').filter(f => f.endsWith('.png'));
  assert.ok(icons.length >= 3);
});

test('tools/directory-names.json covers all 18 public directory languages', () => {
  const names = JSON.parse(read('tools/directory-names.json'));
  validateDirectoryNames(names);
});
