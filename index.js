/** Compare two annual percentage expenses, applying a twelfth of each rate monthly. */
export function calculate({ initial, monthly = 0, years, growth, feeA, feeB } = {}) {
  if (![initial, monthly].every(x => Number.isFinite(x) && x >= 0 && x <= 1e9) || !(initial || monthly))
    throw new RangeError('Add an opening amount or monthly deposit. Use amounts between zero and 1 billion.')
  if (!Number.isInteger(years) || years < 1 || years > 80)
    throw new RangeError('Choose a whole number of years from 1 to 80.')
  if (!Number.isFinite(growth) || growth < -90 || growth > 30)
    throw new RangeError('Enter annual growth from −90% to 30%.')
  if (![feeA,feeB].every(x => Number.isFinite(x) && x >= 0 && x <= 10))
    throw new RangeError('Enter annual expenses from 0% to 10% for both funds.')
  const factor = (1 + growth/100) ** (1/12)
  let gross = initial, a = initial, b = initial, paidA = 0, paidB = 0
  const rows = [{ year:0, deposits:initial, gross, a, b, paidA, paidB, difference:0 }]
  for (let month=1; month<=12*years; month++) {
    gross = gross * factor + monthly
    a *= factor
    b *= factor
    const costA = a * feeA / 1200
    const costB = b * feeB / 1200
    paidA += costA
    paidB += costB
    a = a - costA + monthly
    b = b - costB + monthly
    if (month % 12 === 0) rows.push({year:month/12, deposits:initial + month*monthly, gross,
      a, b, paidA, paidB, difference:a-b})
  }
  return { ...rows.at(-1), impactA:gross-a, impactB:gross-b, rows }
}
