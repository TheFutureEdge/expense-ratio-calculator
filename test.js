import test from 'node:test'
import assert from 'node:assert/strict'
import { calculate } from './index.js'
import { renderCalculator } from './widget.js'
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
test('refuses invalid amounts and rate units',()=>{
  for(const arg of [{feeA:-1},{feeA:NaN},{feeB:15},{growth:31},{growth:-100},{years:0},{years:81},{years:2.5},{initial:-1},{monthly:Infinity},{monthly:0,initial:0}])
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
