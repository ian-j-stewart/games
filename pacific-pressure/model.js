'use strict';
const policies = [
 ['Tariffs','container','Trade duties are layered. These choices change one basket of Chinese imports relative to the opening schedule. They leave the other layers in place.',[
 ['Input exclusions',2,'Waive the legacy surcharge on selected industrial inputs. Cheaper components help factories and households. Protected producers object.'],
 ['Existing schedule',1,'Retain the inherited Section 301 layers and exclusions. No new tariff shock.'],
 ['Targeted +10 pts',2,'Add ten percentage points on selected industrial imports. Shield producers at some cost to buyers. Risk a farm response.'],
 ['Broad +25 pts',4,'Add 25 points across the scenario basket. Expect price pressure, farm retaliation and a serious threat to the truce.']]],
 ['GPU exports','cpu','Choose how tightly to screen eligible AI chips, including H200-class sales. Frontier products remain restricted. Tighter screening improves denial but costs U.S. vendors revenue.',[
 ['Expedited reviews',2,'Clear more eligible orders. Chipmakers gain sales, but oversight weakens and diversion is harder to catch.'],
 ['Case-by-case review',1,'Review qualified buyers individually with testing and end-use safeguards.'],
 ['Enhanced checks',2,'Audit end users and verify installations. Some orders slip and Beijing may slow mineral clearances.'],
 ['License freeze',3,'Pause all covered licenses. Rapid gains in denial come with lost sales and strong pressure on magnet supplies.']]],
 ['Chipmaking tools','circuit-board','Equipment controls affect the ability to manufacture advanced chips. Japan supplies tools. Korean firms operate memory fabs in China.',[
 ['Service exemptions',2,'Expand maintenance approvals for existing lines. Ease the burden on allied firms but weaken restrictions.'],
 ['Current controls',1,'Keep existing restrictions on advanced equipment. Allow licensed maintenance.'],
 ['Joint restrictions',3,'Align restrictions with Japan and Korea. Smaller gaps in coverage, but allied equipment sales and memory production suffer.'],
 ['Unilateral cutoff',2,'Extend U.S. restrictions to more foreign-made tools. Quick to impose, costly to partners and prone to substitution.']]],
 ['Critical minerals','gem','Manage access to rare-earth magnets and other critical inputs. Beijing controls its own export licensing. The buffer measures days of cover at normal use.',[
 ['Commercial sourcing',1,'Buy as needed. Low cost, high exposure to slower Chinese export approvals.'],
 ['Build reserves',2,'Bid for additional supplies when permits allow. Higher procurement costs now buy time later.'],
 ['Diversify supply',4,'Finance alternative processing and recycling. After 75 days of continuous funding, a permanent second source reduces shortages.']]],
 ['Diplomacy','handshake','The truce covers trade friction. A technology dispute can still trigger a response. Choose which channels to keep open.',[
 ['Working channels',1,'Keep the regular bilateral trade dialogue running.'],
 ['Beijing talks',2,'Seek license clearances and a tariff standstill. Lowers tension but costs support from security hawks.'],
 ['Allied coordination',2,'Share licensing information with Tokyo and Seoul. Reduce disruption and improve enforcement modestly.'],
 ['Public ultimatum',2,'Demand concessions in public. Rally hardliners while increasing the risk of retaliation.']]]
];
const names={prices:'Affordability',chips:'Chip sales',plants:'Factory output',farms:'Farm exports',tech:'Tech security',hawk:'Security hawks',industry:'Industrial bloc',trade:'Free traders',rural:'Farm states',days:'Mineral days',heat:'Tension',jp:'Japan',kr:'South Korea',ph:'Philippines',cap:'Capital',permit:'License pressure',retal:'Farm barriers',edge:'Lasting security',buffer:'Extra supply'};
const avg=a=>a.reduce((n,v)=>n+v,0)/a.length, round=Math.round, clamp=(x,m=100)=>Math.max(0,Math.min(m,x));
const econ=['prices','chips','plants','farms'],blocs=['hawk','industry','trade','rural'],partners=['jp','kr','ph'];
const date=d=>new Date(Date.UTC(2027,0,d+1)),fmt=d=>date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const economy=s=>avg(econ.map(k=>s[k])), congress=s=>avg(blocs.map(k=>s[k]));
const signals=s=>[economy(s),s.tech,congress(s),s.days,s.heat].map(round)
function fresh(){
 let pool=['port','tool','memory','mine','consumer','farm','audit','battery','substitute','wafer','union','storm','data','election']
 let schedule={3:'expiry',24:'hearing',45:'leak',102:'sea',166:'summit',185:'deadline',318:'budget'}
 for(let day of [64,82,123,145,211,235,251,273,294,335,352])schedule[day+Math.floor(Math.random()*6)]=pool.splice(Math.floor(Math.random()*pool.length),1)[0]
 let s={d:0,prices:68,chips:74,plants:69,farms:65,tech:56,hawk:49,industry:61,trade:62,rural:56,days:48,heat:38,jp:79,kr:76,ph:72,cap:0,opening:true,permit:0,retal:0,edge:0,buffer:0,
 p:[1,1,1,0,0],locks:[0,0,0,0,0],log:[],history:[],pending:[],schedule,event:null,sum:0,source:false,build:0,truce:'Active',deal:false,crisis:0,low:0,acted:0,done:'',played:false}
 log(s,'Congress','House hawks seek tighter AI chip controls','Farm-state senators want assurances that Beijing will keep buying American crops.')
 log(s,'Beijing','China holds back trade probe findings','China has concluded two investigations into U.S. trade barriers. No new penalties have been announced.')
 log(s,'Briefing','The tariff truce runs to July 10','You lead U.S. trade policy for 2027. Protect the technology lead without losing the economy or Congress. Press Play or maintain the status quo until a decision arrives.')
 s.history.push(signals(s));return s
}
function log(s,type,title,body=''){s.log.unshift({d:s.d,type,title,body})}
function adjust(s,fx){for(let [k,v] of Object.entries(fx))s[k]=k==='edge'?Math.max(-20,Math.min(20,s[k]+v)):clamp(s[k]+v,({cap:10,permit:3,retal:3,days:90,buffer:3})[k]||100)}
function queue(s,n,title,fx,type='Market',body=''){s.pending.push({day:s.d+n,title,fx,type,body})}
function change(s,i,j){
 let [label,,,opts]=policies[i],old=s.p[i],cost=opts[j][1]
 if(s.done||s.event||old===j||s.cap<cost||s.d<s.locks[i]||(i===3&&j===2&&s.source))return false
 s.p[i]=j;s.locks[i]=s.d+21;s.cap-=cost;s.acted++;s.played=true
 let n=j-old
 log(s,'Policy',label+' · '+opts[j][0],opts[j][2])
 if(i<3){
  adjust(s,{heat:n*[7,6,5][i],hawk:n*4,trade:-n*4,industry:n*(i===0?6:-1),rural:i===0?-4*n:0})
  if(n>0&&j>=2){
   let strong=j===3
   if(i===0)queue(s,9,'Beijing redirects soybean orders',{retal:strong?2:1,farms:strong?-11:-5,rural:-5,heat:4},'Beijing','Chinese buyers turn to other suppliers as the tariff dispute grows.')
   else queue(s,12,'Magnet export reviews slow',{permit:strong?2:1,days:-3,heat:3,jp:-4,kr:-4},'Beijing','Longer reviews cut deliveries to U.S. and allied factories.')
  }else if(n<0)queue(s,14,'Trade officials ease inspections',i===0?{retal:-1,farms:4}:{permit:-1,days:3},'Beijing')
 }
 if(i===3){s.build=0;if(j===2)adjust(s,{plants:-4,prices:-3});if(j===1)adjust(s,{prices:-2})}
 if(i===4){adjust(s,{heat:[0,-6,-1,8][j]-[0,-6,-1,8][old],hawk:[0,-6,2,6][j]-[0,-6,2,6][old]})}
 s.history[s.d]=signals(s);return true
}
function targets(s){
 const [t,g,u,m,b]=s.p,T=t-1,G=g-1,U=u-1,short=Math.max(0,28-s.days),talk=b===1,ally=b===2,hard=b===3,off=s.truce==='Lapsed'
 const spill=Math.min(3,Math.max(0,(60-avg(partners.map(k=>s[k])))*.075))
 const costs=[0,4,s.source?1:5][m]
 return {
 prices:70-T*8-(t===3?7:0)-costs-short*.55-spill,
 chips:75-[ -10,0,10,29 ][g]-U*4-s.permit*2-spill,
 plants:70+[1,0,5,1][t]-short*1.55-costs*.5-s.permit*3-spill+(s.source?5:0),
 farms:70-s.retal*14+(talk?4:0)-(off?6:0)-(s.heat>70?6:0),
 tech:55+[-13,0,10,17][g]+[-7,0,9,7][u]+(ally?3:0)+s.edge+(s.source?3:0)-(s.chips<45?4:0),
 heat:36+T*10+G*8+U*6+[0,-12,-3,13][b]+(off?14:0)+s.permit*3+s.retal*2,
 hawk:50+T*6+G*9+U*6+(hard?9:talk?-10:0)+(s.tech-55)*.24,
 trade:61-T*12-G*8-U*5+(talk?6:0)+(s.prices-68)*.35,
 industry:60+T*8+(s.plants-70)*.65+(s.source?6:0)-G*2,
 rural:56+(s.farms-65)*.9-T*4+(talk?4:0),
 jp:81-U*13-G*3-s.permit*7-T*3+(ally?7:0)-(s.heat>68?7:0),
 kr:78-U*15-G*6-s.permit*5-T*3+(ally?8:0),
 ph:76-(s.heat-35)*.38+(ally?6:0),
 spill}
}
function resolve(s,n,timeout=false){
 if(!s.event)return
 let e=s.event,c=e.choices[n]
 if(!c||s.cap+(c[2].cap||0)<0||c[4])return
 adjust(s,c[2]);if(c[3])c[3](s)
 s.history[s.d]=signals(s);log(s,timeout?'Expired':'Decision',e.title+' · '+c[0],c[1]);s.event=null;s.acted++;s.played=true
}
function step(s){
 if(s.done)return
 s.played=true
 if(s.d===364){s.done='Year complete';return}
 s.d++;if(s.d>=30)s.opening=false
 if(s.event&&s.d>=s.event.due)resolve(s,s.event.choices.length-1,true)
 if(s.p[3]===2&&!s.source&&++s.build>=75){s.source=true;adjust(s,{days:8,industry:6});log(s,'Market','Alternative processing comes online','The new source adds 0.32 days of supply per day for the rest of the year.')}
 for(let e of s.pending.filter(e=>e.day===s.d)){adjust(s,e.fx);log(s,e.type,e.title,e.body+' '+deltas(e.fx))}
 s.pending=s.pending.filter(e=>e.day>s.d)
 let [t,g,u,m,b]=s.p
 if(s.d%30===0){
  let gain=congress(s)>=60?3:congress(s)>=45?2:1
  adjust(s,{cap:gain});log(s,'Congress','Congress releases political capital','Support earns '+gain+' points this month, up to a reserve of 10.')
  let intensity=(t-1)*1.3+(g-1)+(u-1)+(b===3?1:0)-(b===1?1:0)+(s.truce==='Lapsed'?1:0)
  let goal=clamp(Math.floor(intensity/1.7),3)
  if(s.permit>goal){s.permit--;log(s,'Beijing','Customs clears a backlog','Mineral licensing pressure falls one level.')}
  else if(s.permit<goal){s.permit++;log(s,'Beijing','Beijing tightens mineral licensing','The combined pressure of U.S. measures triggers longer reviews.')}
  if(s.retal>Math.max(0,t-1-(b===1?1:0))){s.retal--;log(s,'Beijing','Agricultural orders resume','One level of farm barriers is removed.')}
  if(s.d%90===0)for(let k of blocs)if(s[k]<35){let fx={hawk:{tech:-4},industry:{plants:-4},trade:{prices:-5},rural:{farms:-5}}[k];adjust(s,{...fx,cap:-1});log(s,'Congress',names[k]+' block a funding measure','Loss of support costs one capital point and disrupts programs. '+deltas(fx))}
 }
 let old=s.days;s.days=clamp(s.days+rate(s),90)
 if(old>=28&&s.days<28)log(s,'Market','Magnet stocks below four weeks','U.S. plants are rationing inventories. Review mineral policy.')
 let a=targets(s);for(let k of [...econ,...blocs,...partners,'heat','tech'])s[k]=clamp(s[k]+(a[k]-s[k])/(k==='tech'?46:k==='heat'?35:28))
 s.sum+=economy(s);s.history.push(signals(s))
 s.crisis=s.heat>=90?s.crisis+1:0;s.low=economy(s)<35||congress(s)<30?s.low+1:0
 if(s.crisis>=21||s.low>=21){s.done=s.crisis>=21?'The truce collapses in a trade emergency':'The administration loses its mandate';s.event=null;return}
 if(!s.event&&!s.schedule[s.d]&&s.d<350&&!Object.keys(s.schedule).some(n=>n>s.d&&n<=s.d+7)){
  let trigger=s.days<24&&!s.scarcity?'shortage':s.heat>=73&&!s.hotline?'crisis':s.trade<34&&!s.revolt?'revolt':null
  if(trigger){s.schedule[s.d]=trigger;s[({shortage:'scarcity',crisis:'hotline',revolt:'revolt'})[trigger]]=true}
 }
 if(s.schedule[s.d]){
  let key=s.schedule[s.d],e=events[key](s);s.event={...e,key,due:s.d+e.len}
  log(s,'Alert',e.title,e.body)
 }
 if(s.d===364)s.done='Year complete'
}
function rate(s){
 let m=s.p[3],r=(52-s.days)*.005-s.permit*.225+(s.source?.32:0)+s.buffer*.06+(s.p[4]===1?.05:0)
 if(m===1)r+=Math.max(0,.35-.105*s.permit)
 return Math.max(-s.days,Math.min(r,90-s.days))
}
function deltas(fx){return Object.entries(fx).map(([k,v])=>names[k]+' '+(v>0?'+':'')+v).join('  ·  ')}
function goals(s){return [['Average U.S. economy',round(s.d?s.sum/s.d:economy(s)),60],['Tech security',round(s.tech),65],['Congressional support',round(congress(s)),50],['Bilateral tension',round(s.heat),65]]}

