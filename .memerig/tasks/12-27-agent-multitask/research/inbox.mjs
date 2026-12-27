// Refinement of the atomic service turn. An accepted receipt is already durable
// at append. The agent can lose its session between taking and acknowledging a
// snapshot. Only the logical owner and the acknowledged prefixes survive.
import assert from 'node:assert/strict'
const name = ['A','B','∅']
const pair = (v,t,n) => t === 0 ? [n,v[1]] : [v[0],n]
const changed = (s,t) => s.log[t] > s.ack[t]
function next(s, fault, capacity) {
  const edges = []
  const add = (op,patch,turn=false) => edges.push({op,state:{...s,...patch},turn})
  for (const t of [0,1]) if (s.log[t] < capacity) {
    add(`append(${name[t]}${s.log[t]+1})`,{log: pair(s.log,t,s.log[t]+1)})
  }
  for (const t of [0,1,2]) if (s.focus !== t) add(`focus(${name[t]})`,{focus:t})
  if (s.busy === 2) {
    const t = [s.cursor,1-s.cursor].find(t => changed(s,t))
    if (t === undefined) add('idle',{},true)
    else add(`take(${name[t]}..${s.log[t]})`,{busy:t,cut:s.log[t]})
  } else {
    const t = s.busy
    const through = fault === 'clear-all' ? s.log[t] : s.cut
    add(`ack(${name[t]}..${through})`,{ack:pair(s.ack,t,through),busy:2,cut:0,cursor:1-t},true)
  }
  add('restart',{busy:2,cut:0,focus:2,cursor:fault === 'forget-cursor' ? 0 : s.cursor,
    ack: fault === 'forget-debt' ? s.log : s.ack})
  return edges
}

function explore(fault='',capacity=3) {
  const initial = {log:[0,0],ack:[0,0],cursor:0,busy:2,cut:0,focus:2}
  const graph = [{s:initial,path:[],edges:[]}], ids = new Map([[JSON.stringify(initial),0]])
  let interrupts = 0, concurrent = 0
  for (const node of graph) {
    const {s} = node
    if (s.busy !== 2 && s.log[s.busy] > s.cut) ++concurrent
    for (const {op,state:n,turn} of next(s,fault,capacity)) {
      if (op === 'restart' && s.busy !== 2) ++interrupts
      for (const t of [0,1]) {
        assert(n.log[t] >= s.log[t] && n.ack[t] >= s.ack[t] && n.ack[t] <= n.log[t])
        if (n.ack[t] > s.ack[t] && (!turn || s.busy !== t || n.ack[t] !== s.cut)) {
          return { violation:'unread-acknowledged',path:[...node.path,op],before:s,after:n }
        }
      }
      if (n.busy !== 2) assert(n.ack[n.busy] < n.cut && n.cut <= n.log[n.busy])
      if (turn && s.busy === 2) assert(!changed(s,0) && !changed(s,1))
      const key = JSON.stringify(n)
      if (!ids.has(key)) {
        ids.set(key,graph.length)
        graph.push({s:n,path:[...node.path,op],edges:[]})
      }
      node.edges.push({op,turn,to:ids.get(key)})
    }
  }
  return { graph, interrupts, concurrent }
}

// Monitor each receipt across arbitrarily many focus changes, retries and
// restarts. Include any already-open turn in the number of completions counted.
function deadline(graph,t,v) {
  const due = s => s.log[t] >= v && s.ack[t] < v
  const work = [], seen = new Set()
  function visit(i,k,path) {
    const id = 4*i+k
    if (seen.has(id)) return
    seen.add(id)
    work.push({i,k,path})
  }
  for (const [i,node] of graph.entries()) if (due(node.s)) visit(i,0,node.path)
  const starts = work.length
  let max = 0, example
  for (const {i,k,path} of work) for (const {op,to,turn} of graph[i].edges) {
    const count = k+Number(turn)
    if (!due(graph[to].s)) {
      if (count > max) { max = count; example = [...path,op] }
    } else if (count >= 3) return { violation:'overdue', path:[...path,op] }
    else visit(to,count,[...path,op])
  }
  return { starts,max,example }
}

console.log(new Date().toISOString(),process.version,process.platform,process.arch)
const {graph,interrupts,concurrent} = explore()
assert(interrupts && concurrent)
console.log(`states=${graph.length} edges=${graph.reduce((n,v) => n+v.edges.length,0)} restart_in_flight=${interrupts} newer_same_task_while_busy=${concurrent}`)
for (const t of [0,1]) for (const v of [1,2,3]) {
  const check = deadline(graph,t,v)
  assert(!check.violation && check.starts > 0)
  assert.equal(check.max,v === 1 ? 2 : 3)
  console.log(`PASS ${name[t]}${v} outstanding_states=${check.starts} tight_completed_turn_bound=${check.max} witness=${check.example.join(' → ')}`)
}
for (const mode of ['clear-all','forget-debt']) {
  const failure = explore(mode)
  assert.equal(failure.violation,'unread-acknowledged')
  console.log('EXPECTED COUNTEREXAMPLE',mode,JSON.stringify(failure))
}
// Two A receipts can delay B1 through two completed turns only. A third is
// needed to falsify the uniform three-completion bound with a reset cursor.
const short = deadline(explore('forget-cursor',2).graph,1,1)
assert.equal(short.max,3)
console.log('CONTROL forget-cursor capacity=2 B1',JSON.stringify(short))
const lostCursor = deadline(explore('forget-cursor').graph,1,1)
assert.equal(lostCursor.violation,'overdue')
console.log('EXPECTED COUNTEREXAMPLE forget-cursor',JSON.stringify(lostCursor))
