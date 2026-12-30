# LAW-SPEC — `ie-smart-energy` (`Ireland` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ie-smart-energy`
- **Primary Model / Region**: `M02` · `IE` (`timeZone`: `Europe/Dublin`)
- **Active Law Window**: `2026-10-01` to `2027-09-30` (`reviewDue`: `2026-12-31`)
- **R0 Status**: `R0-VERIFIED` (Checked At: `2026-12-31`)
- **Rule pin**: IE.CRU.PSO@2026.10 (S1, S2, S5), IE.VAT.Electricity@FA2025.s69 (S3), IE.ESBN.Smart@2026 (S4), IE.ElectricIreland.Examples@2026.10.14 (S6–S9). Offline evidence SHA-256 (sections 2–3, UTF-8 LF through final content line): `965dd0315b33b392a5b74dde3c725528bc287a08f5cd3bdc398f6f3676a76cb0`.
- **Review**: Independent second review confirmed the dated primary schedules, reference calculations and runtime outputs within the scope in section 6.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | CRU2026107, Tables 1 and 4 and Appendix 1 Figure 8 | 2026-10-01 to 2027-09-30 | `in-force` | https://cruie-live-96ca64acab2247eca8a850a7e54b-5b34f62.divio-media.com/documents/2026-27_PSO_Final_Decision_Paper_1.pdf |
| S2 | CRU, approved network charges and PSO levy | from 2026-10-01 | `in-force` | https://www.cru.ie/about-us/news/cru-approves-202627-electricity-network-charges-and-reduced-pso-levy/ |
| S3 | Revenue, Finance Act 2025 section 69, VATCA 2010 s46(1)(caa) | through 2030-12-31 | `in-force` | https://www.revenue.ie/ga/tax-professionals/documents/notes-for-guidance/vat/vat-guidance-notes-fa2025.pdf#page=4 |
| S4 | ESB Networks, smart meter register definitions | 2026 register convention | `in-force` | https://www.esbnetworks.ie/services/manage-my-meter/about-smart-meters/smart-meters-and-data |
| S5 | Electric Ireland, PSO billing guidance | 2026-10-01 to 2027-09-30 | `in-force` | https://www.electricireland.ie/residential/help/bills-payments/is-the-pso-levy-increasing |
| S6 | Electric Ireland, 24-hour meter price schedule | 2026-10-14 until changed | `in-force` | https://prd-cdn.electricireland.ie/media/docs/default-source/price-plans/residential/2026/1026_pp_standard_elec.pdf#page=1 |
| S7 | Electric Ireland, Home Electric +16 Standard Smart Tariff | 2026-10-14 until changed | `in-force` | https://prd-cdn.electricireland.ie/media/docs/default-source/price-plans/residential/2026/1026_pp_he_sst_saver_plus_16.pdf#page=1 |
| S8 | Electric Ireland, fixed-term Night Boost | 2026-10-14 until changed | `in-force` | https://prd-cdn.electricireland.ie/media/docs/default-source/price-plans/residential/2026/1026_pp_he_plus_nb_fix.pdf#page=1 |
| S9 | Electric Ireland, estimated annual bill and first year cost | 2026 method only | `in-force` | https://www.electricireland.ie/residential/help/detail/first-year-cost |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

Republic of Ireland. Domestic electricity imports, euros. PSO year October 1, 2026 to September 30, 2027. The 2026 review covers the part of that year from October 1 to December 31. Supplier examples apply only from their own start dates. Consumers must check subsequent price changes.

| Customer category (S1 Table 4) | Monthly PSO before VAT | Scope |
|---|---:|---|
| Domestic | €0.51 per customer | included |
| Small commercial, MIC below 30 kVA | €1.93 per customer | excluded |
| Medium/large commercial, MIC at least 30 kVA | €0.24 per kVA | excluded |

S1 Appendix 1 Figure 8 explicitly treats the €6.09 annual allocation as informational. Its domestic monthly column reads €0.51, while adjacent prose says €0.50. Use €0.51 consistently with S1 Tables 1 and 4, S2 and the actual price schedules S6–S8. S3 applies 9% VAT to electricity through December 31, 2030. S5–S7 provide the practical check on gross charges.

S4 standard smart registers, local civil time, end boundary excluded. Day runs 08:00–17:00 and 19:00–23:00. Peak runs 17:00–19:00. Night runs 23:00–08:00. A special charging window depends on the plan. S8 quotes 02:00–04:00, with all 08:00–23:00 billed as day.

| Supplier illustration, published base prices before conditional savings | Unit prices in VAT-inclusive cents/kWh | Annual urban / rural standing incl. VAT |
|---|---|---|
| S6 flat 24h | 38.04 | €250.77 / €314.98 |
| S7 smart day / peak / night | 40.54 / 43.25 / 21.30 | €250.77 / €314.98 |
| S8 day / ordinary night / boost | 39.78 / 19.62 / 11.51 | €328.58 / €400.48 |

### 3.2 Formula, Calculation Order & Statutory Rounding

1. Compute monthly gross PSO 0.51 × 1.09 = 0.5559 → €0.56. Compute the annual amount from the untaxed monthly levy, 12 × 0.51 × 1.09 = 6.6708 → €6.67 (S5). Do not multiply the rounded monthly display by 12.
2. Select each plan’s actual tariff periods. Allocate each imported kWh exactly once. Let D, P and N be disjoint day, peak and night quantities. Let B be the subset of night kWh in a cheaper window. Q = D + P + N, 0 ≤ B ≤ N. Flat cost in cents = Q × flat. Smart cost = D × day + P × peak + N × night. For a separate boost replace N × night with (N − B) × night + B × boost. For S8 combine D and P at the day price.
3. Divide by 100 and add the applicable annual standing charge and annual levy. Avoid applying VAT twice. Compare recurring gross bills separately from each first year net bill after its own eligible one-off credit (S9). Apply savings only when supported by the offer. Annualised repeat costs require unchanged prices and eligibility.
4. Retain precision until converting totals to cents, nearest cent with ties up in these examples. S5–S9 support price presentation and gross levy, without prescribing every supplier’s intermediate bill rounding order.

### 3.3 Eligibility, Exceptions & Exclusions

A domestic connection incurs fixed charges even with zero imports. Smart rates require compatible registers or half-hourly readings and relevant consent. Fixed-term exit fees, exports, government credits, arrears, dynamic half-hourly prices, dual fuel and VAT changes outside the window are excluded. Supplier conditions and tariff availability require confirmation.

**Statutory Rules vs Local Conventions / Product Assumptions**: Only the applicable levy and tax are common to these residential illustrations. Retail prices, discounts, peak uplift, standing charges, boost hours and welcome credits are contractual inputs. Using a single standing charge for every plan is a sensitivity comparison. S6–S8 show why it cannot substitute for separate offers. No assertion of an available offer at hypothetical prices is intended.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

S1–S9. Supplier examples use gross base rates before discounts. The two scenarios in cases 4–5 are illustrative comparisons.

1. **Case 1 (S6 urban flat)**: 4,200 kWh × 38.04 ÷ 100 + 250.77 + 6.67 = **€1,855.12**.
2. **Case 2 (S7 rural smart)**: Day 2,000, peak 500 and night 1,500 kWh. 810.80 + 216.25 + 319.50 + 314.98 + 6.67 = **€1,668.20**.
3. **Case 3 (S8 urban charging)**: 2,000 day, 1,000 ordinary night and 1,000 boost kWh. 795.60 + 196.20 + 115.10 + 328.58 + 6.67 = **€1,442.15**.
4. **Case 4 (hypothetical, one-off credit)**: Q 4,000, D 2,000, P 400, N 1,600, B 400. Prices in cents 30 flat, 32 day, 39 peak, 18 night, 9.50 boost. Flat €1,200, smart €640 + €156 + €288 = €1,084, boost €1,084 − €34 = €1,050. Add €250 standing plus €6.67 PSO to each → **€1,456.67 / €1,340.67 / €1,306.67**. A €150 credit on the boost contract alone makes its first year **€1,156.67**.
5. **Case 5 (zero imports, no credit)**: At the same standing charge, 0 × any unit price + 250 + 12 × 0.51 × 1.09 = 256.6708 → **€256.67** on all plans.

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| 2026-12-31 | PSO year change | `verified-enacted-in-force` | S1 Tables 1, 4 and S2, S5–S8 | Use €0.51 per month before tax, supported by the operative tables and published charges despite conflicting appendix prose. |
| 2026-12-31 | Electricity VAT extension | `verified-enacted-in-force` | S3 | Use 9% once. |
| 2026-12-31 | Multiplying gross monthly PSO by twelve gives €6.72 | `misread-or-false-alarm` | S1, S5, S6 | Annualise before gross rounding. |
| 2026-12-31 | Cases 2–4 differ from a supplier or independently chosen hypothetical contract | `misread-or-false-alarm` | S4, S6–S9 | Preserve the separate plan examples and document fixed assumptions in §6. No evidence of a changed statutory rate. |

- **MATCH for the disclosed domestic levy and hypothetical comparison.** After the initial check, compared calc.js and tools/calculator-kit/descriptor.json with S1–S9. The PSO constants (€6.12 before VAT and €6.67 gross), VAT divisor 109 and published register hours agree. options.evaluationDate accepted 2026-10-01, 2026-12-31 and 2027-09-30. 2026-09-30 and 2027-10-01 were notApplicable with actions disabled. The UI pins the rule period and has a review notice.
- Case 1 returned €1,855.12 and case 5 €256.67 on every plan at zero load with no credit. At €400 cashback and zero load the credit capped at €256.67 and year one was €0. The shared bonus and standing charge apply to all plans. 91% ordinary night + 10% boost was invalid.
- Cases 2 and 3 show the **limit of supplier matching**. At 4,000 kWh the model rounds case 2’s 37.5% night to 38%, assigns 15% peak and uses 47.54c peak with a 40.54c day rate, giving €1,692.80 instead of €1,668.20. For case 3, setting base day/night to 37.78c/18.62c reproduces the S8 EV day/night rates via +2c/+1c. With night and boost each 25%, the extra 7c peak premium and 9.50c boost still produce €1,464.05 versus €1,442.15. Its 02:00–05:00 window also differs from S8. These are visible scenario assumptions. S7 and S8 are separate offers.
- Case 4 inputs 30% ordinary night and 10% boost leave 15% peak (capped at the residual non-night share) and 45% day. At the model rates, smart energy is 1,800 × €0.32 + 600 × €0.39 + 1,600 × €0.18 = €1,098. EV energy is 1,800 × €0.34 + 600 × €0.41 + 1,200 × €0.19 + 400 × €0.095 = €1,124. Actual recurring results €1,456.67 / €1,354.67 / €1,380.67 match those assumptions. A common €150 credit reduces each result once. The comparator cannot establish the cheapest real supplier from offers with distinct fees, bonuses or peak rates. Independent review completed for this comparison only.

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
