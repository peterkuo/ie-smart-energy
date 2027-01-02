'use strict';

// (A)-class Ireland regional Beta dictionary [en] (R127 / R130 / R266).
const messages = {
  "en": {
    "name": "English (IE)",
    "appTitle": "Ireland Smart Energy",
    "regionBadge": "IE · CRU 2026–27",
    "lawReviewText": "Annual CRU PSO Levy & tariff review date (1 Oct 2027) reached. Verify latest PSO levy and 9% VAT status on cru.ie and revenue.ie.",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Settings",
    "close": "Close",
    "undo": "Undo",
    "undoBtn": "Undo",
    "undoAction": "Undo previous step",
    "redoAction": "Redo next step",
    "share": "Share app link",
    "shareCopied": "App link copied to clipboard.",
    "titleCopied": "App title copied.",
    "shareFailed": "Could not share automatically. Copy the link manually.",
    "storageRecoveryMsg": "Saved settings use a newer or unreadable format. Running on safe defaults.",
    "storageRecoverBtn": "Reset saved data",
    "storageConflictMsg": "Another tab updated the saved inputs.",
    "storageReloadBtn": "Reload saved data",
    "orphanLockConfirmMsg": "Active write lock detected. Confirm other tabs are closed to unlock.",
    "orphanLockConfirmBtn": "Other tabs closed — unlock",
    "mirrorSyncWarn": "Saved in v2 (v1 compatibility mirror sync limited).",
    "errorRecovery": "Unexpected error. Reset inputs or reload the page.",
    "dateNotApplicableHint": "The evaluation date is outside the covered Ireland CRU 2026–2027 PSO levy period.",
    "heroLabelYear1": "Estimated Year-1 Net Annual Bill (After Welcome Cashback · Incl. 9% VAT)",
    "heroLabelYear2": "Estimated Ongoing Year-2+ Annual Bill (No Cashback · Incl. 9% VAT)",
    "statusPaused": "Check input",
    "statusCheapest": "Lowest Plan",
    "statusExactTie": "Exact Tie",
    "statusAboveCheapestFmt": "+{extra}/yr vs {cheapest}",
    "heroBillFmt": "{annual}/yr",
    "heroSubY1Fmt": "{monthly}/mo · {unit} energy + {stand} standing + €6.67 PSO − {cb} cashback · {plan}",
    "heroSubY2Fmt": "{monthly}/mo · {unit} energy + {stand} standing + €6.67 PSO (Ongoing Yr 2+) · {plan}",
    "barsHeadingYear1": "Year-1 Net Plan Comparison (Incl. 9% VAT & Cashback · Monthly Eq.)",
    "barsHeadingYear2": "Ongoing Year-2+ Plan Comparison (Incl. 9% VAT · No Cashback)",
    "barFlatLabel": "24-Hr Flat",
    "barTouLabel": "Smart TOU",
    "barEvLabel": "Smart EV Boost",
    "planFlat": "24-Hr Flat",
    "planTou": "Smart TOU",
    "planEv": "Smart EV Boost",
    "horizonY1Label": "Year 1 (Net)",
    "horizonY2Label": "Year 2+ (Ongoing)",
    "kpiYear2Label": "Ongoing Year-2+ Rate",
    "kpiYear2SubFmt": "{moY2}/mo · +{cliff}/yr renewal jump after Yr-1 cashback",
    "kpiYear2NoCliffSub": "{moY2}/mo · No Year-1 cashback cliff (€0 credit)",
    "kpiAvgRateLabel": "Weighted Unit / All-In",
    "kpiAvgRateSubFmt": "All-in {allIn}/kWh · Flat {flat} · TOU {tou} · EV {ev}",
    "kpiAvgRateZeroSub": "0 kWh/yr · Fixed standing + PSO levy only (All-in N/A)",
    "kpiVatPsoLabel": "9% VAT & CRU PSO Levy",
    "kpiVatPsoSubFmt": "{vat} VAT on {excl} pre-VAT · PSO €6.67/yr (€0.56/mo)",
    "kpiSavingsLabel": "Best Plan Savings",
    "kpiSavingsTieSub": "Lowest plans cost the exact same amount",
    "kpiSavingsSubFmt": "{best} saves {sav}/yr vs {runnerUp} ({maxSav}/yr vs {highest})",
    "insightCheapestFmt": "{selected} is lowest for {kwh} kWh/yr ({day}% Day · {peak}% Peak · {night}% Night · {ev}% EV), saving {gap}/yr vs {runnerUp}. Ongoing Year-2 bill without cashback is {yr2}/yr.",
    "insightSelectedAboveFmt": "{selected} costs +{extra}/yr more than {cheapest} ({cheapestAmt}/yr) at {kwh} kWh/yr. Switching to {cheapest} saves {extra}/yr; check Year-2 renewal rate ({yr2}/yr) before signing.",
    "insightTieFmt": "At {kwh} kWh/yr, the lowest plans tie at {annual}/yr ({monthly}/mo incl. 9% VAT). Check exit fees and Year-2 renewal unit rates before switching.",
    "insightZeroKwhFmt": "At 0 kWh/yr, only standing charge ({stand}) and CRU PSO levy (€6.67) apply — all 3 plans tie at {annual}/yr ({yr2}/yr ongoing Year 2+).",
    "presetLabel": "Irish Household Load Profiles (CRU 4,200 kWh Benchmark)",
    "presetUrban": "Urban · 4,200",
    "presetWfh": "WFH Day · 4,000",
    "presetRural": "Rural · 5,200",
    "presetEv": "EV Home · 7,500",
    "planLabel": "Selected / Current Smart Tariff",
    "planFlatBtn": "24-Hr Flat",
    "planTouBtn": "Smart TOU",
    "planEvBtn": "Smart EV Boost",
    "horizonLabel": "Contract Year View (Discloses Year-1 Cashback Cliff)",
    "horizonY1Btn": "Year 1 (After Cashback)",
    "horizonY2Btn": "Year 2+ (Ongoing Rate)",
    "annualKwhLabel": "Annual Usage (kWh/yr)",
    "kwhHintFmt": "~{mo} kWh/mo · Split: {day}% Day · {peak}% Peak (17–19)",
    "kwhHintZero": "0 kWh/mo · Standing charge & CRU PSO levy only",
    "standingLabel": "Standing Charge (€/yr incl. 9% VAT)",
    "standingHintFmt": "Urban ~€268 · Rural ~€338 · +€6.67 PSO = {fixed}/yr",
    "flatRateLabel": "24-Hr Flat Rate (c/kWh incl. VAT)",
    "flatRateHintFmt": "Single flat rate 24/7 · {yr}/yr unit cost",
    "cashbackLabel": "Yr-1 Welcome Cashback (€)",
    "cashbackHintFmt": "Yr-1 only (not Yr 2+) · Applied: −{eff}",
    "touDayLabel": "Smart Day Rate (c/kWh incl. VAT)",
    "touDayHintFmt": "TOU Peak 17–19: {touPeak} · EV Day: {evDay} · EV Peak: {evPeak}",
    "touNightLabel": "Smart Night Rate (c/kWh incl. VAT)",
    "touNightHintFmt": "EV Night: {evNight} · EV Boost 02–05: 9.50c",
    "nightPctLabel": "Night Share (excl. EV 02–05, %)",
    "nightPctHintFmt": "TOU Night total: {touNight}% · Day: {day}% · Peak 17–19: {peak}% (≤15% cap)",
    "evBoostPctLabel": "EV Boost 02:00–05:00 Share (%)",
    "evBoostPctHintFmt": "Separate from Night % · 02–05 @ 9.50c · Night + EV = {sum}% (≤100%)",
    "invalidIntFmt": "Enter a whole number from {min} to {max} (no commas or decimals).",
    "invalidDec2Fmt": "Enter a Euro amount from €{min} to €{max} (up to 2 decimals).",
    "invalidRateFmt": "Enter a unit rate from {min} to {max} c/kWh (up to 2 decimals).",
    "invalidPctFmt": "Enter a whole percentage from {min}% to {max}%.",
    "invalidPctSumFmt": "Night % + EV Boost % cannot exceed 100%. Lower one value first.",
    "formulaRuleBar": "Exact BigInt EUR cents (HALF_UP) · CRU 2026/27 PSO €6.67/yr · 9% Electricity VAT",
    "traceLabel": "Active ruleset:",
    "shareIncludeScenarioLabel": "Include my kWh usage, unit rates & # link when sharing",
    "shareResultBtn": "Share",
    "copySummary": "Copy",
    "exportCsvBtn": "CSV",
    "exportCsvAria": "Export Ireland Smart Meter plan comparison as UTF-8 CSV",
    "csvExported": "Ireland Smart Energy CSV exported.",
    "printBtn": "Print",
    "printAria": "Print A4 electricity plan comparison",
    "reset": "Reset",
    "resetDone": "Reset to CRU Urban Average Household (4,200 kWh/yr · €268 standing · €150 cashback).",
    "shareSuccess": "Summary ready to share.",
    "copied": "Smart meter plan summary copied.",
    "copiedSuccess": "Smart meter plan summary & scenario link copied.",
    "copyFallback": "Automatic copy unavailable — copy the selected text below.",
    "copyManualHint": "Select and copy the Ireland Smart Energy summary:",
    "sharePublicText": "Ireland Smart Meter Electricity Plan Calculator (CRU 2026–27) — 100% offline comparison of 24-Hour Flat vs Smart TOU vs Smart EV Boost with ESB standing charge, CRU PSO Levy (€6.67/yr), 9% VAT, and Year-1 cashback vs Year-2 ongoing rate.",
    "summaryTemplate": "Ireland Smart Energy ({horizon}, {kwh} kWh/yr, {plan}): {annual}/yr ({monthly}/mo incl. 9% VAT) | Ongoing Yr-2+: {yr2}/yr | 24-Hr Flat: {flat}/yr | Smart TOU: {tou}/yr | Smart EV Boost: {ev}/yr | CRU PSO: €6.67/yr | 9% VAT included: {vat}/yr.",
    "csvColItem": "Item",
    "csvColValue": "Value",
    "csvColUnit": "Unit / Note",
    "csvHorizon": "Contract Year View",
    "csvSelectedPlan": "Selected Plan",
    "csvAnnualKwh": "Annual Electricity Usage",
    "csvStandingCharge": "Annual Standing Charge (Incl. 9% VAT)",
    "csvPsoLevy": "CRU 2026/27 PSO Levy (Incl. 9% VAT)",
    "csvCashback": "Nominal Year-1 Welcome Cashback",
    "csvAppliedCashback": "Actual Cashback Applied (Year 1)",
    "csvLoadSplit": "Load Split (Day / Peak / Night / EV)",
    "csvFlatAvgRate": "24-Hr Flat Unit Rate (Incl. 9% VAT)",
    "csvTouAvgRate": "Smart TOU Weighted Rate (Incl. 9% VAT)",
    "csvEvAvgRate": "Smart EV Boost Weighted Rate (Incl. 9% VAT)",
    "csvSelectedUnit": "Selected Plan Unit Charges (Incl. 9% VAT)",
    "csvSelectedExclVat": "Selected Ongoing Supply Excl. 9% VAT",
    "csvSelectedVat": "9% Irish Electricity VAT Included",
    "csvFlatAnnual": "24-Hr Flat Annual Bill",
    "csvTouAnnual": "Smart TOU Annual Bill",
    "csvEvAnnual": "Smart EV Boost Annual Bill",
    "csvSelectedYear2": "Selected Ongoing Year-2+ Bill (No Cashback)",
    "csvSavingsVsRunnerUp": "Best Plan Savings vs Runner-Up",
    "rulesHeading": "Official CRU 2026/27 PSO Levy & 9% Electricity VAT",
    "rulesBody": "Under CRU Decision Paper CRU2026107 (effective 1 Oct 2026 – 30 Sep 2027), the domestic Public Service Obligation (PSO) levy is €0.51/month (€6.12/year) excl. VAT, or €0.56/month (€6.67/year) incl. 9% VAT. Under Ireland's Budget 2026 / Finance Act s.69, the 9% reduced VAT rate on electricity applies through 31 Dec 2030 across unit charges, standing charges, and the PSO levy.",
    "scopeHeading": "Smart Tariff Bands, Cashback Cliff & Exclusions",
    "scopeBody": "Standard Irish Smart Time-of-Use bands are Day (08:00–17:00 & 19:00–23:00), Peak (17:00–19:00, modeled at min(15%, remaining non-night load)), and Night (23:00–08:00). Night Share (%) excludes the separate 02:00–05:00 EV Boost block (modeled at 9.50 c/kWh); under Smart TOU, both blocks are billed at the Night rate. Welcome cashback (€0–€400) reduces Year-1 net cost only; Year-2+ shows the ongoing renewal rate without cashback. Excludes legacy non-smart meters, Clean Export Guarantee (CEG) solar export credits, and Northern Ireland tariffs.",
    "disclaimerHeading": "Legal Disclaimer & Local Privacy",
    "disclaimerBody": "For educational comparison only. Supplier discounts, standing charges, and contract exit fees change frequently — always verify official price plans with your supplier, cru.ie, or an accredited CRU comparison site before switching. All calculations run 100% locally in your browser with zero tracking; shared links exclude your usage unless you opt in.",
    "disclaimerShort": "Estimate only (CRU 2026/27 PSO €6.67/yr + 9% VAT). Verify supplier price plans & Year-2 renewal rates before switching.",
    "checkUpdate": "Check for updates and install",
    "browserUpdates": "Updates automatically in your browser. Installed apps update when you tap above.",
    "download": "Download offline HTML",
    "downloadHelp": "Single self-contained HTML file that runs 100% offline in any browser.",
    "fixedVersion": "Offline standalone edition. Check the online version for future CRU PSO updates.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Previous releases are archived on GitHub Pages for verification.",
    "pastAll": "Show all versions",
    "installApple": "In Safari, tap Share → Add to Home Screen.",
    "installAndroid": "In Chrome, tap the menu (⋮) → Install app or Add to Home screen.",
    "author": "Built by TaiOne · Open source under MIT License.",
    "moreApps": "More apps by TaiOne ↗",
    "feedback": "Report issue / suggestion / wish"
  }
};

function matchLanguage() {
  return 'en';
}

function detectLanguage() {
  return 'en';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
