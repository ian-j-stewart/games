// Opening bargains earn authority by spending support elsewhere.
const bargains=cn?[
 ['Secure a provincial jobs pledge','Coastal leaders back your trade agenda if you put payrolls ahead of security demands.',{cap:2,coast:6,security:-9}],
 ['Give security officials a stronger voice','Obtain a larger mandate. Trading partners and export provinces become wary.',{cap:3,security:6,coast:-9,trust:-7,heat:4}],
 ['Back industry planners','Fund a domestic design push at the expense of immediate consumption.',{cap:2,planners:5,publicMood:-7,living:-4}]
]:[
 ['Win farm-state support','Prioritize export access and alienate some security hawks.',{cap:2,rural:8,hawk:-8}],
 ['Back the security caucus','Promise stricter enforcement. Free traders and Beijing push back.',{cap:3,hawk:6,trade:-9,heat:5}],
 ['Secure manufacturers’ backing','Favor domestic sourcing over cheaper imports.',{cap:2,industry:8,prices:-4,trade:-5}]
]
function bargain(n){
 if(!s.opening||s.done||s.event)return
 let [title,body,fx]=bargains[n];adjust(s,fx);s.opening=false;s.history[s.d]=signals(s)
 log(s,cn?'Domestic':'Congress',title,body+' '+deltas(fx));persist();closeModal()
}
function mandate(){
 panel('zap','Earn political capital','<p>You start at zero. Secure backing for your agenda by making one political commitment. You can also wait for the first 30-day review.</p>'+bargains.map(([t,d,fx],i)=>option(t,'+'+fx.cap+' capital',d,deltas(fx),'bargain('+i+')')).join('')+note('This opening offer expires after 30 days. Each subsequent review rewards '+(cn?'domestic stability':'congressional support')+'.')+btn('closeModal()','Wait for support','secondary'))
}
function switchRole(){
 stop();persist()
 let next=cn?'us':'china'
 location.assign('?side='+next)
}
function rolePicker(){
 let other=cn?'United States':'China',state
 try{state=JSON.parse(localStorage.getItem(cn?'pacific.2027.v1':'pacific.2027.china.v1'))?.s}catch{}
 panel('flag','Choose a side','<p>Both campaigns have separate browser saves. Switching sides pauses this campaign and opens the other one.</p>'+
 [false,true].map(ch=>option(flag(ch?'🇨🇳':'🇺🇸')+' '+(ch?'China':'United States'),cn===ch?'Playing':state?'Resume · '+fmt(state.d):'Start',ch?'Lead Beijing. Manage mineral exports, jobs, technology policy and the U.S. response.':'Lead Washington. Balance congressional demands, technology security and Chinese retaliation.','',cn===ch?'closeModal()':'switchRole()',false,cn===ch)).join('')+note('New campaigns start with zero political capital. Earn backing or wait for a performance review.'))
}
const mineralEvidence=`<details open><summary>Mineral pressure · Evidence and limits</summary>
<p><b>Temporary disruption.</b> An IMF working paper found that Chinese permanent magnet exports fell about 70% year over year in May 2025 and then recovered. The IEA reports that some automakers reduced shifts or stopped lines. This is why an export delay first drains stocks, and why restoring shipments can bring factories back.</p>
<p><b>Severe rare-earth shock.</b> The same paper modeled a persistent 80% cut to all available rare-earth inputs. It estimated contractions in 19 U.S. sectors, including a 9% fall in automotive output. A short delay on one magnet class is much narrower than that experiment.</p>
<p><b>Gallium and germanium.</b> USGS modeled a complete loss of China’s net exports of both metals. Its central U.S. GDP loss was $3.4 billion, with a $1.7–9.0 billion range. Semiconductor devices accounted for over 40% of estimated losses. A U.S.-only pause still allows third-country trade.</p>
<p><b>Graphite.</b> The IEA identifies concentrated anode supply and limited alternative materials as battery risks. The game links graphite to cells, storage and EVs.</p>
<p><b>Costs to China.</b> ECB research allows for gains at domestic manufacturers alongside weaker foreign demand over time. OECD scenarios show how local demand can cushion Chinese magnet producers. Chinese policy statements emphasize employment, technology and consumer spending. The four domestic indicators represent competing priorities, with no claim to measure internal factions.</p>
<p><a href="https://www.elibrary.imf.org/view/journals/001/2026/073/article-A001-en.xml" target="_blank" rel="noopener">IMF WP 26/73</a> · <a href="https://www.iea.org/commentaries/a-price-worth-paying-a-mineral-security-premium-as-insurance-against-supply-disruptions" target="_blank" rel="noopener">IEA · Disruptions</a> · <a href="https://pubs.usgs.gov/publication/ofr20241057/full" target="_blank" rel="noopener">USGS 2024–1057</a> · <a href="https://www.iea.org/files/ef5e9b70-3374-4caa-ba9d-19c72253bfc4/GlobalCriticalMineralsOutlook2025.pdf#page=154" target="_blank" rel="noopener">IEA · Graphite</a> · <a href="https://www.ecb.europa.eu/pub/pdf/scpops/ecb.op384.en.pdf" target="_blank" rel="noopener">ECB paper 384</a> · <a href="https://www.oecd.org/en/publications/subsidies-in-environmentally-relevant-sectors_a517b710-en/full-report/component-21.html" target="_blank" rel="noopener">OECD · Producer margins</a> · <a href="https://english.www.gov.cn/news/202604/17/content_WS69e1d707c6d00ca5f9a0a7db.html" target="_blank" rel="noopener">China · Policy priorities</a></p>
<p><b>Game assumptions.</b> China mode starts with 32, 44 and 54 days of U.S. stocks. Slow review, U.S. halt and global halt initially remove 42%, 90% and 99% of normal U.S. inflow respectively. The remaining supply reflects other sources. Below 14 days the effect intensifies. Restarting routine trade restores 0.7 days of stock per day. Alternative sourcing can offset up to 65% of the initial loss. U.S. sector scores adjust over 12 days, affordability over 22. These settings and the response rules illustrate mechanisms. Scores are indices, never estimates of real GDP or percentage output losses.</p></details>`

