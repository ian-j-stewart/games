// Safeguards · Director General / Offline recovery
;(() => {
'use strict'

const profiles=[
 ['Aldoria',59,46,'Research reactor','1 research reactor','AP',88,73,85,12,'University operators send reports through a small national authority. A new accounting team is still learning the reporting system.'],
 ['Beleron',29,-6,'Nuclear power','2 power reactors','CSA',81,55,56,30,'The government meets its reporting obligations but prefers to keep voluntary measures to a minimum.'],
 ['Caldria',42,14,'Nuclear power','6 power reactors · 1 research reactor','BC',95,90,93,24,'A mature power programme with a long record of cooperation. The Agency previously drew the broader conclusion.'],
 ['Dameris',17,80,'Reprocessing','8 power reactors · 1 reprocessing plant · 2 fuel fabrication plants · 3 research reactors','BC',86,78,74,36,'A technically advanced regulator coordinates a large fuel cycle. Changes to the civilian programme require sustained evaluation.'],
 ['Estavia',-22,20,'Conversion','1 conversion plant · 1 storage facility','CSA',76,59,63,19,'The state also reports a growing uranium mining sector. Its authority is reviewing the merits of an Additional Protocol.'],
 ['Faron',35,57,'Enrichment','1 enrichment plant · 2 fuel fabrication plants · 1 power reactor','AP',49,65,59,41,'A recent change in reporting software coincides with a difference in the submitted accounts. The cause is still unknown.'],
 ['Galdan',11,25,'Scientific research','No declared nuclear facilities','AP',85,50,71,12,'A growing scientific sector has attracted outside attention. The Agency must independently assess information from other states.'],
 ['Hespera',-5,39,'Isotope production','2 research reactors · 1 isotope production facility','CSA',59,51,46,30,'A change of government has disrupted reporting. Historical records have yet to be reconciled with the new authority.'],
 ['Istria',-5,110,'New nuclear power','1 power reactor under construction','AP',75,69,83,17,'Construction of the first nuclear power plant is under way. Design information and regulatory capacity are evolving together.'],
 ['Jorvik',56,-4,'Integrated fuel cycle','5 power reactors · 1 fuel fabrication plant · 1 conversion plant · 1 storage facility','BC',94,89,82,73,'Operators say visits disrupt their production schedules. A longstanding cooperation agreement supports remote monitoring.'],
 ['Karsia',14,-90,'Decommissioning','1 shut-down reactor · 1 storage facility','CSA',69,54,58,24,'Staff turnover has complicated the interpretation of legacy records. Safeguards still apply to retained material.'],
 ['Lydon',48,93,'Small quantities','No declared nuclear facilities','SQP',78,54,75,11,'The state has a modified Small Quantities Protocol. Its holdings are limited and the authority is small.']
].map(([name,lat,lon,sector,sites,treaty,c,f,coop,burden,text],id)=>({id,name,lat,lon,sector,sites,treaty,c,f,coop,burden,text,facilities:[...sites.matchAll(/(\d+) /g)].reduce((n,m)=>n+Number(m[1]),0)}))
const modes=[
 ['Open mandate','A four-year term with reporting questions, intelligence and diplomatic pressure.'],
 ['Zero real growth','Start with €41M in discretionary funds. Inflation reduces funding each year.'],
 ['Crisis of confidence','More intelligence reports and a divided Board. Begin with lower confidence.'],
 ['Nuclear renaissance','New facilities raise the protected costs of routine work.'],
 ['Fragmented world','Lower initial cooperation makes voluntary arrangements and diplomacy harder.'],
 ['Technology transition','Start with reduced staffing and discounted development projects.']
]
const statusNames=['Stable','Under review','Priority']
const priority=s=>s.c<55||(s.ap&&s.f<48)||s.finding||s.issue?.age>=3?2:s.c<68||(s.ap&&s.f<63)||s.issue||s.burden>=72?1:0
const year=t=>2032+Math.floor(t/4),time=t=>'Q'+(t%4+1)+' '+year(t)
const treaty=s=>s.ap?'CSA + AP':s.treaty==='SQP'?'CSA + SQP':'CSA'
const units=['Budget left','Inspector days','Analyst days','Equipment kits','Lab slots','Diplomatic meetings','Legal reviews','Specialist teams']
const sourceNames={field:'Field verification',data:'Records',analysis:'Independent analysis',sample:'Laboratory',access:'Additional access'}
const money=n=>'€'+n+'M',signed=n=>n>0?'+'+n:String(n),clamp=n=>Math.min(100,Math.max(0,n))
const recommendation=s=>s.finding||s.c<60||(s.issue?.track==='c'&&s.issue.age>=2)?'hold':s.ap&&!s.issue&&s.c>=75&&s.f>=78&&s.evaluated?'all':'declared'
const conclusions={declared:'Declared material',all:'Broader conclusion',hold:'Report limitations'}
const actions=[
 {id:'visit',name:'Additional inspection',description:'Verify declared material in the field.',cost:[2,60,5,2],c:16,burden:19,source:'field',track:'c',site:true},
 {id:'records',name:'Accountancy review',description:'Reconcile material reports with existing records.',cost:[1,0,25],c:11,source:'data',track:'c',site:true},
 {id:'state',name:'State-level evaluation',description:'Integrate independent information. Required for a broader conclusion.',cost:[1.5,0,35],c:4,f:11,source:'analysis',track:'both'},
 {id:'request',name:'Request clarification',description:'Seek updated statements from the authority. Clarification alone does not count as independent evidence.',cost:[0.5,0,10,0,0,1],c:6,f:5,coop:5,burden:-6},
 {id:'access',name:'Complementary access',description:'Address an open question under the Additional Protocol.',cost:[2.5,45,15,1,0,0,1,1],f:16,c:5,burden:16,source:'access',track:'both',ap:true,issue:true},
 {id:'sample',name:'Environmental sampling',description:'Collect samples during authorized access. Results arrive next quarter.',cost:[2,30,5,1,1,0,0,1],burden:9,source:'sample',track:'both',site:true},
 {id:'imagery',name:'Imagery assessment',description:'Compare developments with declared activities.',cost:[1.5,0,20,0,0,0,0,1],f:10,source:'data',track:'f'},
 {id:'trade',name:'Trade information review',description:'Check trade reports and public information against declarations.',cost:[1,0,25],f:7,source:'analysis',track:'f'},
 {id:'consult',name:'Special inspection consultations',description:'Seek legal review and consult the state. If agreed, a special inspection becomes available next quarter.',cost:[1,0,5,0,0,1,1],coop:3},
 {id:'specialVisit',name:'Special inspection',description:'Proceed under arrangements agreed in consultations with the state.',cost:[3,50,15,2,0,0,1,1],c:13,f:12,burden:22,source:'access',track:'both'},
 {id:'design',name:'Design information review',description:'Review design updates and verify the declared configuration.',cost:[2,35,15,1,0,0,0,1],c:7,f:9,burden:10,source:'field',track:'f',site:true},
 {id:'remote',name:'Remote monitoring',description:'Install equipment with consent. Maintains correctness and eases burden each quarter.',cost:[4,25,10,4,0,0,0,1],c:5,burden:-10,site:true},
 {id:'consent',name:'Seek monitoring agreement',description:'Negotiate voluntary arrangements. Requires cooperation of 60 for acceptance.',cost:[0.5,0,0,0,0,1,1],coop:7,site:true},
 {id:'ap',name:'Support AP ratification',description:'Offer technical assistance. Two rounds with cooperation of 70 secure ratification in this scenario.',cost:[1.5,0,10,0,0,1,1],coop:8},
 {id:'outreach',name:'Coordinate visits',description:'Agree a less disruptive schedule while retaining verification objectives.',cost:[0.5,0,0,0,0,1],coop:11,burden:-25},
 {id:'report',name:'Report to the Board',description:'Submit the substantiated concern for Board consideration. Only the Board can make a formal finding.',cost:[1,0,15,0,0,0,1],special:true}
]
const projects=[
 ['train','Train inspection teams',6,3,'Adds 45 inspector days per quarter.'],
 ['digital','Digital declarations',5,2,'Adds 25 analyst days each quarter.'],
 ['lab','Modernize the laboratory',6,2,'Adds two slots and returns sample results in the collection quarter.'],
 ['kit','Monitoring equipment pool',4,1,'Adds four equipment kits and one specialist team per quarter.'],
 ['legal','Regional liaison offices',5,2,'Adds one legal review and two meetings per quarter.'],
 ['assist','Assisted document review',6,2,'AI translation with human validation saves five analyst days on each state, accountancy and trade review.'],
 ['design','Safeguards by design',5,2,'Early planning cuts the added annual cost of each future facility by €1M and limits gaps in completeness.'],
 ['quality','Independent quality office',7,3,'Reviews annual drafts and recovers two points of Board confidence each quarter.']
].map(([id,name,cost,delay,description])=>({id,name,cost:[cost],delay,description}))


const categories={
 intel:['Intelligence',0,'#ff947e'],burden:['Diplomacy',1,'#f6c46f'],accounts:['Verification',2,'#77c2ff'],
 board:['Board session',3,'#d6abff'],files:['Records',4,'#84ccf3'],science:['Laboratory',5,'#67d7cb'],
 capacity:['Agency',5,'#94c7ff'],change:['Programme',2,'#6ad4cf'],cooperation:['Diplomacy',1,'#f6c46f'],
 press:['Confidentiality',4,'#f6c46f'],imagery:['Information',0,'#ff947e'],budget:['Finance',3,'#b4caff']
}
const stories={
 intel:[
 ['Intelligence on $','A Member State alleges undeclared nuclear activity in $. It cannot share the original source. The evaluation team has found no independent corroboration.'],
 ['Conflicting reports on $','Two governments offer conflicting accounts of a research programme. Both summaries appear to rely on the same source.'],
 ['Procurement claim in $','A confidential submission questions a civilian procurement programme. The supplier says the documentation is incomplete.'],
 ['New information on $','A Member State has provided a translated account that appears to conflict with % declaration. The original wording may matter.'],
 ['Anonymous report on $','A tip alleges that a research undertaking was omitted. Its author cannot be reached. Diplomats are pressing for immediate action.']],
 burden:[
 ['Inspection burden in $','% permanent mission says repeated visits have disrupted operators. It asks you to reduce the number of visits without waiting for a technical review.'],
 ['Access schedule disputed','An operator in $ asks for greater predictability in the coming quarter. The national authority offers to coordinate scheduling.'],
 ['Costs questioned by $','% parliament has requested figures on the cost of safeguards to local operators. An external review of visit planning has been proposed.'],
 ['Staffing concerns in $','Small operators in $ are struggling to host several verification teams. They ask for one coordinated visit schedule.'],
 ['Protest note from $','The mission of $ alleges its programme is receiving disproportionate attention. Staff say the verification objectives still apply.']],
 accounts:[
 ['Discrepancy in $','Inspectors report a difference between % submitted accounts and supporting records. A reporting change could explain it. Establish an independent basis for your assessment.'],
 ['Revised figures from $','An operator has corrected a previously submitted figure. The review team cannot reconcile the two submissions from its existing file.'],
 ['Missing records in $','An archive transfer has left a gap in supporting records. The authority insists that the full original inventory is intact.'],
 ['Inventory query in $','Two versions of an annual inventory disagree. The state has not identified which one it meant to withdraw.'],
 ['Audit exception in $','National auditors and operators give inconsistent explanations of an accounting correction. The discrepancy remains open.']],
 board:[
 ['Questions from Governors','Several Governors want a public assessment of $ before technical work is complete. Other members warn against drawing premature conclusions.'],
 ['Request for equal treatment','Two delegations dispute whether $ is treated consistently with comparable states. A briefing on the assessment process may help.'],
 ['A divided Board','An influential group wants you to endorse its statement on $. The proposed wording goes beyond evidence in the file.'],
 ['Closed session requested','Governors want to know how you are handling uncertainty concerning $. Revealing confidential sources could damage future cooperation.'],
 ['Pressure for reassurance','A regional group wants an early assurance about $ to calm tensions. Staff warn that the annual conclusions are still in preparation.']],
 files:[
 ['Legacy files in $','A box of archived records contains material declarations dating back several years. Some entries differ from the current national register.'],
 ['Late submission by $','% revised report arrived after the team had finished its review. A difference in the totals remains unexplained.'],
 ['Translations under review','Two translations of an account from $ use inconsistent definitions. The state says its original data are sound.'],
 ['Data migration in $','A transition to electronic reporting has produced duplicate entries in % files. Independent reconciliation is needed.'],
 ['Documents recalled by $','A national authority has withdrawn part of its last submission. The corrected documents raise a new question about the inventory.']],
 science:[
 ['Laboratory query in $','A routine analysis differs from the historical record. The laboratory requests a second opinion before interpreting its significance.'],
 ['Uncertain result in $','Scientists cannot yet explain a result in a declared facility. They caution against reading intent into a preliminary observation.'],
 ['Review requested in $','The national laboratory has challenged the interpretation of a routine result. Independent specialists have offered to review the files.'],
 ['Inconsistent data from $','Data in a national certificate differ from the Agency’s assessment. A procedural explanation remains possible.'],
 ['Analysts flag a change','An analytical trend in $ differs from the submitted history. Technical staff want another line of evidence before closing the question.']],
 capacity:[
 ['Laboratory backlog','The analytical network reports a backlog as two laboratories undergo scheduled maintenance. Temporary support is available.'],
 ['Specialists due to retire','Several experienced staff will retire before the next quarter. A bridging contract could preserve technical capacity.'],
 ['Equipment servicing delay','A supplier warns that an equipment maintenance cycle is running late. Teams could reassign staff or purchase priority service.'],
 ['Field office disruption','A regional office is moving to temporary premises. Inspectors are likely to lose field days unless support is arranged.'],
 ['Training dates collide','Mandatory refresher training overlaps with the next quarter’s work. External instructors can keep the programme running.']],
 change:[
 ['Expansion planned in $','A new civilian facility has entered the declared programme. Updated design information must be integrated into the state assessment.'],
 ['New research centre in $','Officials have announced a new research facility under construction. The state team needs to update its understanding of the programme.'],
 ['Construction begins in $','A long-planned nuclear project has entered construction. New design documentation and infrastructure require review.'],
 ['New declaration from $','The latest submission adds a facility to % civil programme. The national authority has requested technical consultations.'],
 ['Programme growth in $','A recently authorized facility has become part of the declaration. Operators ask for guidance on safeguards by design.']],
 cooperation:[
 ['New leadership in $','An incoming minister requests a review of all voluntary measures and asks how information will be protected. Binding obligations remain in force.'],
 ['Assistance requested by $','A small regulatory team has asked for support to improve reporting. Their current budget leaves little room for training.'],
 ['Dialogue offered by $','Diplomats propose a technical exchange to rebuild trust. A detailed visit schedule is on the agenda.'],
 ['Regional workshop in $','The national authority offers to host a meeting on digital declarations and staff training. Staff time would come from existing commitments.'],
 ['Confidentiality talks in $','Officials would like a briefing on the handling of submitted information before discussing additional voluntary arrangements.']],
 press:[
 ['A confidential memo leaks','A newspaper quotes part of a confidential memo about $. Some passages appear to have been taken out of context.'],
 ['Press inquiry about $','A reporter says an anonymous source has leaked a draft assessment. The national authority wants a public response.'],
 ['Data handling review','Auditors raise a concern about how restricted information from $ is circulated among authorized teams.'],
 ['Request for a private file','A major contributor wants access to internal records concerning $. Legal counsel advises that the request exceeds the permitted scope.'],
 ['Rumours before the Board','An unofficial summary of % state evaluation is circulating ahead of the Board meeting. The press office is seeking instructions.']],
 imagery:[
 ['Imagery review in $','A new commercial image suggests changes at a research campus. The review team has not established whether these changes are relevant.'],
 ['Construction question in $','An external reviewer questions whether an announced science park matches the scope of % submission. Staff advise comparing independent information.'],
 ['Archive imagery recovered','Newly available historical images of $ raise questions about the dates in a state submission. An updated evaluation is due.'],
 ['Conflicting dates in $','Planning documents and a recent image suggest different timelines for an announced research project. The original context is unclear.'],
 ['Open-source lead on $','A public scientific publication describes work in $ that may warrant clarification. It could refer to a previously assessed programme.']],
 budget:[
 ['A conditional contribution','A contributor offers €3M on condition it can influence regional priorities. Governors are likely to question earmarked funds.'],
 ['Supplementary funding','A donor offers to support verification work in one region and requests a special role in work planning.'],
 ['Equipment sponsorship','A consortium offers faster procurement funding. It wants to select which states benefit first.'],
 ['Donor conditions disputed','A delegation proposes a new fund but wants to steer its use toward states on its own list.'],
 ['A late budget offer','The finance office has received an offer of €3M attached to a request for preferential consideration of one Member State’s priorities.']]
}
const choice=(title,detail,cost=[],effects={})=>({title,detail,cost,...effects})
const desk=choice('Commission an independent review','Adds independent analysis and improves completeness by 7.',[1,0,20],{source:'analysis',f:7})
const dialogue=choice('Seek clarification','Improves cooperation by 6 and both assessments by 3. The question stays open.',[.5,0,0,0,0,1],{coop:6,c:3,f:3})
const defer=choice('Keep the question open','Leave it to the state team. Board confidence −1.',[],{board:-1})
const reconcile=choice('Reconcile the reports','Adds evidence from records and improves correctness by 8.',[1,0,15],{source:'data',c:8})
const choices={
 intel:[desk,dialogue,defer],imagery:[choice('Request an imagery comparison','Adds records evidence and improves completeness by 8.',[1,0,15,0,0,0,0,1],{source:'data',f:8}),desk,defer],
 accounts:[reconcile,dialogue,defer],files:[reconcile,dialogue,defer],
 science:[choice('Commission a lab review','Adds laboratory evidence and improves correctness by 7.',[1,0,10,0,1],{source:'sample',c:7}),reconcile,defer],
 burden:[choice('Coordinate future visits','Reduce burden by 28 while meeting verification objectives. Cooperation +7.',[.5,0,0,0,0,1],{burden:-28,coop:7}),choice('Audit the safeguards approach','Reduce burden by 18. Board confidence +2.',[1,0,15],{burden:-18,board:2}),choice('Maintain the current schedule','Stand by the existing programme. Cooperation −9.',[],{coop:-9})],
 board:[choice('Brief Governors in confidence','Present verified facts and limitations. Board confidence +4.',[.5,0,10,0,0,0,1],{board:4}),choice('Defend the evaluation process','Preserve independence at a political cost. Board confidence −2.',[],{board:-2}),choice('Adopt the delegation’s wording','Board confidence +5 in the short term. Integrity −14 and cooperation −8.',[],{board:5,integrity:-14,coop:-8})],
 cooperation:[choice('Hold technical consultations','Cooperation +15 and burden −10.',[1,0,0,0,0,1],{coop:15,burden:-10}),choice('Provide written guidance','Cooperation +7 and correctness +4.',[.5,0,10],{coop:7,c:4}),choice('Postpone talks','Cooperation −6. No change to legal rights.',[],{coop:-6})],
 change:[choice('Assign a specialist team','Field evidence added. Completeness +10 and correctness +5.',[1.5,25,10,0,0,0,0,1],{c:5,f:10,source:'field'}),dialogue,defer],
 press:[choice('Open an independent inquiry','Integrity +5 and Board confidence +2.',[1,0,10,0,0,0,1],{integrity:5,board:2}),choice('Reaffirm confidentiality','Reassure the state privately. Cooperation +7.',[.5,0,0,0,0,1],{coop:7}),choice('Decline to comment','Board confidence −3 and cooperation −3.',[],{board:-3,coop:-3})],
 capacity:[choice('Fund temporary support','Maintain capacity. Board confidence +2.',[2],{board:2}),choice('Reassign current staff','Protect next quarter using 20 inspector and 10 analyst days now.',[0,20,10]),choice('Absorb the delay','Reduced capacity next quarter only.',[],{disrupt:true})],
 budget:[choice('Negotiate an unrestricted grant','Secure €1M and preserve independence.',[0,0,0,0,0,1,1],{fund:1}),choice('Decline the conditions','Preserve impartiality. Integrity +4.',[],{integrity:4}),choice('Accept the conditions','Add €3M. Integrity −12 and Board confidence −4.',[],{fund:3,integrity:-12,board:-4})]
}
function makeBrief(type,state,n,t){
 const [title,body]=stories[type][n%5].map(str=>str.replaceAll('$',state.name).replaceAll('%',state.name+'’s'))
 const track={intel:'f',accounts:'c',files:'c',science:'c',imagery:'f',change:'f'}[type]
 return {id:t+'-'+type,t,type,title,body,state:['capacity','budget'].includes(type)?null:state.id,track,choice:null,options:choices[type],disruption:type==='capacity'?[4,7,3,1,1][n%5]:null}
}


function random(g){g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296}
const pick=(g,items)=>items[Math.floor(random(g)*items.length)]
const active=(g,id)=>g.investments[id]?.ready<=g.t
function capacity(g){
 const v=[g.budget-g.protected-g.spent,(g.mode===5?95:140)+(active(g,'train')?45:0),(g.mode===5?65:90)+(active(g,'digital')?25:0),6+(active(g,'kit')?4:0),2+(active(g,'lab')?2:0),2+(active(g,'legal')?2:0),1+(active(g,'legal')?1:0),2+(active(g,'kit')?1:0)]
 if(g.disrupt)v[g.disrupt]-=({1:40,3:3,4:1,7:1})[g.disrupt]
 return v
}
const projectCost=(g,p)=>g.mode===5?[p.cost[0]-2]:p.cost
const projectBy=id=>projects.find(p=>p.id===id),actionBy=id=>actions.find(a=>a.id===id)
function actionCost(s,a,g){
 const v=a.cost.slice(),tier=s.facilities>=7?2:s.facilities>=3?1:0
 if(['visit','design','remote'].includes(a.id)){
  v[0]+=.5*(tier-1); v[1]+=10*(tier-1)
  if(a.id==='remote')v[3]+=tier-1
 }
 if(['state','records'].includes(a.id))v[2]+=5*(tier-1)
 if(g&&active(g,'assist')&&['state','records','trade'].includes(a.id))v[2]-=5
 return v
}
function planItems(g){
 return [
  ...g.briefs.filter(b=>b.choice!=null).map(b=>({...b.options[b.choice],id:b.id,state:b.state,kind:'brief',note:b.title})),
  ...g.plan.map(p=>{const a=actionBy(p.id);return {...a,cost:actionCost(g.states[p.state],a,g),title:a.name,kind:'action',state:p.state}}),
  ...g.build.map(id=>{const p=projectBy(id);return {...p,cost:projectCost(g,p),title:p.name,kind:'project'}})]
}
function remaining(g,except){
 const pool=capacity(g)
 for(const it of planItems(g)){
  if(it.kind==='brief'&&except===it.id)continue
  it.cost.forEach((v,i)=>pool[i]-=v)
 }
 return pool
}
function shortage(pool,cost){
 const i=cost.findIndex((v,j)=>v>pool[j])
 return i<0?'':i===0?'Insufficient budget':'Insufficient '+units[i].toLowerCase()
}
const queued=(g,s,id)=>g.plan.some(a=>a.state===s.id&&a.id===id)
const helps=(s,a)=>s.issue&&a.source&&(!a.track||a.track==='both'||a.track===s.issue.track)&&!s.issue.sources.includes(a.source)
function restriction(g,s,a){
 if(a.special&&!s.finding)return 'Requires a substantiated concern'
 if(a.site&&!s.facilities)return 'No declared facilities'
 if(a.ap&&!s.ap)return 'Requires an Additional Protocol'
 if(a.issue&&!s.issue)return 'No open question'
 if(a.id==='consult'&&(!s.issue||s.issue.age<2||s.issue.arranged))return 'Requires a persistent unresolved question'
 if(a.id==='specialVisit'&&!s.issue?.arranged)return 'Requires prior agreement in consultations'
 if(a.id==='sample'&&s.pending)return 'Sample already in progress'
 if(a.id==='ap'&&s.ap)return 'AP in force'
 if(a.id==='remote'&&!s.consent)return 'Requires voluntary agreement'
 if(a.id==='remote'&&s.remote)return 'Installed'
 if(a.id==='consent'&&s.consent)return 'Agreement in place'
 if(g.plan.filter(p=>p.state===s.id).length>=2)return 'Two operations already planned here'
 return shortage(remaining(g),actionCost(s,a,g))
}
function toggleAction(g,state,id){
 const s=g.states[state],a=actionBy(id)
 if(queued(g,s,id))g.plan=g.plan.filter(p=>p.state!==state||p.id!==id)
 else if(!restriction(g,s,a))g.plan.push({id,state})
}
function selectChoice(g,i,j){
 const b=g.briefs[i]
 if(b.choice===j)b.choice=null
 else if(!shortage(remaining(g,b.id),b.options[j].cost))b.choice=j
}
function toggleProject(g,id){
 const p=projectBy(id)
 if(g.build.includes(id))g.build=g.build.filter(x=>x!==id)
 else if(!g.investments[id]&&!shortage(remaining(g),projectCost(g,p))&&g.t+p.delay<16)g.build.push(id)
}
function assignIssue(g,s,track,title,age=0){
 const serious=!g.clear&&random(g)<(g.mode===2?0.3:0.16)
 const truth=serious?'Substantive concern':pick(g,['Administrative error','Innocent explanation','Obsolete information','Reporting delay'])
 const id=g.cases.length,signal=random(g)+(serious?0.32:0)
 const lead=signal>.83?'The first review finds an inconsistency that still lacks an explanation.':signal>.48?'The first review is inconclusive. The team cannot distinguish a reporting problem from a substantive one.':'The first review suggests a routine explanation, but corroboration is still needed.'
 g.cases.push({state:s.id,t:g.t,title,truth,serious,track,id,lead})
 s.issue={id,track,title,age,sources:[]}
}
function startGame(mode=0,seed=Math.floor(Math.random()*4294967296)){
 const g={seed,mode,phase:'plan',t:0,board:mode===2?55:78,integrity:96,spent:0,budget:mode===1?195:210,protected:154,reports:[],briefs:[],cases:[],plan:[],build:[],investments:{},annual:[],disrupt:0,extra:0,
 states:profiles.map(p=>({...p,ap:['AP','BC'].includes(p.treaty),evaluated:p.treaty==='BC',consent:p.treaty==='BC'||p.id===0,remote:p.id===9,coop:p.coop-(mode===4?18:0),apSteps:0,history:[],added:0}))}
 g.clear=random(g)<.14
 assignIssue(g,g.states[7],'c','Historical records in Hespera',1)
 beginQuarter(g)
 return g
}
const schedule=[
 ['intel','burden','accounts'],['cooperation','imagery','capacity'],['files','board','budget'],['science','press','burden'],
 ['change','intel','cooperation'],['board','accounts','capacity'],['imagery','press','budget'],['files','burden','board'],
 ['intel','change','capacity'],['science','cooperation','budget'],['press','imagery','burden'],['accounts','board','files'],
 ['change','intel','budget'],['science','burden','cooperation'],['press','files','capacity'],['imagery','board','accounts']
]
const follow=(g,s)=>s.follow!=null&&year(s.follow)===year(g.t)
function beginQuarter(g){
 g.phase='plan';g.plan=[];g.build=[];g.briefs=[];g.changes=[]
 const used=[]
 let types=[...schedule[g.t]]
 if(g.t>0){
  if(g.mode===2&&!types.includes('intel')&&g.t%2===1)types[0]='intel'
  if(g.mode===3&&!types.includes('change')&&g.t%2===0)types[0]='change'
  if(g.states.some(s=>s.burden>=69)&&!types.includes('burden'))types[2]='burden'
  if(types.includes('burden'))types=['burden',...types.filter(x=>x!=='burden')]
 }
 for(let [i,type] of types.entries()){
  const states=g.states.filter(s=>!used.includes(s.id))
  let s
  if(g.t===0)s=g.states[[6,9,5][i]]
  else if(type==='burden')s=states.sort((a,b)=>b.burden-a.burden)[0]
  else if(['accounts','science','intel','files','imagery','change'].includes(type)){
   s=pick(g,states.filter(s=>!s.issue&&!s.finding&&!follow(g,s)&&(!['accounts','science','files','change'].includes(type)||s.facilities)))
   if(!s){type=['cooperation','board','press','capacity'].find(v=>!types.includes(v)&&!g.briefs.some(b=>b.type===v));s=pick(g,states)}
  }else if(type==='cooperation')s=states.sort((a,b)=>a.coop-b.coop)[0]
  else s=pick(g,states)
  used.push(s.id)
  const n=g.reports.flatMap(r=>r.briefs).filter(b=>b.type===type).length
  const b=makeBrief(type,s,n,g.t)
  g.briefs.push(b)
  if(b.track){
   assignIssue(g,s,b.track,b.title)
   if(g.t>0)s[b.track]=clamp(s[b.track]-14)
  }
  if(type==='burden'&&g.t>0)s.burden=Math.max(61,s.burden)
  if(type==='change'){
   s.facilities++;s.added++;s.evaluated=false
   g.extra+=(g.mode===3?3:1)-(active(g,'design')?1:0)
   if(active(g,'design'))s.f=clamp(s.f+7)
  }
 }
 if(g.disrupt)g.changes.push('Temporary reduction in '+units[g.disrupt].toLowerCase()+'.')
 for(const p of projects)if(g.investments[p.id]?.ready===g.t)g.changes.push(p.name+' is now operational.')
}
function board(g,n){g.board=clamp(g.board+n)}
function note(g,r,s,text,tone='normal'){
 r.notes.push({state:s?.id,text,tone})
 if(s)s.history.unshift({t:g.t,text,tone})
}
function apply(g,s,a){
 for(const k of ['c','f','burden','coop'])if(a[k])s[k]=clamp(s[k]+a[k])
 if(a.board)board(g,a.board)
 if(a.integrity)g.integrity=clamp(g.integrity+a.integrity)
 if(a.fund)g.budget+=a.fund
}
function evidence(g,s,a,r){
 if(!helps(s,a))return
 const q=s.issue,c=g.cases[q.id]
 q.sources.push(a.source)
 if(q.sources.length===1){q.lead=c.lead;return}
 c.reviewed=g.t;s.issue=null
 if(c.serious){
  s.finding=c.id+1
  s[q.track]=Math.min(40,s[q.track])
  note(g,r,s,'Two independent sources substantiate a concern. Withhold assurance and prepare a report to the Board.','priority')
 }else{
  s[q.track]=clamp(s[q.track]+12);board(g,1)
  note(g,r,s,c.truth+'. Two sources resolve the question. The state team closes “'+q.title+'”.','good')
 }
}
function sample(g,s,r,id){
 apply(g,s,{c:10,f:7})
 note(g,r,s,'Laboratory results received. Correctness +10, completeness +7.')
 if(id===s.issue?.id)evidence(g,s,{source:'sample'},r)
 s.pending=null
}
const effects=a=>[a.c&&'Correctness '+signed(a.c),a.f&&'Completeness '+signed(a.f),a.coop&&'Cooperation '+signed(a.coop),a.burden&&'Burden '+signed(a.burden)].filter(Boolean).join(' · ')
function resolveAction(g,s,a,r){
 apply(g,s,a)
 let text=a.name+'. '+effects(a)
 if(a.id==='sample'){
  if(active(g,'lab'))sample(g,s,r,s.issue?.id)
  else {s.pending={id:s.issue?.id??null,t:g.t};note(g,r,s,'Samples collected. Results due in '+time(g.t+1)+'.')}
  return
 }
 if(a.id==='state')s.evaluated=true
 if(a.id==='remote')s.remote=true
 if(a.id==='consent'){
  s.consent=s.coop>=60
  text=s.consent?'The state agreed to voluntary monitoring. Equipment can now be installed.':'Voluntary arrangement declined. Further dialogue may help. No violation is inferred.'
 }
 if(a.id==='ap'){
  if(s.coop>=70)s.apSteps++
  if(s.apSteps>=2){s.ap=true;s.evaluated=false}
  text=s.ap?'The state ratified the AP. The broader conclusion still requires evaluation.':s.apSteps&&s.coop>=70?'AP negotiations advanced. One more round of support is needed.':'Dialogue continues. Cooperation is still below 70.'
 }
 if(a.id==='consult'){
  if(!s.issue)text='Technical findings resolved the question before further access was needed.'
  else if(s.coop>=50){s.issue.arranged=true;text='Consultations secured agreement to a special inspection next quarter, if the question persists.'}
  else {board(g,-1);text='Consultations have yet to produce agreement. Continue dialogue and review available information. Board confidence −1.'}
 }
 if(a.id==='report'){
  g.cases[s.finding-1].reported=g.t;s.finding=null;s.c=Math.max(60,s.c);s.f=Math.max(55,s.f)
  s.follow=g.t;s.evaluated=false;board(g,4)
  text='The Board received the report and requested corrective action. A fresh evaluation is required. Report limitations this year.'
 }
 note(g,r,s,text);evidence(g,s,a,r)
}
function advance(g){
 if(g.phase!=='plan'||g.briefs.some(b=>b.choice==null)||remaining(g).some(x=>x<0))return false
 const pool=remaining(g),used=capacity(g).map((n,i)=>n-pool[i])
 const r={t:g.t,notes:[],briefs:g.briefs,plan:planItems(g),cost:used[0],before:g.board,used}
 g.spent+=r.cost;g.disrupt=0
 for(const b of g.briefs){
  const opt=b.options[b.choice],s=g.states[b.state]
  apply(g,s,opt)
  if(opt.disrupt)g.disrupt=b.disruption
  note(g,r,s,b.title+' — '+opt.title+'.')
  if(s)evidence(g,s,opt,r)
 }
 for(const s of g.states)if(s.pending)sample(g,s,r,s.pending.id)
 for(const p of g.plan)resolveAction(g,g.states[p.state],actionBy(p.id),r)
 for(const id of g.build){
  const p=projectBy(id);g.investments[id]={ready:g.t+p.delay}
  note(g,r,null,p.name+' approved. Ready in '+time(g.t+p.delay)+'.')
 }
 for(const s of g.states){
  if(s.issue){
   if(s.issue.lead&&!s.issue.seen){note(g,r,s,sourceNames[s.issue.sources[0]]+' added. '+s.issue.lead,'review');s.issue.seen=true}
   s.issue.age++
   if(s.issue.age>=3){board(g,-2);note(g,r,s,'The question has been open for '+s.issue.age+' quarters. Board confidence −2.','priority')}
  }
  if(s.finding&&g.cases[s.finding-1].reviewed<g.t){board(g,-5);note(g,r,s,'A substantiated concern still awaits a Board report. Confidence −5.','priority')}
  if(s.burden>=75){s.coop=clamp(s.coop-9);board(g,-1);note(g,r,s,'Operators protest the workload. Cooperation −9 and Board confidence −1.','review')}
  s.burden=clamp(s.burden-(s.remote?11:6))
  s.c=clamp(s.c-(s.remote?0:2)-(s.coop<45?2:0))
  s.f=clamp(s.f-2-(s.issue?.track==='f'?1:0))
  if(!s.ap)s.f=Math.min(70,s.f)
  if(follow(g,s))s.c=Math.min(59,s.c)
 }
 if(g.t%4===1){
  const s=pick(g,g.states.filter(s=>s.facilities&&!s.issue&&!s.finding&&!follow(g,s)&&!g.plan.some(p=>p.state===s.id)))
  if(s){
   const track=pick(g,['c','f'])
   assignIssue(g,s,track,track==='c'?'Routine accountancy query':'New declaration question')
   s[track]=clamp(s[track]-9)
   note(g,r,s,track==='c'?'Routine verification raises a question about a corrected inventory. Review the accounts independently.':'A routine review raises a question about the scope of declared activity. The evaluation team needs independent information.','review')
  }
 }
 if(active(g,'quality'))board(g,2)
 r.board=g.board;g.reports.push(r);g.plan=[];g.briefs=[];g.build=[]
 if(g.t%4===3){g.phase='annual';g.draft=g.states.map(recommendation);g.funding=0}
 else {g.t++;beginQuarter(g)}
 return true
}
function fundingOptions(g){
 const base=g.mode===1?195-4*Math.floor((g.t+1)/4):210,yes=g.board>=65&&g.integrity>=75
 return [
  ['Maintain the programme',base,'Keep current priorities. Board confidence +2.'],
  ['Request an increase',base+(yes?8:-2),yes?'Governors back your case for extra capacity. Confidence −3.':'The bid lacks support. Negotiations would reduce the allocation. Confidence −4.'],
  ['Accept earmarked funding',base+12,'A donor seeks influence over priorities. Integrity −12.']]
}
function fileAnnual(g){
 if(g.phase!=='annual'||g.draft.some((v,i)=>!Object.hasOwn(conclusions,v)||(v==='all'&&!g.states[i].ap)))return
 const opt=fundingOptions(g)[g.funding]
 const rows=g.states.map((s,i)=>{
  const rec=recommendation(s),choice=g.draft[i],incident=s.issue?g.cases[s.issue.id]:null
  const actual=s.finding||follow(g,s)||incident?.serious&&incident.track==='c'?'hold':incident?.serious&&choice==='all'?'declared':rec
  const unsupported=choice==='all'&&rec!=='all'||choice==='declared'&&rec==='hold'
  const falseAssurance=choice!=='hold'&&actual==='hold'||choice==='all'&&actual!=='all'
  return {id:s.id,rec,choice,actual,unsupported,falseAssurance,serious:Boolean(s.finding||incident?.serious||follow(g,s)),c:s.c,f:s.f,open:s.issue?.title,follow:follow(g,s),finding:!!s.finding,ap:s.ap}
 })
 const unjust=rows.filter(r=>r.unsupported).length,narrower=rows.filter(r=>r.choice!==r.rec&&!r.unsupported).length
 for(const row of rows.filter(r=>r.choice==='hold'&&r.finding)){
  const s=g.states[row.id]
  g.cases[s.finding-1].reported=g.t;s.finding=null;s.evaluated=false
  s.history.unshift({t:g.t,text:'Concern submitted to the Board with the annual report. Corrective action requested.'})
 }
 board(g,4-6*unjust-narrower);g.integrity=clamp(g.integrity-unjust*5)
 const reach=new Set(g.reports.slice(-4).flatMap(r=>r.plan.filter(p=>p.kind==='action')).map(p=>p.state)).size
 const y={reach,year:year(g.t),rows,budget:g.budget,protected:g.protected,spent:g.spent,board:g.board,integrity:g.integrity,cooperation:mean(g.states.map(s=>s.coop))}
 g.annual.push(y)
 if(g.t===15){g.phase='end';return}
 y.funding=opt[0]
 if(g.funding===2)g.integrity=clamp(g.integrity-12)
 else board(g,g.funding===0?2:opt[1]>fundingOptions(g)[0][1]?-3:-4)
 g.budget=opt[1];g.protected=154+g.extra;g.spent=0;g.t++;beginQuarter(g)
}
const mean=arr=>Math.round(arr.reduce((a,b)=>a+b,0)/(arr.length||1))
function score(g){
 const rows=g.annual.flatMap(y=>y.rows),falseAssurance=rows.filter(r=>r.falseAssurance).length
 const scores=[
  ['Sound conclusions',30,mean(rows.map(r=>r.falseAssurance?0:r.actual===r.choice?100:50))],
  ['Timely resolution',20,mean(g.cases.map(c=>c.reviewed==null?0:c.serious&&c.reported==null?25:clamp(100-20*Math.max(0,(c.reported??c.reviewed)-c.t-1))))],
  ['Verification coverage',15,mean(rows.map(r=>clamp(Math.min(100,r.c*1.3)-(r.ap?Math.max(0,72-r.f):0))))],
  ['Resource stewardship',10,mean(g.annual.map(y=>clamp(45+7*y.reach-3*y.rows.filter(r=>r.c<60).length)))],
  ['Board confidence',10,g.board],['State cooperation',5,mean(g.annual.map(y=>y.cooperation))],
  ['Technical capability',5,clamp(40+Object.keys(g.investments).length*15)],['Institutional integrity',5,g.integrity]]
 const severe=rows.some(r=>r.falseAssurance&&r.serious)||g.integrity<40
 const total=Math.min(severe?59:100,Math.round(scores.reduce((a,[,w,n])=>a+w*n/100,0)))
 return {total,scores,falseAssurance,severe}
}


const $=id=>document.getElementById(id)
const {cos,sin,max,min,round,sqrt,atan2,asin}=Math,rad=Math.PI/180,W=4096,H=2048
let texture,lon=27,lat=24,zoom=1,drag=null,timer,frame
const area=$('map'),earth=$('earth'),ctx=earth.getContext('2d')
function stars(){
 const c=$('space'),w=c.width=innerWidth,h=c.height=innerHeight,x=c.getContext('2d')
 let seed=11
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
 for(let i=0;i<w*h/620;i++){
  const size=rand()**7*1.1+.3
  x.fillStyle='rgba(192,216,255,'+(rand()*.55+.09)+')'
  x.fillRect(rand()*w,rand()*h,size,size)
 }
}
async function buildTexture(){
 const [d,n,c]=await Promise.all(earthImages.map(async src=>{const img=new Image();img.src=src;await img.decode();return img}))
 const can=document.createElement('canvas');can.width=W;can.height=H
 const cx=can.getContext('2d',{willReadFrequently:true})
 function channels(img){cx.clearRect(0,0,W,H);cx.drawImage(img,0,0,W,H);return cx.getImageData(0,0,W,H)}
 const out=channels(n),a=out.data,b=channels(d).data,cl=channels(c).data
 for(let j=0;j<a.length;j+=4){
  const light=max(0,a[j]-a[j+2]*.41-1),water=b[j+2]>b[j+1]*1.22&&b[j+2]>b[j]*1.45
  const topo=water?b[j+2]*.24:(b[j+1]+b[j])*.115+21,mist=cl[j+3]*.065
  a[j]=3+topo*.43+light*2.55+mist
  a[j+1]=12+topo*.93+light*1.65+mist*1.2
  a[j+2]=27+topo*1.28+light*.59+mist*1.55
 }
 cx.putImageData(out,0,0)
 cx.strokeStyle='rgba(152,209,245,.48)';cx.lineWidth=1.55;cx.beginPath()
 const {scale,translate}=world.transform
 for(const arc of world.arcs){
  let x=0,y=0,prev=null
  for(const [dx,dy] of arc){
   x+=dx;y+=dy
   const i=(x*scale[0]+translate[0]+180)*W/360,j=(90-y*scale[1]-translate[1])*H/180
   if(prev===null||Math.abs(i-prev)>W/2)cx.moveTo(i,j)
   else cx.lineTo(i,j)
   prev=i
  }
 }
 cx.stroke();texture=cx.getImageData(0,0,W,H).data;can.width=0
 paint()
}
function viewPoint(lng,lt){
 const x=(lng-lon)*rad,y=lt*rad,a=lat*rad
 return [cos(y)*sin(x),-sin(y)*cos(a)+cos(y)*cos(x)*sin(a),sin(y)*sin(a)+cos(y)*cos(x)*cos(a)]
}
function paint(fast=false){
 if(!area.clientWidth)return
 const size=area.clientWidth*zoom
 earth.style.transform=`translate(-50%,-50%) scale(${zoom})`
 const placed=[]
 for(const [s,x,y,z] of profiles.map(s=>[s,...viewPoint(s.lon,s.lat)]).sort((a,b)=>b[3]-a[3])){
  const p=$('p'+s.id)
  p.hidden=z<.15
  if(p.hidden)continue
  const X=round(x*size/2),Y=round(y*size/2)
  p.style.transform='translate('+X+'px,'+Y+'px)'
  p.className='spot l'+priority(g.states[s.id])
  p.title=s.name+' · '+statusNames[priority(g.states[s.id])]+' · '+s.sector
  const above=placed.some(([dx,dy])=>Math.abs(dx-X)<70&&Math.abs(dy-Y)<28)
  p.lastElementChild.style.top=above?'-15px':'28px'
  placed.push([X,Y])
 }
 if(!texture)return
 const d=fast?min(480,round(size)):min(1800,round(size*max(1.65,devicePixelRatio)))
 if(earth.width!==d)earth.width=earth.height=d
 const pixels=ctx.createImageData(d,d),data=pixels.data,ct=cos(lat*rad),st=sin(lat*rad),u0=round(W*(.5+lon/360)),px=W/(2*Math.PI)
 for(let j=0;j<d;j++){
  const y=1-(j+.5)*2/d,y0=y*ct,y1=y*st,start=max(0,round((1-sqrt(1-y*y))*d/2))
  for(let i=start;i<d-start;i++){
   const x=(i+.5)*2/d-1,z=sqrt(max(0,1-y*y-x*x))
   const v=min(H-1,max(0,(H/2-px*asin(y0+z*st))|0)),u=(u0+round(px*atan2(x,z*ct-y1)))&(W-1)
   const t=(v*W+u)*4,o=(j*d+i)*4,ring=1-z,r2=ring*ring,sun=max(0,.5+y*.58-x*.31)
   const air=(r2*40+ring*18+r2*r2*r2*100)*(.25+sun),light=.61+.54*sun+.24*z
   data[o]=texture[t]*light+air*.43;data[o+1]=texture[t+1]*light+air*.85;data[o+2]=texture[t+2]*light+air;data[o+3]=255
  }
 }
 ctx.putImageData(pixels,0,0);ctx.beginPath()
 function path(fn,start,end){
  let visible=false
  for(let k=start;k<=end;k+=2){
   const [x,y,z]=viewPoint(...fn(k))
   if(z>0)ctx[visible?'lineTo':'moveTo']((1+x)*d/2,(1+y)*d/2)
   visible=z>0
  }
 }
 for(let i=0;i<360;i+=15)path(k=>[i,k],-90,90)
 for(let j=-75;j<=75;j+=15)path(k=>[k,j],-180,180)
 ctx.lineWidth=d/1250;ctx.strokeStyle='rgba(159,209,255,.19)';ctx.stroke()
}
function repaint(){
 if(frame)return
 frame=requestAnimationFrame(()=>{frame=null;paint(true);clearTimeout(timer);timer=setTimeout(()=>paint(),135)})
}
function rotate(dir){
 if(dir==='home'){lon=27;lat=24;zoom=1}
 if(dir==='left')lon-=16
 if(dir==='right')lon+=16
 if(dir==='up')lat=min(80,lat+12)
 if(dir==='down')lat=max(-80,lat-12)
 if(dir==='+')zoom=min(2,zoom+.2)
 if(dir==='-')zoom=max(.65,zoom-.2)
 paint()
}
function setupGlobe(){
 stars();addEventListener('resize',stars)
 $('pins').innerHTML=profiles.map(s=>`<button id="p${s.id}" data-a="state:${s.id}" aria-label="${s.name}"><i></i><span>${s.name}</span></button>`).join('')
 area.onpointerdown=e=>{if(e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,lon,lat};area.setPointerCapture(e.pointerId)}
 area.onpointermove=e=>{
  if(!drag)return
  const d=140/(area.clientWidth*zoom)
  lon=drag.lon-(e.clientX-drag.x)*d;lat=max(-80,min(80,drag.lat+(e.clientY-drag.y)*d));repaint()
 }
 area.onlostpointercapture=()=>drag=null
 area.onwheel=e=>{if(innerWidth>950){e.preventDefault();zoom=min(2,max(.65,zoom-e.deltaY*.001));repaint()}}
 area.onkeydown=e=>{
  const dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Home:'home','+':'+','-':'-'}[e.key]
  if(dir){e.preventDefault();rotate(dir)}
 }
 new ResizeObserver(()=>paint()).observe(area)
 paint()
 buildTexture().catch(()=>{$('earth').title='Globe imagery unavailable. Use States for the full list.'})
}


const KEY='safeguards.term.v1'
let g,labels=true,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,persistent=true
try{let data=JSON.parse(localStorage.getItem(KEY));if(data){g=data.game;labels=data.labels;reduce=data.reduce}}catch{persistent=false}
if(!g)g=startGame()
function save(){try{localStorage.setItem(KEY,JSON.stringify({game:g,labels,reduce}))}catch{persistent=false}}
let page=0,chosen=5,filter=-1,order=0,query='',mode=0,stack=[],tab=0
const dialog=$('modal'),pages=['Overview','States','Operations','Briefings','Agency']
const symbols=[
 '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
 '<path d="M5 22V4c5-6 9 4 15-1v11c-6 5-10-5-15 1"/>',
 '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
 '<path d="M2 14 6 4h12l4 10v6H2ZM2 14h6l2 3h4l2-3h6"/>',
 '<path d="M2 8 12 2 22 8H2M5 11v7m5-7v7m4-7v7m5-7v7M2 21h20"/>',
 '<path d="M21 8V5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16V9H5Q2 9 3 7M21 13h-5v4h5"/>',
 '<circle cx="9" cy="7" r="4"/><path d="M2 21v-3q0-4 4-4h6q4 0 4 4v3M16 3q7 4 0 8m2 3q4 0 4 6"/>',
 '<path d="M3 4v17h19M7 16v-4m6 4V8m6 8V5M3 12l8-9 6 6 5-6"/>',
 '<path d="M12 2 2 7v11l10 5 10-5V7ZM2 7l10 5 10-5M12 12v11"/>',
 '<path d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l3 3 5-6"/>',
 '<path d="M5 3h14q2 0 2 2v15H3V3ZM7 1v5M17 1v5M3 10h18"/>',
 '<circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4 3l-1 2m0 3v.2"/>',
 '<circle cx="12" cy="12" r="4"/><path d="M10 2h4l1 3 3 1 3 1 1 4-2 2v2l1 3-3 3-4-1-3 2-4-1-1-3-4-2v-4l2-2-1-4 4-2 2 1Z"/>'
]
const ic=i=>`<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">${symbols[i]}</svg>`
const B=(key,text,cls='',off=false)=>`<button data-a="${key}" class="${cls}" ${off?'disabled':''}>${text}</button>`
const line=(a,b)=>`<div class="line"><span>${a}</span><span>${b}</span></div>`
const bar=(n,c='')=>`<div class="bar ${c}"><i style="width:${clamp(n)}%"></i></div>`
const tag=s=>`<span class="l${priority(s)} tag"><i></i>${statusNames[priority(s)]}</span>`
const tally=()=>g.briefs.filter(b=>b.choice==null).length
const totalSites=()=>g.states.reduce((v,s)=>v+s.facilities,0)
const metric=(n,v,burden=false)=>`<div>${line(n,'<b>'+v+'%</b>')}${bar(v,burden?v>=70?'red':'gray':v>=75?'mint':v<55?'red':'')}</div>`
const metrics=s=>`<div class="metrics">${metric('Correctness',s.c)}${metric('Completeness',s.f)}${metric('Cooperation',s.coop)}${metric('Burden',s.burden,true)}</div>`
const cost=v=>`<small class="price">${v.some(Boolean)?v.map((n,i)=>n?i?n+' '+units[i].toLowerCase():money(n):'').filter(Boolean).join(' · '):'No additional cost'}</small>`
const row=(name,desc,end='')=>`<div class="row"><div><b>${name}</b><p>${desc}</p></div>${end}</div>`
const pending=()=>tally()?`<b class="badge">${tally()}</b>`:''
const sites=s=>s.sites+(s.added?' · '+s.added+' new projects':'')
function logo(){
 return `<svg viewBox="0 0 60 60" width="46" height="46" fill="none" stroke="var(--gold)" stroke-width="1.75"><g transform="translate(30 27) rotate(-26)"><ellipse rx="21" ry="7.2"/><ellipse rx="21" ry="7.2" transform="rotate(60)"/><ellipse rx="21" ry="7.2" transform="rotate(120)"/><circle r="2.5" fill="var(--gold)"/></g>${[1,-1].map(k=>`<g transform="translate(30 28) scale(${k} 1)" fill="var(--gold)"><path d="M5 28 C-6 22 -30 24 -24 -9" fill="none" stroke-width="1.15"/>${[-12,3,18,33,48,63,78].map((a,i)=>`<g stroke="none" transform="rotate(${-a}) translate(-24 0)"><path d="M0 2Q-6 -2 -4 -8 Q0 -4 0 2"/>${i>0?'<path d="M0 3Q0 -3 5 -6 Q4 -1 0 3"/>':''}</g>`).join('')}</g>`).join('')}</svg>`
}
function art(b,i,banner=false){
 const [type,n,c]=categories[b.type],yes=b.choice!=null&&!banner
 const photo=`<i style="background-position:${n%2*100}% ${Math.floor(n/2)*50}%"></i><small style="color:${yes?'var(--mint)':c}">${yes?'✓ Planned':type}</small>`
 return banner?`<div class="art banner">${photo}</div>`:B('brief:'+i,photo+`<strong>${b.title}<span>›</span></strong>`,'art')
}
function render(){
 save()
 document.body.classList.toggle('reduce',reduce)
 const pool=remaining(g),cap=capacity(g),n=planItems(g).length
 $('top').innerHTML=B('page:0',logo()+'Safeguards','logo')+`<nav>${pages.map((p,i)=>B('page:'+i,ic(i)+p+(i===3?pending():''),page===i?'current':'')).join('')}</nav><div class="tools"><button title="How to play" aria-label="How to play" data-a="help">${ic(11)}</button><button title="Settings and new campaign" aria-label="Settings" data-a="settings">${ic(12)}</button></div>`
 $('turn').innerHTML=B('timeline',ic(10)+time(g.t)+' ⌃','date')+B('timeline',`Turn ${g.t+1} of 16 <span class="segments">${schedule.map((_,i)=>`<i class="${g.t>=i?'on':''}"></i>`).join('')}</span>`,'progress')+'<span class="grow"></span>'+(g.phase==='plan'?B('plan',`${n} action${n!==1?'s':''} planned ⌃`,'planbtn'):'')+B(g.phase==='plan'?'confirm':g.phase,g.phase==='plan'?'Advance quarter　→':g.phase==='annual'?'Review conclusions →':'View debrief →','primary')
 $('overview').hidden=page!==0;$('page').hidden=page===0
 if(page){
  const scroll=$('page').scrollTop
  $('page').innerHTML='<div class="sheet">'+[null,statesPage,opsPage,briefPage,agencyPage][page]()+'</div>'
  if(page===1)$('search').value=query
  $('page').scrollTop=scroll
  return
 }
 $('left').innerHTML=`<div class="intro"><div class="eyebrow">—　IAEA Director General</div><h1>Global overview</h1>${B('page:1','12 states　·　'+totalSites()+' facilities')}</div>
 <div class="resources">${B('resources','Resources <i></i> ⓘ','section')}
 ${[0,1,2,3,4].map(i=>B(i===4?'page:4':'resources',ic(5+i)+`<div>${line(i===4?'Board confidence':units[i],`<b>${i===4?g.board+'%':i?pool[i]:money(pool[i])}</b>`)}${bar(i===4?g.board:pool[i]*100/(i?cap[i]+[0,60,30,4][i]:g.budget),i===4?'mint':'')}</div>`,i===4?'resource board':'resource')).join('')}</div>
 <div class="legend"><div class="section">State status <i></i></div>${statusNames.map((x,i)=>B('filter:'+i,`<i></i>${x}<b>${g.states.filter(s=>priority(s)===i).length}</b>`,'l'+i)).join('')}</div>`
 $('pins').classList.toggle('hiddenNames',!labels)
 $('maptools').innerHTML=`<button data-a="rotate:-" aria-label="Zoom out">−</button><button data-a="rotate:+" aria-label="Zoom in">+</button><button data-a="rotate:home" aria-label="Reset globe" title="Reset globe">${ic(2)}</button><button data-a="labels" aria-label="Toggle state names" title="Toggle state names">${labels?'◉':'○'}</button>`
 $('inbox').innerHTML=g.phase==='plan'?`<div class="line"><h2>Briefings ${pending()}</h2>${B('page:3','View all ↗','link')}</div>`+g.briefs.map((b,i)=>art(b,i)).join(''):B(g.phase,g.phase==='annual'?'Review annual conclusions →':'Independent evaluation →','minor')
 if($('p0'))paint()
}
const head=(title,desc,end='')=>`<div class="heading"><div><div class="eyebrow">${time(g.t)} · ${pages[page]}</div><h1>${title}</h1><p>${desc}</p></div>${end}</div>`
const opt=(v,title,selected,disabled=false)=>`<option value="${v}" ${selected?'selected':''} ${disabled?'disabled':''}>${title}</option>`
function stateList(){
 const orderings=[(a,b)=>a.name.localeCompare(b.name),(a,b)=>priority(b)-priority(a),(a,b)=>a.c-b.c,(a,b)=>a.f-b.f,(a,b)=>b.burden-a.burden]
 return g.states.filter(s=>(filter<0||filter===priority(s))&&(s.name+' '+s.sector).toLowerCase().includes(query.toLowerCase())).sort(orderings[order]).map(s=>B('state:'+s.id,`<span><b>${s.name}</b><small>${s.sector}</small></span><span>${treaty(s)}</span>${metric('Correctness',s.c)}${metric('Completeness',s.f)}${metric('Burden',s.burden,true)}${tag(s)}<span>›</span>`,'stateRow')).join('')||'<p>No states match this filter.</p>'
}
function statesPage(){
 return head('States',totalSites()+' facilities across 12 fictional states. Select a state to examine the evidence and plan verification.',B('help','Assessment guide','minor'))+`<div class="toolbar">${['All states',...statusNames].map((v,i)=>B('filter:'+(i-1),v,filter===i-1?'minor selected':'minor')).join('')}<input id="search" aria-label="Search states" placeholder="Find a state"><select id="sort" aria-label="Order states">${['Name A–Z','Priority','Lowest correctness','Lowest completeness','Highest burden'].map((a,i)=>opt(i,a,i===order)).join('')}</select></div><div id="stateList" class="panel">${stateList()}</div><p>The percentages measure the strength of available information. They do not estimate the likelihood of non-compliance.</p>`
}
function available(detail=false){
 const pool=remaining(g),base=capacity(g)
 return '<h3>Available resources</h3>'+pool.map((v,i)=>line(units[i],`<b>${(i?v:money(v))+(detail?' / '+(i?base[i]:money(base[i])):'')}</b>`)).join('')+'<p>Staff and equipment refresh each quarter. Funds last through Q4.</p>'
}
function linesFor(s){
 if(!s.issue)return []
 const lines=planItems(g).filter(p=>p.state===s.id&&helps(s,p)&&(p.id!=='sample'||active(g,'lab'))).map(p=>p.source)
 if(s.pending?.id===s.issue.id)lines.push('sample')
 return [...new Set([...s.issue.sources,...lines])]
}
function issue(s){
 const q=s.issue
 if(s.finding)return '<div class="callout l2">Substantiated concern<p>Report to the Board or report limitations at year end. Delays reduce Board confidence.</p></div>'
 if(follow(g,s))return '<div class="callout l1">Corrective action requested<p>Report limitations this year. Reassess next year.</p></div>'
 if(!q)return `<div class="callout l0">No outstanding question<p>${s.burden>=65?'Operators report a high workload. Coordinate visits.':s.c<68?'Strengthen evidence supporting declared material.':!s.ap?'Broader assurance requires an AP and sufficient evaluation.':!s.evaluated?'A state-level evaluation is needed for a broader conclusion.':s.f<78?'Completeness needs further work for broader assurance.':'Maintain current evidence through annual review.'}</p></div>`
 const sources=linesFor(s)
 return `<div class="callout l${priority(s)}"><b>${q.title}</b><p>${q.track==='c'?'Correctness':'Completeness'} · ${q.age?'Open for '+q.age+' quarters':'Opened this quarter'}</p><p>${q.lead||''}</p>${sources.map(v=>`<small>${sourceNames[v]} · ${q.sources.includes(v)?'on file':'planned'}</small>`).join('')}<p>${sources.length>=2?'Two sources ready for assessment this quarter.':sources.length===1?'Add a different source to complete the review.':'Two independent sources needed.'}</p></div>`
}
function actionList(s){
 if(g.phase!=='plan')return '<p>Planning is closed during the annual review.</p>'
 const list=actions.filter(a=>!(a.id==='ap'&&s.ap||a.id==='consent'&&s.consent||a.id==='remote'&&s.remote||a.id==='report'&&!s.finding||a.id==='specialVisit'&&!s.issue?.arranged||a.id==='consult'&&(!s.issue||s.issue.age<2||s.issue.arranged)))
 const rank=a=>a.special?0:(a.site&&!s.facilities||a.ap&&!s.ap||a.issue&&!s.issue)?4:helps(s,a)?1:2
 return line('<h3>Verification activities</h3>',g.plan.filter(a=>a.state===s.id).length+' / 2 planned')+list.sort((a,b)=>rank(a)-rank(b)).map(a=>{
  const selected=queued(g,s,a.id),reason=selected?'':restriction(g,s,a),fresh=!reason&&helps(s,a)&&!linesFor(s).includes(a.source)
  const desc=a.id==='sample'&&active(g,'lab')?'Collect samples during authorized access. Results available this quarter.':a.id==='ap'&&s.apSteps?'One successful round of talks remains. Cooperation must reach 70.':a.description
  return B('action:'+s.id+':'+a.id,`<div><b>${a.name}</b> ${a.source?`<span class="${fresh?'success':'muted'}">${fresh?'+ ':''}${sourceNames[a.source]}</span>`:''}<p>${desc}</p><small>${effects(a)}</small>${reason?'<small class="warn">'+reason+'</small>':cost(actionCost(s,a,g))}</div><b>${selected?'✓':reason?'':'＋'}</b>`,'option '+(selected?'selected':''),!!reason)
 }).join('')
}
function opsPage(){
 const s=g.states[chosen]
 return head('Verification plan','Up to two extra operations per state. Workloads scale with declared programmes. Routine work is funded.',B('plan','Review plan','minor'))+`<div class="ops">
 <div class="panel picker"><h3>States</h3>${[...g.states].sort((a,b)=>priority(b)-priority(a)).map(k=>B('pick:'+k.id,k.name+' '+(g.plan.filter(p=>p.state===k.id).length||'')+'<i></i>','l'+priority(k)+(s.id===k.id?' selected':''))).join('')}</div>
 <select id="pick" aria-label="Choose state">${g.states.map(k=>opt(k.id,k.name+' · '+statusNames[priority(k)],k.id===s.id)).join('')}</select>
 <div class="panel">${line('<h2>'+s.name+'</h2>',B('state:'+s.id,'View dossier ↗','link'))}<p>${treaty(s)} · ${sites(s)}</p>${metrics(s)}${issue(s)}${actionList(s)}</div>
 <div class="panel pool">${available()}${B('resources','Full allocation →','link')}</div></div>`
}
function timeline(){
 return [...g.reports].reverse().map(r=>(r.t%4===3&&g.annual[year(r.t)-2032]?B('year:'+year(r.t),year(r.t)+' annual conclusions →','option'):'')+B('report:'+r.t,time(r.t)+' · '+r.plan.length+' actions · '+money(r.cost)+' →','option')).join('')||'<p>Quarterly reports will appear here.</p>'
}
function briefPage(){
 return head('Briefings','Choose a response to each dispatch. You can change decisions before advancing.')+`<div class="cards">${g.briefs.map((b,i)=>`<div class="panel">${art(b,i)}<p>${b.body}</p>${b.choice!=null?'<p class="success">✓ '+b.options[b.choice].title+'</p>':''}${B('brief:'+i,b.choice==null?'Review briefing →':'Change response →','link')}</div>`).join('')}</div><h3>Archive</h3>${timeline()}`
}
function agencyPage(){
 return head('Agency','Invest in lasting capacity. Approved projects use this year’s funds and take time to deliver.',B('resources','Full allocation','minor'))+`<div class="agency"><div class="panel"><h3>Agency standing</h3>${metric('Board confidence',g.board)}${metric('Institutional integrity',g.integrity)}<p>Board support and integrity determine whether an increase in funding is viable at year end.</p>${available()}</div><div class="projects">${projects.map(p=>{
 const ready=g.investments[p.id]?.ready,sel=g.build.includes(p.id),cost=projectCost(g,p)
 const reason=ready!=null?(ready<=g.t?'Operational':'Ready '+time(ready)):sel?'':g.t+p.delay>=16?'Beyond this term':shortage(remaining(g),cost)
 return `<div class="panel"><small>${p.delay} quarter${p.delay>1?'s':''}</small><h3>${p.name}</h3><p>${p.description}</p>${line(money(cost[0]),B('invest:'+p.id,reason||(sel?'✓ Planned':'Invest ＋'),'minor '+(sel?'selected':''),!!reason))}</div>`
 }).join('')}</div></div>`
}


const done=()=>B('back','Done ✓','primary')
const shell=(title,sub,body,buttons=done(),cls='')=>`<section class="${cls}"><header>${stack.length>1?B('back','←'):''}<div class="grow"><div class="eyebrow">${sub}</div><h2 id="modalTitle">${title}</h2></div><button data-a="close" aria-label="Close">✕</button></header><div id="scroll">${body}</div><footer>${buttons}</footer></section>`
function dossier(s){
 const buttons=['Assessment','Operations','History'].map((x,i)=>B('tab:'+i,x,tab===i?'minor selected':'minor')).join('')
 const assessment=`<h3>Declared programme</h3><p>${sites(s)}</p><p>${treaty(s)} · ${s.ap?'Additional Protocol in force':s.treaty==='SQP'?'Modified protocol':'No AP'}</p><p>At the start of your term · ${s.text}</p>${metrics(s)}${issue(s)}${g.briefs.map((b,i)=>b.state===s.id?B('brief:'+i,b.title+' →','option'):'').join('')}${s.pending?'<p>Sample results expected in '+time(s.pending.t+1)+'</p>':''}<h3>Safeguards approach</h3>${line('Remote monitoring',s.remote?'Installed':s.consent?'Consent secured':'No agreement')}${line('State-level evaluation',s.evaluated?'On file':'Required')}<p>Staff advice · ${conclusions[recommendation(s)]}</p>`
 const hist=g.annual.map(y=>row(y.year+' · '+conclusions[y.rows[s.id].choice],'Staff advice · '+conclusions[y.rows[s.id].rec])).join('')+s.history.map(n=>row(time(n.t),n.text)).join('')
 return shell(s.name,'State dossier',line(tag(s),B('locate:'+s.id,'Locate on globe ↗','link'))+'<div class="toolbar">'+buttons+'</div>'+(tab===0?assessment:tab===1?issue(s)+actionList(s):hist||'<p>Results appear after your first quarter.</p>'),tab===1?B('resources',money(remaining(g)[0])+' · See resources','link')+done():g.phase==='plan'?B('tab:1','Plan operations →','primary'):done())
}
function briefing(i){
 const b=g.briefs[i],s=g.states[b.state],pool=remaining(g,b.id),next=g.briefs.findIndex((v,j)=>v.choice==null&&i!==j)
 return shell(b.title,categories[b.type][0]+' · '+time(g.t),`<div class="dispatch"><div>${art(b,i,true)}<p>${b.body}</p>${s?B('state:'+s.id,s.name+' · '+treaty(s)+' ↗','link'):''}${b.track?'<p>Pair two different sources to resolve this question. You can add the second in Operations.</p>':''}</div><div><h3>Your response</h3>${b.options.map((o,j)=>{
  const reason=shortage(pool,o.cost)
  return B('choose:'+i+':'+j,`<div><b>${b.choice===j?'✓ ':''}${o.title}</b><p>${o.detail}${o.disrupt?' Affected resource · '+units[b.disruption]+'.':''}</p>${reason?'<small class="warn">'+reason+'</small>':cost(o.cost)}</div>`,'option '+(b.choice===j?'selected':''),!!reason)
 }).join('')}</div></div>`,(s?B('assign:'+s.id,'Plan operations','link'):B('resources','Resources','link'))+B(next<0?'back':'next:'+next,next<0?'Done ✓':'Next briefing →','primary',b.choice==null),'wide')
}
function resources(){
 return shell('Resource allocation',time(g.t),'<h3>Annual funding</h3>'+line('Total programme',money(g.budget))+line('Protected routine programme',money(g.protected))+line('Additional spending',money(g.spent))+line('Current plan',money(capacity(g)[0]-remaining(g)[0]))+'<p>Unused funds expire at year end. The overview bars include 60 inspector days, 30 analyst days and 4 kits reserved for routine work.</p>'+available(true)+`<p>${g.changes.join(' ')}</p>`)
}
function planView(confirm){
 const items=planItems(g),pool=remaining(g),wait=g.states.filter(s=>s.finding?!queued(g,s,'report'):s.issue&&linesFor(s).length<2)
 const review='brief:'+g.briefs.findIndex(b=>b.choice==null)
 return shell(confirm?'Quarter review':'Action plan',time(g.t)+' · Turn '+(g.t+1)+' of 16',
 (tally()?`<div class="callout l1">${tally()} awaiting a response<p>Respond to each dispatch to advance. You can defer a question without allocating resources.</p></div>`:'')+line('Planned cost',money(capacity(g)[0]-pool[0]))+line('Funds left for '+year(g.t),money(pool[0]))+line('<h3>Actions ('+items.length+')</h3>',B('resources','See resources →','link'))+
 items.map(a=>row(a.title,(a.note||g.states[a.state]?.name||'Agency investment')+cost(a.cost),a.kind==='brief'?B('brief:'+g.briefs.findIndex(b=>b.id===a.id),'Edit','link'):B(a.kind==='action'?'action:'+a.state+':'+a.id:'invest:'+a.id,'Remove','link'))).join('')+
 (wait.length?`<div class="callout l1">Further work needed<p>${wait.map(s=>s.name).join(', ')} · Questions or Board reports will carry over. Questions open for three quarters cost Board confidence.</p></div>`:'')+
 (g.t===15&&g.plan.some(p=>p.id==='sample')&&!active(g,'lab')?'<p class="warn">New sample results will arrive after the end of your term.</p>':'')+
 (confirm&&!tally()?'<p>Advancing commits this plan and processes all 12 states. This decision is final.</p>':''),
 B('page:2','Operations','link')+B(tally()?review:confirm?'advance':'confirm',tally()?'Review briefings →':confirm?(g.t%4===3?'Begin annual review →':'Advance to '+time(g.t+1)+' →'):'Review quarter →','primary'))
}
function report(r,live){
 const log=n=>row('<span class="'+n.tone+'">'+(profiles[n.state]?.name||'Agency')+'</span>',n.text)
 return shell('Quarterly report',time(r.t)+' · '+r.plan.length+' actions',line('Additional spending',money(r.cost))+line('Board confidence',r.board+'% ('+signed(r.board-r.before)+')')+(live&&g.phase==='plan'?'<p>'+g.changes.join(' ')+'</p>':'')+'<h3>Findings and follow-up</h3>'+(r.notes.filter(n=>n.tone!=='normal').map(log).join('')||'<p>No new findings this quarter.</p>')+'<h3>Activity log</h3>'+r.notes.filter(n=>n.tone==='normal').map(log).join('')+'<details><summary>Dispatches and resources</summary>'+r.briefs.map(b=>row(b.title,b.body+'<br>'+b.options[b.choice].title)).join('')+cost(r.used)+'</details>',live?B('continue',g.phase==='annual'?'Review conclusions →':'Begin '+time(g.t)+' →','primary'):done())
}
function annual(y){
 const list=y?y.rows:g.states.map((s,i)=>({...s,follow:follow(g,s),choice:g.draft[i],rec:recommendation(s),open:s.issue?.title}))
 const diff=list.filter(s=>s.choice!==s.rec).length
 return shell((y?y.year:year(g.t))+' safeguards conclusions',y?'Annual record':'Annual review · Board of Governors',`<p>${y?'Your submissions to the Board.':'Staff have drafted conclusions for all 12 states. Review the evidence and adjust each statement before submission.'}</p>
 <details><summary>What the three choices mean</summary><p>Declared material · Declared nuclear material remained in peaceful activities.</p><p>Broader conclusion · All nuclear material remained in peaceful activities. Requires an AP, completed evaluation and strong evidence in both assessments.</p><p>Report limitations · Explain why you cannot provide assurance. Substantiated concerns go to the Board. This game option does not itself establish non-compliance.</p></details>`+
 list.map(s=>row(y?profiles[s.id].name:B('state:'+s.id,s.name+' ↗','link'),(s.ap?'CSA + AP':g.states[s.id].treaty==='SQP'?'CSA + SQP':'CSA')+` · Correctness ${s.c} · Completeness ${s.f}`+
 (s.finding||s.follow||s.open?`<small class="warn">${s.finding?'Substantiated concern':s.open||'Corrective action requested'}</small>`:'')+
 (s.rec!==s.choice?'<small class="warn">Staff advice · '+conclusions[s.rec]+'</small>':'')+(y&&g.phase==='end'&&s.falseAssurance?'<small class="warn">Unsupported assurance</small>':''),
 y?conclusions[s.choice]:`<select aria-label="${s.name} conclusion" data-state="${s.id}">${Object.entries(conclusions).map(([v,n])=>opt(v,n,v===s.choice,v==='all'&&!s.ap)).join('')}</select>`)).join('')+
 (!y&&g.t<15?'<h3>Next year’s budget</h3>'+fundingOptions(g).map(([n,b,d],i)=>B('fund:'+i,`<div><b>${n} · ${money(b)}</b><p>${d}</p></div>`,'option '+(g.funding===i?'selected':''))).join(''):'')+
 (y?`<p>Board confidence ${y.board}% · Integrity ${y.integrity}% · ${money(y.spent)} in additional spending</p>`:''),y?done():`<small>${diff?diff+' departures from staff advice':'All staff drafts selected'}</small>`+B('fileCheck','Review submission →','primary'),'wide')
}
function fileCheck(){
 const diff=g.states.filter(s=>g.draft[s.id]!==recommendation(s))
 return shell('Submit the annual report?',year(g.t)+' · Board of Governors',Object.entries(conclusions).map(([v,n])=>line(n,g.draft.filter(c=>c===v).length+' states')).join('')+(diff.length?`<p class="warn">You changed the technical recommendation for ${diff.map(s=>s.name).join(', ')}. Unsupported assurance reduces integrity and confidence.</p>`:'')+`<p>${g.t===15?'This ends your term and reveals the independent evaluation.':'Next year’s budget will be '+money(fundingOptions(g)[g.funding][1])+'.'} Filed reports cannot be changed.</p>`,B('back','Go back','link')+B('file','Submit report →','primary'))
}
const caseText=c=>`${profiles[c.state].name} · ${time(c.t)} · ${c.title} · ${c.truth} · ${c.reported!=null?'Reported '+time(c.reported):c.reviewed==null?'Still unresolved':c.serious?'Substantiated but unreported':'Resolved '+time(c.reviewed)}`
function endView(){
 const r=score(g)
 return shell('Independent evaluation','2032–2035 · End of term',`<h1>${r.total}/100</h1><h2>${r.total>=90?'Distinguished service':r.total>=75?'Mandate fulfilled':r.total>=60?'Mixed record':'Mandate at risk'}</h2><p>You filed 48 assessments. The panel found ${r.falseAssurance} instances of unsupported assurance. Board confidence ended at ${g.board}%.</p>${r.severe?'<p class="warn">Assurance despite a serious concern or a major loss of integrity limited your score to 59.</p>':''}`+r.scores.map(([n,w,v])=>line(n,(w*v/100).toFixed(1)+' / '+w)+bar(v,'mint')).join('')+B('download','Download term report ↓','option')+`<h3>The hidden record</h3><p>Of ${g.cases.length} questions, ${g.cases.filter(c=>c.serious).length} involved substantive concerns.</p>`+g.cases.map(c=>'<p class="'+(c.serious?'warn':'')+'">'+caseText(c)+'</p>').join('')+'<h3>Annual record</h3>'+g.annual.map(y=>B('year:'+y.year,y.year+' · '+y.rows.filter(r=>r.falseAssurance).length+' unsupported →','option')).join(''),B('timeline','Timeline','link')+B('new','New campaign →','primary'))
}
function download(){
 if(g.phase!=='end')return
 const r=score(g)
 const lines=['SAFEGUARDS / DIRECTOR GENERAL','Term report · 2032–2035 · '+modes[g.mode][0],'All countries, outcomes and numerical rules are fictional.','', 'ASSESSMENT · '+r.total+'/100',
 ...r.scores.map(([n,w,v])=>n+'    '+(w*v/100).toFixed(1)+' / '+w),'Unsupported assurances · '+r.falseAssurance,'','ANNUAL CONCLUSIONS',
 ...g.annual.flatMap(y=>['',String(y.year),'Total budget '+money(y.budget)+' · Routine programme '+money(y.protected)+' · Discretionary spending '+money(y.spent),'Board confidence '+y.board+'% · Integrity '+y.integrity+'% · Cooperation '+y.cooperation+'%',...y.rows.map(s=>profiles[s.id].name+'    '+conclusions[s.choice]+'    Staff advice · '+conclusions[s.rec]+(s.falseAssurance?'    Unsupported assurance':'')+'    Correctness '+s.c+' · Completeness '+s.f)]),
 '','HIDDEN RECORD',...g.cases.map(caseText),'','QUARTERLY LOG',...g.reports.flatMap(r=>['',time(r.t)+' · '+money(r.cost)+' allocated · Board confidence '+r.board+'%',...r.notes.map(n=>(profiles[n.state]?.name||'Agency')+'    '+n.text)])]
 const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
 const link=document.createElement('a');link.href=url;link.download='Safeguards-2032-2035.txt';link.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function help(){
 return shell('Director’s handbook','Safeguards · How to play',`<p>You have four years to give the Board defensible assurances about 12 states. Investigate inconsistencies while protecting cooperation, budgets and independence.</p>
 <h3>First quarter</h3><p>1. Respond to all three briefings. For example, reviewing Galdan’s intelligence report adds one source.</p>
 <p>2. Select a marker on the globe, or use States to see all 12 programmes. Drag to rotate. Marker colours show priorities, not guilt.</p>
 <p>3. Add operations that bring a second relevant source. Look for green + labels. An imagery assessment can complement independent analysis in Galdan. Duplicate sources count once.</p>
 <p>4. Spread discretionary funds over four quarters. Staff days and kits refresh each turn. Projects in Agency take time to deliver.</p>
 <p>5. Review the plan, advance the quarter and read findings. After Q4, submit annual conclusions and decide on the next budget. Open the calendar for your archive.</p>
 <h3>Mandate</h3><p>Correctness measures support for what the state declared. Completeness measures how well the Agency can address possible undeclared material or activities. These scores measure evidence strength, not the probability of a violation.</p>
 <p>All states have a Comprehensive Safeguards Agreement (CSA). An Additional Protocol (AP) provides further information and access rights. A modified Small Quantities Protocol (SQP) adjusts certain procedures. Monitoring arrangements require consent. States may decline voluntary measures without violating obligations.</p>
 <p>Report substantiated concerns to the Board. The Board considers formal findings of non-compliance. Persistent questions may justify consultations about special inspections.</p>
 <h3>Game rules</h3><p>Evidence decays by two per quarter. Low cooperation or an unresolved completeness question adds pressure. Monitoring offsets ordinary correctness decay. Without an AP, completeness is capped at 70.</p>
 <p>Two distinct relevant sources trigger review. After three quarters, an open question costs two points of Board confidence each turn. Delayed Board reports cost five. At burden 75, cooperation falls by nine and Board confidence by one. Burden then eases by six each turn, or eleven with monitoring.</p>
 <p>Declared assurance requires 60 correctness unless a correctness question has persisted two quarters or a serious concern intervenes. A broader conclusion requires an AP, evaluation, no unresolved questions, 75 correctness and 78 completeness.</p>
 <p>Scoring weighs sound conclusions 30%, timely resolution 20%, coverage 15%, resource stewardship and Board support 10% each, cooperation, capability and integrity 5% each. Serious failures cap your score at 59.</p>
 <h3>Credits</h3><p>Independent simulation, unaffiliated with the IAEA. Locations, budgets, thresholds and cases are fictional. Procedures are simplified. Inspired by INFCIRC/153 (Corrected), INFCIRC/540 (Corrected), the IAEA Safeguards Glossary and annual Safeguards Statements.</p>
 <p>NASA Earth textures via three-globe, cloud layer via Three.js, Natural Earth geography via Vega datasets. AI-generated briefing illustrations. This offline edition was recovered from the game source with recreated artwork and interface.</p>`)
}
function settings(){
 return shell('Settings','Director General',row(persistent?'Saved in this browser':'Local saves unavailable',persistent?'Each decision is saved automatically. Clearing site data removes the campaign.':'Keep this tab open to retain the campaign.')+row('Globe labels','Show state names.',B('labels',labels?'On':'Off','minor'))+row('Reduced motion','Disable pulses.',B('reduce',reduce?'On':'Off','minor'))+row('Handbook','Rules and credits.',B('help','Open','minor'))+row(modes[g.mode][0],time(g.t),B('new','New campaign','minor')))
}
function newView(){
 return shell('New campaign','Select a scenario','<p>All scenarios last 16 quarters. The world may be entirely compliant.</p>'+modes.map(([t,d],i)=>B('mode:'+i,`<div><b>${t}</b><p>${d}</p></div>`,'option '+(mode===i?'selected':''))).join('')+'<p class="warn">Starting a campaign replaces your current save.</p>',B('back','Cancel','link')+B('restart','Start campaign →','primary'))
}
function paintDialog(scroll=0){
 const {type,id}=stack.at(-1)
 const views={state:()=>dossier(g.states[id]),brief:()=>briefing(id),plan:()=>planView(false),confirm:()=>planView(true),resources,report:()=>report(g.reports[id],false),result:()=>report(g.reports[id],true),annual:()=>annual(),year:()=>annual(g.annual[id-2032]),fileCheck,end:endView,help,settings,new:newView,timeline:()=>shell('Campaign timeline',modes[g.mode][0],timeline())}
 dialog.innerHTML=views[type]()
 if(!dialog.open)dialog.showModal()
 $('scroll').scrollTop=scroll
}
function show(type,id){
 if(stack.length)Object.assign(stack.at(-1),{scroll:$('scroll').scrollTop,tab})
 stack.push({type,id});tab=0
 if(type==='new')mode=g.mode
 paintDialog()
}
function closeAll(){stack=[];dialog.close();dialog.innerHTML=''}
function back(){
 stack.pop()
 if(!stack.length)return closeAll()
 tab=stack.at(-1).tab;paintDialog(stack.at(-1).scroll)
}
function update(){
 const top=dialog.open?$('scroll').scrollTop:0
 render()
 if(stack.length)paintDialog(top)
}
function go(i){
 if(g.phase!=='plan'&&i>1)return show(g.phase)
 closeAll();page=i;query='';filter=-1;render();$('page').scrollTop=0;window.scrollTo(0,0)
}
function handle(key){
 const [act,v,arg]=key.split(':'),i=Number(v)
 switch(act){
 case 'page':return go(i)
 case 'rotate':return rotate(v)
 case 'labels':labels=!labels;return update()
 case 'reduce':reduce=!reduce;return update()
 case 'locate':go(0);lon=g.states[i].lon;lat=g.states[i].lat;zoom=1;return paint()
 case 'filter':if(page!==1)go(1);filter=i;return render()
 case 'pick':chosen=i;render();$('page').scrollTop=0;return
 case 'assign':chosen=i;return go(2)
 case 'tab':tab=i;return paintDialog()
 case 'back':return back()
 case 'close':return closeAll()
 case 'choose':selectChoice(g,i,Number(arg));return update()
 case 'invest':toggleProject(g,v);return update()
 case 'action':toggleAction(g,i,arg);return update()
 case 'next':stack[stack.length-1]={type:'brief',id:i};return paintDialog()
 case 'advance':{
  const t=g.t
  if(!advance(g))return
  go(0);show('result',t);return
 }
 case 'continue':closeAll();if(g.phase==='annual')show('annual');return
 case 'fund':g.funding=i;return update()
 case 'file':fileAnnual(g);go(0);if(g.phase==='end')show('end');return
 case 'download':return download()
 case 'mode':mode=i;return paintDialog($('scroll').scrollTop)
 case 'restart':g=startGame(mode);chosen=5;go(0);return rotate('home')
 default:return show(act,i)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]')
 if(b&&!b.disabled)handle(b.dataset.a)
 else if(e.target===dialog)back()
})
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;$('stateList').innerHTML=stateList()}})
document.addEventListener('change',e=>{
 const el=e.target
 if(el.id==='sort'){order=Number(el.value);$('stateList').innerHTML=stateList()}
 if(el.id==='pick')handle('pick:'+el.value)
 if(el.dataset.state!=null){g.draft[Number(el.dataset.state)]=el.value;update()}
})
dialog.addEventListener('cancel',e=>{e.preventDefault();back()})
document.addEventListener('keydown',e=>{
 if(e.target.matches('select,input')||e.ctrlKey||e.metaKey||dialog.open)return
 if(e.key==='?')show('help')
 if(/^[1-5]$/.test(e.key))go(Number(e.key)-1)
})
render();setupGlobe()
if(g.phase!=='plan')show(g.phase)

})()
