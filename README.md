# Expense ratio calculator

Compare two annual fund fees on the same investment. See how much you pay directly and how the difference in balances builds over time.

[Use the calculator on iPulse AI](https://ipulseai.com/tools/expense-ratio-calculator) or [download the offline version](https://github.com/TheFutureEdge/expense-ratio-calculator/releases/latest/download/demo.html).
Save `demo.html` and open it in a browser. The example, model, chart and table run locally. No account, data feed, tracking or server is required. Keep exports private.

## Why can the balance gap differ from fees paid?

An expense ratio of 0.75% is about $75 a year on a constant $10,000 balance. At 0.05% it is about $5. Over longer periods the gap also depends on how much the money taken in fees would have gained or lost.

Both funds start with the same balance and grow at the same assumed annual rate before expenses. Each month the calculator applies the equivalent compound growth rate, deducts one twelfth of the yearly expense percentage, then adds your deposit. The no-fee balance uses the same timing.

Use a gross return. A published fund return may already include expenses. Real funds typically accrue expenses more often. This illustration excludes taxes, loads, trading costs and changes in fees. With negative returns, the balance impact can be smaller than fees paid.

See the [Investor.gov glossary](https://www.investor.gov/introduction-investing/investing-basics/glossary/expense-ratio) for background. This model provides educational scenarios. It does not select investments, estimate their suitability or place orders.

## Use the module

Download the [release archive](https://github.com/TheFutureEdge/expense-ratio-calculator/releases/latest) or clone this repository. Import the local ES module in Node or a modern browser. It includes TypeScript declarations and has no dependencies.

```js
import { calculate } from './index.js'

const result = calculate({ initial: 25000, monthly: 500, years: 30, growth: 6, feeA: 0.05, feeB: 0.75 })
console.table(result.rows)
```

Use an initial balance and monthly deposit between zero and 1 billion each, at least one positive. Choose 1 to 80 whole years, annual gross growth from -90 to 30 percent and each expense ratio from 0 to 10 percent. A 0.5 percent expense ratio is 0.5 in the API. The difference is fund A minus fund B. Each impact is the no-fee result minus that fund’s balance.

The module returns numeric results in the input currency. The demo labels amounts in USD. Invalid numeric input raises a `RangeError`. Keep full precision for subsequent calculations. Only display values are formatted.

## Embed and test

Load `widget.css`, then insert the fixed template returned by `renderCalculator()` from `widget.js` inside an empty container. Call `mountCalculator(container)` after the document loads. Call the returned cleanup function before removing it. The widget reads numeric input locally. The exported CSV is a snapshot of the calculated schedule.

Run `npm run build` after editing the model, widget, styles or template. Run `npm test` on Node 24 to verify the calculations and check that the offline build is reproducible. Use `npm pack` to create a local package. No registry publishing step is required.

Contributions are welcome with a reproducible example and a test. See [security guidance](SECURITY.md) before reporting a problem.

MIT licensed by Future Edge Group FZE.
