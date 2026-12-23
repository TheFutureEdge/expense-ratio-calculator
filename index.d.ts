export interface Input { initial:number; monthly?:number; years:number; growth:number; feeA:number; feeB:number; advisorA?:number; advisorB?:number }
export interface Row {
  year: number
  deposits: number
  gross: number
  a: number
  b: number
  paidA: number
  paidB: number
  difference: number
  fundPaidA: number
  fundPaidB: number
  advisorPaidA: number
  advisorPaidB: number
}
export interface Result extends Row {
  impactA: number
  impactB: number
  rows: Row[]
}
export function calculate(input: Input): Result
export function scenarioChanges(current: Result, pinned?: Result): Array<{
  label: string; unit: string; before: number | null; value: number | null; change: number | null
}>
