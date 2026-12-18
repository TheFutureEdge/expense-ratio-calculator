export interface Input { initial:number; monthly?:number; years:number; growth:number; feeA:number; feeB:number }
export interface Row {
  year: number
  deposits: number
  gross: number
  a: number
  b: number
  paidA: number
  paidB: number
  difference: number
}
export interface Result {
  year: number
  deposits: number
  gross: number
  a: number
  b: number
  paidA: number
  paidB: number
  difference: number
  impactA: number
  impactB: number
  rows: Row[]
}
export function calculate(input: Input): Result
