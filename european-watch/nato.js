// NATO, Defence Investment of NATO Countries (2014–2026), Tables 2 and 3.
// Name, core defence spending (current US$ million), share of real GDP (%), ISO alpha-2.
const countries = [
  ["Albania",722,2.15,"AL"],
  ["Belgium",15678,2,"BE"],
  ["Bulgaria",3176,2.22,"BG"],
  ["Canada",52455,2.13,"CA"],
  ["Croatia",2397,2.03,"HR"],
  ["Czechia",8741,2.01,"CZ"],
  ["Denmark",17615,3.49,"DK"],
  ["Estonia",2644,5.1,"EE"],
  ["Finland",9027,2.65,"FI"],
  ["France",79753,2.22,"FR"],
  ["Germany",147002,2.69,"DE"],
  ["Greece",11275,3.65,"GR"],
  ["Hungary",5718,2.09,"HU"],
  ["Iceland",null,null,"IS"],
  ["Italy",56968,2.1,"IT"],
  ["Latvia",2637,4.92,"LV"],
  ["Lithuania",5651,5.33,"LT"],
  ["Luxembourg",1492,2.03,"LU"],
  ["Montenegro",222,2.17,"ME"],
  ["Netherlands",32900,2.58,"NL"],
  ["North Macedonia",452,2.09,"MK"],
  ["Norway",19247,3.17,"NO"],
  ["Poland",53080,4.68,"PL"],
  ["Portugal",7957,2.1,"PT"],
  ["Romania",11597,2.43,"RO"],
  ["Slovak Republic",3404,2.02,"SK"],
  ["Slovenia",1391,1.61,"SI"],
  ["Spain",41767,2,"ES"],
  ["Sweden",24186,3.22,"SE"],
  ["Türkiye",47636,2.85,"TR"],
  ["United Kingdom",110274,2.56,"GB"]
];
const natoSource = {
  url: "https://www.nato.int/content/dam/nato/webready/documents/finance/def-exp-2026-en.pdf",
  title: "NATO · Defence Investment of NATO Countries (2014–2026), tables 2–3",
  year: 2026,
  note: "NATO estimates as of 3 July 2026. Core defence spending uses current US dollars and exchange rates. GDP shares use 2021 prices. National budget definitions differ. Iceland has no standing armed forces and no entry in these tables. Rounded rows sum to $777.064bn, $2m below NATO’s published aggregate."
};
