import { scenarioChanges, calculate } from './index.js'

const money = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'}).format
const decimal = n => n.toLocaleString('en-US',{maximumFractionDigits:8})
function input(key,label,value,compact=false) {
  const field = `<input type="number" autocomplete="off" inputmode="decimal" step="any" name="${key}" value="${value}" aria-label="${label}" required>`
  return compact ? field : '<label>'+label+field+'</label>'
}
function summary(label,amount,sub,details) {
  return `<div class="wealth-lead"><h3>${label}</h3><strong>${amount}</strong><p>${sub}</p>
    <dl>${details.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')}</dl></div>`
}
function table(caption,labels,rows) {
  return `<div class="wealth-scroll" role="region" tabindex="0" aria-label="${caption}"><table>
    <caption>${caption}</caption><thead><tr>${labels.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead>
    <tbody>${rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
function graph(rows,a,b,labelA,labelB,period) {
  const ceiling = Math.max(...rows.flatMap(r=>[r[a],r[b]])) || 1
  const points = key=>rows.map((r,i)=>(6+i*508/(rows.length-1)).toFixed(2)+','+(147-138*r[key]/ceiling).toFixed(2)).join(' ')
  const from = rows[0].year ?? 1
  return `<div class="wealth-chart"><h3>Portfolio value</h3>
    <div class="wealth-legend"><b>${labelA}</b><b>${labelB}</b></div>
    <p>${money(ceiling)}</p>
    <svg viewBox="0 0 520 154" width="520" height="154" aria-label="Comparison by ${period.toLowerCase()}. Values are listed in the table." role="img">
      <path d="M6 9H514 M6 55H514 M6 101H514 M6 147H514" stroke="#d7e1e5" fill="none"/>
      <polyline fill="none" stroke="var(--accent)" stroke-width="4" stroke-linejoin="round" points="${points(a)}"/>
      <polyline fill="none" stroke="#aa4a16" stroke-width="3" stroke-dasharray="7 5" points="${points(b)}"/>
    </svg>
    <div class="wealth-axis"><span>$0 · ${period} ${from}</span><span>${period} ${from + rows.length-1}</span></div>
  </div>`
}
const examples = [
  ['Long term', { initial:25000, monthly:500, years:30, growth:6, feeA:.05, feeB:.75, advisorA:0, advisorB:0 }],
  ['One deposit', { initial:10000, monthly:0, years:20, growth:5, feeA:.1, feeB:1, advisorA:0, advisorB:0 }],
  ['Flat market', { initial:100000, monthly:0, years:10, growth:0, feeA:.03, feeB:.5, advisorA:0, advisorB:0 }],
  ['Advisor fees', { initial:100000, monthly:0, years:10, growth:5, feeA:.1, feeB:.1, advisorA:0, advisorB:1 }]
]
function fields(d) {
  return input('initial','Starting balance ($)',d.initial)+input('monthly','Monthly deposit ($)',d.monthly)+
    input('years','Years invested',d.years)+input('growth','Annual return before fees (%)',d.growth)+
    '<div class="wealth-pair">'+input('feeA','Fund A fee (%)',d.feeA)+input('feeB','Fund B fee (%)',d.feeB)+'</div>'+
    '<div class="wealth-pair">'+input('advisorA','Advisor A (%)',d.advisorA)+input('advisorB','Advisor B (%)',d.advisorB)+'</div>'+
    '<p>Enter annual rates. Use 0.5 for 0.5% and zero for any fee you don’t pay separately.</p>'
}
function report(r) {
  const breakdown = (r.advisorPaidA || r.advisorPaidB) ? [
    ['Fund fees · A',money(r.fundPaidA)],['Fund fees · B',money(r.fundPaidB)],
    ['Advisor fees · A',money(r.advisorPaidA)],['Advisor fees · B',money(r.advisorPaidB)]
  ] : []
  return summary('Difference after '+r.year+(r.year===1?' year':' years'),money(Math.abs(r.difference)),
    Math.abs(r.difference)<.005?'Both balances finish together.':(r.difference>0?'Option A':'Option B')+' finishes with the higher balance under these assumptions.',
    [['Balance · A',money(r.a)],['Balance · B',money(r.b)],['Total fees · A',money(r.paidA)],['Total fees · B',money(r.paidB)],...breakdown,['No fees',money(r.gross)],['Total invested',money(r.deposits)]])+
    graph(r.rows,'a','b','Option A','Option B','Year')+
    table('Yearly balances and cumulative fees',['Year','Deposits','No fees','Option A','Option B','Total fees · A','Total fees · B','A minus B'],
      r.rows.map(x=>[x.year,...[x.deposits,x.gross,x.a,x.b,x.paidA,x.paidB,x.difference].map(n=>money(n))]))+
    '<p>Compared with no fees, option A ends '+money(r.impactA)+' lower and option B ends '+money(r.impactB)+' lower.</p>'
}
function parse(read) {
  return Object.fromEntries(Object.keys(examples[0][1]).map(k=>[k,read.num(k)]))
}
const csvRows = result => result.rows
const centsText = new Intl.NumberFormat('en-US', {useGrouping:false, minimumFractionDigits:2, maximumFractionDigits:2}).format
export function reportCsv(result) {
  const rows = csvRows(result)
  const keys = Object.keys(rows[0])
  const quantities = new Set(['year'])
  const cell = (row, key) => quantities.has(key) ? row[key] : centsText(row[key])
  return [keys.join(','), ...rows.map(row => keys.map(key => cell(row, key)).join(','))].join('\r\n')
}

export function renderCalculator() {
  const initial = examples[0][1]
  const read = {text:key=>String(initial[key]),num:key=>initial[key]}
  return `<div class="fee-tool"><div class="wealth-controls">
    <h2>Try a scenario</h2><div class="wealth-scenarios">${examples.map(([name],i)=>'<button type="button" data-scenario="'+i+'">'+name+'</button>').join('')}</div>
    <div class="wealth-fields">${fields(initial)}</div>
    <div class="wealth-actions"><button type="button" data-export>Download CSV</button><button type="button" data-reset>Reset</button></div>
    <p>Calculated on this device. The CSV contains your figures.</p></div>
    <div class="wealth-output"><div role="status" aria-atomic="true" class="wealth-status"></div>
    <div data-results>${report(calculate(parse(read)))}</div></div></div>`
}
export function mountCalculator(root) {
  const compare = createComparison()
  const out = root.querySelector('[data-results]')
  const status = root.querySelector('[role=status]')
  const download = root.querySelector('[data-export]')
  const field = key => root.querySelector('[name="'+key+'"]')
  const read = {
    text:key=>field(key).value,
    num:key=>{
      const node=field(key)
      if (!Number.isFinite(node.valueAsNumber)) throw new RangeError('Enter a number for '+node.getAttribute('aria-label')+'.')
      return node.valueAsNumber
    }
  }
  function update() {
    try {
      const result = calculate(parse(read))
      // Every dynamic cell comes from the numeric model or a built-in label.
      out.innerHTML = report(result)
      compare(out, result)
      status.textContent = out.querySelector('.wealth-lead').firstElementChild.textContent+' '+out.querySelector('strong').textContent
      status.className = 'wealth-status'
      download.disabled = false
      return result
    } catch(error) {
      if (!(error instanceof RangeError)) throw error
      download.disabled = true
      status.className = 'wealth-error'
      status.textContent = error.message
      out.replaceChildren()
    }
  }
  function click(event) {
    const button = event.target.closest('button')
    if (!button || !root.contains(button)) return
    if (button === download) {
      const result = update()
      if (!result) return
      const csv = reportCsv(result)
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
      a.download = 'expense-ratio-calculator.csv'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href), 1000)
    } else {
      const data = examples[Number(button.dataset.scenario ?? 0)][1]
      for (const [key,v] of Object.entries(data)) field(key).value = String(v)
      update()
    }
  }
  root.addEventListener('input', update)
  root.addEventListener('click', click)
  update()
  return () => {
    root.removeEventListener('input',update)
    root.removeEventListener('click',click)
  }
}

// Scoped to one mount. Only model results are retained, never raw fields or storage.
function createComparison() {
  let pinned
  const format = (value, unit) => {
    if (value === null) return 'Not reached'
    const n = Math.abs(value) < 0.005 ? 0 : value
    return unit === '$' ? n.toLocaleString('en-US', {style:'currency', currency:'USD'})
      : n.toLocaleString('en-US',{maximumFractionDigits:2}) + (unit === '%' ? '%' : ' ' + unit)
  }
  return function show(container, current, context = '') {
    const slot = document.createElement('section')
    slot.className = 'plan-compare'
    slot.setAttribute('aria-label','Compare scenarios')
    function draw() {
      const rows = scenarioChanges(current, pinned?.result)
      slot.replaceChildren()
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = pinned ? 'Clear comparison' : 'Pin these results'
      button.onclick = event => {
        event.stopPropagation()
        pinned = pinned ? undefined : { result:current, context }
        draw()
        slot.querySelector('button').focus({preventScroll:true})
      }
      slot.append(button)
      const note = document.createElement('p')
      note.textContent = pinned ? 'Change the inputs to compare against the pinned results in this tab.' : 'Change a fund fee, advisor fee or horizon to measure the difference after compounding.'
      slot.append(note)
      if (!pinned) return
      const grid = document.createElement('div')
      grid.className = 'plan-values'
      function cell(value, tag = 'span') {
        const el = document.createElement(tag)
        el.textContent = value
        grid.append(el)
      }
      cell('Measure','b')
      cell('Pinned' + (pinned.context ? ' · '+pinned.context : ''),'b')
      cell('Now' + (context ? ' · '+context : ''),'b')
      for (const row of rows) {
        cell(row.label)
        cell(format(row.before,row.unit))
        const delta = row.change
        const label = delta === null ? '' : (delta >= 0.005 ? '+' : '') + format(delta, row.unit === '%' ? 'pp' : row.unit)
        cell(format(row.value,row.unit),'b')
        if (label) {
          const change = document.createElement('small')
          change.textContent = label
          grid.lastChild.append(change)
        }
      }
      slot.append(grid)
      note.textContent = 'Changes below each current value are relative to pinned results.' +
        (rows.some(row=>row.unit === '%' || row.unit === 'pp') ? ' pp means percentage points.' : '')
    }
    draw()
    const first = container.firstElementChild
    if (first) first.after(slot)
    else container.append(slot)
  }
}
