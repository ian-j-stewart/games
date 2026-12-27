// Run with node test.cjs. No browser, network or external dependencies.
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=['scenarios','engine'].map(n=>fs.readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
let data
const localStorage={setItem(k,v){data=v},getItem(){return data||null}}
function signal(){}
const test=()=>{
const reset=()=>{running=false;S=fresh();handover()}
const play=()=>{running=true;S.phase='live'}
assert.equal(files.length,100)
assert.equal(new Set(files.map(c=>c.item)).size,100)
assert.equal(wires.length,30)
assert.equal(lanes.length,20)
for(let f of files){
 const {n,probe,level,reason,kind,decision}=f
 assert.ok(names[f.country]&&levels[level]&&criteria[reason]&&kinds[kind]&&acts[decision]&&f.why&&f.report&&f.user&&f.screen)
 reset();play()
 if(probe!=='X'){
 assert.ok(!proven(n))
 check(n,probe)
 assert.equal(rec(n).job,probe)
 advance(resource[probe][3])
 assert.ok(rec(n).notes.some(v=>v.text===f.report))
 }
 assert.ok(proven(n))
 decide(n,decision,reason)
 assert.equal(S.score,12)
 assert.equal(done(),1)
 if(decision!=='D'){
 post(n);advance(45);assert.equal(rec(n).breach,!!violations[n])
 if(violations[n]){refer('file',n);assert.equal(S.score,22);refer('file',n);assert.equal(S.score,22)}
 }
}
reset();play();check(3,'E');advance(27);assert.ok(!proven(3));check(3,'Q');advance(18);assert.ok(proven(3));assert.equal(S.res.Q,3)
reset();play();delegate('routine');delegate('medium');assert.equal(S.jobs.length,10);advance(56);assert.ok(done()>0);assert.equal(S.jobs.length,0)
reset();play();follow(1);advance(24);assert.ok(proven(9)&&S.wires[1].consulted&&S.wires[1].intel)
reset();play();advance(119);assert.equal(active().length,3);advance(1);assert.equal(S.wires[0].timeout,true);assert.equal(S.wires[0].points,-16)
reset();play();advance(467);check(3,'Q');advance(13);assert.equal(S.phase,'report');nextDay();assert.equal(S.res.Q,2);play();advance(5);assert.ok(proven(3));assert.equal(S.res.Q,3)
reset();play();advance(78);save();let old=JSON.stringify(S);S=fresh();loadSave();assert.equal(JSON.stringify(S),old)
reset()
for(let day=1;day<=5;day++){
 play();advance(LENGTH)
 assert.equal(S.history[day-1].misses,6)
 if(day<5)nextDay()
}
assert.equal(S.phase,'finished');assert.ok(S.score<0)
console.log('Unanswered campaign',S.score)
for(let attempt=0;attempt<40;attempt++){
 S=fresh();remix();handover()
 assert.equal(new Set(S.order).size,100)
 assert.equal(active().length,2)
 for(let w of wires)assert.ok(S.wireAt[w.i]+w.time<=480)
 for(let day=1;day<=5;day++){
 play();advance(480);assert.equal(S.history.at(-1).misses,6)
 if(day<5)nextDay()
 }
}
console.log('40 shuffled campaigns passed')
reset()
for(let day=1;day<=5;day++){
 assert.equal(S.day,day)
 play()
 for(const l of currentLanes())if(l.result!=='-')inspect(l.i)
 // Resolve the first twenty remaining applications per shift.
 let group=files.slice((day-1)*20,day*20)
 for(let i=0;i<480;i++){
 for(let w of active()){
 assert.ok(w.title&&w.why&&w.intel&&w.brief&&(!w.n||file(w.n)))
 if(w.kind==='I')assert.ok(liaison[w.i])
 resolve(w.i,w.stop);assert.equal(S.wires[w.i].points,12)
 }
 for(let c of group){
 let x=rec(c.n)
 if(x.action||x.job)continue
 if(proven(c.n))decide(c.n,truth(c.n).decision,truth(c.n).reason)
 else check(c.n,c.probe)
 }
 advance(1)
 }
 assert.equal(S.history.at(-1).alerts,6)
 assert.equal(S.history.at(-1).checks,2)
 assert.equal(done(),20*day)
 assert.ok(Object.values(S.res).every(v=>v>=0))
 if(day<5)nextDay()
}
assert.equal(S.phase,'finished')
assert.equal(S.score,S.log.reduce((s,l)=>s+l.pts,0))
assert.equal(done(),100)
assert.equal(S.score,1684)
assert.equal(rec(45).round,2);assert.equal(rec(88).round,2)
console.log('Fully resolved campaign',S.score,S.history)
console.log('100 checks, 30 alerts, 20 declarations, 2 reopened decisions, carryover, scoring, delegation, verification, enforcement and save passed.')
}
eval(src+'\n;('+test.toString()+')()')

