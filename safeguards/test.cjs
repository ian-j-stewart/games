// Run with node test.cjs. Exercise the same engine loaded by the browser.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const source = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8')
const engine = source.slice(source.indexOf('const profiles='), source.indexOf('const $=id=>'))
assert.ok(engine.includes('function score(g)'))
const run = new Function(engine + '\n' + suite.toString() + '\nreturn suite()')
function suite(){
let ranges=[]
const check=(cond,msg)=>{if(!cond)throw Error(msg)}
for(let m=0;m<6;m++){
 const totals=[]
 for(let i=0;i<35;i++){
  let g=startGame(m,i*27983052)
  const answer=(g,j)=>g.briefs.forEach((b,n)=>{if(b.choice==null)selectChoice(g,n,j)})
  for(let t=0;t<16;t++){
   check(g.t===t&&g.phase==='plan'&&g.briefs.length===3,'quarter')
   if(i%3!==0){
    if(t<3)toggleProject(g,['digital','legal','kit'][t])
    answer(g,0)
    for(const s of g.states.filter(s=>s.finding))toggleAction(g,s.id,'report')
    for(const s of g.states.filter(s=>s.issue)){
     const src=new Set(s.issue.sources)
     for(const b of g.briefs)if(b.state===s.id&&b.choice!=null&&b.options[b.choice].source)src.add(b.options[b.choice].source)
     for(const act of actions){
      if(src.size===2)break
      if(!helps(s,act)||src.has(act.source)||restriction(g,s,act))continue
      toggleAction(g,s.id,act.id);src.add(act.source)
     }
    }
    if(i%3===1)for(const s of g.states.slice().sort((a,b)=>a.c-b.c)){
     if(s.c<70)toggleAction(g,s.id,s.facilities?'visit':'request')
     if(s.ap&&s.f<75)toggleAction(g,s.id,'state')
    }
   }
   answer(g,2)
   check(remaining(g).every(n=>n>=0)&&advance(g),'budget')
   if(g.phase==='annual'){g.funding=i%3;fileAnnual(g)}
   g=JSON.parse(JSON.stringify(g))
  }
  check(g.phase==='end'&&g.reports.length===16&&g.annual.flatMap(y=>y.rows).length===48,'end')
  totals.push(score(g).total)
 }
 ranges.push([Math.min(...totals),Math.max(...totals)])
}
return ranges
}
const ranges = run()
assert.deepEqual(ranges, [[46,95],[46,94],[46,94],[46,95],[44,92],[46,94]])
console.log('210 campaigns passed',ranges)

