const fs=require('fs'),assert=require('assert')
eval('const cn=true;'+['beijing.js','domestic.js'].map(f=>fs.readFileSync(require('node:path').join(__dirname,f),'utf8')).join('\n')+`
let start=fresh();assert.equal(start.cap,0);assert(!change(start,5,1));assert(!change(start,3,1))
for(let day=0;day<30;day++)step(start)
assert(start.cap>0&&!start.opening)
for(let i=0;i<3;i++){
 let s=fresh();adjust(s,bargains[0][2]);assert(change(s,i+5,2));assert(!change(s,i+5,0))
 for(let j=0;j<80;j++)step(s)
 assert(s.stock[i]<1);assert(s.stress>4);assert(s.gpu>=2)
 for(let j=0;j<3;j++)if(i!==j)assert.equal(s.stock[j],startCover[j])
 console.log('halt',i,s.stress,s.usAuto,s.usChip,s.usCell,s.gpu,s.tariff)
}
for(let j of [1,2,3]){let s=fresh();s.cap=4;change(s,j,3);for(let x=0;x<15;x++)step(s);if(j<3)assert(s.tariff>1)}
for(let k of Object.keys(events))for(let n=0;n<3;n++){let s=fresh();s.cap=6;s.event=events[k](s);resolve(s,n);for(let x=0;x<364;x++)step(s);assert(s.done)}
for(let plan of ['none','invest','hard','random']){
let results=[]
for(let z=0;z<100;z++){
 let s=fresh()
 if(plan!=='none')adjust(s,bargains[1][2])
 for(let d=0;d<365&&!s.done;d++){
  if(s.event&&plan!=='none')resolve(s,plan==='random'?Math.floor(Math.random()*3):plan==='hard'?2:s.event.key==='deadline'?0:1)
  if(plan==='invest'){change(s,3,2);change(s,4,1)}
  if(plan==='hard')for(let i of [5,6,7,1,2,4])change(s,i,3)
  if(plan==='random'&&Math.random()<.15)change(s,1+Math.floor(Math.random()*7),Math.floor(Math.random()*4))
  step(s)
  assert(s.cap>=0&&s.cap<=10);for(let v of [...signals(s),...usKeys.map(k=>s[k]),...blocs.map(k=>s[k]),...s.stock])assert(Number.isFinite(v)&&v>=0&&v<=100)
 }
 assert(s.done);results.push([...goals(s).map(g=>g[1]),s.d,s.high])
}
console.log(plan,results[0].map((_,i)=>round(avg(results.map(a=>a[i])))))
}
`)
