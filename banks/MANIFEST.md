# Card bank manifest

| Group | File | Chapters covered | Cards | Last id | Open questions |
|---|---|---|---|---|---|
| Technicals / Valuation (prefix `VAL`) | banks/valuation-part3.json | 13 Montier "Dangers of DCF"; 14 Green/Hand/Zhang "Errors … in analysts' DCF models"; 15 Mauboussin & Callahan "What does a P/E multiple mean?" | 169 | VAL-15-056 | See report: Montier 94/45% vs 93/47% figures; GHZ QJ mean/median 22/17 vs 23/16; CS 74% vs 76% steady-state share; Fig.1 vs Fig.2 target dates; no exam items supplied |
| Technicals / Valuation | banks/valuation-part2.json | Damodaran ch 7 Valuation Viagra, 8 Doomsday, 9 Bank on It, 10 Roller-Coaster Investing, 11 Invisible Value, 12 10 Rules for the Road | 218 | see file | Source typos/garbles noted in `note` fields (VAL-07-023, -041, -043; 08-026; 09-008, -019, -031, -034; 10-013; 11-015, -036, -038); numeric tables (7.1, 8.1, 9.1, 10.1, 11.1–11.4) missing from extraction |
| Technicals / Valuation | banks/valuation.json | Damodaran ch 1 Value—More Than a Number!, 2 Power Tools of the Trade, 3 Every Asset Has an Intrinsic Value, 4 It's All Relative!, 5 Promise Aplenty, 6 Growing Pains | 220 | see file | Equations lost in PDF extraction were rebuilt and flagged in `note` (VAL-02-006/-010/-017/-018/-037/-038, 03-035/-038/-040, 04-019/-020); source arithmetic discrepancies noted (02-048, 03-023/-028/-044–046, 05-028/-029, 06-005/-021–023); tables 3.3–3.5, 4.1–4.5, 5.1–5.2, 6.1–6.2 missing from extraction |

Note: course strings changed from `Valuation` to `Technicals` (domain `Valuation`); ids unchanged. Planned courses: `Technicals` and `Behaviorals`. Topic `tags` added to all 607 cards (keyword-derived, 2–5 each).
| Technicals / Valuation | banks/valuation-part4.json | 16 Mauboussin "Common errors in DCF models" (2006); 17 McKinsey DCF Valuation Model 2020 user guide (PPTX) | 47 | VAL-17-016 | Dedup: skipped ERP-nonstationarity (already ch15), generic "beta/sensitivity are unreliable" (ch13), "multiples are shorthand" (ch15) beyond new angles. McKinsey deck is a spreadsheet-model manual: only methodology cards written; layout/colour/column/printing instructions deliberately skipped. Slide images/embedded objects (OLE) not readable. |

## Installment: Vault guides (interview prep) — all validated 0 errors / 0 warnings

| Course | File | Source (id prefix) | Chapters | Cards | Notes / open questions |
|---|---|---|---|---|---|
| Technicals | banks/tech-vault-technical.json | Vault Guide to Technical Interviews = "Advanced Finance & Quantitative Interviews", 2002 (TQ) | 0 Intro, 1 Bond Fundamentals, 2 Statistics, 3 Derivatives, 4 Fixed Income, 5 Equity Markets, 6 Currency & Commodity Markets, 7 Risk Management, 8 Glossary | 609 | Source TOC has no chapter numbers: numbered in TOC order. Many source arithmetic errors flagged in `note`. |
| Technicals | banks/tech-vault-finint.json | Vault Guide to Finance Interviews (FI) | 2 Fin. Services … 12 Appendix | 402 | Chapter numbers shifted +1 on the second half so Equities is ch 5 throughout. 3 exact-duplicate glossary cards dropped. |
| Technicals | banks/tech-vault-hfpe.json | Vault Guide to Hedge Fund & PE Interviews (HP) | 3–12 | 396 | Intro numbered 0. Paper-LBO example has source inconsistencies (noted). |
| Technicals | banks/tech-vault-career.json | Vault Career Guide to Investment Banking 2008 (CG) | 1–12 | 190 | Dated (2008) firm/pay facts flagged. 1 duplicate glossary card dropped. |
| Behaviorals | banks/beh-vault-finint.json | FI | 1–11 | 105 | |
| Behaviorals | banks/beh-vault-hfpe.json | HP | 0–11 | 69 | |
| Behaviorals | banks/beh-vault-career.json | CG | 1–12 | 137 | |
| Behaviorals | banks/beh-vault-technical.json | TQ | 0 | 2 | |

Not yet processed from the packet: Rosenbaum & Pearl (s01), Valuation.pdf (s02, 892 pp.), The Most Important Thing (s07), Margin of Safety (s08), Quality Investing (s09). 13 near-duplicate question pairs across Vault guides were kept (different answers/wording), e.g. CG-04-014/HP-05-015 (LIBOR), FI-06-536/HP-05-033/TQ-01-029 (bond price vs yield).

## Installment: textbook + investing books (all Technicals, validated 0 errors / 0 warnings)

| File | Source (prefix) | Chapters | Cards | Notes |
|---|---|---|---|---|
| banks/tech-rosenbaum-pearl.json | Rosenbaum & Pearl, Investment Banking (RP) | 0 Intro; 1 Comps; 2 Precedent Transactions; 3 DCF; 4 LBOs; 5 LBO Analysis; 6 M&A Sale Process | 682 | Many exhibit pages garbled in extraction (pp. 82, 92–94, 100, 110, 125, 228, 243, 245–246, 249, 251, 253, 255, 257, 260, 265–273); cards use only figures stated in prose / legible tables. Source rounding differences noted per card. Back matter (index/bibliography) skipped. |
| banks/tech-marks-most-important-thing.json | Howard Marks, The Most Important Thing (TM) | 1–20 | 468 | Domain "Investing philosophy". |
| banks/tech-klarman-margin-of-safety.json | Seth Klarman, Margin of Safety (MS) | 0 Intro, 1–14 | 478 | Glossary/notes skipped. |
| banks/tech-quality-investing.json | Cunningham/Eide/Hargreaves, Quality Investing (QI) | 1–5 (sections folded into chapters) | 320 | AKO appendix skipped. |

Not processed: Valuation.pdf (892 pp., overlaps the Damodaran/McKinsey/Mauboussin banks; awaiting user decision). Source PDFs (47 page-range files from the user's four ZIPs) verified readable but not used yet; they are not in the repo.

## Installment: Valuation textbook (Koller/Goedhart/Wessels, "Valuation: Measuring and Managing the Value of Companies", 6th ed. — identified from the cover/TOC of Valuation.pdf) — all Technicals, validated 0 errors / 0 warnings

| File | Chapters | Cards |
|---|---|---|
| banks/tech-koller-valuation-part1.json | 1–11 (Foundations of value; frameworks; reorganizing statements; analyzing & forecasting performance) | 546 |
| banks/tech-koller-valuation-part2.json | 12–20 (continuing value; cost of capital; EV→value per share; analyzing results; multiples; valuation by parts; taxes; nonoperating items; leases & pensions) | 413 |
| banks/tech-koller-valuation-part3.json | 21–30 (alternative ROIC measures; inflation; cross-border; Heineken case; portfolio strategy; performance management; M&A; divestitures; capital structure; investor communications) | 545 |
| banks/tech-koller-valuation-part4.json | 31–41 (emerging markets; high-growth; cyclicals; banks; flexibility/real options; Appendices A–F numbered 36–41) | 294 |

Id prefix KV-<chapter>-<seq>. Review Questions skipped (no answers in source). Garbled exhibits: only prose-stated figures used; source rounding/arithmetic discrepancies carried as `note`s. No source PDFs are committed (uploaded ZIPs extracted to scratch only).

Note (2026-12): spec/validator updated from LS main branch (tags, source, difficulty, ref, rubric fields). `source` added to all 6,310 cards (one book/guide/paper per file, or per chapter in valuation-part3/4). difficulty/ref/rubric not used yet.
