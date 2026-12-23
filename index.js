/** Compare two annual percentage expenses, applying a twelfth of each rate monthly. */
export function calculate({ initial, monthly = 0, years, growth, feeA, feeB, advisorA = 0, advisorB = 0 } = {}) {
  if (![initial, monthly].every(x => Number.isFinite(x) && x >= 0 && x <= 1e9) || !(initial || monthly))
    throw new RangeError('Add an opening amount or monthly deposit. Use amounts between zero and 1 billion.')
  if (!Number.isInteger(years) || years < 1 || years > 80)
    throw new RangeError('Choose a whole number of years from 1 to 80.')
  if (!Number.isFinite(growth) || growth < -90 || growth > 30)
    throw new RangeError('Enter annual growth from −90% to 30%.')
  if (![feeA,feeB].every(x => Number.isFinite(x) && x >= 0 && x <= 10))
    throw new RangeError('Enter annual expenses from 0% to 10% for both funds.')
  if (![advisorA, advisorB].every(x => Number.isFinite(x) && x >= 0 && x <= 10))
    throw new RangeError('Enter each annual advisor fee from 0% to 10%.')
  const factor = (1 + growth/100) ** (1/12)
  let gross = initial, a = initial, b = initial, paidA = 0, paidB = 0
  let advisorPaidA = 0, advisorPaidB = 0, fundPaidA = 0, fundPaidB = 0
  const snapshot = year => ({
    year, deposits:initial + year*12*monthly, gross, a, b, paidA, paidB, difference:a-b,
    fundPaidA, fundPaidB, advisorPaidA, advisorPaidB
  })
  const rows = [snapshot(0)]
  for (let month=1; month<=12*years; month++) {
    gross = gross * factor + monthly
    a *= factor
    b *= factor
    // Apply both annual rates to the same post-growth, pre-deposit balance.
    // A single combined rate keeps equivalent fee splits exactly comparable.
    const costA = a * (feeA + advisorA) / 1200
    const costB = b * (feeB + advisorB) / 1200
    fundPaidA += a * feeA / 1200
    fundPaidB += b * feeB / 1200
    advisorPaidA += a * advisorA / 1200
    advisorPaidB += b * advisorB / 1200
    paidA += costA
    paidB += costB
    a = a - costA + monthly
    b = b - costB + monthly
    if (month % 12 === 0) rows.push(snapshot(month/12))
  }
  return { ...rows.at(-1), impactA:gross-a, impactB:gross-b, rows }
}
// Turn the exact model output into comparable metrics without parsing display text.
export function scenarioChanges(current, pinned) {
  function values(r) {
    return [
      ['Final value A', r.a, '$'],
      ['Final value B', r.b, '$'],
      ['Cost of fees A', r.impactA, '$'],
      ['Cost of fees B', r.impactB, '$']
    ]
  }
  const saved = pinned ? values(pinned) : []
  return values(current).map(([label, value, unit], i) => {
    const before = saved[i]?.[1] ?? null
    const change = before === null || value === null ? null : value - before
    return { label, unit, before, value, change }
  })
}
