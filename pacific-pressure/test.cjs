const fs=require("fs"),assert=require('assert')
eval(['model.js','events.js'].map(f=>fs.readFileSync(require('node:path').join(__dirname,f),'utf8')).join('\n')+`
for(let plan of [[],[1,2,1,2,2],[3,3,3,0,3],[0,0,0,0,1],[2,2,2,2,2],[1,2,1,0,0]]){
let out=[]
for(let z=0;z<100;z++){
let s=fresh()
for(let day=0;day<365&&!s.done;day++){
 if(s.event&&plan.length)resolve(s,s.event.key==='summit'||s.event.key==='deadline'||s.event.key==='leak'?0:1)
 if(!s.event)plan.forEach((j,i)=>change(s,i,j))
 step(s)
 for(let k of Object.keys(names))assert(Number.isFinite(s[k]),k)
}
assert(s.done);out.push([...goals(s).map(g=>g[1]),s.d,s.jp,s.kr,s.days])
}
console.log(plan, out[0].map((_,i)=>round(avg(out.map(a=>a[i])))))
}
for(let [k,f] of Object.entries(events))for(let i=0;i<3;i++){
 let s=fresh();s.event=f(s);resolve(s,i);for(let x=0;x<364;x++)step(s)
}
`)
