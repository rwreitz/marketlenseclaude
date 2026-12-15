/* ---------- Big investors & institutions ---------- */
// Real fund/ETF performance fetched from Yahoo Finance Dec 14 2026 (returns in tenths of a percent)
const FUNDS_RAW=`__FUNDS__`;
const FUNDS=FUNDS_RAW.trim().split('\n').map(l=>{const p=l.split('|');const n=v=>v===''?null:+v/1000;return{sym:p[0],name:p[1],px:+p[2],r:{'1D':n(p[3]),'1M':n(p[4]),'3M':n(p[5]),YTD:n(p[6]),'1Y':n(p[7]),'3Y':n(p[8])},vol:+p[10]/1000,dd:+p[11]/1000}});
const FUND_BY=Object.fromEntries(FUNDS.map(f=>[f.sym,f]));
// Real CFTC Commitments of Traders, report of Dec 8 2026 (publicreporting.cftc.gov)
const COT_RAW=`__COT__`;
const COT=Object.fromEntries(COT_RAW.trim().split('\n').map(l=>{const p=l.split('|');const n=+p[3];
 return p[1]==='D'?[p[0],{type:'D',d:p[2],oi:n,mm:+p[4],mm4:+p[5],mm52:+p[6],pct:+p[7],prod:+p[8],swap:+p[9]}]:[p[0],{type:'T',d:p[2],oi:n,lev:+p[4],lev4:+p[5],lev52:+p[6],pct:+p[7],am:+p[8],am4:+p[9],am52:+p[10],amPct:+p[11],dealer:+p[12]}]}));
const COT_SRC={t:'CFTC Commitments of Traders (Dec 8 2026 report)',u:'https://publicreporting.cftc.gov/'};

const PERF_P=[['1M',21],['3M',63],['YTD',null],['1Y',252],['3Y',756]];
function retOf(a,p){ // real return of a universe asset over period p
 if(!a)return null;const c=closesOf(a);const n=c.length;if(p==='YTD'){const i0=nearIdx(ytdBase())-(a._start||0);if(i0<0||i0>=n)return null;return c[n-1]/c[i0]-1}
 const k=PERF_P.find(x=>x[0]===p)[1];return n>k?c[n-1]/c[n-1-k]-1:null}
function assetRet(sym,p){if(FUND_BY[sym])return FUND_BY[sym].r[p];return retOf(BY_ID[sym],p)}
function cloneRet(h,p){let s=0,w=0;for(const [sym,wt] of h){const r=assetRet(sym,p);if(r==null||isNaN(r))continue;s+=wt>=0?wt*r:Math.abs(wt)*Math.max(-1,-r);w+=Math.abs(wt)}return w?s/w:null}
function coverage(h){let t=0,c=0;for(const [sym,wt] of h){t+=Math.abs(wt);if(FUND_BY[sym]||BY_ID[sym])c+=Math.abs(wt)}return t?c/t:0}

// Holdings: approximate top positions from public filings (13F, Form 4, annual letters, congressional disclosures).
// Weights are rounded and as-of dates vary: they are a starting point, verify with the linked source.
const DR=c=>'https://www.dataroma.com/m/holdings.php?m='+c;
const INV_INDIV=[
 {n:'Warren Buffett',f:'Berkshire Hathaway',as:'Q3 2026 13F',u:'https://www.kiplinger.com/investing/stocks/warren-buffett-stock-portfolio',h:[['AAPL',22],['AXP',17],['BAC',11],['KO',10],['CVX',7],['OXY',4],['MCO',4],['CB',3],['KHC',3],['GOOGL',2],['DAL',2],['LEN',1],['DVA',1]],style:'Value, very long holding periods',k:'brk'},
 {n:'Bill Ackman',f:'Pershing Square',as:'2025 13F',u:DR('psc'),h:[['UBER',18],['GOOG',12],['GOOGL',6],['HLT',12],['CMG',10],['AMZN',9]],style:'Concentrated activist, 6 to 10 stocks'},
 {n:'David Tepper',f:'Appaloosa',as:'2025 13F',u:DR('AM'),h:[['AMZN',10],['META',9],['GOOGL',8],['NVDA',6],['MSFT',6],['UBER',6],['MU',5],['VST',4]],style:'Macro-aware, big tech plus China'},
 {n:'Li Lu',f:'Himalaya Capital',as:'2025 13F',u:DR('HC'),h:[['GOOGL',25],['GOOG',15],['BAC',15],['BRK.B',15]],style:'Buffett/Munger-style value'},
 {n:'Bill Gates',f:'Gates Foundation Trust',as:'2025 13F',u:DR('GFT'),h:[['BRK.B',30],['MSFT',20],['WM',15],['CAT',8],['DE',5],['WMT',3],['ECL',3]],style:'Long-term compounders',k:'gates'},
 {n:'Elon Musk',f:'Personal (Tesla, SpaceX)',as:'Form 4 filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001318605&type=4',h:[['TSLA',80],['SPCX',15],['DOGE',5]],style:'Founder stakes',k:'musk'},
 {n:'Cathie Wood',f:'ARK Invest (ARKK)',as:'Daily ARK holdings',u:'https://www.ark-funds.com/funds/arkk',h:[['ARKK',100]],style:'Disruptive growth',fund:true},
 {n:'Terry Smith',f:'Fundsmith',as:'2025 fund factsheet (US holdings)',u:'https://www.fundsmith.co.uk/',h:[['MSFT',9],['META',8],['V',6],['SYK',6],['IDXX',5],['ADP',5],['PM',5],['WAT',4],['ZTS',3]],style:'Quality growth, low turnover'},
 {n:'Chuck Akre',f:'Akre Capital',as:'2025 13F',u:DR('AC'),h:[['MA',15],['MCO',15],['KKR',12],['ORLY',10],['CSGP',8],['ROP',7],['V',6]],style:'Compounders ("three-legged stool")'},
 {n:'Seth Klarman',f:'Baupost Group',as:'2025 13F',u:DR('BAUPOST'),h:[['EBAY',8],['WTW',6],['FIS',6],['CRH',5]],style:'Deep value, large cash'},
 {n:'Dan Loeb',f:'Third Point',as:'2025 13F',u:DR('tp'),h:[['AMZN',10],['PCG',8],['MSFT',6],['META',4],['VST',4]],style:'Event-driven activist'},
 {n:'Chase Coleman',f:'Tiger Global',as:'2025 13F',u:DR('TGM'),h:[['META',15],['MSFT',12],['GOOGL',8],['AMZN',8],['NVDA',6],['APO',5]],style:'Tech growth'},
 {n:'Michael Burry',f:'Scion (bearish puts)',as:'Q3 2025 13F',u:DR('SAM'),h:[['NVDA',-50],['PLTR',-50]],style:'Contrarian; puts profit when the stock falls',k:'burry'},
 {n:'Nancy Pelosi',f:'Congressional disclosures (household)',as:'2025 periodic transaction reports',u:'https://www.capitoltrades.com/politicians/P000197',h:[['NVDA',20],['AAPL',15],['MSFT',12],['GOOGL',12],['AMZN',10],['AVGO',8],['PANW',5],['VST',4]],style:'Large-cap tech, often via call options'},
 {n:'Jeff Bezos',f:'Founder stake',as:'Form 4 filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001018724&type=4',h:[['AMZN',100]],style:'Founder (sells on a regular plan)'},
 {n:'Larry Ellison',f:'Founder stake',as:'Proxy filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001341439&type=4',h:[['ORCL',90],['TSLA',10]],style:'Founder'},
 {n:'Mark Zuckerberg',f:'Founder stake',as:'Form 4 filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001326801&type=4',h:[['META',100]],style:'Founder'},
 {n:'Larry Page and Sergey Brin',f:'Founder stakes',as:'Form 4 filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001652044&type=4',h:[['GOOGL',50],['GOOG',50]],style:'Founders'},
 {n:'Jensen Huang',f:'Founder stake',as:'Form 4 filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001045810&type=4',h:[['NVDA',100]],style:'Founder (sells on a 10b5-1 plan)'},
 {n:'Steve Ballmer',f:'Former CEO stake',as:'Public reports',u:'https://www.forbes.com/profile/steve-ballmer/',h:[['MSFT',100]],style:'Largest individual Microsoft holder'},
 {n:'Michael Dell',f:'Founder stake',as:'Form 4 filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001571996&type=4',h:[['DELL',100]],style:'Founder'},
 {n:'Walton family',f:'Walmart heirs',as:'Proxy filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000104169&type=4',h:[['WMT',100]],style:'Family control stake'},
 {n:'Jamie Dimon',f:'CEO stake',as:'Form 4 filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0000019617&type=4',h:[['JPM',100]],style:'CEO, bought in 2009 and 2016 dips'},
];
const INV_INST=[
 {n:'Vanguard Group',f:'Largest index manager',as:'Index weights',u:'https://investor.vanguard.com/',h:[['VTI',100]],style:'Holds the whole US market'},
 {n:'BlackRock',f:'iShares and active funds',as:'Index weights',u:'https://www.blackrock.com/',h:[['IVV',85],['AGG',15]],style:'Mostly index; also bonds'},
 {n:'State Street',f:'SPDR ETFs',as:'Index weights',u:'https://www.ssga.com/',h:[['SPY',100]],style:'S&P 500 index'},
 {n:'Fidelity (Contrafund)',f:'Flagship active fund',as:'Fund NAV',u:'https://fundresearch.fidelity.com/',h:[['FCNTX',100]],style:'Active large-cap growth',fund:true},
 {n:'Capital Group',f:'Growth Fund of America',as:'Fund NAV',u:'https://www.capitalgroup.com/',h:[['AGTHX',100]],style:'Active growth',fund:true},
 {n:'T. Rowe Price',f:'Blue Chip Growth',as:'Fund NAV',u:'https://www.troweprice.com/',h:[['TRBCX',100]],style:'Active growth',fund:true},
 {n:'Dodge & Cox',f:'Stock Fund',as:'Fund NAV',u:'https://www.dodgeandcox.com/',h:[['DODGX',100]],style:'Active value',fund:true},
 {n:'Wellington Management',f:'Vanguard Wellington',as:'Fund NAV',u:'https://investor.vanguard.com/',h:[['VWELX',100]],style:'Balanced 65/35',fund:true},
 {n:'JPMorgan Asset Management',f:'Equity Premium Income',as:'Fund NAV',u:'https://am.jpmorgan.com/',h:[['JEPI',100]],style:'Covered-call income',fund:true},
 {n:'Invesco',f:'QQQ (Nasdaq-100)',as:'Fund NAV',u:'https://www.invesco.com/',h:[['QQQ',100]],style:'Nasdaq-100 index',fund:true},
 {n:'Charles Schwab AM',f:'US Dividend Equity (SCHD)',as:'Fund NAV',u:'https://www.schwabassetmanagement.com/',h:[['SCHD',100]],style:'Dividend index',fund:true},
 {n:'Bridgewater Associates',f:'Ray Dalio founded',as:'2025 13F (approx.)',u:DR('BRIDGEWATER'),h:[['IVV',30],['GLD',8],['GOOGL',5],['NVDA',5],['MSFT',4],['AMZN',4],['META',3],['PG',3],['JNJ',3],['KO',3],['WMT',3]],style:'All Weather: stocks, gold, bonds'},
 {n:'Citadel Advisors',f:'Ken Griffin',as:'2025 13F (approx.; heavily hedged)',u:'https://whalewisdom.com/filer/citadel-advisors-llc',h:[['SPY',40],['NVDA',6],['MSFT',5],['AAPL',5],['AMZN',5],['META',4],['GOOGL',4],['AVGO',3]],style:'Multi-strategy; long book shown'},
 {n:'Coatue Management',f:'Philippe Laffont',as:'2025 13F (approx.)',u:'https://whalewisdom.com/filer/coatue-management-llc',h:[['META',12],['AMZN',10],['MSFT',8],['NVDA',8],['GEV',6],['GOOGL',5]],style:'Tech growth'},
 {n:'Lone Pine Capital',f:'Stephen Mandel founded',as:'2025 13F (approx.)',u:'https://whalewisdom.com/filer/lone-pine-capital-llc',h:[['META',12],['MSFT',10],['AMZN',9],['VST',8],['AVGO',7]],style:'Fundamental long/short'},
 {n:'Elliott Management',f:'Paul Singer',as:'2025 activist stakes',u:'https://whalewisdom.com/filer/elliott-investment-management-l-p',h:[['PSX',30],['PEP',30],['HPE',25],['SW',15]],style:'Activist'},
 {n:'Norges Bank (Norway fund)',f:'Sovereign wealth fund',as:'Index-like global',u:'https://www.nbim.no/',h:[['VTI',55],['VXUS',45]],style:'Global index, about 1.5% of all listed stocks'},
 {n:'Berkshire Hathaway (firm)',f:'Insurance float investor',as:'Q3 2026 13F',u:'https://www.kiplinger.com/investing/stocks/warren-buffett-stock-portfolio',h:[['BRK.B',100]],style:'Owning the company itself'},
];
const FUND_EQ=['SPY','QQQ','DIA','IWM','VTI','VOO','IVV','RSP','SCHD','VUG','VGT','XLK','SMH','SOXX','XLV','XLY','XLP','XLU','XLI','XLB','XLRE','XLC','XLF','XLE','JEPI','MTUM','QUAL','VIG','ARKK','EEM','VEA','VXUS','AGG','BND','TLT','FCNTX','VFIAX','FXAIX','AGTHX','PRGFX','TRBCX','FMAGX','DODGX','VWELX'];
const FUND_CMD=['USO','BNO','UGA','UNG','DBC','GSG','PDBC','COM','DBA','CORN','WEAT','SOYB','CPER','GLD','IAU','SLV','PPLT','GDX','DBMF','KMLM','CTA'];
const FUND_CRY=['IBIT','FBTC','GBTC','BITB','ARKB','BITO','BITW','ETHA','ETHE','MSTR','COIN','HOOD','MARA','RIOT','CLSK','HUT','GLXY','BLOK'];
function fundRow(sym){const f=FUND_BY[sym];if(f)return{n:f.name,f:sym,h:[[sym,100]],fund:true,vol:f.vol,dd:f.dd,u:'https://finance.yahoo.com/quote/'+sym};const a=BY_ID[sym];if(!a)return null;return{n:a.name,f:sym,h:[[sym,100]],fund:true,u:'https://finance.yahoo.com/quote/'+sym}}
const CRYPTO_HOLDERS=[['Strategy (Michael Saylor)','853,000 BTC (Dec 2026, per Motley Fool)',853000,'MSTR'],['Satoshi Nakamoto (dormant wallets)','about 1.1M BTC (long-standing on-chain estimate)',1.1e6,null]];
const COT_LBL={'CL=F':'WTI crude','NG=F':'Natural gas','GC=F':'Gold','SI=F':'Silver','HG':'Copper','PL=F':'Platinum','PA=F':'Palladium','ZC=F':'Corn','ZS=F':'Soybeans','ZW=F':'Wheat','ES=F':'E-mini S&P 500','NQ=F':'E-mini Nasdaq-100','YM=F':'E-mini Dow','RTY=F':'E-mini Russell 2000','ZN=F':'10-Year T-Note','6E=F':'Euro FX','DX=F':'US Dollar Index','BTC':'CME Bitcoin','ETH':'CME Ether'};
function cotSignal(id){const c=COT[id];if(!c)return null;const p=c.pct;return{v:clamp((p-50)/70,-.7,.7),note:(c.type==='D'?'Hedge funds (managed money)':'Leveraged funds')+' net '+(c.type==='D'?c.mm:c.lev).toLocaleString()+' contracts, '+p+'th percentile of 3 years (CFTC, '+c.d+')'}}

function NetBar({v,max}){const w=Math.min(50,Math.abs(v)/max*50);return html`<div class="fbar" style=${{gridTemplateColumns:'1fr'}}><div class="track"><div class=${'fill '+(v>=0?'pos':'neg')} style=${{width:w+'%',[v>=0?'left':'right']:'50%'}}></div></div></div>`}

function COTTable({ids,go}){const rows=ids.filter(id=>COT[id]);return html`<div class="scroll"><table><thead><tr><th>Market</th><th>${Tm('Speculators net','cot')}</th><th>4 weeks ago</th><th>1 year ago</th><th>${Tm('3-yr percentile','cotpct')}</th><th>${Tm('Commercials / dealers net','hedger')}</th><th>${Tm('Open interest','oi')}</th></tr></thead><tbody>
 ${rows.map(id=>{const c=COT[id];const a=BY_ID[id];const now=c.type==='D'?c.mm:c.lev,w4=c.type==='D'?c.mm4:c.lev4,y1=c.type==='D'?c.mm52:c.lev52;const hed=c.type==='D'?c.prod+c.swap:c.dealer;
  return html`<tr><td class="rowlink" onClick=${()=>a&&go(a)}><b class="sym">${COT_LBL[id]}</b> <span class="mut">${c.type==='D'?'managed money':'leveraged funds'}</span></td><td class=${now>=0?'up':'dn'}>${now.toLocaleString()}</td><td>${w4.toLocaleString()}</td><td>${y1.toLocaleString()}</td><td><span class=${'pill '+(c.pct>=80?'rr-good':c.pct<=20?'rr-bad':'rr-mid')}>${c.pct}th</span></td><td class=${hed>=0?'up':'dn'}>${hed.toLocaleString()}</td><td>${c.oi.toLocaleString()}</td></tr>`})}</tbody></table></div>`}

function InvRanking({list,period,topN,go,kind}){
 const rows=useMemo(()=>list.map(x=>({...x,ret:cloneRet(x.h,period),cov:coverage(x.h),r1:cloneRet(x.h,'1Y'),r3:cloneRet(x.h,'3Y')})).filter(x=>x.ret!=null).sort((a,b)=>b.ret-a.ret).slice(0,topN),[list,period,topN]);
 const max=Math.max(.05,...rows.map(r=>Math.abs(r.ret)));
 return html`<div class="inv-rank">${rows.map((x,i)=>html`<div class="inv-row">
  <div class=${'rank'+(i<3?' m'+(i+1):'')}>${i+1}</div>
  <div class="inv-main"><div><b>${x.n}</b> <span class="mut">${x.f}</span></div>
   <div class="inv-h">${x.h.slice(0,8).map(([s,w])=>{const a=BY_ID[s];const r=assetRet(s,period);return html`<button class="chip" title=${(a?a.name:FUND_BY[s]?.name||s)+' · '+pct(r)} onClick=${()=>a?go(a):window.open('https://finance.yahoo.com/quote/'+s,'_blank','noopener')}>${s}${x.h.length>1?html` <span class="mut">${Math.abs(w)}%${w<0?' short':''}</span>`:''} <span class=${r>=0?'up':'dn'}>${pct(r,0)}</span></button>`})}</div>
   <div class="note">${x.style||''}${x.as?' · '+x.as:''}${x.cov<.999&&!x.fund?' · covers '+Math.round(x.cov*100)+'% of listed weight':''} · <a href=${x.u} target="_blank" rel="noopener">source</a></div></div>
  <div class="inv-perf"><div class=${'big '+(x.ret>=0?'up':'dn')}>${pct(x.ret)}</div><${NetBar} v=${x.ret} max=${max}/><div class="note">1Y ${pct(x.r1,0)} · 3Y ${pct(x.r3,0)}</div></div>
 </div>`)}${list.length<topN?html`<p class="note">This list has ${list.length} entries, so Top ${topN} shows all of them.</p>`:''}</div>`}

const INV_TABS=[['indiv','Individuals'],['inst','Institutions & hedge funds'],['funds','Funds & ETFs'],['fut','Futures & commodities'],['cry','Crypto']];
function BigInvestors({go}){
 const [tab,setTab]=useState('indiv');const [period,setPeriod]=useState('1Y');const [topN,setTopN]=useState(10);
 const list=tab==='indiv'?INV_INDIV:tab==='inst'?INV_INST:tab==='funds'?FUND_EQ.map(fundRow).filter(Boolean):tab==='fut'?FUND_CMD.map(fundRow).filter(Boolean):FUND_CRY.map(fundRow).filter(Boolean);
 const spy=assetRet('SPY',period);
 const brk=INVESTORS.find(i=>i.k==='brk');
 return html`<div class="wrap" style=${{paddingTop:26}}>
  <div class="eyebrow">Big investors & institutions</div>
  <h2 style=${{fontSize:32,marginTop:4}}>Who is winning, and what they own</h2>
  <p class="mut" style=${{maxWidth:820}}>Ranks famous investors, institutions, funds, commodity players and crypto players by real performance over the period you pick. For people and firms, performance is a ${Tm('holdings clone','clone')}: their disclosed top holdings, weighted, priced with real Yahoo Finance closes. For funds and ETFs it is the fund's own real return. A clone backtests what they hold now, not their actual trades over the period, so it can differ from their real results. Short or put positions are counted as losing at most 100%. The S&P 500 (SPY) did <b class=${spy>=0?'up':'dn'}>${pct(spy)}</b> over the same period.</p>
  <div class="ctl" style=${{marginTop:12,display:'flex',gap:10,flexWrap:'wrap',alignItems:'end'}}>
   <div class="seg" role="tablist">${INV_TABS.map(([k,l])=>html`<button role="tab" aria-selected=${tab===k} class=${tab===k?'on':''} onClick=${()=>setTab(k)}>${l}</button>`)}</div>
   <label>Show<select value=${topN} onChange=${e=>setTopN(+e.target.value)}>${[5,10,15,20,25].map(n=>html`<option value=${n}>Top ${n}</option>`)}</select></label>
   <label>Performance over<select value=${period} onChange=${e=>setPeriod(e.target.value)}>${PERF_P.map(([p])=>html`<option value=${p}>${p==='YTD'?'Year to date':p}</option>`)}</select></label></div>
  <div class="split" style=${{marginTop:14}}><div class="card"><h3>Top ${topN} ${INV_TABS.find(t=>t[0]===tab)[1].toLowerCase()} · ${period==='YTD'?'year to date':period}</h3><${InvRanking} list=${list} period=${period} topN=${topN} go=${go} kind=${tab}/></div>
   <div class="side">${tab==='fut'?html`<div class="card"><h3>Who is positioned where: futures</h3><p class="note">Real ${Tm('Commitments of Traders','cot')} data. Speculators are hedge funds and CTAs ("managed money"); commercials are producers and swap dealers who hedge. Extreme percentiles often mark crowded trades.</p><${COTTable} ids=${['CL=F','NG=F','GC=F','SI=F','HG','PL=F','PA=F','ZC=F','ZS=F','ZW=F','ES=F','NQ=F','RTY=F','ZN=F','6E=F','DX=F']} go=${go}/><div class="note"><a href=${COT_SRC.u} target="_blank" rel="noopener">${COT_SRC.t}</a></div></div>`:
    tab==='cry'?html`<div class="card"><h3>Who is positioned where: crypto</h3><p class="note">Real CFTC data for CME bitcoin and ether futures: leveraged funds (hedge funds) vs asset managers (ETFs and institutions).</p><${COTTable} ids=${['BTC','ETH']} go=${go}/>
      <div class="kv" style=${{marginTop:10}}>${['BTC','ETH'].map(id=>{const c=COT[id];return html`<div><span>${COT_LBL[id]} asset managers net</span><b class=${c.am>=0?'up':'dn'}>${c.am.toLocaleString()} <span class="mut">(${c.amPct}th pct)</span></b></div>`})}</div>
      <h3 style=${{marginTop:14}}>Biggest known holders</h3>${CRYPTO_HOLDERS.map(([n,t,btc,sym])=>html`<div style=${{padding:'7px 0',borderTop:'1px solid var(--line)'}}><b>${n}</b><div class="note">${t} · worth about ${money(btc*BY_ID.BTC.anchor)} at $${Math.round(BY_ID.BTC.anchor).toLocaleString()}/BTC${sym?' · stock '+sym:''}</div></div>`)}
      <p class="note">Live whale-wallet tracking needs an on-chain data feed, which this page cannot reach. Try <a href="https://www.arkhamintelligence.com/" target="_blank" rel="noopener">Arkham</a> or <a href="https://bitinfocharts.com/top-100-richest-bitcoin-addresses.html" target="_blank" rel="noopener">BitInfoCharts</a>.</p></div>`:
    html`<div class="card"><h3>${brk.n}: latest moves</h3><div class="note">${brk.as} · <a href=${brk.src.u} target="_blank" rel="noopener">${brk.src.t}</a></div><p>${autoT(brk.summary)}</p>${brk.moves.map(m=>{const a=BY_ID[m[1]];return html`<div style=${{display:'flex',gap:8,alignItems:'center',padding:'6px 0',borderTop:'1px solid var(--line)'}}><span class=${'pill '+(m[3]==='buy'?'rr-good':m[3]==='sell'?'rr-bad':'rr-mid')}>${m[3]==='buy'?'Bought':m[3]==='sell'?'Sold':'Holds'}</span>${a?html`<button class="btn sm" onClick=${()=>go(a)}>${m[1]}</button>`:html`<b>${m[1]}</b>`}<span>${m[0]}: ${m[2]}</span></div>`})}</div>
     ${INVESTORS.filter(i=>i.k!=='brk'&&i.k!=='cot').map(inv=>html`<div class="card" style=${{marginTop:12}}><h3>${inv.n}</h3><div class="note">${inv.as}</div><p>${autoT(inv.summary)}</p></div>`)}`}
   </div></div>
  <p class="note" style=${{marginTop:12}}>Holdings for people and hedge funds are approximate top positions from public filings (13F, Form 4, congressional reports); weights are rounded and as-of dates vary, so verify with each source link. A 13F shows only US-listed long positions, with a 45-day delay. More: <a href="https://www.dataroma.com/m/home.php" target="_blank" rel="noopener">Dataroma</a> · <a href="https://whalewisdom.com/" target="_blank" rel="noopener">WhaleWisdom</a> · <a href="https://www.capitoltrades.com/trades" target="_blank" rel="noopener">Capitol Trades</a>.</p>
 </div>`}

function holdersOf(id){const out=[];for(const x of [...INV_INDIV,...INV_INST]){const m=x.h.find(([s])=>s===id);if(m&&x.h.length>1)out.push([x.n,m[1]])}return out}
function WhoOwns({a,go}){const hs=holdersOf(a.id);const c=COT[a.id];if(!hs.length&&!c)return null;
 return html`<div class="card" style=${{marginTop:14}}><h3>Big investors & positioning</h3>
  ${hs.length?html`<div class="inv-h">${hs.map(([n,w])=>html`<span class=${'chip '+(w<0?'dn':'')}>${n} <span class="mut">${Math.abs(w)}%${w<0?' short':''}</span></span>`)}</div><div class="note">Approximate share of each investor's disclosed portfolio. <a href="#investors">See rankings</a></div>`:''}
  ${c?html`<div style=${{marginTop:hs.length?10:0}}><${COTTable} ids=${[a.id]} go=${go}/><div class="note">${cotSignal(a.id).note}. <a href=${COT_SRC.u} target="_blank" rel="noopener">CFTC</a></div></div>`:''}</div>`}
