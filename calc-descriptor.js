'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ie-smart-energy",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "IE",
    "jurisdiction": "IE-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-10-01",
    "effectiveTo": "2027-09-30",
    "reviewDue": "2027-10-01",
    "authority": "Commission for Regulation of Utilities (CRU) & Revenue Commissioners",
    "officialUrl": "https://www.cru.ie/",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Dublin",
    "sources": [
      "Commission for Regulation of Utilities (CRU) Decision Paper CRU2026107 (published 29 July 2026, cru.ie): Public Service Obligation (PSO) Levy for 1 October 2026 to 30 September 2027 set at €41.48 million total revenue requirement, giving a domestic residential rate of €0.51/month (€6.12/year) excluding VAT and €0.56/month (€6.67/year) including 9% VAT (down ~66% from 2025/26's €2.01/month Oct–Nov 2025 and €1.46/month Dec 2025–Sep 2026).",
      "Revenue Commissioners & Government of Ireland (revenue.ie & gov.ie — Budget 2026 / Finance Act s.69): The temporary 9% second reduced VAT rate on electricity and natural gas supplies is extended through 31 December 2030. In Ireland, 9% VAT applies to unit charges (kWh), standing charges, and the CRU PSO levy.",
      "CRU & Irish Retail Electricity Smart Meter Benchmark (4,200 kWh/year standard household; Electric Ireland, Bord Gáis Energy, Energia, SSE Airtricity 2026 representative discounted tariffs incl. 9% VAT): Standard 24-Hour Flat ~33.50 c/kWh; Smart Time-of-Use (Day 08:00–17:00 & 19:00–23:00 ~34.50 c/kWh, Peak 17:00–19:00 +7.00 c/kWh = 41.50 c/kWh, Night 23:00–08:00 ~18.50 c/kWh); Smart EV Boost (Day +2.00 c/kWh, Peak +2.00 c/kWh, Night +1.00 c/kWh, EV Boost 02:00–05:00 ultra-low 9.50 c/kWh); ESB Networks Standing Charge Urban DG1 ~€268.00/yr vs Rural DG2 ~€338.00/yr incl. 9% VAT; New-Customer Welcome Cashback €0–€400 applied once in Year 1 only."
    ],
    "exclusions": [
      "Compares Republic of Ireland domestic smart meter electricity plans (Standard 24-Hour Flat vs Smart Time-of-Use vs Smart EV Boost) including ESB Networks standing charge, CRU 2026/27 PSO Levy (€6.67/yr incl. VAT), 9% reduced electricity VAT, and optional Year-1 welcome cashback disclosed separately from ongoing Year-2 rates. Excludes legacy non-smart Day/Night (MCC02) or Nightsaver meters, microgeneration Clean Export Guarantee (CEG) solar export credits, dual-fuel bundle discounts, free-day weekend plans, and Northern Ireland tariffs."
    ],
    "assumptions": [
      "All EUR amounts are computed in exact integer Euro-cents (1 EUR = 100c, BigInt, HALF_UP) using unit rates in hundredths of a cent per kWh (1 c/kWh = 100 hc). User-entered unit rates and annual standing charge are inclusive of 9% Irish electricity VAT to match Irish supplier price plans and Switcher.ie/Bonkers.ie quotes; pre-VAT supply cost is back-calculated via roundHalfUp(year2InclCents × 100 / 109) with VAT = Year-2 Incl − Excl. Year-1 welcome cashback (€0–€400) is deducted once from the Year-1 net annual bill (floored at €0.00) and omitted in Year 2+ so users see the ongoing renewal cost clearly. Load split enforces Night% + EV Boost% ≤ 100%; Peak (17:00–19:00) is modeled at min(15%, 100% − Night% − EV Boost%) and Day (08:00–17:00 & 19:00–23:00) receives the remainder. Under Smart TOU, EV Boost hours (02:00–05:00) are billed at the Smart Night rate."
    ]
  },
  "ruleSets": [
    {
      "id": "ie-cru-2026-27",
      "from": "2026-10-01",
      "toExclusive": "2027-10-01",
      "paramsRef": "cru2026_27"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "selectedPlan",
      "type": "enum",
      "options": [
        "flat",
        "tou",
        "ev"
      ],
      "default": "tou",
      "privacy": "public",
      "required": true
    },
    {
      "id": "billHorizon",
      "type": "enum",
      "options": [
        "year1",
        "year2"
      ],
      "default": "year1",
      "privacy": "public",
      "required": true
    },
    {
      "id": "annualKwh",
      "type": "integer",
      "min": "0",
      "max": "30000",
      "default": "4200",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "standingAnnualEur",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "60000",
      "default": "268.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "flatRateCents",
      "type": "decimal",
      "scale": 2,
      "min": "1000",
      "max": "7000",
      "default": "33.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "cashbackEur",
      "type": "integer",
      "min": "0",
      "max": "400",
      "default": "150",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "touDayRateCents",
      "type": "decimal",
      "scale": 2,
      "min": "1000",
      "max": "7000",
      "default": "34.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "touNightRateCents",
      "type": "decimal",
      "scale": 2,
      "min": "500",
      "max": "5000",
      "default": "18.50",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "nightPct",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "25",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "evBoostPct",
      "type": "integer",
      "min": "0",
      "max": "100",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "urban-avg",
      "kind": "synthetic",
      "values": {
        "selectedPlan": "tou",
        "billHorizon": "year1",
        "annualKwh": "4200",
        "standingAnnualEur": "268.00",
        "flatRateCents": "33.50",
        "cashbackEur": "150",
        "touDayRateCents": "34.50",
        "touNightRateCents": "18.50",
        "nightPct": "25",
        "evBoostPct": "0"
      }
    },
    {
      "id": "wfh-daytime",
      "kind": "synthetic",
      "values": {
        "selectedPlan": "flat",
        "billHorizon": "year1",
        "annualKwh": "4000",
        "standingAnnualEur": "268.00",
        "flatRateCents": "33.50",
        "cashbackEur": "150",
        "touDayRateCents": "34.50",
        "touNightRateCents": "18.50",
        "nightPct": "10",
        "evBoostPct": "0"
      }
    },
    {
      "id": "rural-home",
      "kind": "synthetic",
      "values": {
        "selectedPlan": "tou",
        "billHorizon": "year1",
        "annualKwh": "5200",
        "standingAnnualEur": "338.00",
        "flatRateCents": "33.50",
        "cashbackEur": "150",
        "touDayRateCents": "34.50",
        "touNightRateCents": "18.50",
        "nightPct": "28",
        "evBoostPct": "0"
      }
    },
    {
      "id": "ev-home",
      "kind": "synthetic",
      "values": {
        "selectedPlan": "ev",
        "billHorizon": "year1",
        "annualKwh": "7500",
        "standingAnnualEur": "268.00",
        "flatRateCents": "33.50",
        "cashbackEur": "200",
        "touDayRateCents": "34.50",
        "touNightRateCents": "18.50",
        "nightPct": "20",
        "evBoostPct": "35"
      }
    }
  ],
  "params": {
    "cru2026_27": {
      "maxAnnualKwh": "30000",
      "maxStandingCents": "60000",
      "minFlatRateHc": "1000",
      "maxFlatRateHc": "7000",
      "maxCashbackEur": "400",
      "minDayRateHc": "1000",
      "maxDayRateHc": "7000",
      "minNightRateHc": "500",
      "maxNightRateHc": "5000",
      "maxPct": "100",
      "monthsPerYear": "12",
      "hundred": "100",
      "tenThousand": "10000",
      "vatDivisor": "109",
      "psoAnnualExclCents": "612",
      "psoAnnualInclCents": "667",
      "touPeakSpreadHc": "700",
      "evDaySpreadHc": "200",
      "evNightSpreadHc": "100",
      "evBoostRateHc": "950",
      "standardPeakCapPct": "15"
    }
  },
  "nodes": [
    {
      "id": "checkedKwh",
      "op": "round.clamp",
      "args": [
        "$in.annualKwh"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAnnualKwh",
      "errorField": "annualKwh"
    },
    {
      "id": "checkedStandingCents",
      "op": "round.clamp",
      "args": [
        "$in.standingAnnualEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxStandingCents",
      "errorField": "standingAnnualEur"
    },
    {
      "id": "checkedFlatRateHc",
      "op": "round.clamp",
      "args": [
        "$in.flatRateCents"
      ],
      "hardMin": "$p.minFlatRateHc",
      "hardMax": "$p.maxFlatRateHc",
      "errorField": "flatRateCents"
    },
    {
      "id": "checkedCashbackEur",
      "op": "round.clamp",
      "args": [
        "$in.cashbackEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCashbackEur",
      "errorField": "cashbackEur"
    },
    {
      "id": "checkedTouDayRateHc",
      "op": "round.clamp",
      "args": [
        "$in.touDayRateCents"
      ],
      "hardMin": "$p.minDayRateHc",
      "hardMax": "$p.maxDayRateHc",
      "errorField": "touDayRateCents"
    },
    {
      "id": "checkedTouNightRateHc",
      "op": "round.clamp",
      "args": [
        "$in.touNightRateCents"
      ],
      "hardMin": "$p.minNightRateHc",
      "hardMax": "$p.maxNightRateHc",
      "errorField": "touNightRateCents"
    },
    {
      "id": "checkedNightPct",
      "op": "round.clamp",
      "args": [
        "$in.nightPct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPct",
      "errorField": "nightPct"
    },
    {
      "id": "checkedEvBoostPct",
      "op": "round.clamp",
      "args": [
        "$in.evBoostPct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPct",
      "errorField": "evBoostPct"
    },
    {
      "id": "touNightTotalPct",
      "op": "math.add",
      "args": [
        "$n.checkedNightPct",
        "$n.checkedEvBoostPct"
      ]
    },
    {
      "id": "rawRemainingDayPeakPct",
      "op": "math.sub",
      "args": [
        "$p.hundred",
        "$n.touNightTotalPct"
      ]
    },
    {
      "id": "remainingDayPeakPct",
      "op": "round.clamp",
      "args": [
        "$n.rawRemainingDayPeakPct"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxPct",
      "errorField": "evBoostPct"
    },
    {
      "id": "peakPct",
      "op": "math.min",
      "args": [
        "$p.standardPeakCapPct",
        "$n.remainingDayPeakPct"
      ]
    },
    {
      "id": "dayPct",
      "op": "math.sub",
      "args": [
        "$n.remainingDayPeakPct",
        "$n.peakPct"
      ]
    },
    {
      "id": "touPeakRateHc",
      "op": "math.add",
      "args": [
        "$n.checkedTouDayRateHc",
        "$p.touPeakSpreadHc"
      ]
    },
    {
      "id": "evDayRateHc",
      "op": "math.add",
      "args": [
        "$n.checkedTouDayRateHc",
        "$p.evDaySpreadHc"
      ]
    },
    {
      "id": "evPeakRateHc",
      "op": "math.add",
      "args": [
        "$n.touPeakRateHc",
        "$p.evDaySpreadHc"
      ]
    },
    {
      "id": "evNightRateHc",
      "op": "math.add",
      "args": [
        "$n.checkedTouNightRateHc",
        "$p.evNightSpreadHc"
      ]
    },
    {
      "id": "touDayTerm",
      "op": "math.mul",
      "args": [
        "$n.dayPct",
        "$n.checkedTouDayRateHc"
      ]
    },
    {
      "id": "touPeakTerm",
      "op": "math.mul",
      "args": [
        "$n.peakPct",
        "$n.touPeakRateHc"
      ]
    },
    {
      "id": "touNightTerm",
      "op": "math.mul",
      "args": [
        "$n.touNightTotalPct",
        "$n.checkedTouNightRateHc"
      ]
    },
    {
      "id": "touDayPeakTerm",
      "op": "math.add",
      "args": [
        "$n.touDayTerm",
        "$n.touPeakTerm"
      ]
    },
    {
      "id": "touRateSum",
      "op": "math.add",
      "args": [
        "$n.touDayPeakTerm",
        "$n.touNightTerm"
      ]
    },
    {
      "id": "touAvgRateHc",
      "op": "math.divRound",
      "args": [
        "$n.touRateSum",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "evDayTerm",
      "op": "math.mul",
      "args": [
        "$n.dayPct",
        "$n.evDayRateHc"
      ]
    },
    {
      "id": "evPeakTerm",
      "op": "math.mul",
      "args": [
        "$n.peakPct",
        "$n.evPeakRateHc"
      ]
    },
    {
      "id": "evNightTerm",
      "op": "math.mul",
      "args": [
        "$n.checkedNightPct",
        "$n.evNightRateHc"
      ]
    },
    {
      "id": "evBoostTerm",
      "op": "math.mul",
      "args": [
        "$n.checkedEvBoostPct",
        "$p.evBoostRateHc"
      ]
    },
    {
      "id": "evDayPeakTerm",
      "op": "math.add",
      "args": [
        "$n.evDayTerm",
        "$n.evPeakTerm"
      ]
    },
    {
      "id": "evNightBoostTerm",
      "op": "math.add",
      "args": [
        "$n.evNightTerm",
        "$n.evBoostTerm"
      ]
    },
    {
      "id": "evRateSum",
      "op": "math.add",
      "args": [
        "$n.evDayPeakTerm",
        "$n.evNightBoostTerm"
      ]
    },
    {
      "id": "evAvgRateHc",
      "op": "math.divRound",
      "args": [
        "$n.evRateSum",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "flatUnitCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.checkedFlatRateHc",
        "$p.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "touUnitCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.touRateSum",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "evUnitCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedKwh",
        "$n.evRateSum",
        "$p.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fixedAnnualInclCents",
      "op": "math.add",
      "args": [
        "$n.checkedStandingCents",
        "$p.psoAnnualInclCents"
      ]
    },
    {
      "id": "cashbackCents",
      "op": "math.mul",
      "args": [
        "$n.checkedCashbackEur",
        "$p.hundred"
      ]
    },
    {
      "id": "flatYear2Cents",
      "op": "math.add",
      "args": [
        "$n.flatUnitCents",
        "$n.fixedAnnualInclCents"
      ]
    },
    {
      "id": "touYear2Cents",
      "op": "math.add",
      "args": [
        "$n.touUnitCents",
        "$n.fixedAnnualInclCents"
      ]
    },
    {
      "id": "evYear2Cents",
      "op": "math.add",
      "args": [
        "$n.evUnitCents",
        "$n.fixedAnnualInclCents"
      ]
    },
    {
      "id": "flatYear1Raw",
      "op": "math.sub",
      "args": [
        "$n.flatYear2Cents",
        "$n.cashbackCents"
      ]
    },
    {
      "id": "flatYear1Cents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.flatYear1Raw"
      ]
    },
    {
      "id": "touYear1Raw",
      "op": "math.sub",
      "args": [
        "$n.touYear2Cents",
        "$n.cashbackCents"
      ]
    },
    {
      "id": "touYear1Cents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.touYear1Raw"
      ]
    },
    {
      "id": "evYear1Raw",
      "op": "math.sub",
      "args": [
        "$n.evYear2Cents",
        "$n.cashbackCents"
      ]
    },
    {
      "id": "evYear1Cents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.evYear1Raw"
      ]
    },
    {
      "id": "isYear1",
      "op": "logic.eq",
      "args": [
        "$in.billHorizon",
        {
          "literal": "year1"
        }
      ]
    },
    {
      "id": "flatDisplayAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.isYear1",
        "$n.flatYear1Cents",
        "$n.flatYear2Cents"
      ]
    },
    {
      "id": "touDisplayAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.isYear1",
        "$n.touYear1Cents",
        "$n.touYear2Cents"
      ]
    },
    {
      "id": "evDisplayAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.isYear1",
        "$n.evYear1Cents",
        "$n.evYear2Cents"
      ]
    },
    {
      "id": "flatDisplayMonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.flatDisplayAnnualCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "touDisplayMonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.touDisplayAnnualCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "evDisplayMonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.evDisplayAnnualCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isPlanFlat",
      "op": "logic.eq",
      "args": [
        "$in.selectedPlan",
        {
          "literal": "flat"
        }
      ]
    },
    {
      "id": "isPlanTou",
      "op": "logic.eq",
      "args": [
        "$in.selectedPlan",
        {
          "literal": "tou"
        }
      ]
    },
    {
      "id": "touOrEvAvgRateHc",
      "op": "logic.if",
      "args": [
        "$n.isPlanTou",
        "$n.touAvgRateHc",
        "$n.evAvgRateHc"
      ]
    },
    {
      "id": "selectedAvgRateHc",
      "op": "logic.if",
      "args": [
        "$n.isPlanFlat",
        "$n.checkedFlatRateHc",
        "$n.touOrEvAvgRateHc"
      ]
    },
    {
      "id": "touOrEvUnitCents",
      "op": "logic.if",
      "args": [
        "$n.isPlanTou",
        "$n.touUnitCents",
        "$n.evUnitCents"
      ]
    },
    {
      "id": "selectedUnitCents",
      "op": "logic.if",
      "args": [
        "$n.isPlanFlat",
        "$n.flatUnitCents",
        "$n.touOrEvUnitCents"
      ]
    },
    {
      "id": "touOrEvYear2Cents",
      "op": "logic.if",
      "args": [
        "$n.isPlanTou",
        "$n.touYear2Cents",
        "$n.evYear2Cents"
      ]
    },
    {
      "id": "selectedYear2Cents",
      "op": "logic.if",
      "args": [
        "$n.isPlanFlat",
        "$n.flatYear2Cents",
        "$n.touOrEvYear2Cents"
      ]
    },
    {
      "id": "touOrEvYear1Cents",
      "op": "logic.if",
      "args": [
        "$n.isPlanTou",
        "$n.touYear1Cents",
        "$n.evYear1Cents"
      ]
    },
    {
      "id": "selectedYear1Cents",
      "op": "logic.if",
      "args": [
        "$n.isPlanFlat",
        "$n.flatYear1Cents",
        "$n.touOrEvYear1Cents"
      ]
    },
    {
      "id": "selectedDisplayAnnualCents",
      "op": "logic.if",
      "args": [
        "$n.isYear1",
        "$n.selectedYear1Cents",
        "$n.selectedYear2Cents"
      ]
    },
    {
      "id": "selectedDisplayMonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.selectedDisplayAnnualCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "selectedYear2MonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.selectedYear2Cents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "selectedExclVatCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.selectedYear2Cents",
        "$p.hundred",
        "$p.vatDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "selectedVatCents",
      "op": "math.sub",
      "args": [
        "$n.selectedYear2Cents",
        "$n.selectedExclVatCents"
      ]
    },
    {
      "id": "selectedEffectiveCashbackCents",
      "op": "math.sub",
      "args": [
        "$n.selectedYear2Cents",
        "$n.selectedYear1Cents"
      ]
    },
    {
      "id": "isZeroKwh",
      "op": "logic.eq",
      "args": [
        "$n.checkedKwh",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeKwhDivisor",
      "op": "logic.if",
      "args": [
        "$n.isZeroKwh",
        {
          "int": "1"
        },
        "$n.checkedKwh"
      ]
    },
    {
      "id": "rawAllInRateHc",
      "op": "math.mulDivRound",
      "args": [
        "$n.selectedDisplayAnnualCents",
        "$p.hundred",
        "$n.safeKwhDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveAllInRateHc",
      "op": "logic.if",
      "args": [
        "$n.isZeroKwh",
        {
          "int": "0"
        },
        "$n.rawAllInRateHc"
      ]
    },
    {
      "id": "minFlatTou",
      "op": "math.min",
      "args": [
        "$n.flatDisplayAnnualCents",
        "$n.touDisplayAnnualCents"
      ]
    },
    {
      "id": "cheapestAnnualCents",
      "op": "math.min",
      "args": [
        "$n.minFlatTou",
        "$n.evDisplayAnnualCents"
      ]
    },
    {
      "id": "cheapestMonthlyCents",
      "op": "math.divRound",
      "args": [
        "$n.cheapestAnnualCents",
        "$p.monthsPerYear"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maxFlatTou",
      "op": "math.max",
      "args": [
        "$n.flatDisplayAnnualCents",
        "$n.touDisplayAnnualCents"
      ]
    },
    {
      "id": "highestAnnualCents",
      "op": "math.max",
      "args": [
        "$n.maxFlatTou",
        "$n.evDisplayAnnualCents"
      ]
    },
    {
      "id": "sumFlatTou",
      "op": "math.add",
      "args": [
        "$n.flatDisplayAnnualCents",
        "$n.touDisplayAnnualCents"
      ]
    },
    {
      "id": "sumAllThree",
      "op": "math.add",
      "args": [
        "$n.sumFlatTou",
        "$n.evDisplayAnnualCents"
      ]
    },
    {
      "id": "sumMinusMin",
      "op": "math.sub",
      "args": [
        "$n.sumAllThree",
        "$n.cheapestAnnualCents"
      ]
    },
    {
      "id": "runnerUpAnnualCents",
      "op": "math.sub",
      "args": [
        "$n.sumMinusMin",
        "$n.highestAnnualCents"
      ]
    },
    {
      "id": "savingsVsRunnerUpCents",
      "op": "math.sub",
      "args": [
        "$n.runnerUpAnnualCents",
        "$n.cheapestAnnualCents"
      ]
    },
    {
      "id": "savingsVsHighestCents",
      "op": "math.sub",
      "args": [
        "$n.highestAnnualCents",
        "$n.cheapestAnnualCents"
      ]
    },
    {
      "id": "selectedVsCheapestCents",
      "op": "math.sub",
      "args": [
        "$n.selectedDisplayAnnualCents",
        "$n.cheapestAnnualCents"
      ]
    },
    {
      "id": "flatIsMin",
      "op": "logic.eq",
      "args": [
        "$n.flatDisplayAnnualCents",
        "$n.cheapestAnnualCents"
      ]
    },
    {
      "id": "touIsMin",
      "op": "logic.eq",
      "args": [
        "$n.touDisplayAnnualCents",
        "$n.cheapestAnnualCents"
      ]
    },
    {
      "id": "evIsMin",
      "op": "logic.eq",
      "args": [
        "$n.evDisplayAnnualCents",
        "$n.cheapestAnnualCents"
      ]
    },
    {
      "id": "flatMinInt",
      "op": "logic.if",
      "args": [
        "$n.flatIsMin",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "touMinInt",
      "op": "logic.if",
      "args": [
        "$n.touIsMin",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "evMinInt",
      "op": "logic.if",
      "args": [
        "$n.evIsMin",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "minCount1",
      "op": "math.add",
      "args": [
        "$n.flatMinInt",
        "$n.touMinInt"
      ]
    },
    {
      "id": "minCountAll",
      "op": "math.add",
      "args": [
        "$n.minCount1",
        "$n.evMinInt"
      ]
    },
    {
      "id": "isTie",
      "op": "logic.gt",
      "args": [
        "$n.minCountAll",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "touOrEvCode",
      "op": "logic.if",
      "args": [
        "$n.touIsMin",
        {
          "int": "1"
        },
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "singleWinnerCode",
      "op": "logic.if",
      "args": [
        "$n.flatIsMin",
        {
          "int": "0"
        },
        "$n.touOrEvCode"
      ]
    },
    {
      "id": "cheapestCode",
      "op": "logic.if",
      "args": [
        "$n.isTie",
        {
          "int": "3"
        },
        "$n.singleWinnerCode"
      ]
    }
  ],
  "outputs": [
    {
      "id": "dayPct",
      "ref": "$n.dayPct",
      "type": "integer"
    },
    {
      "id": "peakPct",
      "ref": "$n.peakPct",
      "type": "integer"
    },
    {
      "id": "touNightTotalPct",
      "ref": "$n.touNightTotalPct",
      "type": "integer"
    },
    {
      "id": "touPeakRateHc",
      "ref": "$n.touPeakRateHc",
      "type": "integer"
    },
    {
      "id": "evDayRateHc",
      "ref": "$n.evDayRateHc",
      "type": "integer"
    },
    {
      "id": "evPeakRateHc",
      "ref": "$n.evPeakRateHc",
      "type": "integer"
    },
    {
      "id": "evNightRateHc",
      "ref": "$n.evNightRateHc",
      "type": "integer"
    },
    {
      "id": "touAvgRateHc",
      "ref": "$n.touAvgRateHc",
      "type": "integer"
    },
    {
      "id": "evAvgRateHc",
      "ref": "$n.evAvgRateHc",
      "type": "integer"
    },
    {
      "id": "selectedAvgRateHc",
      "ref": "$n.selectedAvgRateHc",
      "type": "integer"
    },
    {
      "id": "effectiveAllInRateHc",
      "ref": "$n.effectiveAllInRateHc",
      "type": "integer"
    },
    {
      "id": "flatUnitCents",
      "ref": "$n.flatUnitCents",
      "type": "money"
    },
    {
      "id": "touUnitCents",
      "ref": "$n.touUnitCents",
      "type": "money"
    },
    {
      "id": "evUnitCents",
      "ref": "$n.evUnitCents",
      "type": "money"
    },
    {
      "id": "selectedUnitCents",
      "ref": "$n.selectedUnitCents",
      "type": "money"
    },
    {
      "id": "fixedAnnualInclCents",
      "ref": "$n.fixedAnnualInclCents",
      "type": "money"
    },
    {
      "id": "flatYear2Cents",
      "ref": "$n.flatYear2Cents",
      "type": "money"
    },
    {
      "id": "touYear2Cents",
      "ref": "$n.touYear2Cents",
      "type": "money"
    },
    {
      "id": "evYear2Cents",
      "ref": "$n.evYear2Cents",
      "type": "money"
    },
    {
      "id": "flatYear1Cents",
      "ref": "$n.flatYear1Cents",
      "type": "money"
    },
    {
      "id": "touYear1Cents",
      "ref": "$n.touYear1Cents",
      "type": "money"
    },
    {
      "id": "evYear1Cents",
      "ref": "$n.evYear1Cents",
      "type": "money"
    },
    {
      "id": "flatDisplayAnnualCents",
      "ref": "$n.flatDisplayAnnualCents",
      "type": "money"
    },
    {
      "id": "touDisplayAnnualCents",
      "ref": "$n.touDisplayAnnualCents",
      "type": "money"
    },
    {
      "id": "evDisplayAnnualCents",
      "ref": "$n.evDisplayAnnualCents",
      "type": "money"
    },
    {
      "id": "flatDisplayMonthlyCents",
      "ref": "$n.flatDisplayMonthlyCents",
      "type": "money"
    },
    {
      "id": "touDisplayMonthlyCents",
      "ref": "$n.touDisplayMonthlyCents",
      "type": "money"
    },
    {
      "id": "evDisplayMonthlyCents",
      "ref": "$n.evDisplayMonthlyCents",
      "type": "money"
    },
    {
      "id": "selectedYear2Cents",
      "ref": "$n.selectedYear2Cents",
      "type": "money"
    },
    {
      "id": "selectedYear2MonthlyCents",
      "ref": "$n.selectedYear2MonthlyCents",
      "type": "money"
    },
    {
      "id": "selectedYear1Cents",
      "ref": "$n.selectedYear1Cents",
      "type": "money"
    },
    {
      "id": "selectedDisplayAnnualCents",
      "ref": "$n.selectedDisplayAnnualCents",
      "type": "money"
    },
    {
      "id": "selectedDisplayMonthlyCents",
      "ref": "$n.selectedDisplayMonthlyCents",
      "type": "money"
    },
    {
      "id": "selectedExclVatCents",
      "ref": "$n.selectedExclVatCents",
      "type": "money"
    },
    {
      "id": "selectedVatCents",
      "ref": "$n.selectedVatCents",
      "type": "money"
    },
    {
      "id": "selectedEffectiveCashbackCents",
      "ref": "$n.selectedEffectiveCashbackCents",
      "type": "money"
    },
    {
      "id": "cheapestAnnualCents",
      "ref": "$n.cheapestAnnualCents",
      "type": "money"
    },
    {
      "id": "cheapestMonthlyCents",
      "ref": "$n.cheapestMonthlyCents",
      "type": "money"
    },
    {
      "id": "runnerUpAnnualCents",
      "ref": "$n.runnerUpAnnualCents",
      "type": "money"
    },
    {
      "id": "highestAnnualCents",
      "ref": "$n.highestAnnualCents",
      "type": "money"
    },
    {
      "id": "savingsVsRunnerUpCents",
      "ref": "$n.savingsVsRunnerUpCents",
      "type": "money"
    },
    {
      "id": "savingsVsHighestCents",
      "ref": "$n.savingsVsHighestCents",
      "type": "money"
    },
    {
      "id": "selectedVsCheapestCents",
      "ref": "$n.selectedVsCheapestCents",
      "type": "money"
    },
    {
      "id": "cheapestCode",
      "ref": "$n.cheapestCode",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "selectedDisplayAnnualCents",
          "selectedYear2Cents",
          "selectedVatCents",
          "savingsVsRunnerUpCents"
        ]
      },
      {
        "type": "breakdown",
        "refs": [
          "flatDisplayAnnualCents",
          "touDisplayAnnualCents",
          "evDisplayAnnualCents",
          "selectedUnitCents",
          "fixedAnnualInclCents",
          "selectedEffectiveCashbackCents",
          "selectedExclVatCents",
          "selectedDisplayMonthlyCents"
        ]
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "IE-01-URBAN-AVG-Y1-TOU",
      "IE-02-URBAN-AVG-Y2-TOU",
      "IE-03-WFH-DAYTIME-FLAT-WINS",
      "IE-04-RURAL-HOME-DG2",
      "IE-05-EV-HOME-BOOST-WINS-Y1",
      "IE-06-EV-HOME-BOOST-WINS-Y2",
      "IE-07-ZERO-KWH-ZERO-CASHBACK-TIE",
      "IE-08-ZERO-KWH-CASHBACK-FLOOR-ZERO",
      "IE-09-ZERO-STANDING-PURE-PSO",
      "IE-10-100PCT-NIGHT-TOU-WINS",
      "IE-11-100PCT-EV-BOOST-MAX-SAVINGS",
      "IE-12-90PCT-NIGHT-PEAK-CAPPED-10",
      "IE-13-MAX-KWH-30000-EV",
      "IE-14-MAX-CASHBACK-400-CLIFF",
      "IE-15-HIGH-STANDING-600-RURAL",
      "IE-16-EXACT-TIE-CUSTOM-RATES",
      "IE-17-MIN-RATES-FLOOR",
      "IE-18-MAX-RATES-CEILING",
      "IE-19-NO-PREROUND-30000KWH"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
