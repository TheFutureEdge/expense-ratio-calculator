import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate } from './index.js'
import { renderCalculator, reportCsv } from './widget.js'
const close = (x,y) => assert.ok(Math.abs(x-y)<=1e-9*Math.max(1,Math.abs(y)), x+' vs '+y)

const base={initial:10000,monthly:100,growth:6,feeA:.05,feeB:.75,years:30}
test('no fee projection matches the closed-form ordinary annuity',()=>{
  const r=calculate({...base,feeA:0})
  const i=1.06**(1/12)-1
  close(r.a,10000*1.06**30+100*(1.06**30-1)/i)
  close(r.impactA,0)
  assert.equal(r.rows.length,31)
  assert.equal(r.deposits,46000)
})
test('a final deposit pays no fee until the following month',()=>{
  const r=calculate({...base,initial:0,growth:0,feeA:1.2,years:1})
  close(r.a,100*(1-.999**12)/.001)
  close(r.paidA,1200-r.a)
})
test('fee totals and opportunity costs differ when prices change',()=>{
  const r=calculate(base)
  assert.ok(r.paidB<r.impactB)
  const loss=calculate({...base,growth:-10})
  assert.ok(loss.paidB>loss.impactB)
  close(calculate({...base,feeB:base.feeA}).difference,0)
})
test('symmetry and independently compounded fees over 80 years',()=>{
  const r=calculate({...base,monthly:0,years:80})
  const swap=calculate({...base,monthly:0,years:80,feeA:base.feeB,feeB:base.feeA})
  close(r.difference,-swap.difference)
  for(const row of r.rows) close(row.b,10000*1.06**row.year*(1-.75/1200)**(row.year*12))
})
test('zero advisory rates preserve the original projection and defaults',()=>{
  const r=calculate(base)
  assert.deepEqual(r,calculate({...base,advisorA:0,advisorB:0}))
  close(r.paidA,r.fundPaidA)
  close(r.advisorPaidB,0)
})
test('fund and advisor expenses use the same balance and reconcile at every anniversary',()=>{
  const r=calculate({...base,growth:0,monthly:0,feeA:.25,advisorA:.75,feeB:1,advisorB:0})
  for (const row of r.rows) {
    close(row.a,base.initial*(1-1/1200)**(row.year*12))
    close(row.a,row.b)
    close(row.paidA,row.deposits-row.a)
    close(row.advisorPaidA,3*row.fundPaidA)
    close(row.fundPaidA+row.advisorPaidA,row.paidA)
    close(row.fundPaidB+row.advisorPaidB,row.paidB)
  }
})
test('an advisor fee on B applies only to invested deposits',()=>{
  const r=calculate({...base,initial:0,years:1,growth:0,feeA:0,feeB:0,advisorB:1.2})
  close(r.b,100*(1-.999**12)/.001)
  close(r.advisorPaidB,r.a-r.b)
  assert.equal(r.fundPaidB,0)
})
test('refuses invalid amounts and rate units',()=>{
  for(const arg of [{advisorA:-.1},{advisorB:NaN},{advisorA:10.01},{advisorB:'1'},{advisorA:null},{feeA:-1},{feeA:NaN},{feeB:15},{growth:31},{growth:-100},{years:0},{years:81},{years:2.5},{initial:-1},{monthly:Infinity},{monthly:0,initial:0}])
    assert.throws(()=>calculate({...base,...arg}),RangeError)
})

test('renders a deterministic example with no remote resources',()=>{
  const html=renderCalculator()
  assert.equal(html,renderCalculator())
  assert.match(html,/<table>/)
  assert.match(html,/Download CSV/)
  assert.doesNotMatch(html,/NaN|Infinity|undefined|https?:|<script/)
})
test('rejects an empty request',()=>assert.throws(()=>calculate(),RangeError))
import { scenarioChanges } from './index.js'
test('compare raw model results with a pinned scenario without changing either', () => {
  const current = calculate(base)
  const original = JSON.stringify(current)
  assert.equal(scenarioChanges(current).length, 4)
  for (const r of scenarioChanges(current)) {
    assert.equal(r.change, null)
    assert.ok(r.value === null || Number.isFinite(r.value))
  }
  for (const r of scenarioChanges(current, current)) assert.equal(r.change, r.value === null ? null : 0)
  assert.equal(JSON.stringify(current), original)
})

test('reports only money in cents and retains non-monetary quantities', () => {
  const plan = calculate({initial:321.12, monthly:153.45, growth:6.5, years:3, feeA:0.15, feeB:1.235})
  const [header, ...rows] = reportCsv(plan).split('\r\n').map(line => line.split(','))
  assert.equal(rows.length, plan.rows.length)
  rows.forEach((row, i) => row.forEach((cell, j) => {
    if (['year'].includes(header[j])) assert.equal(Number(cell), plan.rows[i][header[j]])
    else assert.match(cell, /^-?\d+\.\d{2}$/)
  }))
})
