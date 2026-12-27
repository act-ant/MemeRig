// Finite labelled transition system for the proposed protocol. No product imports.
// Run with node safety.mjs. G owns two tickets per task, H one. Each is single-use.
import assert from 'node:assert/strict'

const tickets = [1, 2, 4]
const owner = { 1: 'G1', 2: 'G2', 4: 'H1' }
const task = ['A', 'B', '∅']
const empty = { used: 0, live: 0, ok: 0, head: 0, approved: 0, closed: 0 }
const one = m => (m & (m - 1)) === 0
// Six three-bit fields per task, two bits of focus. Keys fit in 38 exact bits.
const key = r => r.used + 8*r.live + 64*r.ok + 512*r.head + 4096*r.approved + 32768*r.closed
const id = (a,b,f) => (key(a)*262144 + key(b))*4 + f
const label = (op,t,k) => `${op}(${task[t]}${k ? '/' + owner[k] : ''})`

// A command carries its original task and token. The three invalid alternatives
// below and the invalid delivery rule are enabled separately for negative controls.
function apply(s, op, t, k, fault) {
  let dest = t
  if (fault === 'follow-focus' && op === 'report' && s[t].live === k && s.f !== 2 && s[s.f].live) {
    dest = s.f
    k = s[dest].live
  }
  const r = s[dest]
  let next
  switch (op) {
    case 'claim':
      if (r.closed || (r.used & k) || (r.live && !(fault === 'unlocked' && k === 4))) return s
      next = { ...r, used: r.used | k, live: r.live | k, head: 0 }
      break
    case 'expire':
      if (r.live !== k) return s
      next = { ...r, live: 0 }
      break
    case 'report':
      if (!r.live || (r.live !== k && fault !== 'task-only')) return s
      next = { ...r, live: 0, ok: r.ok | r.live, head: r.live }
      break
    case 'approve':
      if (r.head !== k || r.closed || (r.approved & k)) return s
      next = { ...r, approved: r.approved | k }
      break
    case 'deliver':
      if (r.head !== k || r.closed || !(fault === 'any-approval' ? r.approved : r.approved & k)) return s
      next = { ...r, closed: k }
      break
    default: throw Error(op)
  }
  return { 0: dest === 0 ? next : s[0], 1: dest === 1 ? next : s[1], f: s.f }
}

function invariant(r) {
  if (!one(r.live)) return 'multiple-writers'
  if ((r.live & ~r.used) || (r.ok & ~r.used) || (r.live & r.ok)) return 'invalid-lease'
  if (!one(r.head) || (r.head & ~r.ok) || (r.head && r.live)) return 'invalid-candidate'
  if (r.approved & ~r.ok) return 'approval-without-receipt'
  if (r.closed && (r.closed !== r.head || !(r.approved & r.closed))) return 'wrong-approval'
}

// Check command provenance against the pre-state, independently of apply's routing.
function violation(s,n,op,t,k) {
  if (op === 'focus') return n[0] !== s[0] || n[1] !== s[1] || n.f !== t ? 'focus-side-effect' : null
  if (s[1-t] !== n[1-t] || s.f !== n.f) return 'cross-task-write'
  if (n === s) return null
  const old = s[t], r = n[t]
  if (old.closed) return 'closed-mutated'
  if (op === 'report' && (old.live !== k || r.head !== k || r.live)) return 'stale-result'
  if (op === 'expire' && (old.live !== k || r.live)) return 'wrong-expiry'
  if (op === 'claim' && ((old.used & k) || !(r.live & k))) return 'reused-ticket'
  if (op === 'approve' && (old.head !== k || !(r.approved & k))) return 'stale-approval'
  if ((old.ok & ~r.ok) || (old.approved & ~r.approved) || (old.used & ~r.used)) return 'history-lost'
  return invariant(r)
}

function explore(fault = '') {
  const initial = { 0: empty, 1: empty, f: 2 }
  assert(!invariant(empty))
  const states = [initial], seen = new Set([id(empty,empty,2)])
  const previous = [-1], by = [''], widths = [0]
  const projection = [new Map(), new Map()]
  let edges = 0, rejected = 0, doubles = 0, late = 0, replays = 0, overlaps = 0
  const witness = new Map()
  function trace(i,last) {
    const path = last ? [last] : []
    for (; i > 0; i = previous[i]) path.push(by[i])
    return path.reverse().join(' → ')
  }
  for (let i = 0; i < states.length; ++i) {
    const s = states[i]
    const both = (s[0].live & 3) && (s[1].live & 3)
    if (both) ++doubles
    if (both && s.f === 2) ++overlaps
    function edge(n,op,t,k) {
      ++edges
      const error = violation(s,n,op,t,k)
      if (error) return { error, path: trace(i,label(op,t,k)), before: [s[0],s[1],s.f], after: [n[0],n[1],n.f] }
      if (n === s) { ++rejected; return }
      const target = id(n[0],n[1],n.f)
      if (!seen.has(target)) {
        seen.add(target); states.push(n); previous.push(i); by.push(label(op,t,k)); widths.push(widths[i]+1)
      }
    }
    for (const t of [0,1]) {
      const r = s[t]
      const effects = []
      for (const k of tickets) {
        // All old senders may retry at any later time, including after closure.
        const ops = r.used & k ? ['expire','report','approve','deliver','claim'] : ['claim']
        for (const op of ops) {
          const n = apply(s,op,t,k,fault)
          const bad = edge(n,op,t,k)
          if (bad) return bad
          if (op === 'report' && n === s && r.live && r.live !== k) ++late
          if (op === 'report' && n === s && (r.ok & k)) ++replays
          if (n !== s) effects.push(`${op}/${k}=${key(n[t])}`)
          if (both && op === 'report' && k === r.live && s.f === 1-t && n !== s && !witness.has(t)) {
            witness.set(t, trace(i,label(op,t,k)))
          }
        }
      }
      // Same local record => identical enabled commands AND local effects across
      // every reachable combination of the other task and conversation focus.
      const fingerprint = effects.join(',')
      const prior = projection[t].get(key(r))
      if (!fault && prior !== undefined) assert.equal(fingerprint, prior, 'context-dependent command')
      projection[t].set(key(r), fingerprint)
    }
    for (const f of [0,1,2]) if (f !== s.f) {
      const bad = edge({ ...s, f },'focus',f,0)
      if (bad) return bad
    }
  }
  assert(!fault, `undetected mutation ${fault}`)
  const local = projection.map(m => m.size)
  assert.equal(states.length, 3*local[0]*local[1], 'missing interleavings')
  assert(doubles && overlaps && late && replays && witness.size === 2)
  assert(states.some(s => s[0].closed && s[1].closed))
  for (const t of [0,1]) assert(states.some(s => s[t].closed === 1 && s[1-t].live === 1))
  console.log(`states=${states.length} local=${local.join('x')} focus=3 max_shortest_distance=${widths.at(-1)}`)
  console.log(`edges=${edges} changing=${edges-rejected} unchanged=${rejected} violations=0`)
  console.log(`G_owns_A_and_B=${doubles} no_focus_with_both=${overlaps} old_report_while_new_live=${late} duplicate_report=${replays}`)
  console.log('PASS: exclusive authority, origin, unchanged neighbours, one-way history, current approval, terminal closure, focus-independent command sets and effects')
  console.log('PASS: both closure orders while peer is live, joint closure, all local state combinations')
  for (const path of witness.values()) console.log('witness:', path)
}

console.log(new Date().toISOString(), process.version, process.platform, process.arch)
console.log('BFS to fixed point. A,B each have G1=1 G2=2 H1=4. Focus A=0 B=1 none=2. No depth cutoff.')
explore()
for (const [fault,expected] of Object.entries({
  'follow-focus': 'cross-task-write', 'task-only': 'stale-result', unlocked: 'multiple-writers', 'any-approval': 'wrong-approval'
})) {
  const bad = explore(fault)
  assert.equal(bad.error, expected)
  console.log('EXPECTED COUNTEREXAMPLE', fault, bad.error, bad.path)
  console.log(JSON.stringify({ before: bad.before, after: bad.after }))
}
