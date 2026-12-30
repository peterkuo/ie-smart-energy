# Ireland Smart Meter Electricity Plan Calculator (CRU 2026)

100% offline-capable Republic of Ireland (`IE-National`) domestic smart meter electricity plan comparator built with pure deterministic `BigInt` Euro-cent arithmetic (`HALF_UP`).

## What It Compares

- **Standard 24-Hour Flat** (`flat`): Single flat unit rate 24/7 (default `33.50 c/kWh` incl. 9% VAT, user-editable).
- **Smart Time-of-Use (TOU)** (`tou`): Day (`08:00–17:00` & `19:00–23:00`), Peak (`17:00–19:00`, `+7.00 c/kWh`), and Night (`23:00–08:00`), with editable Day/Night unit rates and load split.
- **Smart EV Boost** (`ev`): Adds an ultra-low `02:00–05:00` EV Boost window (`9.50 c/kWh`) with editable EV Boost load share.
- **Fixed & Statutory Charges**:
  - **ESB Networks Standing Charge** (user-editable; defaults `€268.00/yr` Urban DG1, `€338.00/yr` Rural DG2 incl. 9% VAT).
  - **CRU 2026/27 PSO Levy** (`CRU2026107`, effective 1 Oct 2026 – 30 Sep 2027): `€0.51/mo` (`€6.12/yr`) excl. VAT = **`€0.56/mo` (`€6.67/yr`) incl. 9% VAT**.
  - **9% Reduced Electricity VAT** (Budget 2026 / Finance Act s.69, extended through 31 Dec 2030): applies across unit charges, standing charge, and PSO levy.
  - **Year-1 Welcome Cashback vs Ongoing Year-2+ Rate**: Deducts €0–€400 switching credit from Year-1 net bill only while disclosing the ongoing Year-2+ renewal rate separately.

## Verification

```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/upgrade-fleet.mjs --apps ie-smart-energy --rebuild-offline --verify --smoke
```

MIT License · Built by TaiOne.
