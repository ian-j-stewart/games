'use strict'
const $=id=>document.getElementById(id)
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ic=(name,size=18)=>'<svg class="ic" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'
const b=(a,label,cls='',title='',disabled=false)=>`<button class="${cls}" data-do="${a}" ${title?'aria-label="'+title+'" title="'+title+'"':''} ${disabled?'disabled':''}>${label}</button>`
const flag=c=>`<span class="flag" aria-hidden="true">${[...c].map(a=>String.fromCodePoint(a.charCodeAt(0)+127397)).join('')}</span>`
const pts=n=>`<span class="points ${n<0?'red':n?'mint':''}">${n>0?'+':''}${n}</span>`
const nav=[['desk','LayoutDashboard','Operations'],['licences','FolderOpen','Licensing'],['border','ScanLine','Border control'],['log','History','Activity log']]
let page='desk',modal='',arg=0,filters={},search='',sort='inbox',p=0,decision='',reason=0,memo='',mode='routine',filterOpen=false,logDay=0,logKind='',tick=performance.now(),draft={},lastSave=0,audioContext,toastTimer
const isOpen=()=>S.phase==='ready'||S.phase==='live'
const speedSelect=()=>`<span class="speed"><select aria-label="Game speed" id="speed">${[0.5,1,2,4].map(s=>`<option value="${s}" ${S.speed===s?'selected':''}>${s}×</option>`).join('')}</select>${ic('ChevronDown',15)}</span>`
const timer=(id,t,cls='')=>`<span class="timer ${cls}" data-end="${t}" data-timer="${id}">${mm(t-S.t)}</span>`
const controls=small=>isOpen()?b('play',ic(running?'Pause':'Play',16)+(small?'':running?'Pause':S.phase==='ready'?'Start shift':'Resume'),small?'tinyplay':'primary play',running?'Pause shift':S.phase==='ready'?'Start shift':'Resume shift')+(small?'':speedSelect()):b('report',ic('ClipboardList')+(small?'':'Debrief'),'primary','View debrief')
function header(){
 return `<header><div class="frame head">
 ${b('nav:desk','<img src="crest.svg" alt="">WATCHFLOOR','brand','Watchfloor operations')}
 <nav>${nav.map(([key,icon,title])=>b('nav:'+key,ic(icon,18)+title,key===page?'on':'')).join('')}</nav>
 <div class="tools">${b('report',ic('Trophy',18)+S.score+' <span>pts</span>','score','Score and shift progress')}
 ${b('sound',ic(S.sound?'Volume2':'VolumeX',19),'icon',S.sound?'Mute alerts':'Enable alert sounds')}
 ${b('help',ic('BookOpen',20),'icon','Officer handbook')}
 ${b('settings',ic('Settings',19),'icon','Settings and campaign')}</div></div></header>`
}
function strip(){
 const w=active()[0]
 return `<div class="strip"><div class="inline"><b class="micro orange">SHIFT ${pad(S.day)}</b>${timer('shift',LENGTH)}${controls(true)}${isOpen()?speedSelect():''}</div>
 ${w?b('alerts',ic('Radio')+active().length+' live'+ timer('hot',S.wires[w.i].due),'hot'):b('alerts',ic('Radio')+'Alerts','soft')}</div>`
}
function scene(){
 let live=active(),m=live.slice(0,2).map((w,i)=>b('wire:'+w.i,(w.kind==='B'?'!':ic('Radio',18)), 'pin pin'+i+' '+(w.kind==='B'?'customs':'intel'),w.title)).join('')
 return `<section class="scene box" aria-label="Shift command">
 <div class="hud"><div class="shift"><i></i> SHIFT ${pad(S.day)} <span>/ 05</span></div>
 <div class="clock">${timer('shift',LENGTH)}<span class="micro">${!isOpen()?'Complete':S.phase==='live'&&!running?'Paused':'Remaining'}</span></div>
 <div class="inline">${controls(false)}</div></div>
 ${m}<div class="port">${ic('MapPin',14)} PORT MERIDIAN</div>
 <div class="progress"><i id="timebar" style="width:${S.t/LENGTH*100}%"></i></div></section>`
}
function alertCard(w){
 const a=S.wires[w.i],border=w.kind==='B'
 return b('wire:'+w.i,`<div class="spread"><span class="micro inline">${ic(border?'Package':'Radio',16)}${border?'Customs':'Intelligence'}</span><span class="inline deadline">${ic('Timer',15)}${timer(w.i,a.due)}</span></div>
 <div class="alertTitle">${w.title}${ic('ChevronRight',18)}</div><div class="meta">${w.place}${a.job?' · Checking':a.intel?' · Report ready':''}</div>
 <i class="fuse" data-fuse="${w.i}"></i>`,'alert '+(border?'customs':'intel'))
}
function alerts(){
 let list=active()
 return `<section class="box alerts"><div class="sectionhead">${b('alerts',ic('Radio',21)+'Live alerts <span class="counter">'+list.length+'</span>','tit')} ${b('alerts','View all','textbtn')}</div>
 <div class="stack">${list.slice(0,2).map(alertCard).join('')}${list.length<2?'<div class="quiet">'+ic('Radar',24)+(isOpen()?'Monitoring incoming reports':'Shift closed')+'</div>':''}</div></section>`
}
function resources(){
 return `<section class="box res"><div class="sectionhead"><h2>${ic('Layers',21)}Resources</h2><span class="meta">Available</span></div><div class="reslist">
 ${['E','V','A','J','B','F'].map(k=>{
 let [name,icon,max]=resource[k]
 return b('resource:'+k,ic(icon,19)+`<span>${name}</span><span class="pips">${Array.from({length:max},(_,i)=>'<i class="'+(i<S.res[k]?'filled':'')+'"></i>').join('')}</span><span class="count">${S.res[k]}<em>/${max}</em></span>`,'resrow')}).join('')}
 </div><div class="resfooter">${b('delegate',ic('Users',18)+'Delegate cases <span>'+S.delegations+' teams</span>','outline full','Delegate cases',!isOpen())}</div></section>`
}
function filtered(){
 let arr=files.filter(c=>{
 let x=rec(c.n),s=status(c.n),state=filters.state||'Open'
 if(state==='Open'?x.action:state==='Ready'?!(s==='Review'||s==='Reopened'):state!=='All'&&state!==s)return false
 if(filters.kind&&c.kind!==filters.kind||filters.country&&filters.country!==c.country||filters.level&&filters.level!==c.level)return false
 return !search||[c.id,c.item,c.via,c.user,c.exporter,names[c.country],c.country,c.use].join(' ').toLowerCase().includes(search.toLowerCase().trim())
 })
 if(sort==='priority')arr.sort((a,b)=>'HML'.indexOf(a.level)-'HML'.indexOf(b.level))
 if(sort==='country')arr.sort((a,b)=>names[a.country].localeCompare(names[b.country]))
 if(sort==='inbox')arr.sort((a,b)=>rank(a)-rank(b)||(S.order?S.order.indexOf(a.n)-S.order.indexOf(b.n):a.n-b.n))
 return arr
}
function rank(c){let x=rec(c.n);return x.action?8:x.review?-3:x.job||x.staff?3:x.notes.some(a=>!a.from.startsWith('Flash'))?-1:0}
function dropdown(id,choices,value,lab){return `<label class="dropdown"><select id="${id}" aria-label="${lab}">${choices.map(([k,v])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+v+'</option>').join('')}</select>${ic('ChevronDown',15)}</label>`}
const options=(name,obj)=>[['',name],...Object.entries(obj)]
function row(c){
 let s=status(c.n),x=rec(c.n)
 return b('file:'+c.n,`<span class="caseid">${c.id}</span>
 <span class="goods"><strong>${c.item}</strong><small>${kinds[c.kind]}<span class="rowstate"> · ${x.action?({A:'Granted',C:'Conditional',D:'Refused'})[x.action]:s}</span>${x.notes.length&&!x.action?' <em class="update">· Update</em>':''}</small></span>
 <span class="destination">${flag(c.country)}${names[c.country]}</span>
 <span class="priority ${c.level}"><i></i>${levels[c.level]}</span>
 <span class="status ${s}">${x.action?({A:'Granted',C:'Conditional',D:'Refused'})[x.action]:s}</span>${ic('ChevronRight',17)}`,'tr')
}
function table(){
 const arr=filtered(),len=arr.length,per=page==='desk'?8:15
 p=Math.min(p,Math.max(0,Math.ceil(len/per)-1))
 return `<div class="tr th"><span>Case ID</span><span>Goods</span><span>Destination</span><span>Priority</span><span>Status</span><span></span></div>
 <div>${arr.slice(p*per,p*per+per).map(row).join('')||'<div class="empty">No matching cases. '+b('clear','Clear filters','textbtn')+'</div>'}</div>
 <div class="pager"><span>${len?(p*per+1)+'–'+Math.min(p*per+per,len):0} of ${len} cases</span>${b('page:-1',ic('ChevronLeft'),'smallbtn','Previous page',p===0)}${b('page:1',ic('ChevronRight'),'smallbtn','Next page',(p+1)*per>=len)}</div>`
}
function queue(){
 const applied=Object.values(filters).filter(Boolean).length||search
 return `<section class="box queue" id="queue"><div class="sectionhead">
 <h2>${ic('FolderOpen',21)}Licence queue <span class="counter">${100-done()}</span></h2><div class="inline compact">
 ${page==='licences'?b('delegate',ic('Users',17)+'<span>Delegate</span>','soft','Delegate cases',!isOpen()):''}
 ${b('search',ic('Search',18),'icon','Search cases')}
 ${b('filters',ic('SlidersHorizontal',16)+'Filters'+(applied?' •':''),'soft '+(filterOpen?'selected':''))}</div></div>
 ${filterOpen?`<div class="filters"><label class="search">${ic('Search',16)}<input id="search" placeholder="Find goods, parties, case ID…" value="${escapeHtml(search)}"></label>
 ${dropdown('fstate',['Open','Ready','New','Checking','Assigned','Closed','All'].map(s=>[s,s==='Ready'?'Review ready':s+' cases']),filters.state||'Open','State')}
 ${dropdown('flevel',options('All priorities',levels),filters.level,'Priority')}
 ${dropdown('fkind',options('All types',kinds),filters.kind,'Goods type')}
 ${dropdown('fcountry',options('Destinations',names).slice(0,1).concat(Object.entries(names).sort((a,b)=>a[1].localeCompare(b[1]))),filters.country,'Destination')}
 ${dropdown('sort',[['inbox','Inbox order'],['priority','Priority first'],['country','By destination'],['id','By case ID']],sort,'Sort')}
 ${b('clear','Reset','textbtn')}</div>`:''}
 <div id="table">${table()}</div></section>`
}
function progress(){
 return `<section class="box summary"><div class="sectionhead"><h2>${ic('Target',21)}Campaign</h2>${b('report','Debrief','textbtn')}</div><div class="pad">
 <div class="spread"><span>Cases closed</span><strong>${done()} / 100</strong></div><div class="meter"><i style="width:${done()}%"></i></div>
 <div class="meta">Aim for 20 decisions per shift. Check alerts before their countdown expires.</div></div></section>`
}
function jobTime(k,id){const j=S.jobs.find(j=>j.type===k&&(j.i??j.n)===id);return j?timer('job',j.due):''}
function border(){
 return `<section class="box"><div class="sectionhead"><h2>${ic('ScanLine',21)}Border control</h2><span class="counter">${S.res.B} checks left</span></div>
 <div class="pad"><p>Select consignments for examination. Inspections take 15 seconds and draw on the same officers as live customs alerts. Unchecked cargo passes at shift end.</p>
 ${currentLanes().map(l=>{
 let a=S.lanes[l.i]
 return `<article class="manifest"><span class="micro">${l.place} · MC-${701+l.i}</span><h3>${l.item}</h3><p>${l.brief}</p>
 ${!a?b('inspect:'+l.i,ic('ScanLine',16)+'Inspect load','soft','',!isOpen()||!S.res.B):a.stage==='Held'?'<p class="red">Held · '+l.result+'</p>'+referButton('lane',l.i,a):'<span class="mint">'+a.stage+' '+jobTime('lane',l.i)+'</span>'}</article>`}).join('')}
 </div></section>`
}
function logRows(entries){
 return entries.map(e=>b(e.w!==null?'wire:'+e.w:e.n?'file:'+e.n:'review:'+S.log.indexOf(e),`<span class="micro">S${pad(e.day)} · ${mm(e.t)}</span><span><strong>${e.msg}</strong>${e.reason?'<small>'+escapeHtml(e.reason)+'</small>':''}</span>${pts(e.pts)}`,'entry')).join('')||'<p class="empty">No activity yet.</p>'
}
function logbook(){
 return `<section class="box"><div class="sectionhead"><h2>${ic('History',21)}Activity log</h2>${b('download',ic('Download',16)+'Export CSV','soft')}</div>
 <div class="filters">${dropdown('day',[['0','All shifts'],...Array.from({length:S.day},(_,i)=>[String(i+1),'Shift '+(i+1)])],String(logDay),'Filter shift')}
 ${dropdown('logkind',[['','All activity'],...['Licensing','Customs','Intelligence','Verification','Border','Enforcement','Desk'].map(k=>[k,k])],logKind,'Activity type')}<span class="meta">Times show elapsed shift time.</span></div>
 ${logRows(S.log.filter(e=>(!logDay||e.day===logDay)&&(!logKind||e.kind===logKind)))}</section>`
}
function render(){
 let focused=document.activeElement,sel=focused?.selectionStart,id=focused?.id,scroll=$('panel')?.scrollTop||0
 $('app').innerHTML=header()+`<main class="frame">${page!=='desk'?strip():''}<div class="grid ${page==='desk'?'home':''}">
 ${page==='desk'?scene()+alerts():''}
 <div class="maincol">${page==='border'?border():page==='log'?logbook():queue()}</div>
 <aside>${page!=='desk'?alerts():''}${resources()}${progress()}</aside>
 </div><footer>WATCHFLOOR <span>Meridian export control exercise · Fictional scenarios</span>${b('help','Handbook','textbtn')}</footer></main>`
 drawModal(scroll)
 sticky()
 updateTime()
 if(id&&$(id)){let el=$(id);el.focus({preventScroll:true});if(typeof sel==='number')el.setSelectionRange(sel,sel)}
 save()
}

function referButton(type,id,x){
 return x.referred?'<div class="mint inline">'+ic('Check')+'Investigation opened</div>':b('refer:'+type+':'+id,ic('Gavel',16)+'Refer to enforcement · '+S.res.F+' left','outline','',!S.res.F||!isOpen())
}
function checkButton(n,k){
 let x=rec(n),[title,icon,max,secs,hint]=resource[k]
 const used=x.checked.includes(k),working=x.job===k
 return b('check:'+n+':'+k,`<span class="inline">${ic(icon,17)}${k==='V'?'Pre-licence visit':title}</span><small>${working?jobTime('file',n):used?'Received':secs+'s · '+S.res[k]+(k==='Q'?' slots':' left')}</small>`,'choice',hint,used||x.job||!S.res[k]||!isOpen())
}
function decisionBlock(n){
 let x=rec(n),c=file(n)
 if(x.action){
 return `<div class="result"><div class="spread"><h3>${acts[x.action]}</h3>${pts(x.points)}</div>
 <p>${criteria[x.ground]}${x.staffed?' · Delegated':''}${x.memo?' · '+escapeHtml(x.memo):''}</p>
 <span class="micro">Exercise benchmark</span><h4>${x.best}</h4><p>${x.explanation}</p>
 ${x.eligible||x.breach?referButton('file',n,x):''}
 ${x.action!=='D'?(x.psv?'<strong>Post-shipment check · '+(x.psv==='pending'?jobTime('post',n):x.psv)+'</strong>':b('post:'+n,ic('MapPin',16)+'Post-shipment verification · 45s · '+S.res.V+' left','outline','',!S.res.V||!isOpen())):''}
 </div><div class="actions">${b('desk','Back to desk','soft')}${b('next:'+n,'Next case','primary','',!files.some(c=>!rec(c.n).action&&!rec(c.n).job&&!rec(c.n).staff))}</div>`
 }
 if(!isOpen())return '<div class="notice">Campaign ended · '+acts[truth(n).decision]+' · '+truth(n).why+'</div>'
 if(wires.some(w=>w.n===n&&w.change&&S.wires[w.i]&&!S.wires[w.i].closed&&!S.wires[w.i].intel))return '<div class="notice">This contract is disputed. Assess the linked alert before signing a new decision.</div>'
 if(x.staff)return '<div class="notice">Assigned to review team · '+jobTime('team',n)+'</div>'
 if(decision){
 return `<div class="decision"><div class="spread"><h3>${acts[decision]}</h3>${b('cancelDecision','Change','textbtn')}</div>
 ${decision==='C'?'<p>Draft terms limit use to '+c.user+' for the declared project. Require traceable records and prior consent to any transfer. Add specific safeguards below.</p>':''}
 <p>What is the main basis for your decision?</p>
 <div class="inline wrap">${Object.entries(criteria).map(([k,v])=>b('ground:'+k,v,'soft '+(reason===+k?'selected':''))).join('')}</div>
 <textarea id="memo" aria-label="Decision record" maxlength="500" placeholder="Record your reasoning or conditions (optional)">${escapeHtml(memo)}</textarea>
 ${!proven(n)?'<p class="warn">A material question remains open. You can still sign, with limited credit for an unsupported decision.</p>':''}
 <div class="actions">${b('cancelDecision','Back','soft')}${b('sign:'+n,ic('ClipboardPen',17)+'Sign decision','primary','',!reason)}</div></div>`
 }
 return `<div class="spread subhead"><h3>Checks</h3><span class="meta">${x.job?'Report due '+jobTime('file',n):proven(n)?'No open evidence request':'Material question open'}</span></div>
 <div class="choices">${['Q','E','V','A','J'].map(k=>checkButton(n,k)).join('')}${b('desk',ic('FileClock',16)+'Leave in queue','soft')}</div>
 ${!x.job?'<h3 class="subhead">Decision</h3><div class="decide">'+[['A','Check'],['C','ClipboardCheck'],['D','Ban']].map(([k,icon])=>b('decision:'+k,ic(icon,17)+acts[k],'outline d'+k)).join('')+'</div>':'<p>The report will arrive while you handle other cases.</p>'}`
}
function fileView(n){
 const c=file(n),x=rec(n)
 return `<div class="spread"><span class="micro orange">${c.id} · ${kinds[c.kind]}</span><span class="priority ${c.level}"><i></i>${levels[c.level]} priority</span></div>
 <h2 class="big">${c.item}</h2><div class="inline meta">${flag(c.country)}${names[c.country]}<span>·</span>${c.qty}</div>
 ${x.review&&!x.action?'<div class="notice">New evidence has suspended the prior decision. Reassess this file.</div>':''}
 ${rush[n]?'<div class="rush">'+ic("Clock3",15)+rush[n]+'</div>':''}<div class="parties">${[['Exporter',c.exporter],['Consignee',c.via],['End user',c.user]].map(([k,v])=>'<div><span class="micro">'+k+'</span><strong>'+v+'</strong></div>').join('')}</div>
 <p><b>Declared use</b> · ${c.use}</p><p><b>Screening</b> · ${c.screen}</p>
 ${wires.filter(w=>w.n===n&&S.wires[w.i]).map(w=>b('wire:'+w.i,ic('Radio',17)+w.title+' · '+(S.wires[w.i].closed?S.wires[w.i].label:timer('wire',S.wires[w.i].due)),'soft warn')).join('')}
 ${x.notes.map(a=>'<div class="note"><span class="micro">'+a.from+'</span><p>'+a.text+'</p></div>').join('')}
 ${decisionBlock(n)}`
}
function wireView(i){
 let w=wires[i],a=S.wires[i],border=w.kind==='B',k=border?'B':'J',c=file(w.n)
 const why=border?'Customs may hold on a credible discrepancy. Release is automatic if time runs out.':'Request action through the competent partner. Without a request, the movement proceeds.'
 return `<div class="spread"><span class="inline micro ${border?'red':'orange'}">${ic(border?'Package':'Radio')} ${border?'Customs':'Intelligence'} · HIGH PRIORITY</span>${a.closed?'':timer('wire',a.due,'large red')}</div>
 <h2 class="big">${w.title}</h2><div class="meta">${w.place}</div><p>${w.brief}</p>
 ${w.n?b('file:'+w.n,ic('FolderOpen')+c.id+' · '+c.item+ic('ChevronRight',15),'soft wrap'):''}
 ${a.intel||a.closed?'<div class="note"><span class="micro">'+(a.intel?'Verified assessment':'Retrospective finding')+'</span><p>'+w.intel+'</p></div>':''}
 ${a.consulted&&!border?'<div class="note"><span class="micro">Foreign ministry · Partner response</span><p>'+liaison[i]+'</p></div>':''}
 ${a.closed?`<div class="result"><div class="spread"><h3>${a.label}</h3>${pts(a.points)}</div><p>${a.outcome} ${w.why}</p>
 ${a.choice&&w.stop&&border?referButton('wire',i,a):''}</div>
 <div class="actions">${b('close','Return','soft')}${b('alerts','View alerts','primary')}</div>`:`
 <p class="meta">${why}</p>
 ${a.intel?'':a.job?'<div class="notice">Review underway · '+jobTime('wire',i)+'</div>':b('follow:'+i,ic(resource[k][1])+(border?'Inspect shipment':'Consult agencies')+' · '+resource[k][3]+'s · '+S.res[k]+' left','outline','',!S.res[k]||a.due-S.t<=resource[k][3])}
 <div class="decide two">${b('resolve:'+i+':1',ic('ShieldAlert')+(border?'Hold shipment':'Request intervention'),'primary')}${b('resolve:'+i+':0',ic('Check')+(border?'Release':'Monitor only'),'outline')}</div>`}`
}
function allAlerts(){
 return `<h2 class="big">Live alerts</h2><p class="meta">Open a report to assess the evidence and respond.</p>
 <div class="stack">${active().map(alertCard).join('')||'<div class="notice">No outstanding alerts.</div>'}</div>
 <h3 class="subhead">Earlier reports</h3>${wires.filter(w=>S.wires[w.i]?.closed).reverse().map(w=>b('wire:'+w.i,'<span class="micro">S'+pad(w.day)+'</span><span>'+w.title+'<small>'+S.wires[w.i].label+'</small></span>'+pts(S.wires[w.i].points),'entry')).join('')||'<p class="meta">No earlier reports.</p>'}`
}
function delegation(){
 let list=batch(mode)
 return `<span class="micro orange">${S.delegations} teams available this shift</span><h2 class="big">Delegate cases</h2>
 <p>Each team reviews up to five files. Officers approve documented, straightforward applications. They return unresolved cases with a recommended check for you to commission.</p>
 <div class="inline">${['routine','medium'].map(k=>b('batch:'+k,k==='routine'?'Routine':'Medium priority','soft '+(mode===k?'selected':''))).join('')}</div>
 <div class="batch">${list.map(c=>'<div class="inline"><span class="caseid">'+c.id+'</span>'+flag(c.country)+c.item+'</div>').join('')||'<p>No eligible files in this group.</p>'}</div>
 <p class="meta">First report in 18 seconds. Files with updates stay at your desk.</p>
 ${b('assign',ic('Users')+'Assign '+list.length+' cases','primary','',!list.length||!S.delegations||!isOpen())}`
}
function report(){
 let final=S.phase==='finished',review=S.phase==='report',data=S.history
 let right=S.files.filter(x=>x.action&&x.correct&&x.adequate).length,staff=S.files.filter(x=>x.staffed).length
 return `<span class="micro orange">MERIDIAN · ${final?'CAMPAIGN COMPLETE':'SHIFT '+pad(S.day)}</span>
 <h2 class="big">${final?'Final debrief':review?'Shift debrief':'Performance'}</h2>
 <div class="metrics"><div><b>${S.score}</b>Points</div><div><b>${done()}/100</b>Closed</div><div><b>${right}</b>Supported*</div></div>
 <div class="outcomes">${[
 ['Unsafe grants',files.filter(c=>rec(c.n).action&&rec(c.n).action!=='D'&&truth(c.n).decision==='D').length],
 ['Unnecessary refusals',files.filter(c=>rec(c.n).action==='D'&&truth(c.n).decision!=='D').length],
 ['Illicit movements missed',wires.filter(w=>w.stop&&S.wires[w.i]?.closed&&!S.wires[w.i].choice).length+lanes.filter(l=>l.result!=='-'&&S.lanes[l.i]?.stage==='Passed').length],
 ['Legitimate movements delayed',wires.filter(w=>!w.stop&&S.wires[w.i]?.choice).length]
 ].map(([k,v])=>'<div class="spread"><span>'+k+'</span><b class="'+(v?'red':'mint')+'">'+v+'</b></div>').join('')}</div>
 <p class="meta">* Decisions matching the benchmark with the material question resolved. Staff closed ${staff} files. ${S.log.filter(e=>e.kind==='Enforcement').length} investigations opened.</p>
 ${review?b('nextDay','Prepare next shift','primary'):final?b('reset','New campaign','outline'):''}
 ${data.map(s=>`<div class="result"><div class="spread"><strong>Shift ${pad(s.day)}</strong>${pts(s.score)}</div><p>${s.closed} decisions · ${s.alerts}/6 alerts handled correctly · ${s.misses} expired · ${s.checks}/2 illicit loads identified</p></div>`).join('')}
 <div class="actions">${b('nav:log','Activity log','soft')}${b('download',ic('Download')+'Export CSV','outline')}</div>
 <h3 class="subhead">Discussion points</h3><p>Which facts justified intervention? Which cases lost time because the wrong check was used? What did a trusted destination obscure?</p>
 ${logRows(S.log.filter(e=>e.pts<0&&(final||e.day===S.day)).slice(0,10))}`
}
function handbook(){
 return `<span class="micro orange">Officer handbook · Republic of Meridian</span><h2 class="big">Run the watchfloor</h2>
 <p>You direct licensing, customs and intelligence for a fictional state. Close 100 applications in five eight-minute shifts. Aim for 20 per shift. Protect legitimate trade as well as security.</p>
 <div class="notice">Start with the two alerts. Delegate a routine batch, then open EX-2401 and consider which check could establish the actual place of use.</div>
 <h3>Control the clock</h3><p>Start shift or take an operational action to begin. Space pauses or resumes. Set 0.5× for group discussion or 4× to advance quickly. Opening the handbook or switching tabs pauses time. Reading files does not. A paused desk stays paused until resumed.</p>
 <h3>Assessment standard</h3>
 <p><b>Approve</b> when use and parties are verified and no special risk remains. A military label or a country name alone does not determine the outcome.</p>
 <p><b>Approve with conditions</b> where a specific, enforceable restriction on installation, onward sale, assignment or access manages the residual risk.</p>
 <p><b>Refuse</b> a verified prohibition, a materially false user, or a clear risk of serious abuse, prohibited strategic activity or conflict escalation. Do not treat an unresolved name hit as proof.</p>
 <p>Meridian bars transfers to register entries and their controlled recipients. M-19 covers specified military forces. H-2 authorises documented humanitarian exceptions. All relevant exercise orders appear in the files. This fictional policy is not legal guidance.</p>
 <h3>Choose a check</h3><p>Priority measures urgency. A relief case with a narrow window may outrank a questionable commercial sale. Review the evidence even on routine orders.</p>
 ${['Q','E','V','A','J','B','F'].map(k=>'<p><b>'+resource[k][0]+'</b> · '+resource[k][4]+'</p>').join('')}
 <p>Document slots refill when replies return. Field resources reset each shift. Cases and pending reports carry over. Visits after approval test actual custody. Investigators can take substantiated misconduct referrals.</p>
 <h3>Prioritise alerts</h3>
 <p>Customs can hold a consignment on credible discrepancies. A foreign intervention is a request to a competent authority. An alert check can establish facts on a linked file. Inspecting alone does not stop the clock or the goods. Unanswered alerts proceed automatically.</p>
 <h3>Scoring</h3>
 <p>Supported decision +10, matching ground +2. An unsupported match earns only +2 before grounds. Unsafe grant −14, unnecessary refusal −7, missed condition −8, needless condition −3. Each file left open after shift five costs 3 points.</p>
 <p>Correct alert +12, missed violation −16, needless disruption −7, benign timeout −3. Border catch +10, missed illicit load −5, substantiated referral +5. Delivery verification earns +1 or +5 for uncovering a breach.</p>
 <details><summary>Exercise sources and scope</summary><p>All applicants, allegations, orders and outcomes are fictional. The cases adapt prior training exercises on end-user checks, diversion and false positives. Timing is compressed. Benchmarks support discussion and are not unique legal answers.</p>
 <p><a href="https://www.bis.gov/node/1533" target="_blank" rel="noopener">BIS customer red flags</a> · <a href="https://www.bis.gov/media/documents/fy2025-bis-annual-report.pdf" target="_blank" rel="noopener">BIS end-use check terminology</a> · <a href="https://www.gov.uk/government/publications/caec-report-on-uk-strategic-export-controls-government-response/first-joint-report-of-the-committees-on-arms-export-controls-session-2022-to-2023-developments-in-uk-strategic-export-controls-response-of-the-secretaries" target="_blank" rel="noopener">UK licensing criteria</a></p></details>`
}

function drawModal(scroll=0){
 document.body.classList.toggle('locked',!!modal)
 $('app').inert=!!modal
 if(!modal){$('overlay').innerHTML='';return}
 let body='',label='Operations'
 switch(modal){
 case 'file':body=fileView(arg);label='Licensing file';break
 case 'wire':body=wireView(arg);label='Incident report';break
 case 'alerts':body=allAlerts();label='Alert centre';break
 case 'delegate':body=delegation();label='Review teams';break
 case 'help':body=handbook();label='Handbook';break
 case 'report':body=report();label='Debrief';break
 case 'resource':{
 let [name,icon,max,time,info]=resource[arg]
 body=`<span class="micro orange">${S.res[arg]} of ${max} available</span><h2 class="big">${ic(icon,28)} ${name}</h2><p>${info}</p>
 <p>${arg==='F'?'Open a held customs report, a confirmed audit offence after refusal or a post-shipment breach to refer it.':arg==='B'?'Choose a declaration in Border control, or open a live customs alert to check the shipment.':'Open an application and choose this check. Reports take '+time+' seconds. '+(arg==='V'?'You can also return to granted licences to verify delivery.':arg==='J'?'You can also consult agencies on an intelligence alert.':'')}</p>
 ${b('nav:'+(arg==='B'?'border':arg==='F'?'log':'licences'),arg==='B'?'Border control':arg==='F'?'Activity log':'Licence queue','primary')}`
 break}
 case 'settings':body=`<h2 class="big">Campaign settings</h2>
 <div class="spread"><span>Alert sounds</span>${b('sound',S.sound?'Enabled':'Muted','soft')}</div>
 <div class="spread subhead"><span>Clock speed</span>${speedSelect()}</div>
 <p>${storageOK?'This campaign saves automatically in this browser. Return on this device to resume.':'Local storage unavailable. Keep the game open to retain your progress.'}</p>
 <p class="meta">Use the space bar to pause and Escape to close a panel. Your progress is paused while this menu is open.</p>
 <div class="actions">${b('help','Handbook','soft')}${b('download','Export log','soft')}${b('reset','Restart campaign','outline dD')}</div>`;break
 case 'reset':body=`<h2 class="big">Start a new campaign?</h2><p>Your decisions, reports and current score will be erased from this browser. Export the log first if you want to keep it. A shuffled restart varies the order of applications and the timing of alerts. The case facts remain the same.</p><div class="actions">${b('close','Cancel','soft')}${b('download','Export log','outline')}${b('confirmReset','Standard restart','outline')}${b('confirmReset:mix','Shuffled restart','primary')}</div>`;break
 case 'review':{let e=S.log[arg];body='<h2 class="big">'+e.msg+'</h2>'+pts(e.pts)+'<p>'+escapeHtml(e.reason||'Shift '+pad(e.day)+' · '+mm(e.t)+' elapsed')+'</p>';break}
 }
 const paused=['settings','reset','help'].includes(modal)
 $('overlay').innerHTML=`<div class="veil"><section role="dialog" aria-modal="true" aria-label="${label}" class="modal ${modal==='file'?'wide':''}">
 <div class="modalbar"><div class="inline compact">${paused?'<span class="micro">Clock paused</span>':timer('shift',LENGTH)+controls(true)}${!paused&&isOpen()&&!running?'<span class="micro paused">'+(S.phase==='ready'?'Ready':'Paused')+'</span>':''}</div>
 <div class="inline compact">${active().length&&modal!=='alerts'?b('alerts',ic('Radio',16)+active().length+' live '+timer('first',S.wires[active()[0].i].due),'hot'):''}
 ${modal!=='help'?b('help',ic('CircleHelp',18),'icon helpbtn','Officer handbook'):''}${b('close',ic('X',21),'icon','Close')}</div></div>
 <div id="panel" class="panel">${body}</div></section></div>`
 $('panel').scrollTop=scroll
}
function sticky(){
 const compact=page==='desk'&&window.scrollY>210&&isOpen()
 let bar=$('float')
 if(!bar){bar=document.createElement('div');bar.id='float';$('app').appendChild(bar)}
 if(compact&&!bar.innerHTML)bar.innerHTML=strip().replace('id="speed"','id="floatSpeed"')
 if(!compact&&bar.innerHTML)bar.innerHTML=''
}
window.addEventListener('scroll',sticky,{passive:true})
function updateTime(){
 document.querySelectorAll('[data-end]').forEach(el=>{
 let s=+el.dataset.end-S.t,t=mm(s)
 if(el.textContent!==t)el.textContent=t
 el.classList.toggle('critical',s<=20&&el.dataset.timer!=='job')
 })
 if($('timebar'))$('timebar').style.width=S.t/LENGTH*100+'%'
 document.querySelectorAll('[data-fuse]').forEach(el=>{let i=+el.dataset.fuse;el.style.width=100*Math.max(0,S.wires[i].due-S.t)/wires[i].time+'%'})
 document.querySelectorAll('[data-do^="follow:"]').forEach(el=>{let i=+el.dataset.do.split(':')[1];if(S.wires[i].due-S.t<=resource[wires[i].kind==='B'?'B':'J'][3])el.disabled=true})
}
function ping(){
 if(!S.sound)return
 try{
 audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)()
 audioContext.resume()
 const ctx=audioContext,o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=770;g.gain.setValueAtTime(.055,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.32)
 o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.35)
 }catch{}
}
function signal(msg,w=null,sound=true,type='',id=0){
 if(sound)ping()
 let act=w!==null?'wire:'+w:type==='file'?'file:'+id:type==='border'?'nav:border':'dismiss'
 $('toast').innerHTML=b(act,ic(w!==null?'Radio':'CheckCircle2',18)+msg,'toast')
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').innerHTML='',3900)
}
function begin(){
 if(S.phase==='ready'){S.phase='live';running=true;tick=performance.now()}
}
let backStack=[]
function openBox(key,id=0,stack=true){
 if(modal==='file')draft[arg]={decision,reason,memo}
 let old=backStack.findIndex(o=>o.key===key&&o.id===id)
 if(old>=0&&stack)backStack.splice(old)
 else if(key&&stack&&modal&&(key!==modal||arg!==id)&&backStack.length<8)backStack.push({key:modal,id:arg,scroll:$('panel')?.scrollTop||0})
 if(['help','settings','reset'].includes(key))running=false
 modal=key;arg=id
 if(key==='file'){decision=draft[id]?.decision||'';reason=draft[id]?.reason||0;memo=draft[id]?.memo||''}
 if(!key)backStack=[]
 drawModal()
}
function closeBox(){
 const prev=backStack.pop()
 if(prev){openBox(prev.key,prev.id,false);$('panel').scrollTop=prev.scroll}
 else openBox('')
}
function clearFilters(){filters={};search='';sort='inbox';p=0}
function navigate(k){
 openBox('');page=k;clearFilters();filterOpen=k==='licences';render();window.scrollTo(0,0)
}
function download(){
 let lines=[['Shift','Elapsed','Category','File','Item','Destination','Record','Points','Assessment']]
 for(let e of [...S.log].reverse())lines.push([e.day,mm(e.t),e.kind,e.n?file(e.n).id:'',e.n?file(e.n).item:'',e.n?names[file(e.n).country]:'',e.msg,e.pts,e.reason])
 let csv=lines.map(line=>line.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
 let a=document.createElement('a');a.download='Watchfloor-shift-'+pad(S.day)+'.csv'
 a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function act(input){
 let [k,v,z]=input.split(':'),n=+v
 $('toast').innerHTML=''
 if(['check','resolve','post','assign','follow','inspect','refer','sign'].includes(k)){
 if(!isOpen())return
 if(k==='sign'&&wires.some(w=>w.change&&w.n===n&&S.wires[w.i]&&!S.wires[w.i].closed&&!S.wires[w.i].intel))return
 begin()
 }
 switch(k){
 case 'nav':navigate(v);return
 case 'play':
 if(S.phase==='ready')begin()
 else if(S.phase==='live'){running=!running;tick=performance.now()}
 else openBox('report')
 break
 case 'close':closeBox();break
 case 'desk':openBox('');break
 case 'sound':S.sound=!S.sound;ping();break
 case 'file':case 'wire':case 'review':openBox(k,n);break
 case 'resource':openBox(k,v);break
 case 'help':case 'settings':case 'report':case 'delegate':case 'alerts':case 'reset':openBox(k);break
 case 'confirmReset':S=fresh();running=false;draft={};if(v==='mix')remix();handover();logDay=0;logKind='';navigate('desk');return
 case 'search':case 'filters':filterOpen=k==='search'||!filterOpen;render();if(k==='search')$('search').focus();return
 case 'clear':clearFilters();break
 case 'page':p+=n;render();$('queue').scrollIntoView({block:'start'});return
 case 'decision':decision=v;reason=0;drawModal();$('panel').scrollTop=$('panel').scrollHeight;return
 case 'cancelDecision':decision='';drawModal();$('panel').scrollTop=$('panel').scrollHeight;return
 case 'ground':reason=n;break
 case 'sign':decide(n,decision,reason,memo);decision='';reason=0;memo='';render();$('panel').scrollTop=$('panel').scrollHeight;return
 case 'post':post(n);break
 case 'check':check(n,z);break
 case 'follow':follow(n);break
 case 'inspect':inspect(n);break
 case 'resolve':resolve(n,+z);break
 case 'refer':refer(v,+z);break
 case 'batch':mode=v;break
 case 'assign':delegate(mode);openBox('');signal('Review team assigned',null,false);break
 case 'next':{
 const pick=l=>l.find(c=>c.n!==n&&!rec(c.n).action&&!rec(c.n).job&&!rec(c.n).staff)
 const rows=filtered(),pos=rows.findIndex(c=>c.n===n)
 const next=pick([...rows.slice(pos+1),...rows.slice(0,pos+1)])||pick(files)
 if(next){backStack=[];openBox('file',next.n,false)}else openBox('')
 break}
 case 'nextDay':nextDay();navigate('desk');return
 case 'download':download();return
 }
 render()
}
document.addEventListener('click',ev=>{
 let btn=ev.target.closest('[data-do]')
 if(btn&&!btn.disabled)act(btn.dataset.do)
 else if(ev.target.classList.contains('veil'))act('close')
})
document.addEventListener('change',e=>{
 let {value:v,id}=e.target
 if(id==='speed'||id==='floatSpeed')S.speed=+v
 else if(id.startsWith('f'))filters[id.slice(1)]=v
 else if(id==='sort')sort=v
 else if(id==='day')logDay=+v
 else if(id==='logkind')logKind=v
 else return
 p=0;render()
})
document.addEventListener('input',e=>{
 if(e.target.id==='memo')memo=e.target.value
 if(e.target.id==='search'){search=e.target.value;p=0;$('table').innerHTML=table()}
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&modal){e.preventDefault();act('close')}
 if(e.code==='Space'&&!e.repeat&&!['TEXTAREA','INPUT','SELECT','BUTTON'].includes(e.target.tagName)&&!['settings','reset','help'].includes(modal)){
 e.preventDefault();act('play')
 }
})
function pause(){if(running){running=false;render()}save()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('pagehide',pause)
render()
if(!isOpen())openBox('report')
setInterval(()=>{
 let now=performance.now(),dt=(now-tick)/1000;tick=now
 if(!running)return
 const changed=advance(dt*S.speed)
 if(!isOpen()){openBox('');openBox('report');render();return}
 if(changed)render();else updateTime()
 if(now-lastSave>2000){save();lastSave=now}
},200)
