// Single agent, two durable attention flags, one evolving project entry C.
// Turn reconciles C and services at most one flag. A flag is a request to
// inspect the latest state, never the receipt itself. No time or depth bound.
import assert from 'node:assert/strict'

const names = ['A','B','∅']
const key = s => [s.focus,s.next,s.pending,s.rev,s.seen].join('/')
function successors(s, fault) {
  const out = []
  function add(label, change, tick = false) { out.push({ label, to: { ...s, ...change }, tick }) }
  for (const i of [0,1,2]) if (i !== s.focus) add(`focus(${names[i]})`, { focus: i })
  for (const i of [0,1]) if (!(s.pending & (1 << i))) add(`signal(${names[i]})`, { pending: s.pending | (1 << i) })
  if (s.rev < 3) add(`publish(C${s.rev+1})`, { rev: s.rev+1 })
  // Notifications can be delayed, replayed, reordered or never sent.
  for (let r=1; r<=s.rev; ++r) add(`hint(C${r})`, { seen: fault === 'blind-hint' ? r : Math.max(r,s.seen) })
  const first = fault === 'fixed-priority' ? 0 : s.next
  const picked = [first,1-first].find(t => s.pending & (1 << t))
  add(`turn(${names[picked ?? 2]})`, {
    pending: picked === undefined ? s.pending : s.pending & ~(1 << picked),
    next: picked === undefined ? s.next : 1-picked,
    seen: fault === 'no-poll' ? s.seen : s.rev
  }, true)
  return out
}

function graph(fault = '') {
  const start = { focus: 2, next: 0, pending: 0, rev: 0, seen: 0 }
  const g = [{ s: start, trace: [], edges: [] }], ids = new Map([[key(start),0]])
  for (const v of g) for (const e of successors(v.s,fault)) {
    const n = e.to
    assert(n.seen <= n.rev)
    if (n.seen < v.s.seen) {
      assert.equal(fault, 'blind-hint')
      return { regression: [...v.trace,e.label], before: v.s, after: n }
    }
    const id = key(n)
    if (!ids.has(id)) {
      ids.set(id,g.length)
      g.push({ s: n, trace: [...v.trace,e.label], edges: [] })
    }
    v.edges.push({ to: ids.get(id), label: e.label, tick: e.tick })
  }
  return g
}

// In a finite graph, perpetual debt with infinitely many turns exists iff a
// reachable cycle within the debt predicate contains at least one turn edge.
// Root the cycle at such an edge and search for a return path inside that set.
function lasso(g, debt, withTurns = true) {
  for (const [i,v] of g.entries()) if (debt(v.s)) {
    for (const e of v.edges) if (e.tick === withTurns && debt(g[e.to].s)) {
      const q = [{ at: e.to, path: [e.label] }], visited = new Set([e.to])
      for (const { at, path } of q) {
        if (at === i) return { prefix: v.trace, repeat: path }
        for (const f of g[at].edges) {
          if (!withTurns && f.tick) continue
          if (visited.has(f.to) || !debt(g[f.to].s)) continue
          visited.add(f.to)
          q.push({ at: f.to, path: [...path,f.label] })
        }
      }
    }
  }
  return null
}

// Product with a monitor counting turns since any reachable outstanding debt.
// Include all intervening zero-turn steps. Stop on the first discharge.
function bound(g, debt, limit) {
  const q = [], seen = new Set()
  function push(i,k) {
    const id = i * (limit+1) + k
    if (!seen.has(id)) { seen.add(id); q.push({ i, k }) }
  }
  for (const [i,v] of g.entries()) if (debt(v.s)) push(i,0)
  assert(q.length > 0)
  const starts = q.length
  let worst = -1
  for (const { i,k } of q) for (const e of g[i].edges) {
    const n = k + Number(e.tick)
    if (!debt(g[e.to].s)) worst = Math.max(worst,n)
    else {
      assert(n < limit, `debt persists across ${n} turns`)
      push(e.to,n)
    }
  }
  assert.equal(worst,limit,'upper bound must be attained')
  return { starts, worst }
}

console.log(new Date().toISOString(), process.version, process.platform, process.arch)
const g = graph()
console.log(`states=${g.length} edges=${g.reduce((n,v) => n+v.edges.length,0)} focus=3 pending=4 cursor=2 C=0..3`)
assert(g.some(v => v.s.pending === 3 && v.s.rev > v.s.seen))
assert(g.some(v => v.s.pending === 3 && v.s.rev === 3 && v.s.seen === 3))
const debts = [
  ['pending-A',s => !!(s.pending & 1),2], ['pending-B',s => !!(s.pending & 2),2],
  ...[1,2,3].map(r => [`C>=${r}`, s => s.rev >= r && s.seen < r,1])
]
for (const [name,debt,limit] of debts) {
  assert.equal(lasso(g,debt),null)
  const { starts, worst } = bound(g,debt,limit)
  console.log(`PASS ${name} outstanding_states=${starts} fair_counterexample=none tight_turn_bound=${worst}`)
}
console.log('PASS: no summary regression, no future version, concurrent pending A/B reachable with unseen and seen C')
for (const [mode,model,debt,fair] of [
  ['fixed-priority',graph('fixed-priority'),debts[1][1],true],
  ['no-poll',graph('no-poll'),debts[2][1],true],
  ['no-turn-assumption',g,debts[1][1],false]
]) {
  const cycle = lasso(model,debt,fair)
  assert(cycle, `missing negative control ${mode}`)
  console.log('EXPECTED COUNTEREXAMPLE',mode,JSON.stringify(cycle))
}
const regression = graph('blind-hint')
assert(regression.regression)
console.log('EXPECTED COUNTEREXAMPLE blind-hint',JSON.stringify(regression))
