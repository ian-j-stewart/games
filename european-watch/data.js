// x,y in map viewBox. Demand is in reference equivalents, except escort hulls.
const missions=[
["Carrier aviation","plane",169,278,0,24,5,.16,"deck jets","HMS Prince of Wales embarked 24 UK F-35Bs in 2025. Can you sustain that air wing while still covering land missions? Only B variants can fly from the UK decks."],
["Air policing","scan-eye",382,199,0,142,32,.31,"fighters","Cover airspace with UK and partner fighters. Shifting Typhoons to policing leaves fewer for land strike."],
["Early warning","radar",566,100,3,14,5,.23,"radar aircraft","Sustain the air picture as NATO E-3s retire. Below 80% coverage, the air policing and air defence missions lose effectiveness."],
["Fleet escorts","ship",225,112,1,19,4,.1,"escort hulls","The Royal Navy benchmark is 19 escorts, including eight anti-submarine frigates. Other navies can cover patrols but cannot fill the UK register. A shortage also limits carrier availability."],
["Land strike","target",505,325,0,86,26,.35,"strike aircraft","Fighters assigned to other missions cannot be counted again. Tankers constrain how much of this force can be used."],
["Strategic lift","plane-takeoff",334,419,3,74,26,.3,"Atlas equivalents","Bring reinforcements and equipment into theatre. Heavy transports have more weight here than helicopters. Shortfalls constrain land forces."],
["Land forces","truck",687,240,2,355,108,.39,"armour points","Assemble a mixed force from armoured vehicles, artillery and tanks. These points represent a selected reinforcement package, not the total armies of Europe."],
["Air defence","shield-check",702,388,2,20,8,.4,"battery equivalents","Sustain regional air and missile defence. Ground batteries and extra interceptor stocks help. Surveillance gaps reduce their effect."],
["Refuelling","fuel",484,455,3,23,9,.26,"tanker equivalents","Keep the tanker bridge open. UK Voyager surge aircraft are discounted until recalled. A shortage limits strike aircraft."],
]
const lanes=["Aerospace","Shipbuilding","Land systems","Sensors & support"]
// Operator, fleet, model opening inventory, mission, readiness x mission weight, US support sensitivity, source key, retirement first and last year
const fleet=[
["UK","F-35B Lightning",47,0,.64,.38,"B"],
["UK","F-35A Lightning",0,4,.68,.38,"A"],
["UK","Typhoon",124,1,.69,.04,"ty",2037,2045],
["UK","RC-135W Rivet Joint",3,2,.32,.44,"rc",2035,2035],
["UK","Voyager · core",9,8,.8,.04,"v"],
["UK","Voyager · surge",5,8,.31,.04,"v"],
["UK","A400M Atlas",22,5,.74,.04,"a"],
["UK","C-17 Globemaster",8,5,1.32,.35,"c",2038,2044],
["UK","Chinook",45,5,.083,.27,"ty",2032,2044],
["UK","Type 23 frigate",5,3,1,0,"ship",2028,2033],
["UK","Type 45 destroyer",6,3,1,0,"ship",2039,2045],
["UK","Boxer",100,6,.19,.02,"bx"],
["DE","Eurofighter",138,1,.39,.04,"de",2036,2045],
["DE","A400M",53,5,.47,.05,"da"],
["NO","F-35A",52,4,.45,.38,"no"],
["FR","Rafale (air force)",105,4,.27,.03,"fr"],
["FR","E-3F",4,2,.54,.36,"fr",2030,2035],
["FR","SAMP/T Mamba",8,7,.76,.03,"fr"],
["FR","Leclerc",222,6,.48,.02,"fr2"],
["Joint","NATO E-3A",14,2,.49,.44,"e3",2030,2036],
["Joint","SAC C-17",3,5,1.3,.37,"sac"],
["Joint","Other tanker share",9,8,.81,.11,"sim"],
["Joint","Other air defences",8,7,.7,.22,"sim"],
["Joint","Other armour share",102,6,.73,.13,"sim"],
["Joint","Allied naval relief",2,3,1,.05,"sim"],
["UK","Queen Elizabeth class",2,0,0,0,"navy"],
["UK","P-8A Poseidon",9,3,0,.34,"p8"],
["UK","Attack submarines",5,3,0,0,"ty"]
]
// Grouped pipeline uses assumed completion profiles, outside player budgets.
const pipeline=[
["UK","Type 26 frigate",8,3,1,0,"ship",2028,2036],
["UK","Type 31 frigate",5,3,1,0,"ship",2028,2032],
["UK","E-7 Wedgetail",3,2,.76,.32,"e7",2027,2029],
["UK","Challenger 3 upgrades",148,6,.8,.05,"ch",2028,2034],
["UK","Boxer balance",523,6,.19,.02,"bx",2027,2033],
["Joint","GlobalEye (assumed lot)",6,2,.73,.14,"ge",2031,2036]
]
// Name, buyer, mission, lane, lot size, price £bn, quarters to first lot, weight, US exposure, description, special effect
const programmes=[
["F-35 next batch","UK",0,0,27,3.78,16,.64,.38,"Decide how much of the funded 27-aircraft tranche to retain. The UK plans at least 12 A variants. You may depart from that plan. A models serve land missions only.","mix"],
["Type 26 follow-on","UK",3,1,2,2.6,27,1,0,"Add two anti-submarine frigates beyond the eight already in the pipeline. They count towards the UK escort benchmark."],
["GlobalEye expansion","Joint",2,3,3,1.85,14,.86,.14,"Buy an extra allied early-warning orbit as E-3s retire. The radar aircraft still uses some US inputs."],
["Leopard 2A8","Joint",6,2,72,1.95,13,.83,.05,"Add heavy armour from the European production line. Lift constraints can limit its contribution."],
["F-35B sustainment","UK",0,0,1,1.15,3,0,0,"Fund spares and maintainers for the opening 47 jets. Adds 10 percentage points to their availability, split across both missions.","spares"],
["Typhoon production","UK",1,0,24,3.45,15,.71,.04,"Reopen UK purchasing for an additional fighter squadron package. New aircraft share the fleet tasking slider."],
["GCAP production","UK",4,0,36,7.4,34,1.02,.06,"Commit to an advanced UK–Italy–Japan fighter lot. The 2035 target is a floor in this scenario. It cannot use UK carriers."],
["Rafale F4","Joint",4,0,24,3.6,13,.76,.04,"Add land-based fighters to the joint pool. A shorter lead than the next generation."],
["Gripen E","Joint",1,0,24,2.85,11,.66,.23,"Expand the policing fleet quickly, retaining US engine support exposure."],
["F-35A joint buy","Joint",4,0,24,3.15,10,.84,.38,"Add fifth-generation strike aircraft. A support disruption makes this lot less productive."],
["E-7 follow-on","UK",2,3,2,1.36,15,.79,.32,"Take the UK Wedgetail fleet beyond the initial three. More crews sustain radar coverage."],
["A330 MRTT","Joint",8,3,5,1.65,12,.84,.07,"Expand allied tanker capacity with boom and hose equipment."],
["Voyager recall","UK",8,3,5,.52,2,.45,.04,"Bring the five surge aircraft back to sustained tasking. Adds 0.45 per aircraft without adding airframes.","recall"],
["A400M Atlas","UK",5,3,8,1.64,12,.78,.04,"Add eight UK airlifters. Helps release land forces for reinforcement."],
["C-130J lease","Joint",5,3,12,1.08,2,.46,.34,"Lease tactical transports for five years to bridge a lift gap. Capacity expires automatically.","lease"],
["C-390 Millennium","Joint",5,3,12,1.62,10,.63,.21,"Fund a multinational medium transport wing with a Brazilian supplier."],
["Type 31 follow-on","UK",3,1,3,1.65,18,1,.02,"Add general-purpose hulls beyond the first five. These do not close the anti-submarine sub-target."],
["Type 83 programme","UK",3,1,3,5.6,32,1,.04,"Commission next-generation air defence destroyers to replace ageing Type 45s. No earlier than 2037."],
["FREMM patrol pool","Joint",3,1,3,2.96,19,1,.06,"Commit allied frigates to relieve patrol pressure. These are not British hulls."],
["Type 23 extension","UK",3,1,5,.92,2,0,0,"Postpone the remaining Type 23 retirements by three years. Already retired vessels stay retired.","extend"],
["Carrier maintenance","UK",0,1,1,1.45,6,0,0,"Fund deeper carrier maintenance and deck crew training. Reduce the escort penalty on embarked aircraft by half.","deck"],
["Patriot PAC-3","Joint",7,2,4,4.7,10,1.14,.39,"Acquire long-range batteries quickly, with continuing US sustainment needs."],
["SAMP/T NG","Joint",7,2,4,3.65,15,1.16,.05,"Choose a longer European production run with limited US exposure."],
["Sky Sabre","UK",7,2,6,1.38,8,.54,.06,"Build up medium-range ground defence. More systems are needed per point of coverage."],
["IRIS-T SLM","Joint",7,2,6,1.55,9,.61,.04,"Add European medium-range defences to ease pressure on longer-range batteries."],
["Boxer expansion","UK",6,2,140,1.12,10,.19,.02,"Add protected mobility beyond the 623-vehicle programme."],
["Archer artillery","UK",6,2,36,.68,7,.71,.06,"Provide mobile artillery to support the reinforcement force."],
["K2 armour package","Joint",6,2,90,1.84,8,.72,.08,"Add Korean tanks sooner, with less work retained on European lines.","import"],
["UK boom tankers","UK",8,3,3,1.16,13,.85,.08,"Buy a sovereign boom capability for UK F-35As. Without these or a joint MRTT order, UK A-model output falls by up to 30% as US forces leave."],
["Satellite surveillance","Joint",2,3,6,2.9,18,.46,.06,"Supplement airborne sensors with a satellite constellation. Each contributes partial surveillance coverage."],
["Aerospace tooling","Joint",1,0,1,2.8,8,0,0,"Expand European final assembly. Cut lead times on future eligible aerospace orders by 25% and improve their output by 8%.","factory"],
["Shipyard expansion","UK",3,1,1,2.2,9,0,0,"Expand fitting-out capacity. Cut future shipbuilding lead times by 25%. Existing contracts keep their schedules.","factory"],
["Land production lines","Joint",6,2,1,2.3,7,0,0,"Expand European vehicle and interceptor lines. Eligible new lots arrive 25% faster and gain 8% effectiveness.","factory"],
["Avionics capacity","Joint",2,3,1,2.45,8,0,0,"Support sensor and transport production. Eligible future lots arrive 25% faster and gain 8% effectiveness.","factory"],
["F-35B follow-on","UK",0,0,12,1.98,14,.64,.38,"An additional naval lot beyond the tranche decision. Shares the carrier tasking slider. Available from 2031."]
]
const source={
B:["F-35B · 47 held, June 2026","2026-06-02/6171"],
B2:["48 delivered · funding for 27 more, November 2026","2026-11-10/41336/"],
A:["At least 12 A models planned, remaining mix open","2026-08-28/24599/"],
sched:["Next tranche expected from early 2030s","2026-09-15/30012/"],
ty:["MOD holdings · April 2026","https://www.gov.uk/government/statistics/uk-armed-forces-equipment-and-formations-2026/uk-armed-forces-equipment-and-formations-2026"],
ship:["Defence Committee · 19 escorts, eight ASW frigates","https://publications.parliament.uk/pa/cm5902/cmselect/cmdfence/71/report.html"],
navy:["Royal Navy holdings · November 2026","2026-11-03/40594/"],
deck:["Royal Navy · 24 F-35Bs embarked, 2025","https://www.royalnavy.mod.uk/news/2025/november/06/20251106-highest-number-of-f35-jets-arrive-on-hms-prince-of-wales-for-nato-exercise"],
v:["RAF · Voyager core and surge","https://www.raf.mod.uk/aircraft/current-aircraft/Voyager/"],
a:["RAF · Atlas","https://www.raf.mod.uk/news/articles/atlas-celebrates-10-years-of-service-and-capability/"],
c:["RAF · Globemaster","https://www.raf.mod.uk/news/articles/first-in-last-out-25-years-of-the-globemaster/"],
rc:["RAF · Rivet Joint","https://www.raf.mod.uk/aircraft/airseeker-rc-135w-rivet-joint/"],
e7:["RAF · Wedgetail programme","https://www.raf.mod.uk/news/articles/raf-wedgetail-aew-mk1-new-paint-scheme-livery-revealed/"],
bx:["Boxer · delivery checkpoint","2026-06-17/11086"],
ch:["Challenger conversions","2026-02-12/113354"],
p8:["Poseidon fleet","2023-01-09/118842/"],
de:["Bundeswehr · Eurofighter","https://www.bundeswehr.de/en/organization/german-air-force/eurofighter"],
da:["Bundeswehr · 53rd Atlas","https://www.bundeswehr.de/de/organisation/luftwaffe/aktuelles/letzter-a400m-wunstorf-uebergabe-6096696"],
no:["Norway · F-35A","https://www.forsvaret.no/om-forsvaret/organisasjon/luftforsvaret/f-35/verdien-for-forsvaret"],
fr:["French MOD · 2024 holdings, p. 25","https://www.defense.gouv.fr/sites/default/files/ministere-armees/Chiffres_Cle%CC%81s_2025_FR.pdf#page=25"],
fr2:["French MOD · Leclerc, 2024 baseline","https://www.defense.gouv.fr/sites/default/files/ministere-armees/Esprit%20d%C3%A9fense%20n%C2%B0%2015%20-%20Printemps%202025.pdf#page=39"],
e3:["NATO E-3 fleet · 2024","https://www.ncia.nato.int/about-us/newsroom/ncia-contributes-to-awacs-modernization-effort"],
ge:["NATO GlobalEye announcement · quantity assumed","https://www.nato.int/en/news-and-events/articles/news/2026/07/07/natos-new-airborne-warning-and-control-system-is-announced"],
sac:["NATO · Strategic Airlift Capability","https://www.nato.int/en/what-we-do/deterrence-and-defence/strategic-airlift"],
gc:["GCAP · 2035 target","https://www.gov.uk/government/news/over-4-billion-invested-in-next-generation-fighter-jet-with-new-international-contract"],
dip:["UK Defence Investment Plan · p. 45, programme spending","https://assets.publishing.service.gov.uk/media/6a44e989167a99cf0018da38/The_Defence_Investment_Plan.pdf#page=45"]
}
pipeline.push(["UK","RCH 155",72,6,.62,.07,"rch",2028,2033],["UK","AW149",23,5,.048,.08,"aw",2028,2032],["UK","Chinook ER",14,5,.11,.32,"er",2028,2033])
Object.assign(source,{rch:["72 RCH 155","https://www.gov.uk/government/news/next-generation-remote-controlled-artillery-systems-to-transform-british-army"],aw:["23 AW149","https://www.gov.uk/government/news/billion-pound-helicopter-deal-secures-3300-british-jobs-boosts-battlefield-kit-and-unlocks-up-to-15billion-in-ukexports"],er:["14 extended-range Chinooks","2026-07-06/hl1664"],boom:["UK boom capability · platform undecided","2026-11-24/46269/"]})
const ruNames=["No aggression","Rising pressure","High pressure","Uncertain"],usNames=["Full presence","Gradual drawdown","Rapid withdrawal","Uncertain"]
const stopQ=75, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/a.length,year=t=>2027+Math.floor(t/4),date=t=>"Q"+(t%4+1)+" "+year(t),cash=v=>"£"+v.toFixed(2)+"bn",num=v=>Number(v.toFixed(1)),pct=v=>Math.round(v*100)+"%",delta=v=>(v>0?"+":"")+num(v)
const amount=c=>c[1]*81.117/110274,contribution=(c,s)=>amount(c)*(c[3]=="GB"?.04:s.out.includes(c[3])?0:.007)*s.effort
function income(s){return [contribution(countries.at(-1),s),sum(countries.slice(0,-1).map(c=>contribution(c,s)))]}
function fresh(ru=1,us=1,effort=1,seed=1,stress=false){
 const s={t:0,ru,us,effort,seed,stress,out:[],events:[],orders:[],b:68,ty:65,hist:[],log:[]}
 s.bank=income(s).map(x=>x*2);note(s,"Defence review opens","Choose the next UK F-35 batch or redirect the money. Orders take years to arrive.");return s
}
function note(s,title,msg){s.log.unshift({t:s.t,title,msg})}
function situation(s,t){
 let r=[0,clamp(.18+t/42,0,1.25),1.32,.56+.33*Math.sin((t+s.seed)/6)][s.ru]
 let u=[1,clamp(1-t/40),clamp(1-t/8),clamp(.65+.35*Math.cos((t+s.seed)/7))][s.us]
 let ev=s.events.filter(e=>t>=e.start&&t<e.end)
 return {r,us:clamp(u+sum(ev.map(e=>e.us||0))),ev}
}
function ordered(s,i,t=s.t){return s.orders.some(o=>o.i==i&&o.due<=t&&(!o.end||o.end>t))}
function quote(s,i,n=1,a=12,b=15,fast=false){
 let p=programmes[i],k=+(p[1]=="Joint"),line=p[3],eligible=p[8]<.2&&p[10]!='import'&&p[10]!='factory',boost=eligible&&ordered(s,30+line)
 let queue=s.orders.filter(o=>o.line==line&&o.due>s.t).length
 let build=Math.ceil(p[6]*(boost?.75:1)*(fast?.75:1)),delay=2*Math.max(0,queue-(boost?2:1))+2*(n-1)
 let due=Math.max(s.t+build+delay,({0:16,6:32,17:40})[i]||0)
 let cost=(i==0?a*.115+b*.16:p[5]*n)*(fast?1.22:1)
 let unique=["mix","factory","deck","extend","spares","recall"].includes(p[10])
 let reason=unique&&s.orders.some(o=>o.i==i)?"Already committed":i==34&&s.t<16?"Opens in 2031":i==19&&year(due)>2033?"Retirement complete":!cost?"Choose at least one aircraft":due>stopQ?"Arrives after 2045":cost>s.bank[k]+1e-8?"Insufficient "+p[1]+" funds":""
 return {i,n,a,b,fast,k,line,cost,due,delay,boost,reason,start:s.t,end:i==14?due+20:0}
}
function buy(s,o){
 if(o.reason||s.t>=stopQ)return false
 s.bank[o.k]-=o.cost;s.orders.push(o)
 note(s,programmes[o.i][0]+" approved",orderName(o)+" · "+cash(o.cost)+" committed. Due "+date(o.due)+".");return true
}
function orderName(o){let p=programmes[o.i];return o.i===0?o.a+" A + "+o.b+" B":o.i>=30&&o.i<=33?lanes[o.line]+" investment":p[0]+(p[4]*o.n>1?" × "+p[4]*o.n:"")}
function units(q,lo,hi,t){return !lo?0:Math.floor(q*clamp((year(t)-lo+(t%4+1)/4)/(hi-lo+1))+1e-6)}
function evaluate(s,t=s.t,mode=0){
 const {r,us,ev}=situation(s,t),presence=mode?0:us,shock=mode==2?1:!mode&&s.stress?1-us:0
 let ms=missions.map((m,i)=>({need:m[5]*(1+r*m[7]+sum(ev.filter(e=>e.m==i).map(e=>e.d||0))),us:presence*m[6],uk:0,joint:0,parts:[],mult:1}))
 let rows=[],hulls=0,asw=0,boom=ordered(s,28,t)||ordered(s,11,t),op=[0,0]
 function add(owner,name,count,m,w,ex,kind,key,plan,split){
   let row={owner,name,count,m,w,ex,kind,key,plan,points:0,split};rows.push(row)
   let output=count*w*(1-ex*shock)
   if(name=="F-35A Lightning"&&!boom)output*=.7+.3*presence
   if(owner=="UK"&&m==3&&w){hulls+=count;if(name.includes("Type 23")||name.includes("Type 26"))asw+=count}
   function put(j,x){if(!x)return;ms[j][owner=="UK"?"uk":"joint"]+=x;ms[j].parts.push({name,owner,x});row.points+=x}
   if(split){put(m,output*s[split]/100);put(4,output*(1-s[split]/100))}else put(m,output)
 }
 fleet.forEach(([who,name,q,m,w,e,key,lo,hi],i)=>{
 let lost=units(q,lo,hi,t)
 if(i==9&&ordered(s,19,t)){let st=s.orders.find(o=>o.i==19).due;lost=Math.max(units(q,lo,hi,st),units(q,lo+3,hi+3,t))}
 if(i==0&&ordered(s,4,t))w+=.1;if(i==5&&ordered(s,12,t))w+=.45
 add(who,name,q-lost,m,w,e,key=="sim"?"Assumed":"Opening",key,lo?q+" · phase out "+lo+"–"+hi:""+q,i==0?"b":i==2?"ty":null)
 })
 pipeline.forEach(([who,name,q,m,w,e,key,lo,hi])=>add(who,name,units(q,lo,hi,t),m,w,e,"Pipeline",key,q+" · "+lo+"–"+hi))
 for(let o of s.orders){
   if(o.due>t||o.end&&o.end<=t)continue
   let [name,who,m,l,q,c,lead,w,e]=programmes[o.i]
   if(!o.end)op[o.k]+=o.cost*.025
   if(o.i==0){add("UK","F-35B Lightning",o.b,0,.64,.38,"Ordered",null,date(o.due),"b");add("UK","F-35A Lightning",o.a,4,.68,.38,"Ordered",null,date(o.due));continue}
   if(w&&o.i!==12)add(who,name,q*o.n,m,w*(o.boost&&m!==3?1.08:1),e,"Ordered",null,date(o.due),o.i==34?"b":o.i==5?"ty":null)
 }
 for(let j of [2,3,5,8,0,1,4,6,7]){
  let x=ms[j],dep=({0:3,1:2,4:8,6:5,7:2})[j]
  if(dep!=null){x.dep=dep;x.mult=1-(j==0&&ordered(s,20,t)?.25:.5)*Math.max(0,.8-ms[dep].cov)}
  x.surge=1+sum(ev.filter(e=>e.surge===j).map(e=>t<e.start+4?.14:-.09))
  x.mult*=x.surge
  x.provided=(x.uk+x.joint)*x.mult+x.us;x.cov=clamp(x.provided/x.need)
 }
 return {ms,op,rows,hulls,asw,avg:mean(ms.map(m=>m.cov)),presence,r}
}
function record(s){
 let base=evaluate(s),no=evaluate(s,s.t,1),hard=evaluate(s,s.t,2)
 return {t:s.t,c:base.avg,n:no.avg,h:hard.avg,detail:base.ms.map(m=>m.cov),ind:no.ms.map(m=>m.cov)}
}
function advance(s){
 if(s.t>=stopQ)return
 s.hist.push(record(s))
 let v=evaluate(s),inc=income(s);s.bank=s.bank.map((x,i)=>Math.max(0,x+(inc[i]-v.op[i])/4))
 s.t++
 let u=evaluate(s)
 for(let i=fleet.length;i<fleet.length+pipeline.length;i++){let x=u.rows[i],diff=x.count-v.rows[i].count;if(diff)note(s,x.name+" delivered",x.owner+" · "+diff+" added from the existing programme.")}
 for(let i=0;i<fleet.length;i++){let x=u.rows[i],diff=v.rows[i].count-x.count;if(diff)note(s,x.name+" transition",diff+" retired. "+x.count+" remain in the opening fleet.")}
 s.orders.forEach(o=>{if(o.due==s.t)note(s,"In service",orderName(o)+" now available.");if(o.end==s.t)note(s,"Lease expired",orderName(o)+" left the pool.")})
 if(s.t%4==2||s.t%7==3){
 let z=(s.seed*397+s.t*2347+s.t*s.t*853)%65521,rand=()=>{z=z*173%65521;return z/65521}
 let pick=Math.floor(rand()*6)
 if(pick==0&&s.us!=0&&u.presence>.1){
 s.events.push({start:s.t,end:s.t+4,us:-.22});note(s,"Pacific diversion","US support falls by 22 percentage points for four quarters, down to a minimum of zero.")
 }else if(pick==1&&s.orders.some(o=>o.due>s.t)){
 let queue=s.orders.filter(o=>o.due>s.t),o=queue[Math.floor(rand()*queue.length)];o.due+=2;if(o.end)o.end+=2
 note(s,"Supplier delay",programmes[o.i][0]+" slips two quarters to "+date(o.due)+".")
 }else if(pick==2){
 let k=+(rand()>.5);s.bank[k]+=.75;note(s,"Supplementary estimate",(k?"Joint":"UK")+" fund receives £750m in additional authority.")
 }else{
 let m=Math.floor(rand()*9),up=(s.ru!==0&&rand()<.67),d=up?.23:(rand()>.5?.13:-.12)
 let title=(up?["North Atlantic alert","Airspace incursions","Heightened monitoring","Submarine activity","Deterrence surge","Eastern reinforcement","Border mobilisation","Air defence alert","Extended patrols"]:d>0?["Deck trials","Summit air patrols","Radar exercise","Convoy exercise","Joint exercise","Disaster relief","Readiness exercise","Shield exercise","Long-range exercise"]:Array(9).fill("Rotation released"))[m]
 s.events.push({start:s.t,end:s.t+5,m,d,title});note(s,title,missions[m][0]+" demand "+delta(d*100)+"% of base for five quarters.")
 }
 }
 if(s.t==stopQ)note(s,"2045 review","The campaign has ended. Compare the three periods in the review.")
}

