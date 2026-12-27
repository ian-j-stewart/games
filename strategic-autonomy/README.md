# Strategic Autonomy

A single-player European economic security simulation. The campaign runs for 28 half-year turns from January 2027 to December 2040. Can the Union sustain open trade and research while keeping the freedom to resist pressure from either Washington or Beijing?

## Play

Open [index.html](./index.html) from an extracted copy of the repository. Keep the other files in this directory alongside it. A modern browser is all that is required. The game uses local scripts and art, makes no background network requests and can also run under a static site's subdirectory. External references in the guide need a connection.

1. Choose an ASML response in **Briefing**. Inspect the semiconductor value chain through **Sector brief**.
2. Visit **Council** to review support. On the default seed, backing the full US proposal initially lacks Dutch consent. Call the Netherlands or propose a project that benefits its priority sector.
3. Decide how much to request from each government. The initial request of 0.1% of GDP makes €18.8bn available for the whole first year. Governments can cap their contributions. Oversized requests erode trust.
4. In **Investments**, try a magnet reserve and cloud exit drills. Compare their first-year protection with a longer project, such as independent chip design software.
5. Set ongoing **Policy** separately for the United States and China. Exports, research, institutional access and investment have different consequences. Check the continuing cost of industrial subsidies.
6. Select **End turn**. Review the vote, unspent money and orders before confirming. Read the turn report and use **Record** to revisit it later.

The game autosaves in browser storage when available. Some browsers restrict storage for locally opened files. Use the menu to export a JSON file before switching browsers, moving the directory or starting another game. Save files store the seed and decisions. The game validates and replays the decision history on import. Keep the same version of the game if exact historical replay matters.

## Classroom exercise

Have three groups start with seed 2027 and agree on their approach before playing. One can prioritise US alignment, one can pursue independent European production and one can maintain open partnerships with selective safeguards. Compare their cost of refusing pressure from each side, investment delays, critical sectors, GDP gap and failed coalitions. A common seed fixes the initial conditions and random draws. Later cases can differ because earlier choices change exposure.

**Record** exports a CSV of the decisions, contributions, policies, projects and results. **Sectors** lets you repeat the same stress tests without consuming a turn. Ask whether the best-performing group could have made a different decision during the opening dispute by 2040, and which non-European partners enabled that change.

## Model

- The opening is fixed. The remaining cases are drawn without replacement from 49 other fictional scenarios. The deck has 152 response options in total. High exposure and poor relationships increase the chance of a relevant disruption. Unused sectors can still experience shocks.
- There are three approval routes. National cases require the named government's support. A simplified Council vote requires 15 governments and 65% of population, with fewer than four opponents unable to block adoption. Commission cases resolve directly. Each turn allows two calls. A failed initiative leaves the existing arrangement in place, releases that decision's budget and reduces cohesion. Separate investment orders proceed.
- All 27 governments have distinct GDP and population weights, an industrial interest, a political inclination, trust and a funding ceiling. The game uses a fixed 2025 GDP distribution for its 2027 start. Contributions are fixed when the first half closes. Unspent authority expires in December.
- The 62 projects have upfront costs and delivery dates. Private co-financing reduces public cost and control. Expanded orders have diminishing returns. A delayed project takes another year and retains 75% of its expected benefit. Projects arriving after 2040 bring no benefit within the campaign. Only completed prerequisites unlock dependent projects.
- The 12 sectors distinguish domestic supply, independent operating control, technical capability, leverage, buffers, switching time and three overlapping exposure indices. For example, cars draw on chips, magnets and batteries. Major partners can offer contracts, slow approvals or invest in alternative suppliers. Each reaction is conditional on the current state and seeded draws.
- A one-year stress test estimates lost output from sector exposure, switching time, buffers, local control, upstream dependencies, value added and systemic importance. European leverage cushions coercion. A sector is under severe pressure at a net shock index of 42. Switching times are loss-weighted. The two coercion scenarios and the wider supply interruption overlap and should be read separately.
- The objective is 70 out of 100 in December 2040. The score uses 25% prosperity, 25% freedom of action, 15% resilience, 15% technology, 10% cohesion and 10% fiscal health. Freedom of action depends on the economic cost of resisting either power relative to GDP and the governments willing to resist. The reference economy grows by 0.7% each half-year. These are game design choices.

The simulation compresses institutions, national budgets and industrial relationships. It does not model treaty procedures in full, determine licence eligibility or forecast real economic losses. Political preferences, price tags, responses, capabilities and future shocks are illustrative. The opening dilemma is fictional.

## Evidence and calibration

- [Eurostat, Key figures on Europe 2026](https://ec.europa.eu/eurostat/documents/15216629/23964567/KS-01-26-035-EN-N.pdf/f922271a-da8c-3d8e-30a0-daa5843b6a75#page=38) gives the 2025 EU GDP of €18.8tn. National shares shown to one decimal place are normalised to the total.
- [Council population table 14916/26](https://data.consilium.europa.eu/doc/document/ST-14916-2026-INIT/en/pdf) supplies the population weights for the 2027 scenario. [Council voting rules](https://www.consilium.europa.eu/en/council-eu/how-does-the-council-vote/qualified-majority/) inform the voting mechanic.
- The [2023 EU strategy](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A52023JC0020), [2025 communication](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A52025JC0977) and [2026 strategic foresight report](https://commission.europa.eu/strategy-and-policy/strategic-foresight/2026-strategic-foresight-report_en) inform the distinction between resilience, leverage and technological leadership.
- [The Dutch government's export control announcement](https://www.government.nl/latest/news/2024/09/06/the-netherlands-expands-export-control-measure-advanced-semiconductor-manufacturing-equipment) and [President Costa's December 2026 statement](https://www.consilium.europa.eu/en/press/press-releases/2026/12/21/statement-by-president-costa-on-the-adoption-by-the-us-congress-of-the-match-act/) inform the first case. The [Dresden state aid approval](https://digital-strategy.ec.europa.eu/en/news/commission-approves-eu5-billion-german-state-aid-measure-support-esmc-setting-new-semiconductor) provides one €5bn benchmark.
- Open **Evidence & assumptions** in the game for further sector references.

## Development

The browser reads `data.js`, `cases.js`, `simulation.js` and `app.js` in that order. The engine also runs in Node without browser APIs. The artwork is an original AI-generated illustration.

Run the regression tests from this folder with Node 20 or later.

```sh
node --test simulation.test.cjs
```

Tests cover all 152 responses, consent and voting, the annual budget, delayed delivery, upstream effects, policy separation, invalid imports and deterministic replay of 24 complete campaigns.
