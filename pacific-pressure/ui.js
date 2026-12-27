const $=id=>document.getElementById(id),ic=(name,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(name==='play'||name==='pause'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'
const colors=['#08796d','#2866a2','#7155a6','#b56713','#c24b37'],tints=['#e2f5ef','#e9f2fc','#f1edfc','#fff2dd','#fceceb']
const metrics=cn?['China economy','Chip capacity','Stability','U.S. stress','Tension']:['U.S. economy','Tech security','Congress','Mineral supply','Tension'],glyphs=cn?['chart-no-axes-combined','cpu','landmark','activity','flame']:['chart-no-axes-combined','shield-check','landmark','gem','flame']
const flag=x=>'<span class="flag">'+x+'</span>',tag=(t,c='')=>'<span class="tag '+c+'">'+t+'</span>',btn=(a,b,c='quiet')=>'<button class="'+c+'" onclick="'+a+'">'+b+'</button>'
const call=(a,b,c)=>btn("show('"+a+"')",b,c)
const symbol=(n,i)=>'<span class="symbol" style="--c:'+colors[i]+';--tint:'+tints[i]+'">'+ic(n,22)+'</span>'
const meter=(v,color)=>'<span class="meter" style="display:block;--c:'+color+'"><i style="width:'+clamp(v)+'%"></i></span>'
const line=(a,b)=>'<div class="line"><span>'+a+'</span><b>'+b+'</b></div>', note=a=>'<div class="note">'+a+'</div>'
const head=(icon,title,side='')=>'<div class="between head"><h2>'+ic(icon,21)+title+'</h2>'+side+'</div>'
const key=cn?'pacific.2027.china.v1':'pacific.2027.v1'
let continueAfter=false,s=fresh(),speed=1,auto=true,running=false,timer=null,layer=0,modal='',resume=false,stored=true
try{let save=JSON.parse(localStorage.getItem(key));if(save){s=save.s;auto=save.auto;speed=save.speed;if(s.event){let e=s.event;s.event={...events[e.key](s),key:e.key,due:e.due}}}}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify({s,speed,auto}))}catch{stored=false}}
$('side').innerHTML=call('role',flag(cn?'🇨🇳':'🇺🇸')+'<span>'+(cn?'China':'U.S.')+'</span>'+ic('chevron-down',15),'quiet')
$('side').firstChild.title='Choose a side'
$('side').firstChild.setAttribute('aria-label','Playing as '+roleName+' · Choose a side')
$('impact').hidden=!cn
$('nav').innerHTML=[['map','Situation room','map'],['landmark',cn?'Domestic':'Congress','congress'],['globe',cn?'Region':'Allies','allies'],['book-open','Briefing','research']].map(([i,t,k])=>call(k,ic(i,18)+t,'')).join('')
$('tools').innerHTML=call('help',ic('circle-help')+'<span>How to play</span>','quiet')+'<button class="square" onclick="show(\'restart\')" title="Restart campaign" aria-label="Restart campaign">'+ic('rotate-ccw')+'</button>'
$('tools').firstChild.setAttribute('aria-label','How to play')
$('calendar').innerHTML=ic('calendar-days',21);$('play').className='play';$('speedSkip').innerHTML=ic('fast-forward')
function stop(){running=false;clearInterval(timer)}
function run(){stop();if(s.done)return;running=true;timer=setInterval(tick,s.event?3500:1400/speed)}
function toggleRun(){if(s.done)return show('result');if(running)stop();else run();draw()}
function pace(v){speed=v;if(running)run();draw();persist()}
function tick(){
 let before=s.event;step(s);if(!before&&s.event){if($('map').classList.contains('expanded'))zoom();if(!auto)window.scrollTo({top:0,behavior:'smooth'})}
 if(s.done){stop();draw();show('result')}
 else if(!before&&s.event&&auto){draw();show('event');resume=false;continueAfter=true}
 else {if(!!before!==!!s.event)run();draw()}
 persist()
}
function skip(){
 stop()
 if(s.done)return show('result')
 if(s.event)return show('event')
 while(!s.event&&!s.done)step(s)
 draw();persist();show(s.done?'result':'event')
}
function decide(i){if(!s.event)return;resolve(s,i);if(!s.event){if(continueAfter)resume=true;persist();closeModal();if(!running&&auto)draw()}}
function enact(i,j){if(change(s,i,j)){persist();closeModal()}}
function reset(){s=fresh();resume=false;speed=1;layer=0;atlas();closeModal();persist()}
function mapLayer(n){layer=n;atlas()}
function zoom(){$('map').classList.toggle('expanded');atlas()}
function position(cls,x,y,txt,act='',color='',label=''){let el=act?'button':'span';return '<'+el+' class="'+cls+'" style="left:'+x+'%;top:'+y+'%;--c:'+color+'" '+(act?'onclick="show(\''+act+'\')"':'')+(label?' aria-label="'+label+'" title="'+label+'"':'')+'>'+txt+'</'+el+'>'}
const routes=[
 ['M859 208 Q560 -4 171 243',54,21,'cpu','AI chips','#205caa','gpu'],
 ['M171 243 Q560 291 882 226',51,52.3,'gem','Critical minerals','#b95420','minerals'],
 ['M882 226 Q525 567 130 296',49,82,'wheat','Agriculture','#0a7965','agri']]
function atlas(){
 $('layers').innerHTML=btn('mapLayer(0)',ic('waypoints',17)+'Trade flows',layer?'':'active')+btn('mapLayer(1)',ic('activity',17)+'Exposure',layer?'active':'')
 $('full').innerHTML=ic($('map').classList.contains('expanded')?'minimize-2':'maximize-2')
 let r='<svg class="routes" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">'
 if(!layer)routes.forEach(([d,x,y,i,t,c,k],n)=>{
 r+='<path d="'+d+'" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/><path id="r'+n+'" class="route" d="'+d+'" fill="none" stroke="'+c+'" stroke-width="2.8" stroke-linecap="round"/>'
 })
 r+=[[171,243],[130,296],[859,208],[882,226],[206,208],[276,219],[165,343]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="10" opacity=".23" fill="#264971"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="'+(i<2?'#cf4332':i<4?'#2263a2':'#82622a')+'" stroke="white" stroke-width="2.5"/>').join('')
 if(!layer)r+='<g class="ship" transform="translate(675 245) rotate(-5)"><path fill="#fff" opacity=".9" d="M-60 7H45L-14 12-84 6-21 3-76-1-14-3Z"/><path d="M-38 -5H42L33 7H-29Z" fill="#244464"/><path fill="#c6583c" d="M-32 4H35L32 8H-29Z"/><path fill="#fff" stroke="#254663" d="M-31 -5V-24H-18V-5Z"/><path fill="#274c70" d="M-33 -22H-16V-18H-33Z"/><path stroke="#244464" stroke-width="2" d="M-25 -24V-32"/>'+Array.from({length:7},(_,i)=>'<rect x="'+(-15+i%4*13)+'" y="'+(-14-Math.floor(i/4)*9)+'" width="12" height="8" fill="'+['#b8412d','#d5851b','#306697','#e47543','#1a8275'][i%5]+'"/>').join('')+'</g>'
 r+='</svg>'
 r+=position('nation',10,38.5,flag('🇨🇳')+'China','china','#da5b49')+position('nation',91,33,flag('🇺🇸')+'U.S.',cn?'us':'m0','#3178b9')
 r+=position('pin',22.5,26.8,flag('🇰🇷')+'S. Korea'+(layer?' <b id="kr"></b>':''),'allies')+position('pin',27.5,54,flag('🇯🇵')+'Japan'+(layer?' <b id="jp"></b>':''),'allies')+position('pin',16,76,flag('🇵🇭')+'Philippines'+(layer?' <b id="ph"></b>':''),'allies')
 r+=position('port',11.4,50,'Shanghai')+position('port',92.6,49.5,'Los Angeles')+position('pacific',55,66,'Pacific Ocean')
 if(!layer)for(let [d,x,y,i,t,c,k] of routes)r+=position('flow',x,y,ic(i,17)+t,k,c,t)
 else r+=position('pin',60,30,'Licensing pressure <span id="permit"></span>','china')+position('pin',64,51,'U.S. spillover <span id="spill"></span>','allies')+position('pin',54,82,'Farm barriers <span id="retal"></span>','agri')
 if(cn&&layer)r=r.replace('Licensing pressure','Inputs restricted').replace('U.S. spillover','U.S. stress').replace('Farm barriers','Farm receipts')
 $('atlas').innerHTML=r;mapValues()
}
function mapValues(){
 if(cn)return chinaMap()
 if(layer){for(let k of partners)$(k).textContent=round(s[k]);for(let k of ['permit','retal'])$(k).textContent=s[k]+'/3';$('spill').textContent=targets(s).spill?'−'+targets(s).spill.toFixed(1):'0.0'}
 else [s.p[1]===3?3:s.p[1]-1,s.permit,s.retal].forEach((v,i)=>{$('r'+i).style.opacity=[1,.8,.55,.25][clamp(v,3)];$('r'+i).style.animationDuration=[10,17,25,45][clamp(v,3)]+'s'})
 $('legend').innerHTML=call('china',ic('handshake',18)+'Trade truce · '+(s.d<190&&s.truce==='Active'?(190-s.d)+' days left':s.d===190&&s.truce==='Active'?'Due today':s.truce),'')+'<span class="mono">'+(layer?'Partner health / 100':'Jul 10, 2027')+'</span>'+call('flows',ic('chart-column',17)+'Flow details','link')
}
function bar(k,v,a=''){return '<'+(a?'button onclick="show(\''+a+'\')"':'div')+' class="barline"><span>'+k+'</span>'+meter(v,v<40?colors[4]:v<55?colors[3]:colors[0])+'<b>'+round(v)+'</b>'+(a?'</button>':'</div>')}
const feedTag=t=>tag(t,({Alert:'red',Beijing:'orange',Policy:'green',Decision:'green',Expired:'red',Security:'orange'})[t])
function deskFoot(){return '<div class="deskFoot">'+btn('skip()',ic(s.event?'radio':s.done?'flag':'fast-forward',17)+(s.event?'Review decision':s.done?'View debrief':'Maintain status quo'),'secondary')+'</div>'}
function draw(){
 document.body.classList.toggle('paused',!running)
 $('date').textContent=fmt(s.d)+', 2027';$('state').innerHTML=tag(s.done?'Final':running?'Live':'Paused',running?'green':'orange')
 $('progress').innerHTML='<div class="track" style="--pct:'+s.d/3.64+'%"><i style="width:'+s.d/3.64+'%"></i><span class="deadline" title="July 10 truce deadline"></span></div><div class="months">'+('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').map((t,i)=>date(s.d).getUTCMonth()===i?'<b>'+t+'</b>':'<span>'+t+'</span>').join(''))+'</div>'
 $('auto').innerHTML=ic(auto?'clock-3':'radio',16)+'<span>'+(auto?'Auto-pause':'Timed')+'</span>';$('auto').setAttribute('aria-pressed',auto);$('auto').title=auto?'Pause for incidents. Click to switch to timed responses.':'Clock continues through alerts. Click to pause for decisions.';$('auto').setAttribute('aria-label',$('auto').title)
 let play=s.done?'Results':running?'Pause':'Play'
 $('play').setAttribute('aria-label',play);$('play').innerHTML=ic(s.done?'flag':running?'pause':'play',16)+'<span>'+play+'</span>'
 $('speeds').innerHTML=[1,2,4].map(v=>btn('pace('+v+')',v+'×',speed===v?'active':'')).join('')
 $('stats').innerHTML=signals(s).map((v,i)=>{let d=v-s.history[Math.max(0,s.history.length-31)][i],c=i===3&&(cn?v>35:v<28)?colors[4]:colors[i]
 return '<button onclick="show(\'m'+i+'\')" style="--c:'+c+'"><span class="statname">'+ic(glyphs[i])+metrics[i]+'</span><span class="num"><b>'+v+'</b><small>'+(i===3&&!cn?'days':'/ 100')+'</small>'+(d?'<span class="change '+(d*(i===4||cn&&i===3?-1:1)>0?'good':'bad')+'">'+(d>0?'+':'')+d+'</span>':'')+'</span>'+meter(i===3&&!cn?v/0.9:v,c)+'</button>'}).join('')
 $('warning').innerHTML=s.event?'<div class="alert urgent"><div class="between"><div><strong>'+s.event.title+'</strong>Decision due in '+(s.event.due-s.d)+' '+(s.event.due-s.d===1?'day':'days')+'. The last option applies on expiry.</div>'+call('event','Review decision','')+'</div></div>':s.done?'<div class="alert">'+s.done+' &nbsp; '+call('result','View debrief','')+'</div>':s.crisis||s.low?'<div class="alert urgent">Emergency · '+(s.crisis?'Tension at 90 or above':cn?'Domestic stability or economy below the safety threshold':'Congress or economy below the safety threshold')+' for '+Math.max(s.crisis,s.low)+' of 21 days. '+call('help','Review conditions','')+'</div>':''
 mapValues()
 $('opening').innerHTML=s.opening&&!s.event&&!s.done?'<div class="offer between"><div class="inline">'+ic('zap',19)+'<span><b>Earn political capital</b> <span class="explain">Make a political commitment or wait until Jan 31.</span></span></div>'+call('earn','Secure backing','quiet')+'</div>':''
 if(!cn)$('desk').innerHTML=head('sliders-horizontal','Policy desk',call('capital',ic('zap',16)+s.cap+'/10 capital','cap'))+policies.map(([name,icon,,opts],i)=>'<button class="setting" onclick="show(\'p'+i+'\')">'+symbol(icon,[1,2,0,3,4][i])+'<span>'+name+'<small>'+(opts[s.p[i]]?.[0]||'')+(i===3&&s.source?' · online':i===3&&s.build?' · '+(75-s.build)+'d':s.locks[i]>s.d?' · '+(s.locks[i]-s.d)+'d lock':'')+'</small></span>'+ic('chevron-right')+'</button>').join('')+deskFoot()
 $('news').innerHTML=head('radio','Situation feed',call('log','Full log','link'))+s.log.slice(0,3).map((v,i)=>call('l'+i,'<span class="time">'+fmt(v.d)+'</span>'+feedTag(v.type)+'<span>'+v.title+(!i?'<small>'+v.body+'</small>':'')+'</span>'+ic('chevron-right',17),'story')).join('')
 if(!cn)$('hill').innerHTML=head('landmark','On the Hill',call('congress','View blocs','link'))+blocs.map(k=>bar(names[k],s[k],'congress')).join('')
 if(cn)cnDraw()
}

const dlg=$('dialog')
function closeModal(){continueAfter=false;dlg.close();modal='';if(resume&&!s.done)run();resume=false;draw()}
dlg.addEventListener('cancel',e=>{e.preventDefault();closeModal()})
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}})
function panel(i,t,body){
 $('modal').innerHTML=head(i,t,'<button class="square" aria-label="Close" onclick="closeModal()">'+ic('x')+'</button>')+'<div class="content">'+body+'</div>'
 $('modal').querySelector('h2').id='modalTitle'
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0;dlg.querySelector('button').focus({preventScroll:true})
}
function option(title,label,desc,fx,act,off,sel){return '<button class="option '+(sel?'selected':'')+'" onclick="'+act+'" '+(off?'disabled':'')+'><span class="between">'+title+tag(label,sel?'green':'')+'</span><small>'+desc+'</small>'+(fx?'<span class="mono">'+fx+'</span>':'')+'</button>'}
function policy(i){
 let [title,icon,desc,opts]=policies[i]
 let reason=s.done?'Campaign complete.':s.event?'Resolve the pending incident before changing policy.':s.locks[i]>s.d?'This policy is locked until '+fmt(s.locks[i])+'.':''
 panel(icon,title,(s.opening&&!s.event?call('earn','Earn political capital','secondary')+'<br><br>':'')+'<p>'+desc+'</p>'+(i===0?note('Inherited legacy duties · Lists 1–3 at 25% and List 4A at 7.5%, with exceptions and later changes. '+call('research','See tariff history','link')):'')+tag(s.cap+' capital available')+' '+tag('21-day lock per change')+(reason?note(reason+(s.event?' '+call('event','Review decision','link'):'')):'')+opts.map(([t,c,d],j)=>{
 let live=s.p[i]===j,online=i===3&&j===2&&s.source,a=targets(s),b={...s,p:[...s.p]};b.p[i]=j;let alt=targets(b)
 let diff=live||online?'':[...econ,'tech','heat','jp','kr'].map(k=>[k,round(alt[k]-a[k])]).filter(([k,v])=>v).slice(0,6).map(([k,v])=>names[k]+' '+(v>0?'+':'')+v).join(' · ')
 return option(t,live?'In force':online?'Built':c+' capital',d+(c>s.cap&&!live?' Insufficient capital.':''),diff,'enact('+i+','+j+')',live||online||!!reason||s.cap<c,live)
 }).join('')+note('Choose a policy to enact it immediately. Figures are changes to long-run targets, before Beijing responds. Current scores adjust over time.')+(s.event||s.done?'':btn('closeModal()','Keep current policy','secondary')))
}
function chart(i){let vals=s.history.map(h=>h[i]);return '<svg class="chart" viewBox="0 0 500 110" preserveAspectRatio="none"><path d="M0 55H500" stroke="#dbe4ee" stroke-dasharray="3 5"/><polyline points="'+vals.map((v,n)=>[n/Math.max(1,vals.length-1)*500,105-v]).join(' ')+'" fill="none" stroke="'+colors[i]+'" stroke-width="3"/></svg><div class="between sm"><span>Jan 1 · '+vals[0]+'</span><b>'+fmt(s.d)+' · '+vals.at(-1)+'</b></div>'}
function outstanding(){return s.pending.length?'<h3>Scheduled effects</h3>'+s.pending.map(e=>line(fmt(e.day),e.title)).join(''):''}
const guide=['The economy score averages four equally weighted indices. A tariff can help protected plants while raising prices for households. Export controls cost chip sales and retaliation costs farm sales.','This index measures the U.S. ability to limit access to advanced technology. Stronger controls work gradually. Lost sales below 45 undermine R&D. Joint enforcement and targeted investigations can help.','Four fictional congressional blocs have equal weight. Support changes as policies take effect and districts feel the consequences.','Mineral supply is a composite inventory of critical inputs. Below 28 days, rationing hurts factories and households. The maximum stock is 90 days.','Higher tension means greater risk. A tariff standstill can coexist with a technology confrontation. Reach 90 for 21 consecutive days and you lose the campaign.']
function metric(i){
 let b=targets(s),extra=[econ.map(k=>bar(names[k],s[k])).join('')+note('Average to date · '+goals(s)[0][1]+' / 100. Allied disruption currently subtracts '+b.spill.toFixed(1)+' points from the targets for affordability, chip sales and factory output.'),line('Security target under current policy',round(clamp(b.tech)))+line('Lasting security adjustments',s.edge)+call('p1','Review GPU controls','primary'),'',line('Net cover per day',rate(s).toFixed(2)+' days')+line('Licensing pressure',s.permit+' / 3')+line('Alternative source',s.source?'Online':s.build?75-s.build+' days left':'Unfunded')+call('p3','Manage minerals','primary'),line('Tension target',round(clamp(b.heat)))+line('Days at crisis level',s.crisis+' / 21')+call('china','Beijing’s response','primary')][i]
 panel(glyphs[i],metrics[i],'<p>'+guide[i]+'</p>'+chart(i)+extra+outstanding())
}
function objectives(){
 return goals(s).map(([title,v,goal],i)=>line(title+' '+(i===3?'≤':'≥')+' '+goal,'<span class="'+((i===3?v<=goal:v>=goal)?'good':'bad')+'">'+v+' '+ic((i===3?v<=goal:v>=goal)?'circle-check':'circle-x',18)+'</span>')).join('')
}
function show(k){
 if(k==='map'){window.scrollTo({top:0,behavior:'smooth'});return}
 if(!dlg.open){resume=running;stop();draw()}
 modal=k
 let i=Number(k.slice(1)),a=targets(s)
 if(k==='role')return rolePicker()
 if(k==='earn')return mandate()
 if(k==='evidence')return panel('book-open','Mineral research',mineralEvidence)
 if(cn&&!['help','objectives','restart','research','log','event'].includes(k)&&!/^l[0-9]+$/.test(k))return chinesePanel(k,i)
 if(/^p\d$/.test(k))return policy(i)
 if(/^m\d$/.test(k)&&i!==2)return metric(i)
 if(k==='event'&&s.event){
 let e=s.event
 return panel('radio','Decision required',tag(fmt(s.d)+' · Scenario','red')+' '+tag(s.cap+' capital')+'<h3>'+e.title+'</h3><p>'+e.body+'</p>'+e.choices.map(([t,d,fx,fn,off],j)=>option(t,off?'Unavailable':j===e.choices.length-1?'Default':fx.cap?(fx.cap>0?'+'+fx.cap:Math.abs(fx.cap))+' capital':'Free',d,deltas(fx),'decide('+j+')',off||s.cap+(fx.cap||0)<0)).join('')+note('Clock paused. If you resume without deciding, the default applies on '+fmt(e.due)+'. Effects are immediate unless a delay is stated.'))
 }
 if(k==='help'||k==='objectives')return panel('target','Your mandate','<p>You lead '+(cn?'Chinese':'U.S.')+' trade policy in 2027. Meet all four objectives to win. New campaigns start at zero capital. Earn it through a one-time political bargain, incident decisions and performance reviews.</p>'+(cn?note('U.S. stress measures disruption, not a victory target. Mineral pressure can unlock concessions, but Washington can retaliate. Invest early to build chip capacity.'):'')+objectives()+'<h3>Run the clock</h3><p>Press Play to advance one day every 1.4 seconds. Change policy at any time or use <b>Maintain status quo</b> to jump to the next decision. The clock pauses when you open a panel. Space toggles play.</p>'+btn('auto=!auto;persist();show("help")'.replaceAll('"',"'"),ic(auto?'circle-check':'clock-3')+'Auto-pause on incidents · '+(auto?'On':'Off'))+'<p class="sm" style="margin-top:10px">With auto-pause off, a news alert starts a countdown. The clock slows to 3.5 seconds per day during alerts at every speed. Unanswered incidents take the last option. The July 10 decision opens five days in advance.</p><h3>Keep a coalition</h3><p>Spend political capital on policy changes and responses. Changed policies lock for 21 days. Mineral export choices in China mode lock for 14. Select an indicator for its history. Changes beside scores cover up to 30 days.</p><p>Lose early after 21 consecutive days with tension at 90 or higher, or with '+(cn?'the economy below 40 or stability below 35':'the economy below 35 or congressional support below 30')+'. All indices and events are simulated.</p>'+note(stored?'Progress saves automatically in this browser. The clock pauses when you switch away.':'Browser storage is unavailable. Keep this tab open.')+call('research','Read the historical briefing','link'))
 if(k==='capital'||k==='congress'||k==='m2')return panel('landmark','Congress & political capital','<p>'+guide[2]+'</p>'+tag(round(congress(s))+' support')+' '+tag(s.cap+' / 10 capital','green')+note('Every 30 days, support of 60 or more earns 3 capital. At 45–59 you earn 2, otherwise 1. Every 90 days each bloc below 35 blocks funding, costing 1 capital and disrupting its priority sector.')+blocs.map((x,j)=>'<h3>'+names[x]+'</h3>'+bar('Support',s[x])+'<p class="sm">'+['Favor tighter chip and equipment controls. Oppose concessions to Beijing.','Want protection from imports and steady factory output. Magnet shortages can erase tariff gains.','Represent retailers and exporters. Favor affordable inputs and market access.','Watch Chinese farm orders. Retaliation can quickly turn support into opposition.'][j]+' Current policy points toward '+round(clamp(a[x]))+'.</p>').join('')+chart(2))
 if(k==='allies')return panel('globe','Allied economies','<p>Each index measures the health of exposed industries. Allied governments cannot veto U.S. policy. Their supply chains still matter.</p>'+partners.map((x,j)=>'<h3>'+flag(['🇯🇵','🇰🇷','🇵🇭'][j])+' '+names[x]+'</h3>'+bar('Sector health',s[x])+'<p>'+['Toolmakers lose sales when equipment controls tighten. Magnet shortages also hurt automotive production.','Korean memory producers rely on equipment and service approvals for fabs in China. Broad restrictions can interrupt both.','Maritime incidents and rising tension affect Philippine suppliers, logistics costs and confidence.'][j]+' Current policy points toward '+round(clamp(a[x]))+'.</p>').join('')+note('For each point that average partner health falls below 60, the U.S. targets for chip sales, factory output and affordability each lose 0.075 points, capped at 3. Current penalty · '+a.spill.toFixed(2)+'.')+call('p2','Review equipment controls'))
 if(k==='china')return panel('handshake','Beijing’s response','<p>Beijing reacts to the combination of U.S. measures. Tariff increases can divert farm purchases after nine days. New restrictions on chips or tools can slow mineral approvals after twelve. Every 30 days, officials reassess pressure.</p>'+line('Trade truce',s.d<190&&s.truce==='Active'?'Until July 10':s.truce)+line('Mineral licensing',s.permit+' / 3')+line('Farm barriers',s.retal+' / 3')+line('Tension',round(s.heat)+' / 100')+outstanding()+note('For a clean July renewal, avoid the broad tariff tier and secure a draft, keep talks open or bring tension below 55. A settlement does not remove technology controls.')+call('p4','Review diplomacy'))
 if(['gpu','minerals','agri','flows'].includes(k)){
 let tabs=['gpu','minerals','agri'],n=Math.max(0,tabs.indexOf(k))
 return panel('waypoints','Pacific trade flows','<div class="inline tabs">'+tabs.map((t,j)=>call(t,routes[j][4],n===j?'quiet active':'quiet')).join('')+'</div><p>'+['U.S. chip exports to China face licensing requirements. Tighter checks improve security at the cost of sales. A freeze also raises the risk of retaliation against mineral imports.','Chinese export licensing can delay minerals and magnets needed in U.S. manufacturing. Reserves buy time. Alternative contracts take 75 days to deliver.','U.S. farm sales depend on Chinese procurement. Beijing may redirect orders after U.S. tariff increases. Farm-state support follows receipts with a lag.'][n]+'</p>'+[line('GPU policy',policies[1][3][s.p[1]][0])+bar('Chip sales',s.chips),line('Pressure',s.permit+' / 3')+line('Days of cover',round(s.days)),line('Farm barriers',s.retal+' / 3')+bar('Farm exports',s.farms)][n]+note('Routes are schematic. Fainter lines mean greater restrictions. The exposure layer shows allied effects and Beijing’s responses.')+call(['p1','p3','p0'][n],'Review policy','secondary'))
 }
 if(k==='research')return panel('book-open','Historical briefing',call('evidence','Mineral research & model','secondary')+'<br><br>'+briefing.replace('Economic evidence and model assumptions','U.S. campaign · Economic model'))
 if(k==='log'||/^l\d+$/.test(k)){let items=k==='log'?s.log:[s.log[i]]
 return panel('history','Situation log',(s.event?call('event','Review active decision'):'')+items.map(e=>'<div class="history"><span class="time">'+fmt(e.d)+'</span>'+feedTag(e.type)+'<b>'+e.title+'</b><p>'+e.body+'</p></div>').join('')+(k==='log'?'':call('log','Full log')))}
 if(k==='restart')return panel('rotate-ccw','Restart campaign?','<p>This clears only the '+roleName+' campaign and reshuffles the optional incidents. You will start on January 1, 2027.</p><div class="between">'+btn('closeModal()','Cancel')+btn('reset()','Restart campaign','primary')+'</div>')
 if(k==='result'){
 let won=s.done==='Year complete'&&goals(s).every(([,v,g],j)=>j===3?v<=g:v>=g)
 return panel('flag',won?'Mandate achieved':'Mandate missed',tag(fmt(s.d)+' · 2027')+'<h3>'+s.done+'</h3><p>'+(won?'You kept domestic support, protected the economy and improved technology security without losing control of tensions.':s.done==='Year complete'?'Your year is over. The highlighted shortfalls show where your coalition or strategy fell short.':'An emergency threshold held for 21 days. The administration has replaced its trade team.')+'</p>'+objectives()+'<h3>Costs and consequences</h3>'+econ.concat(partners).map(k=>bar(names[k],s[k])).join('')+line('Trade truce',s.truce)+line('Lowest mineral cover',Math.min(...s.history.map(h=>h[3]))+' days')+note('Lowest sector score · '+names[econ.slice().sort((x,y)=>s[x]-s[y])[0]]+'. '+(s.tech<65?'Consider targeted checks or tighter equipment controls. ':s.heat>65?'Try opening talks before the next round of restrictions. ':s.days<28?'Earlier mineral diversification may reduce the cost of retaliation. ':'Review the situation log to trace delayed responses.'))+'<div class="between">'+call('log','Review log')+btn('reset()','Play again','primary')+'</div>')
 }
 closeModal()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open&&$('map').classList.contains('expanded'))zoom();if(e.code==='Space'&&!dlg.open&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();toggleRun()}})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();resume=false;continueAfter=false;draw();persist()}})
atlas();draw();if(s.done)show('result');else if(s.event)show('event')

