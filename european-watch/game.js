const $=id=>document.getElementById(id),icon=(name,size=18)=>'<svg class="icon" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>'
let s=fresh(),page=0,mode=1,sel=0,playing=false,timer,speed=1,filter=-1,owner="All",scope="UK",toastTimer,prior,saveOK=true,sortKey=1
try{let saved=JSON.parse(localStorage.getItem("watch-v3"));if(saved?.orders)s=saved;prior=JSON.parse(localStorage.getItem("watch-last"))}catch{}
const tabs=["Command","Procurement","Forces","Allies","Review"],symbols=["map","clipboard-list","layers","globe","chart-line"]
const tone=c=>Math.round(c*100)>=90?"good":Math.round(c*100)>=65?"warn":"bad",btn=(name,fn,cls="",ic="")=>'<button class="'+cls+'" onclick="'+fn+'">'+(ic?icon(ic):"")+name+'</button>',stat=(label,x)=>'<div class="stat"><small>'+label+'</small><strong>'+x+'</strong></div>',tag=x=>'<span class="tag">'+x+'</span>',label=x=>'<div class="label">'+x+'</div>',row=(a,b,c="")=>'<div class="between '+c+'">'+a+b+'</div>',panel=(a,cls="")=>'<div class="panel pad '+cls+'">'+a+'</div>',h=x=>'<h2>'+x+'</h2>',p=x=>'<p>'+x+'</p>',tip=x=>'<div class="note">'+x+'</div>',title=(a,b="")=>row('<h1>'+a+'</h1>',b,'spaced group'),small=x=>'<small>'+x+'</small>',table=(head,body)=>'<div class="table"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join("")+'</tr></thead><tbody>'+body+'</tbody></table></div>',tr=a=>'<tr>'+a.map(x=>'<td>'+x+'</td>').join("")+'</tr>',options=(arr,v)=>arr.map((x,i)=>'<option value="'+i+'" '+(v==i?'selected':'')+'>'+x+'</option>').join(""),select=(arr,v,id,fn="")=>'<select id="'+id+'" aria-label="'+id+'" onchange="'+fn+'">'+options(arr,v)+'</select>',article=(j)=>'<img class="hero" alt="" src="'+missions[j][4]+'.webp">',toggle=(arr,idx,fn)=>'<div class="toggle">'+arr.map((t,i)=>btn(t,fn+'('+i+')',idx==i?'active':'')).join("")+'</div>'
function save(){try{localStorage.setItem("watch-v3",JSON.stringify(s))}catch{saveOK=false}}
function toast(msg){clearTimeout(toastTimer);$("toast").innerText=msg;$("toast").style.display="block";toastTimer=setTimeout(()=>$("toast").style.display="none",3100)}
function go(i){page=i;filter=-1;owner="All";render();scrollTo(0,0)}
function view(i){mode=i;render()}
function play(on){clearInterval(timer);playing=on&&s.t<stopQ;if(playing)timer=setInterval(tick,5000/speed);hud()}
function tick(){advance(s);save();render();if(s.t==stopQ){play(false);go(4);toast("Campaign complete · your 2045 review is ready")}}
function step(){play(false);tick()}
function jump(n){play(false);while(n--&&s.t<stopQ)advance(s);save();render();if(s.t==stopQ)go(4)}
function changeSpeed(i){speed=[1,2,4,8][i];play(playing)}
function modal(t,body){play(false);$("modal").innerHTML=row('<h2 id="title">'+t+'</h2>','<button class="square bare" aria-label="Close" onclick="closeBox()">'+icon('x',22)+'</button>','heading')+'<div class="body">'+body+'</div>';if(!$("modal").open)$("modal").showModal();$("modal").scrollTop=0}
function closeBox(){$("modal").close()}
$("modal").onclick=e=>{if(e.target===$("modal")&&e.target.getBoundingClientRect().left>e.clientX||e.target===$("modal")&&e.target.getBoundingClientRect().right<e.clientX)closeBox()}
$("help").innerHTML=icon('circle-help',19)+"<span>How to play</span>";$("help").title="How to play";$("settings").innerHTML=icon('settings-2',21)
function hud(){
 let rec=record(s),ended=s.t==stopQ
 function measure(ic,title,val,c){return '<div class="metric"><span>'+icon(ic,16)+title+'</span><strong>'+val+(c!=null?'<span class="mbar"><i style="width:'+pct(c)+'"></i></span>':'')+'</strong></div>'}
 $("hud").innerHTML='<div class="row clock"><div class="date">'+date(s.t)+'<small class="'+(playing?'live':'')+'">'+(ended?'Complete':playing?'Running':'Paused')+'</small></div>'+(ended?btn("New game","settings()","primary"):btn(playing?"Pause":"Play","play(!playing)","primary",playing?"pause":"play")+'<button class="square" title="Advance a quarter" aria-label="Advance a quarter" onclick="step()">'+icon("step-forward")+'</button>'+select(["1×","2×","4×","8×"],[1,2,4,8].indexOf(speed),"Speed","changeSpeed(this.value)"))+'</div>'+measure("wallet","UK fund",cash(s.bank[0]))+measure("coins","Joint fund",cash(s.bank[1]))+measure("shield-check","Coverage",pct(rec.c),rec.c)+measure("globe","Without US",pct(rec.n),rec.n)
}
function render(){
 $("nav").innerHTML=tabs.map((t,i)=>btn(t,"go("+i+")",page==i?"active":"",symbols[i])).join("")
 hud()
 let scroll=Array.from(document.querySelectorAll(".table")).map(x=>x.scrollLeft)
 $("content").innerHTML=[command,procure,forces,allies,review][page]()
 document.querySelectorAll(".table").forEach((x,i)=>x.scrollLeft=scroll[i]||0)
}
function scenarioStrip(){
 let z=situation(s,s.t)
 return row('<div class="group small"><span>'+icon("activity",16)+' &nbsp;Russia <b>'+ruNames[s.ru].toLowerCase()+'</b></span><span>US presence <b>'+pct(z.us)+'</b></span></div>',btn("Scenario","settings()","link","sliders-horizontal"))
}
function choose(j){sel=j;render();if(innerWidth<620)document.querySelector(".brief").scrollIntoView({behavior:"smooth",block:"nearest"})}
function command(){
 const v=evaluate(s,s.t,mode),m=v.ms[sel],a=missions[sel],z=situation(s,s.t),l=s.log[0]
 let map='<div class="map"><div class="north">N'+icon("compass",24)+'</div>'+[["North Atlantic",12,34,1],["Norwegian Sea",46,12,1],["Russia",86,19],["Ukraine",83,57],["France",43,68],["UK",39,50],["Spain",30,90],["Türkiye",88,88],["Black Sea",88,67,1],["Baltic Sea",64,35,1]].map(([name,x,y,sea])=>'<span style="left:'+x+'%;top:'+y+'%" class="land '+(sea?'sea':'')+'">'+name+'</span>').join("")+
 missions.map(([name,ic,x,y],i)=>'<button onclick="choose('+i+')" style="left:'+x/9+'%;top:'+y/5.3+'%" class="marker '+(sel==i?'chosen':'')+'" aria-pressed="'+(sel==i)+'"><span class="pill '+tone(v.ms[i].cov)+'">'+icon(ic,20)+pct(v.ms[i].cov)+'</span><b>'+name+'</b></button>').join("")+'</div>'
 let top=row(h("Mission coverage"),toggle(["Scenario","Without US"],mode,"view"))
 let bottom=row('<div class="legend"><span><i class="dot good"></i>90–100%</span><span><i class="dot warn"></i>65–89%</span><span><i class="dot bad"></i>Under 65%</span></div>',btn("Task forces","tasking()","link","sliders-horizontal"))
 let left='<div class="panel theatre">'+top+map+bottom+'</div>'
 let prompt=sel===0&&!s.orders.some(o=>o.i==0)?"Review F-35s":"Procurement",fn=sel===0&&!s.orders.some(o=>o.i==0)?"order(0)":"related("+sel+")"
 let right='<div class="panel brief">'+article(sel)+'<div class="pad">'+row(h(a[0]),'<b class="score '+tone(m.cov)+'">'+pct(m.cov)+'</b>')+row('<span class="small"><b>'+num(m.provided)+' of '+num(m.need)+'</b> '+a[8]+'</span>',small(mode?'Without US':'Scenario'))+bar(m)+p(a[9])+outlook(sel)+'<div class="group">'+btn("Breakdown","detail("+sel+")")+btn(prompt,fn,"primary")+'</div></div></div>'
 let update='<div class="panel statusline">'+icon("radio",21)+tag(date(l.t))+'<div class="update"><b>'+l.title+'</b> <span class="message">'+l.msg+'</span></div>'+btn("Event log","logs()","link","history")+'</div>'
 let ids=[0,1,2,3].filter(i=>!s.orders.some(o=>o.i===i))
 let sorted=v.ms.map((x,i)=>i).sort((a,b)=>v.ms[a].cov-v.ms[b].cov)
 for(let j of sorted){let i=programmes.findIndex((p,i)=>p[2]==j&&!ids.includes(i)&&!quote(s,i).reason);if(i>=0)ids.push(i)}
 return alerts()+'<div class="board">'+left+right+'</div>'+update+row(h("Procurement desk"),btn("All 35 programmes","go(1)","link"),"spaced")+'<div class="cards">'+ids.slice(0,4).map(card).join("")+'</div>'+panel(scenarioStrip(),"gap")
}
function bar(m){
 let vals=[m.uk*m.mult,m.joint*m.mult,m.us],total=Math.max(m.need,m.provided)
 return '<div class="bar">'+vals.map(x=>'<i style="width:'+x/total*100+'%"></i>').join("")+'</div><div class="breakdown">'+vals.map((x,i)=>x>0?'<span><i style="background:'+["#185cac","#409998","#9d78b4"][i]+'"></i>'+["UK","Allies","US"][i]+' '+num(x)+'</span>':"").join("")+(m.need>m.provided?'<span><i style="background:#dce5ed"></i>Gap '+num(m.need-m.provided)+'</span>':'')+'</div>'
}
function card(i){let a=programmes[i],q=quote(s,i);return '<button class="panel card" onclick="order('+i+')">'+article(a[2])+tag(a[1])+'<div class="pad">'+label(missions[a[2]][0])+'<h3>'+a[0]+'</h3>'+row('<b>'+cash(q.cost)+'</b>',small('Due '+date(q.due)))+'</div></button>'}
function related(j){closeBox();go(1);filter=j;render()}
function detail(j){
 const v=evaluate(s,s.t,mode),m=v.ms[j],a=missions[j]
 modal(a[0],row(tag(mode?"WITHOUT US":"SCENARIO"),'<b class="score '+tone(m.cov)+'">'+pct(m.cov)+'</b>')+p(a[9])+bar(m)+table(["Fleet","Operator","Gross output"],m.parts.map(x=>tr([x.name,x.owner,num(x.x)])).join(""))+p('Demand is '+num(m.need)+' '+a[8]+', from a base of '+a[5]+'. Non-US fleets provide '+num(m.uk+m.joint)+' before constraints.'+(m.dep!=null?' '+missions[m.dep][0]+' coverage allows '+pct(m.mult/m.surge)+' of this output.':'')+' US relief adds '+num(m.us)+' equivalent units.'+(m.surge!==1?' The temporary operating factor is '+pct(m.surge)+'.':''))+(j==3?tip('UK holdings alone cover '+v.hulls+' of 19 escorts, including '+v.asw+' of eight anti-submarine frigates.'):j==0?tip('UK F-35Bs assigned to deck duty use '+s.b+'% of available aircraft. US relief represents other carrier capacity, separate from the UK air wing.'):'')+row(btn("Adjust tasking","tasking()"),btn("Related orders","related("+j+")","primary")))
}
function tasking(){
 modal("Assign UK fighters",p("Set the share of available airframes tasked to each mission. The balance serves land strike. Changes take effect this quarter.")+["F-35B · carrier aviation","Typhoon · air policing"].map((x,i)=>'<label>'+row('<b>'+x+'</b>','<b id="v'+i+'"></b>')+'<input aria-label="'+x+'" id="r'+i+'" type="range" min="0" max="100" value="'+(i?s.ty:s.b)+'" oninput="taskPreview()"></label>').join("")+'<div id="split"></div>'+(s.t===stopQ?small("Tasking locked at campaign end."):btn("Apply tasking","applyTask()","primary")));taskPreview()
}
function taskPreview(){
 let q={...s,b:+$("r0").value,ty:+$("r1").value},v=evaluate(q,s.t,mode)
 $("v0").innerText=q.b+"%";$("v1").innerText=q.ty+"%"
 $("split").innerHTML=table(["Mission",mode?"Without US":"Scenario","Reassigned"],[0,1,4].map(j=>tr([missions[j][0],pct(evaluate(s,s.t,mode).ms[j].cov),pct(v.ms[j].cov)])).join(""))
}
function applyTask(){if(s.t==stopQ){closeBox();return}s.b=+$("r0").value;s.ty=+$("r1").value;note(s,"Fighter tasking changed",s.b+"% of F-35Bs assigned to carriers and "+s.ty+"% of Typhoons to air policing.");closeBox();save();render()}
function logs(){modal("Event log",p("Scenario events and delivery reports · newest first.")+s.log.map(x=>'<div class="log"><span class="mono">'+date(x.t)+'</span><div><b>'+x.title+'</b>'+p(x.msg)+'</div></div>').join(""))}

function candidate(p,i,j){return j<0||p[2]==j||j==4&&[0,4,5,34,11,12,28].includes(i)||j==0&&[1,16,17,18,19].includes(i)||j==6&&p[2]==5||[7,1].includes(j)&&p[2]==2||p[10]=="factory"&&programmes.some(a=>a[3]==p[3]&&a[2]==j)}
function procure(){
 let ids=programmes.map((_,i)=>i).filter(i=>candidate(programmes[i],i,filter)&&(owner=="All"||programmes[i][1]==owner))
 let queue=s.orders.slice().sort((a,b)=>b.start-a.start)
 return title("Procurement",btn("Budget & industry","finance()","","factory"))+
 '<div class="stack">'+panel(row('<div><h3>Order book · '+queue.length+'</h3>'+small("Lots deliver together. Contracts can be cancelled until delivery, with a 20% charge.")+'</div>',btn("Advance year","jump(4)","","fast-forward"),'group')+(queue.length?table(["Programme","Fund","Cost","In service","Status"],queue.map(o=>tr([orderName(o),o.k?"Joint":"UK",cash(o.cost),date(o.due),o.due>s.t?s.t===stopQ?"Late":btn("Cancel","cancelOrder("+s.orders.indexOf(o)+")"):o.end&&s.t>=o.end?"Expired":"Delivered"])).join("")):""))+
 '<div class="panel"><div class="pad between group">'+h(ids.length+" programmes")+'<div class="group">'+select(["All missions",...missions.map(m=>m[0])],filter+1,"Mission","filter=this.value-1;render()")+select(["All funds","UK","Joint"],["All","UK","Joint"].indexOf(owner),"Fund","owner=['All','UK','Joint'][this.value];render()")+'</div></div>'+
 table(["Programme","Fund","Main mission","Lot","Game price","Delivery",""],ids.map(i=>{let p=programmes[i],o=quote(s,i);return tr(['<b>'+p[0]+'</b><br>'+small(lanes[o.line]+(o.boost?" · upgraded":"")),p[1],missions[p[2]][0],p[4],cash(o.cost),o.reason&&!o.reason.includes("Insufficient")?small(o.reason):date(o.due),btn("Review","order("+i+")")])}).join(""))+'</div></div>'
}
function cancelOrder(i){if(s.t>=stopQ)return;
 let o=s.orders[i];modal("Cancel order?",p(orderName(o)+" will be removed. "+cash(.8*o.cost)+" returns to the fund. The supplier retains "+cash(.2*o.cost)+".")+
 row(btn("Keep order","closeBox()"),btn("Cancel contract","doCancel("+i+")","primary")))
}
function doCancel(i){let o=s.orders.splice(i,1)[0];s.bank[o.k]+=.8*o.cost;note(s,"Contract cancelled",orderName(o)+" · "+cash(.8*o.cost)+" refunded.");save();closeBox();render()}
let pending
function order(i){
 let a=programmes[i],isMix=i==0,multi=!!a[7]&&!["recall","mix"].includes(a[10])
 modal(a[0],row(tag(a[1]+" FUND · "+cash(s.bank[+(a[1]=="Joint")])),small(lanes[a[3]]))+p(a[9])+
 (i==0?'<div class="small">UK holdings · 47 B / 0 A &nbsp; · &nbsp; '+ref("A")+'</div>':"")+
 (isMix?'<div class="pair" style="grid-template-columns:1fr 1fr"><label>F-35A · land<input class="numInput" id="a" type="number" value="12" min="0" max="27" oninput="previewOrder(0)"></label><label>F-35B · carrier<input class="numInput" id="b" type="number" value="15" min="0" max="27" oninput="previewOrder(0)"></label></div><div class="group">'+btn("12 A + 15 B","mix(12,15)")+btn("12 A only","mix(12,0)")+btn("27 B only","mix(0,27)")+'</div>':multi?'<label>Quantity'+select([1,2,3].map(n=>a[4]*n+" units · "+n+(n>1?" lots":" lot")),0,"lots","previewOrder("+i+")")+'</label>':"")+
 '<label class="row"><input type="checkbox" id="fast" onchange="previewOrder('+i+')">Priority contract · 22% premium, 25% shorter build</label><div id="quote" class="stack"></div>'+small("Illustrative prices, readiness and dates. "+(isMix?"Funding is treated as contestable within your UK envelope.":"US support sensitivity "+pct(a[8])+".")))
 previewOrder(i)
}
function mix(a,b){$("a").value=a;$("b").value=b;previewOrder(0)}
function previewOrder(i){
 let a=i==0?+$("a").value:0,b=i==0?+$("b").value:0,n=1+Number($("lots")?.value||0),o=quote(s,i,n,a,b,$("fast").checked),f=programmes[i];pending=o
 if(i==0&&(a<0||b<0||!Number.isInteger(a)||!Number.isInteger(b)||a+b>27)){o.reason="Enter whole numbers totalling 27 or fewer."; $("quote").innerHTML=tip(o.reason);return}
 let normal=quote(s,i,n,a,b,false),priority=quote(s,i,n,a,b,true)
 $("fast").disabled=normal.due===priority.due
 if($("fast").disabled&&$("fast").checked){$("fast").checked=false;return previewOrder(i)}
 $("fast").parentElement.lastChild.textContent=$("fast").disabled?"Priority unavailable · earliest delivery fixed":"Priority contract · 22% premium, save "+(normal.due-priority.due)+" quarters"
 let sim={...s,orders:[...s.orders,o]},future=clamp(i==19?o.due+10:o.due,s.t,stopQ),v=evaluate(s,future,1),w=evaluate(sim,future,1)
 let affected=w.ms.map((m,j)=>j).filter(j=>Math.abs(v.ms[j].provided-w.ms[j].provided)>.001||f[2]==j||i===0&&j==4)
 let factory=f[10]=="factory",gain=affected.map(j=>tr([missions[j][0],pct(v.ms[j].cov),pct(w.ms[j].cov),delta(w.ms[j].provided-v.ms[j].provided)])).join("")
 $("quote").innerHTML='<div class="quad">'+stat("Commitment",cash(o.cost))+stat("First use",date(o.due))+stat("Remaining",cash(s.bank[o.k]-o.cost))+'</div>'+
 (o.delay?small("Queued production and additional lots add "+o.delay+" quarters."):"")+
 (o.boost?tip("Industrial expansion applied to this order."):"")+(factory?tip("This investment changes future procurement. It provides no immediate mission units."):o.due<=stopQ?'<div><b>Without US forces · '+date(future)+'</b>'+table(["Mission","Current plan","With order","Δ units"],gain)+'</div>':"")+
 (i===0?small(a+b+" of 27 selected. "+(a<12?"This departs from the stated minimum of 12 As. ":"")+(a?"Without boom tankers, A models lose 30% of output in this test.":"")):"")+
 (o.reason?'<div class="note amber">'+o.reason+'</div>':btn("Commit "+cash(o.cost),"commit()","primary","check"))
}
function commit(){if(!pending||pending.reason)return;buy(s,pending);let msg=orderName(pending)+" · due "+date(pending.due);pending=null;closeBox();save();render();toast(msg)}
function finance(){
 let inc=income(s),v=evaluate(s)
 modal("Budget & industry",p("Annual game budgets in constant 2026 pounds. You start with two years of authority. Net funds accrue quarterly and carry forward.")+table(["Fund","Annual","Upkeep","Net per year"],inc.map((x,i)=>tr([i?"Joint":"UK",cash(x),cash(v.op[i]),cash(x-v.op[i])])).join(""))+
 p("Each delivered permanent contract consumes 2.5% of its cost each year. The opening forces and inherited pipeline are funded separately.")+
 table(["Industrial base","Pending lots¹","Expansion"],lanes.map((x,i)=>tr([x,s.orders.filter(o=>o.line==i&&o.due>s.t).length,ordered(s,30+i)?"Active":btn("Review","order("+(30+i)+")")])).join(""))+
 small("¹ Each contract occupies one slot. Two pending contracts on one line slow the next order by two quarters. Expansion adds a slot and cuts eligible build time. US-dependent imports do not receive the production bonus.")+
 btn("View contributions","closeBox();go(3)"))
}
function ref(k){let r=source[k];if(!r)return small(k=="sim"?"Assumption":"Game");return '<a target="_blank" rel="noopener noreferrer" href="'+(r[1].startsWith("http")?"":"https://questions-statements.parliament.uk/written-questions/detail/")+r[1]+'">'+r[0]+'</a>'}
function forces(){
 let v=evaluate(s),air=v.rows.filter(x=>x.owner=="UK"&&(x.name.startsWith("F-35B")||x.name=="F-35A Lightning"||x.name.startsWith("Typhoon")))
 let count=k=>sum(air.filter(x=>x.name.startsWith(k)).map(x=>x.count))
 let rs=v.rows.filter(x=>scope=="All"||scope=="UK"&&x.owner=="UK"||scope=="Partners"&&x.owner!="UK"||scope=="Pipeline"&&x.kind=="Pipeline")
 return title("Force register",row(btn("Assign fighters","tasking()","","sliders-horizontal"),btn("Sources","sources()","","book-open")))+
 '<div class="stack">'+panel('<div class="quad">'+stat("UK F-35B",count("F-35B"))+stat("UK F-35A",count("F-35A"))+stat("UK Typhoon",count("Typhoon"))+stat("UK escorts",v.hulls+" / 19")+'</div>'+ '<p class="gap">The UK starts with 47 F-35Bs from 48 deliveries. The next 27 are a funded choice. A lifetime ambition of 138 is separate from the order book. UK anti-submarine frigates now stand at <b>'+v.asw+' of eight</b>.</p>')+
 '<div class="panel">'+row(h("Selected fleets"),select(["UK","Partners","Pipeline","All"],["UK","Partners","Pipeline","All"].indexOf(scope),"Scope","scope=['UK','Partners','Pipeline','All'][this.value];render()"),"pad")+table(["Fleet","Owner","Now","Reference / schedule","Mission","Output","Evidence"],rs.map(x=>tr(['<b>'+x.name+'</b><br>'+small(x.kind),x.owner,x.count,x.plan,missions[x.m][0]+(x.split?" + strike":""),x.w?num(x.points):"Context",x.key?ref(x.key):"Game order"])).join(""))+'</div>'+tip("Now counts simulated holdings. Output is gross scenario capacity before mission constraints. Context fleets do not add points. The pipeline shows cumulative units delivered against each programme total. Opening dates differ and simulated retirement and delivery years are assumptions.")+'</div>'
}
function allies(){
 let inc=income(s),cc=countries.slice().sort((a,b)=>sortKey==0?a[0].localeCompare(b[0]):b[sortKey]-a[sortKey])
 return title("Allied budgets",btn("Funds & industry","finance()","","factory"))+
 '<div class="stack">'+panel('<div class="quad">'+stat("NATO Europe + Canada","$777.1bn")+stat("UK core spending","£81.12bn")+stat("UK fund / year",cash(inc[0]))+stat("Joint fund / year",cash(inc[1]))+'</div><p class="gap">Choose which allies contribute to next quarter’s joint fund. The UK provides '+num(s.effort*4)+'% of core spending to its own fund. Partners contribute '+Number((s.effort*.7).toFixed(3))+'% to joint orders. Participation affects future funding only.</p>')+
 '<div class="panel">'+row(h("2026 NATO estimates"),select(["Country","Spending","GDP share"],sortKey,"Sort","sortKey=+this.value;render()"),"pad")+table(["Member","Core US$ m","% of GDP","Relative size","Game £m / year","In fund"],cc.map(c=>tr(['<b>'+c[0]+'</b>',c[1]?c[1].toLocaleString("en-GB"):"—",c[2]?c[2].toFixed(2)+"%":"—",'<span class="minibar"><i style="width:'+pct(c[1]/147002)+'"></i></span>',c[1]?(1000*contribution(c,s)).toFixed(1):"—",c[3]=="GB"?"UK":c[1]?'<input type="checkbox" aria-label="'+c[0]+'" '+(s.out.includes(c[3])?"":"checked")+' onchange="participate(\''+c[3]+'\')">':"—"])).join(""))+'</div>'+p(natoSource.note)+ref("nato")+'</div>'
}
function participate(code){if(s.out.includes(code))s.out=s.out.filter(x=>x!=code);else s.out.push(code);save();render()}
function review(){
 let times=[11,35,75],all=[...s.hist,record(s)],group=(lo,hi)=>all.filter(x=>x.t>=lo&&x.t<=hi),score=Math.round(100*mean(all.map(x=>.5*x.c+.3*x.n+.2*x.h))),rec=all.at(-1)
 function chart(field){
 let pts=Array.from({length:76},(_,t)=>t<s.t?s.hist[t][field]:record({...s,t})[field])
 let path=(st,en,col)=>'<polyline points="'+pts.map((v,i)=>[i*10,165-v*150]).slice(st,en+1).join(" ")+'" fill="none" stroke="'+col+'" stroke-width="3.2" '+(st==s.t&&en>s.t?'stroke-dasharray="6 4"':'')+'/>'
 let col=field=="c"?"#1b5dab":field=="n"?"#088975":"#bb6324";return path(0,s.t,col)+path(s.t,75,col)
 }
 let plot='<svg viewBox="-52 0 830 202" width="100%" role="img" aria-label="History and projections of mission coverage"><g fill="#526a7e" font-size="14">'+[0,25,50,75,100].map(n=>'<text x="-48" y="'+(170-n*1.5)+'">'+n+'%</text><path d="M0 '+(165-n*1.5)+'h750" stroke="#d6e0ea"/>').join("")+[0,12,32,52,72].map(i=>'<text x="'+(i*10-12)+'" y="192">'+year(i)+'</text>').join("")+'</g>'+chart("c")+chart("n")+chart("h")+'<path d="M'+s.t*10+' 10v160" stroke="#173654" stroke-width="1.5"/></svg>'
 let val=(t,j)=>t<s.t?s.hist[t].ind[j]:evaluate(s,t,1).ms[j].cov
 let ranks=missions.map((m,j)=>j).sort((a,b)=>rec.ind[a]-rec.ind[b])
 return title(s.t==stopQ?"Campaign debrief":"Planning review",row(btn("Event log","logs()","","history"),s.t<stopQ?btn("Advance year","jump(4)","","fast-forward"):btn("New game","settings()","primary")))+'<div class="stack">'+
 panel('<div class="quad">'+stat("Score to date",score+" / 100")+stat("Orders placed",s.orders.length)+stat("Without US forces",pct(rec.n))+stat("Support disruption",pct(rec.h))+'</div><p class="gap">Your weakest independent mission is <b>'+missions[ranks[0]][0]+' at '+pct(rec.ind[ranks[0]])+'</b>. '+(s.t==stopQ?(score>=85?"You met the 85-point objective.":"You fell short of the 85-point objective."):"Aim for a campaign average of 85.")+(prior?' Previous run at '+date(prior.t)+' scored '+prior.score+'.':'')+'</p>')+
 '<div class="pair align">'+panel(h("Mission coverage")+plot+'<div class="group small"><b style="color:#1b5dab">Scenario</b><b class="good">Without US forces</b><b class="warn">Support disruption</b></div>'+p("Solid lines show played quarters. Dashes project your orders and known events with no further purchases or new shocks."),"stack")+
 panel(h("Performance by period")+table(["Period","Scenario","No US","Disrupted"],times.map((t,i)=>{let a=group([0,12,36][i],t);return tr([["2027–29","2030–35","2036–45"][i],...["c","n","h"].map(k=>a.length?pct(mean(a.map(x=>x[k]))):"—")])}).join(""))+small("Played quarters only. The score weights scenario coverage 50%, coverage without US forces 30%, and coverage with US support disrupted 20%. Each mission weighs equally.")+btn("Scoring & assumptions","sources()"),"stack")+'</div>'+
 '<div class="panel"><div class="pad">'+h("Can allies cover the missions without US forces?")+p("End-of-year snapshots. Future years hold current tasking constant. The last column removes your purchases but keeps the inherited pipeline and tasking.")+'</div>'+
 table(["Mission","Now","2029","2035","2045","2045 without purchases"],ranks.map(j=>'<tr><td>'+btn(missions[j][0],"sel="+j+";mode=1;go(0)","link")+'</td>'+[rec.ind[j],...times.map(t=>val(t,j)),evaluate({...s,orders:[]},75,1).ms[j].cov].map(x=>'<td class="cell '+tone(x)+'">'+pct(x)+'</td>').join("")+'</tr>').join(""))+'</div>'+tip("The no-US test removes American force contributions while preserving normal industrial support. The disruption test also applies each platform’s assumed support penalty. Neither predicts wartime outcomes.")+'</div>'
}
source.nato=[natoSource.title,natoSource.url]
function settings(){
 modal("Scenario settings",p("Change the paths from this quarter, or start again. The initial scenario combines rising Russian pressure with a ten-year US drawdown.")+
 '<div class="pair"><label>Russian activity'+select(ruNames,s.ru,"Russia")+'</label><label>US forces in Europe'+select(usNames,s.us,"America")+'</label></div>'+
 '<label>Discretionary funding'+select(["Constrained · 75%","Standard · 100%","Mobilisation · 150%"],[.75,1,1.5].indexOf(s.effort),"Funding")+'</label>'+
 '<label class="row"><input type="checkbox" id="stress" '+(s.stress?"checked":"")+'>US industrial support falls with US presence</label>'+
 tip("No aggression keeps routine demand. Rising pressure builds over 13 years. Rapid withdrawal removes US forces in two years. Uncertain paths fluctuate. Procurement and logistics shocks can occur on every path.")+
 (s.t==stopQ?"":btn("Apply to current game","configure(false)","primary"))+'<hr><label>Event seed · reuse to compare strategies<input type="number" id="seed" class="numInput" min="1" max="99999" value="'+s.seed+'"></label>'+
 p("Starting again replaces your current campaign and resets all orders and contributions.")+row(btn("Random seed","randomise()"),btn("Start new game","configure(true)","","refresh-cw")))
}
function randomise(){$("seed").value=1+Math.floor(Math.random()*99999)}
function configure(reset){
 let ru=+$("Russia").value,us=+$("America").value,effort=[.75,1,1.5][+$("Funding").value],stress=$("stress").checked
 if(!reset&&s.t==stopQ){return}if(reset){let all=[...s.hist,record(s)];prior={t:s.t,score:Math.round(mean(all.map(x=>50*x.c+30*x.n+20*x.h)))};try{localStorage.setItem("watch-last",JSON.stringify(prior))}catch{}
 s=fresh(ru,us,effort,clamp(Math.floor(+$("seed").value),1,99999),stress);sel=0;mode=1;page=0;speed=1}
 else {Object.assign(s,{ru,us,effort,stress});s.events=s.events.filter(e=>!e.us);note(s,"Scenario revised",ruNames[ru]+" · "+usNames[us]+". Paths use elapsed campaign time.")}
 closeBox();save();render();scrollTo(0,0)
}
function help(){modal("How to play",p("You chair a UK and allied procurement group. Keep nine missions covered from 2027 to 2045. Aim for 85 points across the campaign.")+
 h("Start with the carriers")+p("Select Carrier aviation and review the next F-35 batch. Compare 12 A + 15 B with 12 A only. The preview shows the change in available aircraft and mission coverage at delivery.")+
 h("Buy time")+p("Use Task forces to shift existing fighters. Commit purchases from either fund. Consider short leases, sustainment or industrial expansion while waiting for new aircraft and ships.")+
 h("Run the clock")+p("Play advances one quarter every five seconds at 1×. Use the step button for one quarter. Space toggles the clock. Dialogues pause play. Watch the event log for delays or sudden pressure.")+
 h("Handle shortfalls")+p("When demand spikes, use the alert on Command to fund temporary extra shifts. The mission gains 14% non-US output for four quarters, then loses 9% for two quarters of recovery.")+h("Test the plan")+p("The map opens without direct US forces. Switch to Scenario for actual campaign conditions. Review compares both against a US industrial disruption. The clock stops at Q4 2045.")+tip(saveOK?"Progress saves in this browser. Use the settings icon for a new campaign.":"Browser storage is unavailable. Progress lasts for this session.")+row(btn("Scenario settings","settings()"),btn("Review F-35s","order(0)","primary")))}
function sources(){
 modal("Data & model notes",tip("An educational simulation of selected forces. No readiness factor, mission score, US relief quantity, contract price, tasking share or delivery schedule is an official estimate.")+
 h("Scope and finance")+p("Budgets cover all non-US NATO countries with a reported amount. EU states outside NATO are excluded. The force register samples UK and partner capabilities from different dates, with explicit synthetic pools for missing contributions. It does not reconstruct every national force.")+
 p(natoSource.note+" Conversion uses the UK ratio £81.117bn / $110.274bn. UK and partner funds use 4% and 0.7% of estimates respectively before the scenario multiplier. Orders are paid upfront. Overheads, forces outside the model and inherited commitments sit outside these funds.")+ref("nato")+
 h("Mission calculation")+p("Each unit adds a scenario weight for availability, allocation to this theatre and relative capability. Fighters divide this between tasks. Support disruption subtracts the indicated fraction. Direct US relief is added separately. Coverage is output divided by need, capped at 100%. Each mission counts equally.")+
 p("Demand equals base × (1 + pressure × sensitivity + temporary changes). Below 80% coverage of a supporting mission, dependent output falls by half the percentage-point shortfall. Air policing and air defence need early warning, land strike needs tankers, land forces need lift, and carrier aviation needs escorts.")+
 table(["Mission","Base","US relief","Sensitivity"],missions.map(m=>tr([m[0],m[5],m[6],pct(m[7])])).join(""))+
 p("The 24-jet deployment and 19-escort benchmark anchor two tests. Other targets are game assumptions for a representative force package. Marker positions are illustrative. Context fleets are omitted from output. No ammunition depletion, losses, nuclear missions or tactical combat are modelled.")+
 h("Fleet assumptions")+table(["Fleet","Weight","US penalty"],[...fleet,...pipeline].filter(a=>a[4]).map(a=>tr([a[0]+" · "+a[1],a[4],pct(a[5])])).join(""))+
 p("The opening UK B fleet uses the June holdings count. The November answer reports cumulative deliveries. The E-7 line models entry to service. Announced GlobalEye cooperation is represented by an assumed six aircraft. Retirements and pipeline delivery dates are simulated evenly across the years in Forces.")+
 h("Evidence register")+Object.keys(source).filter(k=>k!="nato").map(ref).join("")+
 small("Cartography · Natural Earth via world-atlas. Icons · Lucide. Typography · IBM Plex Mono. Equipment artwork is illustrative and represents mission families."))
}
document.addEventListener("keydown",e=>{if(e.code=="Space"&&!$("modal").open&&!/BUTTON|SELECT|INPUT/.test(e.target.tagName)){e.preventDefault();play(!playing)}})
document.addEventListener("visibilitychange",()=>{if(document.hidden)play(false)})
save();render()
function outlook(j){
 let years=[11,35,75].filter(t=>t>s.t)
 if(!years.length)return ''
 return '<div class="outlook between">'+years.map(t=>'<span>'+year(t)+' <b class="'+tone(evaluate(s,t,mode).ms[j].cov)+'">'+pct(evaluate(s,t,mode).ms[j].cov)+'</b></span>').join("")+'</div>'
}
function alerts(){
 let ev=situation(s,s.t).ev
 return ev.filter(e=>e.d>0||e.us||e.surge!=null).map(e=>{
 let j=e.surge??e.m,active=ev.some(z=>z.surge===j),left=e.end-s.t
 if(e.us)return '<div class="alarm">'+icon("radio")+' US diversion · up to 22 percentage points less support for '+left+' more quarters</div>'
 if(e.surge!=null)return '<div class="alarm">'+icon("clock-3")+' '+missions[j][0]+(s.t<e.start+4?' · extra shifts +14% until '+date(e.start+4):' · recovery −9% until '+date(e.end))+'</div>'
 return '<div class="alarm">'+icon("circle-alert")+'<span class="grow"><b>'+e.title+'</b> · '+missions[j][0]+' demand up by '+pct(e.d)+' of base until '+date(e.end)+'</span>'+(!active&&s.t<stopQ?btn("Respond","respond("+j+")"):"")+'</div>'
 }).join("")
}
function respond(j){
 let v=evaluate(s),m=v.ms[j],k=[0,3].includes(j)?0:1,c=k?.48:.32
 modal("Temporary surge · "+missions[j][0],p("Pay for extra shifts and maintenance. Non-US output increases by 14% for four quarters. Crews then recover for two quarters at 9% below normal output. Fleet holdings stay unchanged.")+row(stat("Scenario now",pct(m.cov)),stat("With surge",pct(clamp(((m.provided-m.us)*1.14+m.us)/m.need))))+
 (s.bank[k]>=c?btn("Use "+cash(c)+" from "+(k?"joint":"UK")+" fund","surge("+j+","+k+","+c+")","primary"):tip("Insufficient funds for temporary shifts."))+btn("Manage with current forces","closeBox()"))
}
function surge(j,k,c){
 if(s.bank[k]<c||situation(s,s.t).ev.some(e=>e.surge===j))return
 s.bank[k]-=c;s.events.push({start:s.t,end:s.t+6,surge:j});note(s,"Surge authorised",missions[j][0]+" · extra shifts for four quarters, then two quarters of recovery.");save();closeBox();render()
}
