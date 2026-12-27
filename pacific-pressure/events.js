// Every incident below is a fictional scenario. The last option is the timed default.
const issue=(title,body,choices,len=7)=>({title,body,choices,len})
const events={
 shortage:s=>issue('Factories start rationing magnets','Reserves have fallen below 24 days. A motor supplier can keep assembly lines moving by paying for expedited imports. Small suppliers say they will be priced out.',[
 ['Guarantee emergency freight','Bring forward supplies at a cost to consumers.',{cap:-1,days:12,prices:-6,plants:4}],
 ['Request a bilateral waiver','Ask Beijing for priority clearance. Senate hawks object.',{permit:-1,hawk:-9,heat:-4,days:3}],
 ['Accept shorter shifts','Manufacturers cut hours as inventories run down.',{industry:-8,plants:-9}]],5),
 crisis:s=>issue('Beijing suspends a high-level meeting','Tension has crossed 73. China threatens another round of countermeasures. U.S. business groups call for an urgent intervention.',[
 ['Send a special envoy','Spend political capital to reopen talks. The policy settings remain in place.',{cap:-2,heat:-13,hawk:-6,permit:-1}],
 ['Coordinate with allies','Request joint mediation. Tokyo and Seoul take on some of the political cost.',{heat:-6,jp:-6,kr:-6}],
 ['Stand firm','Gain support from security hawks. Beijing extends its review of mineral permits.',{heat:6,hawk:6,permit:1}]],5),
 revolt:s=>issue('A trade coalition threatens to block funding','Support among free traders has fallen below 34. Retailers and exporters want relief before the next appropriations vote.',[
 ['Negotiate a relief package','Use scarce political capital to rebuild support.',{cap:-2,trade:15,prices:5}],
 ['Offer a public hearing','Give critics a platform and lose some support among hawks.',{hawk:-8,trade:8}],
 ['Call their bluff','The coalition delays part of your legislative program.',{trade:-5,industry:-3}]],6),
 expiry:s=>issue('178 tariff exclusions come up for review','The January 9 deadline is approaching. Manufacturers want their input exclusions extended. Domestic suppliers say another extension will undercut investment.',[
 ['Extend all exclusions','Give importers certainty for the year. Domestic producers lose a lobbying battle.',{cap:-1,prices:6,trade:7,industry:-6,heat:-3}],
 ['Keep only industrial inputs','Manufacturing districts pledge support. Retailers lose relief on finished goods.',{cap:1,plants:4,industry:3,prices:-3,trade:-5}],
 ['Allow the exclusions to lapse','Collect duties again. Protected suppliers gain, importers pass costs on.',{industry:6,prices:-7,plants:-3,hawk:3}]],5),
 hearing:s=>issue('Manufacturers split at the tariff hearing','A hearing on excess capacity pits industrial producers against companies that import parts. House leaders want guidance before they commit to a remedy.',[
 ['Back a sector inquiry','Trade friction rises. A later procurement review will improve domestic orders.',{cap:1,industry:9,hawk:5,trade:-5,heat:4},s=>queue(s,25,'Domestic suppliers win orders',{plants:5})],
 ['Prioritize consumer costs','Seek narrower coverage for finished goods. Tariff settings stay in your hands.',{cap:1,trade:9,prices:4,industry:-7,hawk:-4}],
 ['Leave the record open','Defer action. Both sides spend time lobbying your team.',{industry:-3,trade:-3}]]),
 leak:s=>issue('Nvidia chips surface in a diversion inquiry','A fictional distributor audit flags advanced Nvidia GPUs at an undeclared buyer. There is no finding of wrongdoing by the manufacturer. Senators demand a response. '+(s.p[1]>=2?'Your existing checks give investigators an audit trail.':'Investigators have incomplete end-user records.'),[
 ['Fund an end-use investigation','Accept slower sales while auditors trace the orders. Findings arrive in three weeks.',{cap:-2,chips:-4,hawk:7,trade:-3},s=>queue(s,21,'Auditors close a diversion gap',{edge:s.p[1]>=2?5:3,tech:4},'Security','Verified shipment records support targeted enforcement.')],
 ['Suspend suspect orders','A limited hold protects technology but prompts additional mineral checks.',{chips:-9,tech:5,hawk:8,permit:1,heat:6}],
 ['Wait for evidence','Keep licenses moving. Weak oversight carries more risk under expedited review.',{trade:5,hawk:-9,tech:s.p[1]>=2?-2:-8,edge:s.p[1]>=2?0:-3}]]),
 sea:s=>issue('Collision off the Philippines','A coast guard encounter near a disputed shoal injures sailors. Manila asks for support. Insurers are already repricing freight, even though no port has closed.',[
 ['Issue a joint statement','Reassure Manila without changing the tariff schedule. China summons your ambassador.',{ph:13,jp:5,hawk:6,heat:8,prices:-2}],
 ['Open a crisis hotline','Bring both parties into a maritime safety discussion. Hawks see delay.',{cap:-1,heat:-8,ph:5,hawk:-5}],
 ['Keep trade talks separate','Avoid tying tariffs to the incident. Freight insurance and confidence take a hit.',{ph:-18,prices:-5,hawk:-5,heat:4}]],5),
 summit:s=>issue('A draft bargain from Beijing','Negotiators offer a path to renew the July truce. Beijing wants a pause in tariff escalation. Technology restrictions would stay outside the bargain.',[
 ['Authorize the draft','Secure a route to renewal and faster clearances. Keep tariffs below the broad tier through July 10.',{cap:-2,hawk:-7,heat:-8,permit:-1,trade:6},s=>s.deal=true],
 ['Push for farm commitments','Recover some orders but go into the July deadline without a draft.',{farms:8,rural:8,retal:-1,heat:4}],
 ['Keep your options open','The fallback at the deadline will depend on tension and the tariff schedule.',{hawk:3,trade:-4}]]),
 deadline:s=>{
 let ok=(s.deal||s.heat<55||s.p[4]===1)&&s.p[0]<3
 return issue('The July 10 truce deadline',ok?'A standstill is available. Beijing will continue routine trade dialogue but makes no promises on chip-related retaliation.':'Beijing refuses a clean renewal. A costly last-minute arrangement is still possible. The tariff and export control settings remain separate.',[
 ['Renew the truce',ok?'Stabilize trade through December. Hardliners object.':'Bring tension below 55 or use talks or a draft, and avoid broad tariffs before the deadline.',{heat:-10,trade:7,hawk:-6,retal:-1},s=>s.truce='Renewed',!ok],
 ['Buy a temporary settlement','Use political capital to secure a narrower bridge through year-end. Industrial unions object.',{cap:-3,heat:-4,industry:-6,permit:-1},s=>s.truce='Interim'],
 ['Let the truce lapse','Beijing hardens agricultural and mineral barriers. Tension stays elevated.',{heat:14,retal:1,permit:1,rural:-8,hawk:8},s=>s.truce='Lapsed']],5)},
 budget:s=>issue('Congress writes the year-end package','The appropriations chairs will fund one priority. A divided coalition makes the choice more expensive.',[
 ['Fund export enforcement','Add compliance staff. Improve technology security through year-end.',{cap:congress(s)<50?-3:-1,hawk:7,tech:5,edge:3,trade:-4}],
 ['Support factory and farm districts','Offer adjustment funding for firms hit by disrupted trade.',{cap:-2,plants:6,farms:8,rural:7,industry:6}],
 ['Avoid a spending fight','Leave the package unchanged and placate fiscal conservatives.',{hawk:-3,rural:-3,trade:4}]]),
 port:s=>issue('Long Beach faces a parts backlog','Importers are paying to move components by air. Customs can clear the backlog faster by moving staff from export reviews.',[
 ['Pay for overtime','Add temporary inspection shifts at the port.',{cap:-1,plants:5,trade:5}],
 ['Reassign inspectors','Free up parts at the cost of less scrutiny.',{plants:6,tech:-5,hawk:-3}],
 ['Let the queue clear','Absorb a temporary slowdown.',{plants:-6,prices:-3}]]),
 tool:s=>issue('Tokyo asks for a servicing window','Japanese toolmakers have orders tied to existing equipment in China. Tokyo wants maintenance licenses reviewed separately from new capacity.',[
 ['Agree to a limited window','Restore service revenue and reduce uncertainty. Accept a small security cost.',{jp:12,tech:-3,trade:4}],
 ['Develop a common test','Use engineers to distinguish repairs from upgrades.',{cap:-2,jp:7,tech:4,edge:1}],
 ['Stay with current guidance','Tokyo bears most of the adjustment.',{jp:s.p[2]>=2?-15:-7,hawk:4}]]),
 memory:s=>issue('Seoul warns of memory shortages','Korean operators say delayed maintenance in China could disrupt memory deliveries to U.S. electronics firms.',[
 ['Clear verified repairs','Protect output. Hawks question the precedent.',{kr:14,plants:3,hawk:-5,tech:-2}],
 ['Finance replacement capacity','Back a Korean expansion. Additional production arrives in 45 days.',{cap:-2,kr:6},s=>queue(s,45,'Memory deliveries recover',{kr:9,plants:5,prices:3})],
 ['Decline the request','Leave the compliance burden with operators.',{kr:s.p[2]>=2?-18:-9,hawk:4}]]),
 mine:s=>issue('A recycler offers a magnet contract','A U.S. recycler can supply a small share of demand if the administration guarantees purchases.',[
 ['Guarantee purchases','Gain modest recurring supply after thirty days.',{cap:-2,prices:-3,industry:6},s=>queue(s,30,'Recycled magnets reach plants',{buffer:1,days:4})],
 ['Buy the available batch','Add eight days of cover at a premium.',{days:8,prices:-5}],
 ['Pass on the offer','Conserve resources. Local producers criticize the decision.',{industry:-4}]]),
 consumer:s=>issue('Retailers publish higher price tags','A Senate committee wants relief before the next shopping season. Retailers blame the duty burden on consumer imports.',[
 ['Offer a temporary rebate','Ease household bills. Producers lose support for protection.',{cap:-2,prices:10,industry:-4,trade:6}],
 ['Challenge supplier margins','Retailers absorb part of the cost and withdraw political support.',{prices:4,trade:-6}],
 ['Decline relief','Let import costs pass through.',{prices:s.p[0]>=2?-9:-4,trade:-5,industry:3}]]),
 farm:s=>issue('A soybean tender hangs in the balance','A Chinese buyer is considering another supplier. Midwestern senators want the White House to intervene.',[
 ['Dispatch trade negotiators','Seek purchases and remove one farm barrier.',{cap:-1,retal:-1,rural:9,farms:7,hawk:-4}],
 ['Find new buyers','Take a discount today. Alternative orders arrive next month.',{farms:-4,rural:3},s=>queue(s,30,'New soybean buyers sign contracts',{farms:10,rural:6})],
 ['Let the tender go','Give up the order and face an angry farm delegation.',{farms:-9,rural:-8}]]),
 audit:s=>issue('A Senate subpoena for license files','Committee staff suspect weak oversight. They want detailed records of approved high-end chip sales.',[
 ['Brief the committee privately','Use staff time to defend licensing decisions.',{cap:-1,hawk:8,trade:3,tech:2}],
 ['Publish aggregate data','Demonstrate transparency. Critics say the data are too thin.',{trade:5,hawk:-3}],
 ['Withhold the files','Protect commercial records but lose committee support.',{hawk:-10,industry:-3}]]),
 battery:s=>issue('Graphite shipments face extra checks','Battery producers report longer waits for Chinese clearances. Local stocks could bridge the gap if rationed.',[
 ['Prioritize factories','Draw down reserves to keep lines turning.',{days:-10,plants:6,industry:5},null,s.days<10],
 ['Share allied inventories','Pay for transport and shift some disruption to partners.',{cap:-1,jp:-5,kr:-6,days:6}],
 ['Wait for clearance','Manufacturers cut shifts while they wait.',{plants:s.days<28?-12:-4,industry:-4}]]),
 substitute:s=>issue('China accelerates domestic chip adoption','Chinese firms announce a switch to local accelerators. Analysts disagree over how fast the products will catch up.',[
 ['Back domestic R&D','Give U.S. designers a sustained boost.',{cap:-2,edge:4,chips:4,industry:3}],
 ['Focus on allied customers','Recover part of the order book overseas.',{chips:5,jp:4,kr:4,prices:-3}],
 ['Leave firms to adjust','The revenue shock grows with the severity of GPU restrictions.',{chips:-3-3*s.p[1],edge:-2}]]),
 wafer:s=>issue('Mineral permits stall at customs','Gallium and germanium shipments await paperwork. U.S. and Japanese customers are competing for the same inventory.',[
 ['Arrange a technical meeting','Clear some applications without changing export controls.',{cap:-1,permit:-1,heat:-3,jp:5}],
 ['Outbid competitors','Replenish U.S. cover at Japan’s expense.',{days:8,jp:-12,prices:-4}],
 ['Accept the delay','Suppliers draw down inventories.',{days:-7,jp:-4,kr:-4}]]),
 union:s=>issue('Factory districts threaten a revolt','A group of industrial representatives wants contracts steered toward domestic suppliers. Importers say that will raise costs.',[
 ['Use procurement preferences','Support local orders. Households absorb higher costs.',{plants:7,industry:10,prices:-5,trade:-5}],
 ['Fund worker retraining','Build support without adding a new trade barrier.',{cap:-1,industry:6,trade:3}],
 ['Resist the pressure','Protect competition, lose industrial votes.',{industry:-9,trade:4}]]),
 storm:s=>issue('A typhoon closes a regional port','Freight schedules in the Philippines are disrupted. Manila requests emergency access to logistics capacity.',[
 ['Send logistics support','Restore shipping capacity and confidence.',{cap:-1,ph:16,prices:2}],
 ['Divert through Japan','Minimize delays at the expense of port congestion elsewhere.',{jp:-5,ph:4,prices:-2}],
 ['Wait for reopening','Philippine suppliers bear most of the losses.',{ph:-14,plants:-2}]]),
 data:s=>issue('Cloud access draws Hill scrutiny','Lawmakers argue that hardware controls have a blind spot when advanced compute is rented abroad.',[
 ['Fund cloud compliance checks','Close a gap at the cost of slowing the business.',{cap:-2,edge:3,tech:3,chips:-4,hawk:6}],
 ['Ask for voluntary reports','Preserve commercial flexibility. Security members want more.',{trade:6,tech:1,hawk:-3}],
 ['Defer to the next session','No immediate burden on firms. Oversight falls behind.',{edge:-2,hawk:-6}]]),
 election:s=>issue('A special election turns on trade','A closely divided district is home to a parts supplier, a major retailer and a farm cooperative. A congressional delegation wants a commitment.',[
 ['Promise local investment','Build a coalition across agriculture and manufacturing.',{cap:-2,industry:8,rural:8,plants:4}],
 ['Defend lower input costs','Win trade advocates, alienate proponents of industrial protection.',{trade:9,industry:-6,prices:4}],
 ['Avoid a commitment','Save capital and risk losing swing votes.',{rural:-4,industry:-3}]]),
}

