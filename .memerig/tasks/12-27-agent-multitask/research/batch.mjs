// Three tasks, one pending bit each. At every turn any subset can receive new
// work. Process the head plus any subset of the rest. Deferrals stay pending.
// Count turns to inspection, since a dependency can stay blocked indefinitely.
import assert from 'node:assert/strict'

const ids = [0, 1, 2]
const bit = t => 1 << t
const subsets = function* (mask) {
  for (let i = mask; ; i = (i - 1) & mask) {
    yield i
    if (i === 0) break
  }
}

function check(useLast) {
  let edges = 0, worst = 0
  for (const target of ids) {
    const queue = [], visited = new Set()
    function visit(cursor, pending, path) {
      const key = [cursor, pending, path.length].join('/')
      if (visited.has(key)) return
      visited.add(key)
      queue.push({ cursor, pending, path })
    }
    for (const cursor of ids) visit(cursor, bit(target), [])
    for (const {cursor, pending, path} of queue) {
      for (const arrivals of subsets(7 ^ pending)) {
        const ready = pending | arrivals
        const order = [1, 2, 3].map(i => (cursor + i) % 3).filter(t => ready & bit(t))
        for (const extra of subsets(ready ^ bit(order[0]))) {
          const batch = extra | bit(order[0])
          const serviced = order.filter(t => batch & bit(t))
          const next = useLast ? serviced.at(-1) : serviced[0]
          for (const ack of subsets(batch)) {
            edges++
            const left = ready & ~ack
            assert.equal(left & (batch ^ ack), batch ^ ack)
            if (batch & bit(target)) {
              worst = Math.max(worst, path.length + 1)
              continue
            }
            const trace = [...path, { cursor, ready, serviced, ack, next }]
            if (trace.length === 3) return { target, trace }
            visit(next, left, trace)
          }
        }
      }
    }
  }
  return { edges, worst }
}

const good = check(false)
assert.equal(good.worst, 3)
console.log(`PASS three tasks, arbitrary batches, arrivals and deferrals: edges=${good.edges} tight_inspection_bound=${good.worst}`)
const bad = check(true)
assert.equal(bad.trace?.length, 3)
console.log('EXPECTED COUNTEREXAMPLE rotating past the last extra task', JSON.stringify(bad))
