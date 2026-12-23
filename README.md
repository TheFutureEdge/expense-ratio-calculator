# Expense ratio calculator

Compare two fund expense ratios and any separate advisor fees. See how much goes to each fee and how the costs change your ending balance.

[Use the calculator on iPulse AI](https://ipulseai.com/tools/expense-ratio-calculator) or [download the offline version](https://github.com/TheFutureEdge/expense-ratio-calculator/releases/latest/download/demo.html).
Save `demo.html` and open it in a browser. The example, model, chart and table run locally. No account, data feed, tracking or server is required. Keep exports private.

## Compare two scenarios

Select **Pin these results** and edit your assumptions. Change a fund fee, advisor fee or horizon to measure the difference after compounding.
The comparison stays in memory until you clear it or leave the calculator.
The download still describes the current plan. The module also exports
`scenarioChanges(current, pinned)` for comparing two calculation results.
It returns the value, the previous figure and the signed change. A missing
checkpoint has no numeric change. Dollar amounts use dollars even when
the underlying model represents a value in cents.

## How much could a financial advisor fee cost?

Choose “Advisor fees” to compare the same $100,000 investment with and without a 1% annual advisory fee. Both options use a 0.10% fund expense ratio. Change the rates to match your own quotes.

Only enter an advisory fee that is charged separately as a percentage of assets. Leave it at zero if it is already included. This example excludes flat fees, minimums and tiered pricing. Actual billing dates may differ. See the [SEC guide to advisory fees](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/subscription-based-advisory-fees).

## Why can the balance gap differ from fees paid?

An expense ratio of 0.75% is about $75 a year on a constant $10,000 balance. At 0.05% it is about $5. Over longer periods the gap also depends on how much the money taken in fees would have gained or lost.

Both options start with the same balance and gross return. Each month the model applies growth, deducts one twelfth of each annual fee from the same balance, then adds your deposit. The no-fee comparison uses the same timing.

Use a gross return. A published fund return may already include expenses. Real funds typically accrue expenses more often. This illustration excludes taxes, loads, trading costs and changes in fees. With negative returns, the balance impact can be smaller than fees paid.

See the [Investor.gov glossary](https://www.investor.gov/introduction-investing/investing-basics/glossary/expense-ratio) for background. This model provides educational scenarios. It does not select investments, estimate their suitability or place orders.

## Use the module

Download the [release archive](https://github.com/TheFutureEdge/expense-ratio-calculator/releases/latest) or clone this repository. Import the local ES module in Node or a modern browser. It includes TypeScript declarations and has no dependencies.

```js
import { calculate } from './index.js'

const result = calculate({ initial: 25000, monthly: 500, years: 30, growth: 6, feeA: 0.05, feeB: 0.75 })
console.table(result.rows)
```

Use an initial balance and monthly deposit between zero and 1 billion each, at least one positive. Choose 1 to 80 whole years, annual gross growth from -90 to 30 percent and each expense ratio from 0 to 10 percent. A 0.5 percent expense ratio is 0.5 in the API. The optional annual rates `advisorA` and `advisorB` each default to zero and accept 0 to 10 percent. To compare two advisory rates alone, set both fund fees to zero. The difference is A minus B. Each impact is the no-fee result minus that option’s balance.

The cumulative totals `paidA` and `paidB` include both fees. Each row and the final result also show `fundPaidA`, `fundPaidB`, `advisorPaidA` and `advisorPaidB`. The CSV keeps the original columns and appends the four separate costs.

The module returns numeric results in the input currency. The demo labels amounts in USD. Invalid numeric input raises a `RangeError`. Keep full precision for subsequent calculations. Only display values are formatted.

## Embed and test

Load `widget.css`, then insert the fixed template returned by `renderCalculator()` from `widget.js` inside an empty container. Call `mountCalculator(container)` after the document loads. Call the returned cleanup function before removing it. The widget reads numeric input locally. The exported CSV is a snapshot of the calculated schedule.

Run `npm run build` after editing the model, widget, styles or template. Run `npm test` on Node 24 to verify the calculations and check that the offline build is reproducible. Use `npm pack` to create a local package. No registry publishing step is required.

Contributions are welcome with a reproducible example and a test. See [security guidance](SECURITY.md) before reporting a problem.

MIT licensed by Future Edge Group FZE.

## Display precision

Monetary results and exported dollar amounts use at most two decimal places. The model retains calculation precision internally.
