'use strict'
const LENGTH=480, KEY='watchfloor.campaign.v1'
const resource={
 E:['Embassy advice','Landmark',4,26,'Verify local identity, ownership or conduct.'],
 V:['End-use visits','MapPin',4,45,'Inspect the facility or verify a delivery.'],
 A:['Exporter audits','ClipboardCheck',2,34,'Examine internal sales records and overrides.'],
 J:['Interagency reviews','Users',4,24,'Check strategic programmes and intelligence.'],
 B:['Border inspections','ScanLine',3,15,'Examine a shipment at the frontier.'],
 F:['Enforcement teams','ShieldAlert',3,0,'Refer supported violations for investigation.'],
 Q:['Request documents','FileText',3,18,'Obtain amendments, part numbers or signed terms.']
}
const criteria={1:'Verified use',2:'Diversion or custody',3:'Prohibited party or order',4:'Strategic or military risk',5:'Human rights'}
const acts={A:'Approve',C:'Approve with conditions',D:'Refuse'}
const kinds={D:'Dual-use',M:'Military',T:'Technology'}
const levels={H:'High',M:'Medium',L:'Routine'}
const pad=x=>String(x).padStart(2,'0')
const mm=t=>pad(Math.floor(Math.max(0,Math.ceil(t))/60))+':'+pad(Math.max(0,Math.ceil(t))%60)
const cap=()=>Object.fromEntries(Object.entries(resource).map(([k,v])=>[k,v[2]]))
const fresh=()=>({day:1,t:0,phase:'ready',speed:1,sound:false,score:0,res:cap(),files:files.map(()=>({notes:[],checked:[]})),wires:{},lanes:{},log:[],jobs:[],history:[],startScore:0,delegations:2})
let S=fresh(),storageOK=true,running=false
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{storageOK=false}}
function loadSave(){try{const old=JSON.parse(localStorage.getItem(KEY));if(old?.files?.length===100)S=old}catch{storageOK=false}}
const file=n=>files[n-1], rec=n=>S.files[n-1],done=()=>S.files.filter(x=>x.action).length
const active=()=>wires.filter(w=>S.wires[w.i]&&!S.wires[w.i].closed).sort((a,b)=>S.wires[a.i].due-S.wires[b.i].due)
const currentLanes=()=>lanes.filter(l=>l.day===S.day)
function event(msg,pts=0,n=0,w=null,kind='Desk',reason=''){
 S.log.unshift({day:S.day,t:Math.floor(S.t),msg,pts,n,w,kind,reason})
 S.score+=pts
}
function note(n,from,text){rec(n).notes.push({from,text})}
function truth(n){
 let c=file(n),x=rec(n)
 if(x.changed)return {decision:'D',reason:2,why:x.changed}
 return c
}
function proven(n){return rec(n).proven||file(n).probe==='X'}
function status(n){let x=rec(n);return x.action?'Closed':x.staff?'Assigned':x.job?'Checking':x.review?'Reopened':x.notes.length?'Review':'New'}
const canPlay=()=>S.phase==='ready'||S.phase==='live'
function shuffled(rows){
 const seq=[...rows]
 for(let i=seq.length-1;i>0;i--){
 const j=Math.floor(Math.random()*(i+1))
 ;[seq[i],seq[j]]=[seq[j],seq[i]]
 }
 return seq
}
function remix(){
 S.order=shuffled(files.map(c=>c.n))
 S.wireAt={}
 for(let day=1;day<=5;day++){
 const group=shuffled(wires.filter(w=>w.day===day))
 const final=group.splice(group.findIndex(w=>w.time<=90),1)[0]
 const schedule=[0,0,89+Math.floor(Math.random()*22),170+Math.floor(Math.random()*27),270+Math.floor(Math.random()*26)]
 group.forEach((w,i)=>S.wireAt[w.i]=schedule[i])
 S.wireAt[final.i]=385+Math.floor(Math.random()*6)
 }
}
function handover(){
 S.phase='ready'; S.t=0; S.res=cap(); S.delegations=2; S.startScore=S.score
 event('Shift '+pad(S.day)+' opened. Field resources replenished.')
 dispatch()
}
function dispatch(){
 for(const w of wires){
 const at=S.wireAt?.[w.i]??w.at
 if(w.day!==S.day||S.t<at||S.wires[w.i])continue
 S.wires[w.i]={due:at+w.time}
 if(w.n)note(w.n,'Flash report · '+w.place,w.brief)
 event(w.title+' · '+w.place,0,w.n,w.i,w.kind==='B'?'Customs':'Intelligence')
 if(at>0)signal(w.title,w.i)
 }}
function wireEvidence(w){
 let a=S.wires[w.i]
 if(a.intel)return
 a.intel=true
 if(!w.n)return
 let x=rec(w.n)
 note(w.n,'Verified link · '+w.place,w.intel)
 x.proven=true
 if(w.change){
 x.changed=w.why
 if(x.action){
 x.old=x.action; x.action=null; x.review=true; x.psv=null; x.breach=false
 event(file(w.n).id+' reopened. Prior authority suspended.',0,w.n)
 }
 }
}
function resolve(i,hold,timeout=false){
 let w=wires[i],a=S.wires[i];if(!a||a.closed)return
 a.closed=true;a.timeout=timeout;a.choice=!!hold
 let good=!!hold===!!w.stop
 a.points=timeout?(w.stop?-16:-3):good?12:w.stop?-16:-7
 a.label=timeout?'Window missed':w.kind==='B'?(hold?'Held':'Released'):(hold?'Partner action requested':'Monitored')
 a.outcome=hold?(w.stop?'Movement interrupted. Evidence secured.':'Legitimate movement delayed unnecessarily.'):(w.stop?'Movement continued. The intervention opportunity was lost.':'Legitimate movement proceeded.')
 if(!a.intel&&(hold||!w.stop))wireEvidence(w)
 if(!a.intel&&w.change)wireEvidence(w)
 event(w.title+' · '+a.label,a.points,w.n,i,w.kind==='B'?'Customs':'Intelligence',a.outcome+' '+w.why)
 if(timeout)signal('Window closed · '+w.title,i,false)
}
function spend(k){if(!S.res[k])return false;S.res[k]--;return true}
function addJob(k,obj,delay=resource[k][3]){
 S.jobs.push({...obj,k,due:S.t+delay})
}
function check(n,k){
 let c=file(n),x=rec(n)
 if(x.job||x.staff||x.action||x.checked.includes(k)||!spend(k))return
 x.job=k;x.checked.push(k)
 addJob(k,{n,type:'file'})
 event(c.id+' · '+resource[k][0]+' requested',0,n)
}
function post(n){
 let x=rec(n)
 if(!x.action||x.action==='D'||x.psv||x.job||!spend('V'))return
 x.psv='pending';addJob('V',{n,type:'post',round:x.round})
 event(file(n).id+' · Post-shipment verification tasked',0,n)
}
function follow(i){
 let w=wires[i],a=S.wires[i],k=w.kind==='B'?'B':'J'
 if(!a||a.closed||a.intel||a.job||a.due-S.t<=resource[k][3]||!spend(k))return
 a.job=k;addJob(k,{i,type:'wire'})
 event(w.title+' · '+resource[k][0]+' requested',0,w.n,i)
}
function inspect(i){
 if(lanes[i].day!==S.day||S.lanes[i]||!spend('B'))return
 S.lanes[i]={stage:'Inspecting'};addJob('B',{i,type:'lane'})
 event('Inspection ordered · '+lanes[i].item,0,0,null,'Border')
}
function refer(type,id){
 let x=type==='file'?rec(id):type==='wire'?S.wires[id]:S.lanes[id]
 let ok=type==='file'?x.breach||(x.action==='D'&&x.eligible):type==='wire'?x.closed&&x.choice&&wires[id].stop&&wires[id].kind==='B':x.stage==='Held'
 if(!ok||x.referred||!spend('F'))return
 x.referred=true
 event('Investigation opened · '+(type==='file'?file(id).id:type==='wire'?wires[id].title:lanes[id].item),5,type==='file'?id:0,type==='wire'?id:null,'Enforcement','Records secured for investigation. A referral does not establish guilt.')
}
function decide(n,action,ground,memo='',staff=false){
 let x=rec(n),c=truth(n)
 if(x.action||x.job||x.staff||!action||!ground)return
 const correct=c.decision===action, substantiated=proven(n)
 let points=correct?(substantiated?10:2)+(ground===c.reason?2:0):
 (c.decision==='D'?-14:action==='D'?-7:c.decision==='C'?-8:-3)
 x.action=action;x.ground=ground;x.memo=memo;x.staffed=staff;x.round=(x.round||0)+1
 x.points=points;x.correct=correct;x.adequate=substantiated;x.eligible=substantiated&&correct&&(file(n).probe==='A'||!!x.changed)
 x.explanation=(!substantiated?'A material question remained open. '+resource[file(n).probe][0]+' could have resolved it. ':'')+(c.report&&c.report!=='-'&&!substantiated?c.report+' ':'')+c.why
 x.best=acts[c.decision]+' · '+criteria[c.reason]
 event(file(n).id+' · '+acts[action]+(staff?' (delegated)':''),points,n,null,'Licensing',criteria[ground]+'. '+(memo?memo+' — ':'')+'Benchmark: '+x.best+'. '+x.explanation)
}
function batch(mode){
 return (S.order?S.order.map(file):files).filter(c=>{
  let x=rec(c.n)
  return !x.action&&!x.job&&!x.staff&&!x.notes.length&&!x.returned&&
   (mode==='routine'?c.level==='L':c.level==='M')
 }).slice(0,5)
}
function delegate(mode){
 let list=batch(mode);if(!list.length||!S.delegations)return
 S.delegations--
 list.forEach((c,i)=>{rec(c.n).staff=true;addJob('team',{n:c.n,type:'team'},18+i*9)})
 event('Review team assigned '+list.length+' '+(mode==='routine'?'routine':'medium-priority')+' files.')
}
function finishJob(j){
 const {type,n,i,k}=j
 if(k==='Q')S.res.Q++
 if(type==='wire'){
 let a=S.wires[i];a.job=null
 if(a.intel||a.closed)return
 a.consulted=true;wireEvidence(wires[i]);event('Assessment returned · '+wires[i].title,0,wires[i].n,i);signal('New evidence · '+wires[i].title,i)
 }else if(type==='lane'){
 let l=lanes[i],x=S.lanes[i],hit=l.result!=='-'
 x.stage=hit?'Held':'Cleared'
 event(l.item+' · '+x.stage,hit?10:0,0,null,'Border',hit?l.result:'Documents and contents match. Released.')
 signal(l.item+' · '+x.stage,null,false,'border')
 }else{
 let c=file(n),x=rec(n)
 if(type==='team'){
 x.staff=false
 if(proven(n)&&!x.notes.length&&c.decision==='A'){decide(n,'A',1,'Verified by the review team.',true);return}
 x.returned=true;note(n,'Review team',proven(n)?'There is an alert on this file. Please review the latest evidence.':'We need further confirmation. Suggested next step: '+resource[c.probe][0]+'.')
 }else if(type==='post'){
 if(!x.action||x.round!==j.round)return
 x.breach=!!violations[n]||truth(n).decision==='D'
 x.psv=x.breach?'Breach':'Verified'
 let detail=violations[n]||(x.breach?'Officers cannot establish lawful custody. Suspend the authority and refer the delivery.':'The officer reconciled the delivery records and verified the authorised use at '+c.user+'.')
 note(n,'Post-shipment verification',detail)
 event(c.id+' · '+x.psv,x.breach?5:1,n,null,'Verification',detail)
 }else{
 x.job=null
 if(k===c.probe)x.proven=true
 const replies={Q:'The applicant resubmitted the same assurance. It is not independent evidence.',V:'The visit confirmed the delivery address only. Officers could not resolve the outstanding question.',E:'Post found no additional public record resolving the issue. It cannot validate the exporter’s internal files.',J:'The joint desk has no intelligence addressing this issue. An absence of reporting is not clearance.',A:'The audit found no additional evidence on the issue raised. A sales file cannot establish the buyer’s actual activities.'}
 note(n,resource[k][0],k===c.probe?c.report:proven(n)?'No additional concerns were identified by this check. Review the evidence already on file.':replies[k])
 event(c.id+' · '+resource[k][0]+' returned',0,n)
 }
 signal(c.id+' · '+(type==='post'?x.psv:'Report ready'),null,false,'file',n)
 }}
function advance(dt){
 if(!running||S.phase!=='live')return false
 let changed=false
 // Process in one-second steps so delayed frames cannot skip an intervention deadline.
 while(dt>0&&running){
 let step=Math.min(dt,1);dt-=step;S.t=Math.min(LENGTH,S.t+step)
 let count=S.log.length;dispatch()
 let ready=S.jobs.filter(j=>j.due<=S.t)
 S.jobs=S.jobs.filter(j=>j.due>S.t)
 ready.forEach(finishJob)
 for(let w of active())if(S.wires[w.i].due<=S.t)resolve(w.i,false,true)
 if(ready.length||S.log.length!==count)changed=true
 if(S.t>=LENGTH){endShift();return true}
 }
 return changed
}
function endShift(){
 running=false;S.t=LENGTH
 for(const w of active())resolve(w.i,false,true)
 for(let l of currentLanes()){
 let x=S.lanes[l.i]
 if(x?.stage==='Inspecting')finishJob({type:'lane',i:l.i})
 if(!x){
 const hit=l.result!=='-'
 S.lanes[l.i]={stage:'Passed'}
 event(l.item+' · Passed unchecked',hit?-5:0,0,null,'Border',hit?'Later reporting: '+l.result:'No subsequent concerns reported.')
 }}
 S.jobs=S.jobs.filter(j=>!['wire','lane'].includes(j.type))
 if(S.day===5){S.jobs.forEach(finishJob);S.jobs=[];if(done()<100)event((100-done())+' applications unprocessed',-3*(100-done()))}
 let entries=S.log.filter(a=>a.day===S.day)
 let stats={day:S.day,score:S.score-S.startScore,closed:entries.filter(a=>a.kind==='Licensing').length,misses:wires.filter(w=>w.day===S.day&&S.wires[w.i]?.timeout).length,checks:currentLanes().filter(l=>S.lanes[l.i].stage==='Held').length,alerts:wires.filter(w=>w.day===S.day&&S.wires[w.i]?.points>0).length}
 S.history.push(stats);S.phase=S.day===5?'finished':'report'
 save()
}
function nextDay(){
 if(S.phase!=='report')return
 S.day++;S.jobs.forEach(j=>j.due-=LENGTH);handover();S.res.Q-=S.jobs.filter(j=>j.k==='Q').length
}
loadSave()
if(!S.log.length)handover()
