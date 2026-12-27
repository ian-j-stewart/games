'use strict'
const policies=[
 ['Mineral exports','gem','Control the flow of three critical inputs.',[]],
 ['Import tariffs','container','Change China’s additional duties on covered American goods. Higher barriers protect some producers but raise costs for importers. Washington can counter with a surcharge.',[
 ['Input relief',1,'Waive selected duties on imported components. Reduce pressure on manufacturers and invite reciprocal exclusions.'],
 ['Current schedule',1,'Maintain the opening tariff schedule.'],
 ['Targeted +10 pts',2,'Increase the rate on selected U.S. industrial goods by ten points. Domestic suppliers gain orders.'],
 ['Broad +25 pts',3,'Raise duties across the scenario basket. Expect a U.S. tariff response and higher costs at home.']]],
 ['Farm purchases','wheat','State purchasing can influence farm-state pressure in Washington. Alternative suppliers charge more at short notice.',[
 ['Expand orders',1,'Offer new purchases to bring U.S. negotiators to the table. Domestic growers lose sales.'],
 ['Contract volumes',1,'Honor existing orders.'],
 ['Switch suppliers',2,'Shift contracts away from the U.S. Midwest. Feed costs rise.'],
 ['Suspend orders',3,'Block new purchases, squeeze U.S. farm receipts and take a larger food-price hit.']]],
 ['Domestic support','factory','Choose where to direct a limited industrial budget. Every 30 days an active program consumes one capital point. Without funding the program ends.',[
 ['Existing budget',1,'No additional support. Preserve room for new initiatives.'],
 ['Employment grants',2,'Help coastal exporters retain workers. Support domestic consumption.'],
 ['Chip investment',3,'Finance domestic tooling and chip design. Additional capacity builds slowly and survives a later policy change.'],
 ['Domestic procurement',2,'Guarantee local orders for processors and fund electric motors and battery production. This cushions lost exports.']]],
 ['Negotiations','handshake','Choose a channel. Public pressure galvanizes the security establishment. Quiet talks can convert temporary leverage into relief.',[
 ['Technical dialogue',1,'Keep routine contacts open.'],
 ['Offer a standstill',2,'Propose reciprocal relief. Washington weighs shortages, farm losses and its security concerns.'],
 ['Regional assurances',2,'Reassure buyers in Tokyo and Seoul. Reduces collateral damage from licensing delays.'],
 ['Public ultimatum',2,'Demand concessions in public. Increases U.S. pressure to tighten enforcement.']]]
]
const mineralNames=['Rare-earth magnets','Gallium & germanium','Battery graphite']
const useNames=['Motors, autos and machinery','Specialty chips, optics and telecom','Battery cells, EVs and grid storage']
const modes=['Routine','Slow reviews','U.S. halt','Global halt']
const modeCosts=[1,1,2,3]
const names={orders:'Export orders',jobs:'Employment',living:'Affordability',mills:'Processors',output:'Downstream output',coast:'Coastal provinces',security:'Security officials',planners:'Industry planners',publicMood:'Household confidence',tech:'Chip capacity',heat:'Tension',jp:'Japan',kr:'South Korea',ph:'Philippines',cap:'Capital',innovation:'R&D stock',trust:'U.S. trust',tariff:'U.S. tariff tier',gpu:'U.S. chip tier',tools:'U.S. tools tier',farm:'U.S. farm receipts'}
const avg=a=>a.reduce((v,n)=>v+n,0)/a.length,round=Math.round,clamp=(x,m=100)=>Math.max(0,Math.min(m,x))
const date=d=>new Date(Date.UTC(2027,0,d+1)),fmt=d=>date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const econ=['orders','jobs','living','mills','output'],blocs=['coast','security','planners','publicMood'],partners=['jp','kr','ph']
const economy=s=>avg(econ.map(k=>s[k])),stability=s=>avg(blocs.map(k=>s[k]))
const signals=s=>[economy(s),s.tech,stability(s),s.stress,s.heat].map(round)
const goals=s=>[['Average Chinese economy',round(s.d?s.sum/s.d:economy(s)),60],['Domestic chip capacity',round(s.tech),65],['Domestic stability',round(stability(s)),55],['Bilateral tension',round(s.heat),65]]
function log(s,type,title,body=''){s.log.unshift({d:s.d,type,title,body})}
function adjust(s,fx){for(let [k,v] of Object.entries(fx))s[k]=clamp(s[k]+v,({cap:10,tariff:3,gpu:3,tools:3,innovation:24})[k]||100)}
function deltas(fx){return Object.entries(fx).map(([k,v])=>names[k]+' '+(v>0?'+':'')+v).join(' · ')}
function fresh(){
 let schedule={5:'quotas',34:'fabs',65:'jobs',97:'sea',142:'summit',185:'deadline',235:'credit',287:'budget',345:'december'}
 let pool=['housing','motor','optics','harvest','project','election','price','solar','autos','freight']
 for(let d of [19,48,80,115,161,206,254,270,305,324])schedule[d+Math.floor(Math.random()*5)]=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
 let s={d:0,p:[0,1,1,0,0],locks:Array(8).fill(0),cap:0,opening:true,orders:68,jobs:68,living:70,mills:72,output:70,coast:65,security:53,planners:61,publicMood:62,tech:51,innovation:0,heat:38,jp:79,kr:76,ph:72,
 mats:[0,0,0],stock:[32,44,54],adapt:[0,0,0],shock:[0,0,0],peak:[0,0,0],lost:[0,0,0],usAuto:84,usChip:83,usCell:82,usMach:83,usPrice:77,farm:74,stress:0,high:0,trust:55,gpu:1,tools:1,tariff:1,deal:false,review:14,relief:0,last:'No new measures',truce:'Active',log:[],schedule,history:[],sum:0,crisis:0,low:0,event:null,done:''}
 log(s,'Washington','U.S. officials review chip licenses','Commerce starts from case-by-case review. The next response depends on your actions.')
 log(s,'Domestic','Provinces warn of pressure on payrolls','Industrial planners want to finance domestic chips. Coastal producers need reliable export orders.')
 log(s,'Briefing','Beijing sets its 2027 priorities','Build domestic chip capacity without sacrificing jobs or stability. Select Mineral exports to manage each input, or keep shipments moving and negotiate.')
 s.history.push(signals(s));return s
}
const tariffNames=['Input exclusions','Inherited rates','Targeted +10 pts','Broad +25 pts'],gpuNames=['Faster reviews','Case-by-case','Enhanced checks','License freeze'],toolNames=['Maintenance relief','Existing controls','Aligned curbs','Expanded cutoff']
const usKeys=['usAuto','usChip','usCell','usMach','usPrice','farm'],usLabels=['Automotive output','Electronics & optics','Battery production','Industrial machinery','Affordability','Farm receipts']
function exposure(s){
 let cuts=s.mats.map((v,i)=>[0,.42,.90,.99][v]*(1-s.adapt[i]))
 let worldwide=s.mats.map(v=>[0,.16,.25,.96][v]),loss=avg(worldwide),global=avg(s.mats.map(v=>[0,.13,.06,.92][v]))
 let pressure=s.mats.reduce((a,b)=>a+[0,.6,1.7,2.6][b],0)
 return {cuts,loss,global,pressure}
}
function targets(s){
 let {loss,global,pressure}=exposure(s),[,t,f,b,n]=s.p,T=t-1,F=f-1,U=s.tariff-1,C=s.gpu-1,E=s.tools-1,staff=b===1,aid=b===3,ally=n===2,off=s.truce==='Lapsed'
 let spill=clamp((60-avg(partners.map(k=>s[k])))*.075,3)
 let orders=70-U*11-loss*22-off*5-s.stress*.10
 let mills=73-loss*57+(aid?Math.min(23,6+loss*26):0)-avg(s.adapt)*9
 let output=70+Math.min(11,loss*25)+T*2+(aid?5:0)-C*4-E*6-spill-s.stress*.09
 let jobs=68+.47*(orders-70)+.18*(mills-70)+.22*(output-70)+(staff?13:0)
 let living=71-F*7-T*4+(staff?5:0)-(b===2?3:0)-off*4
 return {orders,jobs,living,mills,output,coast:63+(s.orders-65)*.82+(s.jobs-68)*.46,publicMood:63+(s.living-70)*.66+(s.jobs-67)*.68,security:53+pressure*4+T*5+F*3+(n===3?10:n===1?-8:0)+.4*(s.tech-50),planners:59+(s.output-68)*.52+(s.mills-72)*.43+(b===2?9:0)+.32*(s.tech-50),
 tech:52+s.innovation-C*3-E*4+(b===2?5:0)+Math.max(0,s.output-70)*.14,heat:34+pressure*6+T*7+F*5+U*5+C*4+E*3+[0,-12,-3,14][n]+off*12,
 jp:81-global*39-E*10-s.shock[0]*10+(ally?7:0),kr:79-global*36-E*11-C*5-s.shock[2]*8+(ally?7:0),ph:76-(s.heat-35)*.35-global*13+(ally?5:0),spill}
}
function requestReview(s){s.review=Math.min(s.review,s.d+7)}
function change(s,i,j){
 if(i===0||s.done||s.event||s.locks[i]>s.d)return false
 const m=i>=5,idx=i-5,old=m?s.mats[idx]:s.p[i],cost=m?modeCosts[j]:policies[i][3][j][1]
 if(j===old||s.cap<cost)return false
 let dx=j-old;s.locks[i]=s.d+(m?14:21);s.cap-=cost
 if(m){
  s.mats[idx]=j;s.p[0]=Math.max(...s.mats)
  adjust(s,{security:dx*3,heat:dx*4,trust:-dx*6,coast:-dx*2})
  log(s,'Policy',mineralNames[idx]+' · '+modes[j],j?'U.S. inventories absorb part of the cut. Washington will review the move by '+fmt(Math.min(364,s.review,s.d+7))+'.':'New orders can clear. Inventories take time to refill.')
 }else{
  s.p[i]=j
  if(i<=2)adjust(s,{heat:dx*4,trust:-dx*4,security:dx*3,living:-dx*2})
  if(i===4){adjust(s,{heat:[0,-6,-2,7][j]-[0,-6,-2,7][old],trust:[0,9,3,-9][j]-[0,9,3,-9][old]})}
  log(s,'Policy',policies[i][0]+' · '+policies[i][3][j][0],policies[i][3][j][2])
 }
 if(i!==3)requestReview(s)
 s.history[s.d]=signals(s);return true
}
function washington(s){
 const [,t,f,b,n]=s.p,{pressure,global}=exposure(s),demand=s.stress+(74-s.farm)*.55,alarm=pressure+(t-1)*1.4+(f-1)*.8+(n===3?2:0)+(s.heat>70?1.2:0)+(s.truce==='Lapsed'?1:0)
 const tightest=s.mats.indexOf(Math.max(...s.mats))
 let title='',body='',fx={}
 if(s.d<s.relief&&alarm<4){
  title='Negotiators preserve the standstill';body='The settlement protects current terms unless pressure rises sharply.'
 }else if(n===1&&s.trust>=40&&alarm<4.2&&demand>=9&&pressure>0&&!s.offered&&s.d<350){
  s.offer=true;s.offered=true;title='Washington seeks a mineral bargain';body='Industry pressure has opened a negotiating window. Expect a proposal shortly.'
 }else if(alarm>=4.2&&s.tools<3&&global>.2){
  title='Washington recruits allied tool suppliers';body='Broad export restrictions push the U.S. toward coordinated controls. Servicing Chinese fabs becomes harder.';fx={tools:1,heat:4,trust:-4}
 }else if(t>1&&s.tariff<Math.min(3,t)||f>1&&s.tariff<2||alarm>5&&s.tariff<3){
  title='USTR raises duties on Chinese goods';body='Tariffs or lost farm sales have mobilized U.S. producers. Coastal export orders will weaken.';fx={tariff:1,heat:4,coast:-4}
 }else if((pressure>=1.5||n===3||s.trust<34)&&s.gpu<(alarm>=3||s.trust<34?3:2)){
  title='Commerce tightens AI chip reviews';body='Security officials win the argument after worsening relations. Chinese compute projects face delays.';fx={gpu:1,heat:4,security:3}
 }else if(pressure>0&&s.adapt[tightest]<.55&&s.stock[tightest]<24){
  title='Washington funds alternative supplies';body=mineralNames[tightest]+' buyers accelerate recycling and qualification. This reduces future leverage.';s.adapt[tightest]=clamp(s.adapt[tightest]+.05,.65)
 }else if(n===1&&alarm<1.3&&s.trust>=48&&(s.gpu>1||s.tariff>0||s.tools>1)){
  title='Washington grants reciprocal relief';body='Quiet talks and restored shipments make relief politically feasible.';fx={heat:-4,[s.gpu>1?'gpu':s.tools>1?'tools':'tariff']:-1}
 }else if(alarm<=.6&&s.trust>=50&&(s.gpu>1||s.tariff>1||s.tools>1)){
  title='Washington unwinds a countermeasure';body='A reduction in trade pressure has held long enough to reassure U.S. officials.';fx={[s.tariff>1?'tariff':s.gpu>1?'gpu':'tools']:-1,heat:-3}
 }else{
  title=alarm>=3?'U.S. restrictions stay in force':'Washington holds current policy'
  body=pressure?'U.S. buyers continue looking for alternatives.':'There is little immediate pressure for a change.'
 }
 adjust(s,fx)
 if(s.last!==title||Object.keys(fx).length||title.includes('funds'))log(s,'Washington',title,body+' '+deltas(fx))
 s.last=title;s.review=s.d+21
}
function resolve(s,n,timeout=false){
 let e=s.event,c=e?.choices[n];if(!c||s.cap+(c[2].cap||0)<0||c[4])return
 adjust(s,c[2]);if(c[3])c[3](s)
 s.history[s.d]=signals(s);log(s,timeout?'Expired':'Decision',e.title+' · '+c[0],c[1]);s.event=null;requestReview(s)
}
const startCover=[32,44,54]
function netSupply(s,i){let c=exposure(s).cuts[i];return c?-c:Math.min(.7,startCover[i]-s.stock[i])}
function flows(s){
 let {cuts}=exposure(s)
 cuts.forEach((v,i)=>{
  let prev=s.stock[i];s.stock[i]=clamp(prev+netSupply(s,i),startCover[i])
  if(prev>=14&&s.stock[i]<14)log(s,'Market',mineralNames[i]+' cover falls below two weeks',useNames[i]+' face rationing. Plants cut shifts as stocks approach zero.')
  if(prev<14&&s.stock[i]>=14)log(s,'Market',mineralNames[i]+' stocks recover','U.S. buyers begin restoring normal output.')
  if(s.mats[i])s.adapt[i]=clamp(s.adapt[i]+.00085*s.mats[i],.65)
  s.shock[i]=v*(.12+.88*clamp(1-s.stock[i]/14,1))
  s.peak[i]=Math.max(s.peak[i],s.shock[i]);s.lost[i]+=v
 })
 let [m,g,b]=s.shock,spill=targets(s).spill
 let targetsUS=[84-35*m-8*b-4*g-spill,83-39*g-6*m-spill,82-41*b-4*g-spill,83-27*m-12*g-spill,77-12*m-9*g-10*b-4*(s.tariff-1),74-13*(s.p[2]-1)-4*(s.p[1]-1)]
 usKeys.forEach((k,i)=>s[k]=clamp(s[k]+(targetsUS[i]-s[k])/(i===4?22:12)))
 s.stress=clamp((81.8-avg(usKeys.slice(0,5).map(k=>s[k])))*2.4)
 s.high=Math.max(s.high,s.stress)
}
function step(s){
 if(s.done)return
 s.d++;if(s.d>=30)s.opening=false
 if(s.event&&s.d>=s.event.due)resolve(s,s.event.choices.length-1,true)
 if(s.d%30===0){
  let gain=stability(s)>=62?3:stability(s)>=48?2:1
  if(s.p[3]&&s.cap<1){s.p[3]=0;log(s,'Domestic','Emergency budget freeze','There was no capital to continue industrial support. The program has ended.')}
  let penalty=blocs.filter(k=>s[k]<38).length
  adjust(s,{cap:gain-(s.p[3]?1:0)-penalty})
  log(s,'Domestic','Leadership reviews implementation','Gross capital +'+gain+'. Program cost '+(s.p[3]?1:0)+'. Domestic pressure costs '+penalty+' more. Reserve capped at 10.')
 }
 s.innovation=clamp(s.innovation+(s.p[3]===2?.093:.012),24)
 flows(s)
 let a=targets(s)
 for(let k of [...econ,...blocs,...partners,'heat','tech'])s[k]=clamp(s[k]+(a[k]-s[k])/(k==='tech'?36:k==='heat'?28:20))
 if(s.d>=s.review)washington(s)
 s.crisis=s.heat>=90?s.crisis+1:0;s.low=economy(s)<40||stability(s)<35?s.low+1:0
 s.sum+=economy(s);s.history.push(signals(s))
 if(s.crisis>=21||s.low>=21||s.d===364){s.done=s.crisis>=21?'Trade emergency':s.low>=21?'Leadership orders a policy reset':'Year complete';s.event=null;return}
 if(!s.event&&!s.schedule[s.d]&&s.d<356&&!Object.keys(s.schedule).some(n=>+n>s.d&&+n<=s.d+7)){
  let extra=s.offer?'bargain':s.mills<53&&!s.bail?'mills':s.stress>24&&!s.calls?'buyer':s.coast<42&&!s.coastal?'strike':null
  if(extra){s.schedule[s.d]=extra;s.offer=false;s[{mills:'bail',buyer:'calls',strike:'coastal',bargain:'pitched'}[extra]]=true}
 }
 if(s.schedule[s.d]){let key=s.schedule[s.d],e=events[key](s);s.event={...e,key,due:s.d+e.len};log(s,'Alert',e.title,e.body)}
}

function settlement(s){s.mats=[0,0,0];s.p[0]=0;s.locks.fill(s.d+14,5,8);s.relief=s.d+45;s.offer=false;log(s,'Trade','Mineral licenses reopen','All three flows return to routine review for at least 14 days. Washington offers a 45-day standstill unless pressure surges.')}
const issue=(title,body,choices,len=6)=>({title,body,choices,len})
const events={
 bargain:s=>issue('Washington offers chip relief','U.S. manufacturers want normal deliveries. Negotiators will ease chip and tariff restrictions in exchange for restoring all three mineral flows for at least 14 days.',[
 ['Take the deal','Restore exports. A standstill lasts 45 days unless pressure surges.',{gpu:-1,tariff:-1,trust:10,heat:-9,security:-9,cap:2},settlement],
 ['Seek tool licenses instead','Restore exports in exchange for better terms on fab maintenance.',{tools:-1,heat:-6,security:-5,trust:7},settlement],
 ['Keep the restrictions','Domestic hardliners approve. U.S. buyers accelerate substitution.',{security:6,trust:-8},s=>s.adapt=s.adapt.map((a,i)=>clamp(a+(s.mats[i]?.08:0),.65))]]),
 mills:s=>issue('A magnet and metals group seeks support','Processors have lost export revenue. Local officials say they cannot keep every production line open.',[
 ['Guarantee payrolls','Preserve industrial jobs.',{cap:-2,mills:12,jobs:7}],['Merge weaker firms','Maintain output but accept redundancies.',{mills:6,jobs:-7,planners:4}],['Refuse support','Push firms to find domestic buyers.',{mills:-7,coast:-5}]]),
 buyer:s=>issue('U.S. plants shorten shifts','American firms want deliveries restored. Washington must choose between relief and a tougher supply policy.',[
 ['Trade access for tariff relief','Restart all three flows for at least two weeks. Washington reduces one tariff tier if available.',{tariff:-1,trust:9,heat:-7,security:-8},settlement],
 ['Keep pressure and offer talks','Accept scrutiny of Chinese processing firms.',{trust:6,security:-4,cap:1}],
 ['Demand a full rollback','Washington funds alternatives and tightens tool controls.',{tools:1,heat:6,security:6},s=>s.adapt=s.adapt.map(x=>clamp(x+.08,.65))]]),
 strike:s=>issue('Coastal factories send workers home','Provincial officials are pressing the center for help with unemployment.',[
 ['Fund short-time work','Protect incomes while orders recover.',{cap:-2,coast:14,jobs:9}],['Shift orders inland','Keep production moving but expose coastal budgets.',{output:6,coast:-7}],['Leave the adjustment to firms','Redundancies weigh on spending.',{jobs:-7,publicMood:-5}]]),
 quotas:s=>issue('Export license backlog','Processors want faster paperwork for compliant customers. Security officials want more checks.',[
 ['Clear a batch of civilian licenses','Restore a few days of U.S. cover. Provinces reward cooperation.',{cap:1,security:-6,mills:4,trust:6},s=>s.stock=s.stock.map((x,i)=>Math.min(startCover[i],x+5))],
 ['Expand inspections','Security officials back the move. Buyers lose inventory.',{cap:1,security:6,trust:-7,mills:-4},s=>s.stock=s.stock.map(x=>clamp(x-4))],
 ['Keep existing staffing','Wait for normal reviews.',{coast:-3}]]),
 fabs:s=>issue('A cloud operator loses a GPU order','Washington questions the end user of a shipment of Nvidia accelerators. Provincial data centers ask for help.',[
 ['Back domestic accelerators','Fund engineering support. Near-term installations slip.',{cap:-2,innovation:4,output:-3,planners:7}],['Offer compliance assurances','U.S. officials ease one review tier if available.',{trust:9,gpu:-1,security:-8}],['Reject the request','U.S. licensing scrutiny increases.',{gpu:1,security:6,heat:4}]]),
 jobs:s=>issue('Growth or industrial independence?','Provincial delegations want employment targets protected. The industry ministry requests another round of chip funding.',[
 ['Promise employment support','Gain backing from major exporters at a cost to technology programs.',{cap:2,coast:8,jobs:6,innovation:-3}],
 ['Prioritize semiconductor tooling','Win planners’ support while consumers wait.',{cap:-1,innovation:4,publicMood:-6}],
 ['Hold spending steady','Regional leaders have to manage the shortfall.',{coast:-4,planners:-3}]]),
 sea:s=>issue('Maritime incident near the Philippines','A collision has prompted Manila to seek assistance. Shipping insurers are raising premiums.',[
 ['Set up a safety hotline','Reduce tension and reassure regional suppliers.',{heat:-9,ph:12,trust:6,security:-7}],['Announce a patrol expansion','Rally security officials and risk closer U.S. coordination with Japan.',{security:10,cap:1,ph:-17,jp:-6,trust:-9,heat:10}],['Keep commerce separate','Freight costs remain elevated.',{living:-4,ph:-8,heat:3}]]),
 summit:s=>issue('Trade negotiators meet in Geneva','The July deadline is approaching. Washington is looking at mineral inventories and farm orders before it commits to renewal.',[
 ['Prepare a standstill','Secure a draft for July. Officials want a moderate export posture.',{cap:-2,heat:-7,trust:12,security:-5},s=>s.deal=true],
 ['Offer a purchase contract','Ease pressure on U.S. growers and gain goodwill.',{farm:10,trust:8,planners:-4}],['Withhold commitments','Leave renewal to the balance of pressure in July.',{security:5,trust:-4}]]),
 deadline:s=>{let ok=(s.deal||s.trust>=50||s.p[4]===1)&&s.heat<72&&!s.mats.includes(3)
 return issue('Renew the July truce?','Washington weighs trust, domestic price pressure and Chinese export policy. '+(ok?'The U.S. delegation will accept a standstill.':'U.S. negotiators insist on a reset in mineral policy.'),[
 ['Renew on current terms','Preserve current policy and protect exporters.',{orders:7,heat:-8,trust:6,security:-5},s=>{s.truce='Renewed';s.relief=s.d+45},!ok],
 ['Restore mineral access','Secure renewal by reopening all flows. Win a tariff concession.',{tariff:-1,heat:-12,mills:7,security:-10},s=>{s.truce='Renewed';settlement(s)}],
 ['Let the truce lapse','U.S. duties rise and coastal producers lose orders.',{tariff:1,heat:10,orders:-7,security:7},s=>s.truce='Lapsed']],5)},
 credit:s=>issue('Local lenders report missed payments','Banks warn that factories cannot roll over working capital. Processors with few domestic customers are most at risk.',[
 ['Provide credit guarantees','Keep marginal processors running.',{cap:-2,mills:10,jobs:6}],['Protect core exporters','Anchor firms keep access to credit. Other businesses lose out.',{orders:8,mills:-5}],['Allow defaults','A wave of layoffs hits household confidence.',{publicMood:-6,jobs:s.mills<60?-9:-4}]]),
 budget:s=>issue('Autumn budget review','Planners ask for domestic tooling funds. Employers want direct relief instead.',[
 ['Extend the chip program','Expand capacity and risk a consumer backlash.',{cap:-2,innovation:5,publicMood:-6}],['Cut payroll taxes','Protect provincial jobs.',{cap:-1,jobs:8,coast:6}],['Build a reserve','Release staff for bargaining at a cost to planners.',{cap:2,planners:-8}]]),
 december:s=>issue('The year-end economic conference','The leadership needs a public commitment for next year. Provincial officials and security advisers disagree.',[
 ['Commit to predictable trade','Reassure buyers at the cost of security support.',{coast:8,orders:6,heat:-7,security:-9}],
 ['Showcase local technology','Fund a final round of domestic qualifications.',{cap:-2,tech:5,planners:6,living:-4}],['Avoid new promises','Accept criticism over a lack of direction.',{publicMood:-5,security:-3}]]),
}
for(let [k,title,body,a,fx,b,fy,fz] of [
 ['housing','A household spending slump','Young households are postponing purchases.','Issue consumer vouchers',{jobs:6,living:7,cap:-1},'Lower financing costs',{publicMood:6,planners:-4},{orders:-4,publicMood:-4}],
 ['motor','Japan requests motor magnets','A Japanese carmaker needs assurance on export permits.','Prioritize Japanese orders',{jp:12,mills:6,cap:-1},'Offer joint certification',{jp:7,security:-5,trust:4},{jp:-9,trust:-3}],
 ['optics','Optical suppliers lose buyers','Foreign customers are redesigning equipment to reduce dependence on Chinese metals.','Support specialist producers',{mills:8,planners:5,cap:-1},'Seek civilian contracts',{trust:6,security:-5},{mills:-6,coast:-3}],
 ['harvest','Feed prices climb','Livestock producers face higher input bills.','Release food reserves',{living:10,cap:-1},'Buy American soybeans',{living:6,farm:8,trust:5,security:-4},{living:-6,publicMood:-4}],
 ['project','A chip project misses milestones','The foundry needs new equipment before it can qualify output.','Fund local tools',{innovation:3,cap:-2},'Request U.S. maintenance licenses',{trust:7,security:-7},{tech:-4,planners:-5}],
 ['election','U.S. farm districts press Congress','Growers want orders restored. U.S. security members resist a deal.','Send a buying mission',{farm:8,trust:8,cap:-1},'Keep buyers guessing',{farm:-6,security:5,trust:-6},{trust:-3}],
 ['price','Discounting hurts industrial margins','Producers of motors and cells seek help with excess capacity.','Guarantee domestic orders',{mills:9,output:6,cap:-2},'Permit consolidation',{mills:6,jobs:-5},{output:-5,mills:-4}],
 ['solar','New grid storage tender','A state utility can absorb excess battery supply.','Accelerate procurement',{output:9,mills:8,cap:-2},'Favor low prices',{living:6,mills:-4},{planners:-4}],
 ['autos','Korea requests battery assurances','Cell makers ask whether graphite contracts will be honored.','Hold a technical review',{kr:10,trust:6,cap:-1},'Offer a local joint venture',{output:6,kr:4,security:-6},{kr:-9,trust:-3}],
 ['freight','Shipping costs spike','Port congestion slows exporters.','Expand port staffing',{jobs:7,orders:5,cap:-1},'Prioritize processors',{mills:7,coast:-5},{orders:-5,living:-4}]
])events[k]=s=>issue(title,body,[[a,'Commit government resources.',fx],[b,'Redirect existing resources.',fy],['Leave policy unchanged','Let the market absorb the disruption.',fz]])

