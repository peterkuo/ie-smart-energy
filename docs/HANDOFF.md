# Handoff — `ie-smart-energy`

- **Status**: `v001 · Beta` built, pending parent review / GH publish (lock intentionally kept OPEN; uncommitted).
- **Region / Class**: `(A)`-class `data-region="IE"`, `IE-National`, `Europe/Dublin`, ISO 4217 `EUR`, UI `[en]` + 18-language `tools/directory-names.json`.
- **R219 Test Profile**: [tools/test-profile.json](../tools/test-profile.json) (`confirmed`, `v001`).

## Verified Official Ireland 2026–2027 Statutory Parameters

1. **CRU PSO Levy (1 Oct 2026 – 30 Sep 2027)**:
   - Source: Commission for Regulation of Utilities (`cru.ie`), Decision Paper `CRU2026107` (published 29 July 2026; total revenue requirement €41.48M).
   - Domestic residential rate: **€0.51/month** (**€6.12/year**) excl. VAT → **€0.56/month** (**€6.67/year**) incl. 9% VAT (down ~66% from 2025/26's €2.01/mo Oct–Nov 2025 and €1.46/mo Dec 2025–Sep 2026).
2. **9% Reduced Electricity VAT (Extended through 31 Dec 2030)**:
   - Source: Revenue Commissioners (`revenue.ie`) & Government of Ireland (`gov.ie`), Budget 2026 / Finance Act s.69.
   - Applies across unit charges (kWh), standing charges, and the CRU PSO levy.
3. **CRU 4,200 kWh Benchmark & Irish Smart Meter Tariffs (2026)**:
   - Standard 24-Hr Flat (~`33.50 c/kWh` incl. 9% VAT), Smart TOU (Day `08:00–17:00` & `19:00–23:00` ~`34.50 c/kWh`, Peak `17:00–19:00` `+7.00c` = `41.50c`, Night `23:00–08:00` ~`18.50c`), Smart EV Boost (`02:00–05:00` ultra-low `9.50 c/kWh`).
   - Standing Charge: Urban DG1 ~`€268.00/yr`, Rural DG2 ~`€338.00/yr` (incl. 9% VAT, user-editable).
   - Year-1 Welcome Cashback (`€0–€400`) disclosed separately from Ongoing Year-2+ renewal cost.

## Architecture & Guardrails

- Pure deterministic `BigInt` math in [tools/calculator-kit/descriptor.json](../tools/calculator-kit/descriptor.json) with 18 independent-hand-calculation oracles + 8 R230 probes in [tools/oracles/index.json](../tools/oracles/index.json).
- R266 guardrails: `DERIVED_OUTPUT_IDS` includes `'traceRuleVal'` and every dynamic hint/sub-metric node; default-deny Share (`privacy.share: "none"` + `#shareIncludeScenarioBtn`); clean `0 kWh` tie & cashback floor handling.

- **Codex R2 Audit**: PASS (97/100, 0 P0 / 0 P1 / 0 P2) — CRU 2026/27 PSO Levy (€6.67/yr incl. 9% VAT), 9% VAT through 2030, single-round weighted numerator, exact 2-way tie monthly cost & 19/19 Oracles verified. Ready for GH 發布員 single-line repo creation & GitHub Pages publish.

