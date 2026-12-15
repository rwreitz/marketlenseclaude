/* ===== MarketLens engine: universe, data generation, forecasting ===== */
let LAST_CLOSE = '2026-12-11';
function ytdBase(){return (+LAST_CLOSE.slice(0,4)-1)+'-12-31'}
const NDAYS = 1520;
const SRC = {
  recap: {t:'Palma Futures weekly recap, Dec 13 2026', u:'https://palmafutures.substack.com/p/sunday-post-recap-and-week-ahead-629'},
  brief: {t:'MarketAlleys daily brief, Dec 12 2026', u:'https://www.marketalleys.com/post/marketalleys-daily-brief-2026-12-12'},
  brk: {t:'Kiplinger: what Berkshire bought and sold in Q3 2026', u:'https://www.kiplinger.com/investing/stocks/stocks-berkshire-hathaway-bought-sold-q3-2026'},
  sp: {t:'S&P 500 constituents (datasets/s-and-p-500-companies on GitHub)', u:'https://github.com/datasets/s-and-p-500-companies'},
  scoop: {t:'IPOScoop calendar and 2026 scorecard', u:'https://www.iposcoop.com/'},
  fool: {t:'Motley Fool on Anthropic, SpaceX and OpenAI IPOs, Dec 12 2026', u:'https://www.fool.com/investing/2026/12/12/openai-could-be-the-biggest-ipo-of-2027-here-s-what-the-anthropic-and-spacex-ipos-taught-me/'},
  cb: {t:'Crunchbase: 15 companies to watch for a 2027 IPO', u:'https://news.crunchbase.com/public/ipo/startup-predictions-2027-openai-anduril-oura-whoop-discord/'},
  sec13f: {t:'SEC EDGAR 13F filings search', u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&type=13F-HR'},
};

/* ---------- RNG ---------- */
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(r){let u=0,v=0;while(!u)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function normCdf(x){const t=1/(1+.2316419*Math.abs(x));const d=.3989423*Math.exp(-x*x/2);const p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p}

/* ---------- business-day calendar ---------- */
const NYSE_HOL=new Set(['2021-12-24','2022-01-17','2022-02-21','2022-04-15','2022-05-30','2022-06-20','2022-07-04','2022-09-05','2022-11-24','2022-12-26','2023-01-02','2023-01-16','2023-02-20','2023-04-07','2023-05-29','2023-06-19','2023-07-04','2023-09-04','2023-11-23','2023-12-25','2024-01-01','2024-01-15','2024-02-19','2024-03-29','2024-05-27','2024-06-19','2024-07-04','2024-09-02','2024-11-28','2024-12-25','2025-01-01','2025-01-09','2025-01-20','2025-02-17','2025-04-18','2025-05-26','2025-06-19','2025-07-04','2025-09-01','2025-11-27','2025-12-25','2026-01-01','2026-01-19','2026-02-16','2026-04-03','2026-05-25','2026-06-19','2026-07-03','2026-09-07','2026-11-26','2026-12-25','2027-01-01','2027-01-18','2027-02-15','2027-03-26','2027-05-31','2027-06-18','2027-07-05','2027-09-06','2027-11-25','2027-12-24']);
function isTD(s){const w=new Date(s+'T12:00:00').getDay();return w>0&&w<6&&!NYSE_HOL.has(s)}
const DATES=(()=>{const out=[];const d=new Date(LAST_CLOSE+'T12:00:00');while(out.length<NDAYS){const s=d.toISOString().slice(0,10);if(isTD(s))out.push(s);d.setDate(d.getDate()-1)}return out.reverse()})();
const DIDX=Object.fromEntries(DATES.map((d,i)=>[d,i]));
function nearIdx(ds){if(DIDX[ds]!=null)return DIDX[ds];let lo=0,hi=DATES.length-1;while(lo<hi){const m=(lo+hi)>>1;if(DATES[m]<ds)lo=m+1;else hi=m}return lo}

/* ---------- real macro events (used for annotations and to shape modeled paths) ---------- */
const EVENTS=[
 {d:'2022-01-05',s:'eq',t:'Fed minutes signal faster tightening',w:'Minutes showed the Fed could shrink its balance sheet soon; rate-sensitive growth and tech stocks sold off hard.',sh:{eq:-.02,cr:-.05}},
 {d:'2022-02-24',s:'all',t:'Russia invades Ukraine',w:'Oil, wheat and metals spiked on supply fears; stocks gapped down then rebounded intraday.',sh:{oil:.05,gold:.015,ag:.05}},
 {d:'2022-03-16',s:'all',t:'Fed begins hiking cycle (+0.25%)',w:'First rate hike since 2018 started the fastest tightening cycle in decades.',sh:{eq:.022}},
 {d:'2022-05-09',s:'cr',t:'TerraUSD / LUNA collapse',w:'An algorithmic stablecoin lost its peg, wiping out ~$40B and dragging all crypto lower.',sh:{cr:-.12}},
 {d:'2022-06-13',s:'all',t:'8.6% CPI shock, S&P enters bear market',w:'Hotter inflation forced expectations of a 0.75% hike (delivered Jun 15); crypto lenders froze withdrawals.',sh:{eq:-.039,cr:-.15}},
 {d:'2022-11-08',s:'cr',t:'FTX collapse',w:'Exchange insolvency triggered contagion across crypto lenders and tokens.',sh:{cr:-.14}},
 {d:'2022-11-10',s:'all',t:'Cooler CPI sparks huge rally',w:'Inflation came in below forecasts; the S&P 500 gained about 5.5% in a day.',sh:{eq:.055,cr:.08}},
 {d:'2023-03-10',s:'all',t:'Silicon Valley Bank fails',w:'Bank run led to regional bank contagion fears; USDC briefly lost its peg.',sh:{eq:-.015,cr:-.06,fin:-.05,gold:.02}},
 {d:'2023-05-25',s:'tech',t:'Nvidia AI guidance blowout',w:'Nvidia guided far above estimates on AI data-center demand, igniting the AI trade.',sh:{tech:.02}},
 {d:'2023-12-13',s:'all',t:'Fed pivots to projected cuts',w:'The Fed signaled rate cuts for 2024; stocks and bonds rallied.',sh:{eq:.014,rate:.01,gold:.02}},
 {d:'2024-01-10',s:'cr',t:'Spot bitcoin ETFs approved',w:'SEC approved spot bitcoin ETFs, opening crypto to mainstream brokerage money.',sh:{cr:.03}},
 {d:'2024-04-19',s:'cr',t:'Bitcoin halving',w:'Block rewards halved, cutting new supply; historically followed by long-run strength.',sh:{}},
 {d:'2024-08-05',s:'all',t:'Yen carry-trade unwind',w:'A sharp yen rally forced global deleveraging; VIX spiked above 60 intraday.',sh:{eq:-.03,cr:-.12}},
 {d:'2024-09-18',s:'all',t:'Fed cuts 0.50%',w:'First cut of the easing cycle, larger than many expected.',sh:{eq:.005,gold:.01}},
 {d:'2024-11-06',s:'all',t:'Post-election rally',w:'Stocks, small caps and crypto surged on expectations of deregulation and tax cuts.',sh:{eq:.025,cr:.08}},
 {d:'2025-01-27',s:'tech',t:'DeepSeek shock',w:'A low-cost Chinese AI model raised doubts about AI capex; Nvidia fell about 17% in a day.',sh:{eq:-.015,tech:-.03}},
 {d:'2025-04-03',s:'all',t:'"Liberation Day" tariffs',w:'Sweeping US tariffs triggered one of the sharpest two-day selloffs on record.',sh:{eq:-.048,oil:-.06,cr:-.05}},
 {d:'2025-04-04',s:'all',t:'Tariff selloff day two',w:'China retaliated; the S&P 500 fell about 6% more.',sh:{eq:-.06,oil:-.07,cr:-.04}},
 {d:'2025-04-09',s:'all',t:'90-day tariff pause',w:'A pause on most tariffs sparked a ~9.5% S&P 500 rally, one of its biggest days ever.',sh:{eq:.095,cr:.08,oil:.04}},
 {d:'2025-07-18',s:'cr',t:'GENIUS stablecoin act signed',w:'First US federal framework for stablecoins became law.',sh:{cr:.03}},
 {d:'2025-09-17',s:'all',t:'Fed resumes cuts (-0.25%)',w:'The Fed restarted rate cuts citing a softer labor market.',sh:{gold:.01}},
 {d:'2026-12-09',s:'all',t:'Fed hikes 0.25%, signals more',w:'A surprise-leaning hike after a firm CPI print; markets priced more hikes in 2027.',sh:{eq:-.012,gold:-.01},src:'recap'},
 {d:'2026-12-10',s:'all',t:'Broad selloff; regional banks extend record skid',w:'Nearly every sector fell including AI and chips; regional banks posted a record 10 straight losing sessions; crude fell over 7% on the week.',sh:{eq:-.025,oil:-.04,fin:-.02},src:'recap'},
];
const EVBYD={};EVENTS.forEach(e=>{EVBYD[DIDX[e.d]!=null?e.d:DATES[nearIdx(e.d)]]=e});

/* yearly calendar-return targets for the modeled factor paths */
const YR={eq:{2021:.20,2022:-.19,2023:.24,2024:.23,2025:.16,2026:.03},cr:{2021:.3,2022:-.64,2023:1.5,2024:1.2,2025:-.1,2026:-.45},
 oil:{2021:.3,2022:.07,2023:-.1,2024:0,2025:-.12,2026:.18},gold:{2021:-.04,2022:0,2023:.13,2024:.27,2025:.55,2026:.05},
 rate:{2021:-.03,2022:-.17,2023:.03,2024:-.03,2025:.04,2026:-.06},ag:{2021:.2,2022:.1,2023:-.15,2024:-.1,2025:-.05,2026:.02}};
const FVOL={eq:.15,cr:.6,oil:.36,gold:.15,rate:.08,ag:.22,tech:.12,fin:.12};
const FACT=(()=>{const r=rng(42),F={};for(const k of Object.keys(FVOL)){const a=new Float64Array(NDAYS);const sd=FVOL[k]/Math.sqrt(252);for(let i=0;i<NDAYS;i++){const y=+DATES[i].slice(0,4);const tgt=(YR[k]?.[y]??(k==='tech'?.04:0));a[i]=Math.log(1+tgt)/252-sd*sd/2+sd*gauss(r);const ev=EVBYD[DATES[i]];if(ev&&ev.sh[k]!=null)a[i]+=ev.sh[k]}F[k]=a}return F})();

/* ---------- universe ---------- */
const SECT_BETA={'Information Technology':{eq:1.25,tech:1},'Communication Services':{eq:1.1,tech:.6},'Consumer Discretionary':{eq:1.15},'Financials':{eq:1.05,fin:1,rate:.3},'Energy':{eq:.7,oil:.7},'Utilities':{eq:.5,rate:.6},'Real Estate':{eq:.8,rate:.7},'Health Care':{eq:.75},'Consumer Staples':{eq:.55},'Industrials':{eq:1},'Materials':{eq:.95,gold:.15}};
// approximate anchor prices for modeled series (NOT live quotes) — keeps scale realistic
const ANCH={AAPL:262,MSFT:470,NVDA:128,AMZN:228,GOOGL:252,GOOG:254,META:687,TSLA:395,'BRK.B':498,AVGO:340,JPM:298,V:345,UNH:330,XOM:116,LLY:910,MA:575,JNJ:178,PG:152,HD:380,COST:940,ORCL:205,BAC:47,KO:70,CVX:150,NFLX:96,AMD:215,CRM:250,PEP:146,WMT:104,DIS:112,INTC:38,PLTR:168,DAL:66,LEN:118,M:23,KR:66,COF:205,DVA:128,NUE:150,AXP:355,OXY:44,MCO:490,KHC:27,CB:285,VRSN:255,MCK:760,WM:222,CAT:560,DE:470,ECL:265,FDX:285};
const SP_UNI=SP.rows.map(([s,n,si,sub])=>({id:s,sym:s,name:n,cls:'stock',sector:SP.secs[si],sub}));
const ETF=[['SPY','SPDR S&P 500 ETF',705.29,{eq:1},.03,'brief'],['QQQ','Invesco QQQ (Nasdaq-100)',640.57,{eq:1.15,tech:.7},.05,'brief'],['DIA','SPDR Dow Jones ETF',490,{eq:.95},.03],['IWM','iShares Russell 2000',262,{eq:1.2,fin:.3},.08],['VTI','Vanguard Total Market',345,{eq:1},.03],['XLK','Technology Select SPDR',285,{eq:1.2,tech:1},.06],['XLF','Financial Select SPDR',52,{eq:1.05,fin:1},.05],['XLE','Energy Select SPDR',88,{eq:.6,oil:.75},.08],['SMH','VanEck Semiconductor',290,{eq:1.4,tech:1.4},.1],['ARKK','ARK Innovation',62,{eq:1.6,tech:1.2,cr:.15},.2],['TLT','iShares 20+ Yr Treasury',84,{rate:2.2},.04],['EEM','iShares Emerging Markets',47,{eq:.8},.08],['IBIT','iShares Bitcoin Trust',26.9,{cr:1},.02],['GLD','SPDR Gold Shares',340.79,{gold:1},.01,'brief'],['SLV','iShares Silver Trust',41,{gold:1.25},.12],['PPLT','abrdn Platinum ETF',128,{gold:.7,eq:.2},.15],['GDX','VanEck Gold Miners',62,{gold:1.8,eq:.4},.15]].map(([s,n,p,b,iv,src])=>({id:s,sym:s,name:n,cls:(['GLD','SLV','PPLT','GDX'].includes(s)?'metal':'etf'),sector:'ETF',sub:'Exchange-traded fund',anchor:p,betas:b,ivol:iv,ref:src?{px:p,src}:null}));
const METALS=[['HG','Copper futures (USD/lb)',5.05,{eq:.4,oil:.2},.2]].map(([s,n,p,b,iv,src])=>({id:s,sym:s,name:n,cls:'metal',sector:'Precious metals',sub:s==='HG'?'Industrial metal':'Precious metal',anchor:p,betas:b,ivol:iv,ref:src?{px:p,src}:null}));
const FUT=[['ES','E-mini S&P 500 futures',7080,{eq:1},.01,'recap'],['NQ','E-mini Nasdaq-100 futures',26350,{eq:1.15,tech:.7},.02,'recap'],['YM','E-mini Dow futures',49050,{eq:.95},.01,'recap'],['RTY','E-mini Russell 2000 futures',2650,{eq:1.2,fin:.3},.05,'recap'],['CL','WTI crude oil futures',76.96,{oil:1},.05,'recap'],['BZ','Brent crude futures',84.77,{oil:1},.05,'recap'],['NG','Natural gas futures',4.1,{oil:.3},.5],['GC','Gold futures (COMEX)',3745,{gold:1},.01,'recap'],['SI','Silver futures (COMEX)',44.2,{gold:1.3},.14],['PL','Platinum futures (NYMEX)',1490,{gold:.7,eq:.2},.16],['PA','Palladium futures (NYMEX)',1155,{gold:.5,eq:.3},.25],['ZC','Corn futures',452,{ag:1},.08],['ZS','Soybean futures',1060,{ag:.9},.08],['ZW','Wheat futures',560,{ag:1.1},.1],['ZN','10-Year T-Note futures',108.5,{rate:1},.02],['6E','Euro FX futures',1.082,{rate:.1},.06,'brief'],['DX','US Dollar Index futures',105.49,{rate:-.1},.04,'recap']].map(([s,n,p,b,iv,src])=>({id:s+'=F',sym:s,name:n,cls:['GC','SI','PL','PA'].includes(s)?'metal':'future',sector:'Futures',sub:'Futures contract (front month, continuous)',anchor:p,betas:b,ivol:iv,ref:src?{px:p,src}:null,fut:true}));
const CRY=[['BTC','Bitcoin','bitcoin',47524,1,.25,'brief'],['ETH','Ethereum','ethereum',1459,1.15,.3,'brief'],['SOL','Solana','solana',57.98,1.4,.45,'brief'],['XRP','XRP','ripple',.7819,1.1,.5,'brief'],['BNB','BNB','binancecoin',560,.9,.35],['DOGE','Dogecoin','dogecoin',.11,1.4,.6],['ADA','Cardano','cardano',.33,1.3,.5],['TRX','TRON','tron',.2,.7,.35],['AVAX','Avalanche','avalanche-2',11.5,1.4,.55],['LINK','Chainlink','chainlink',8.4,1.3,.5],['DOT','Polkadot','polkadot',2.4,1.3,.55],['LTC','Litecoin','litecoin',58,1,.45],['BCH','Bitcoin Cash','bitcoin-cash',290,1,.5],['XLM','Stellar','stellar',.17,1.1,.5],['SHIB','Shiba Inu','shiba-inu',.0000072,1.4,.65],['TON','Toncoin','the-open-network',1.9,1,.5],['SUI','Sui','sui',1.25,1.5,.7],['NEAR','NEAR Protocol','near',1.2,1.4,.6],['UNI','Uniswap','uniswap',3.9,1.3,.55],['APT','Aptos','aptos',2.1,1.4,.6],['ATOM','Cosmos','cosmos',2.2,1.2,.5],['HBAR','Hedera','hedera-hashgraph',.085,1.2,.55],['AAVE','Aave','aave',120,1.3,.55],['ARB','Arbitrum','arbitrum',.16,1.4,.6],['OP','Optimism','optimism',.22,1.4,.6],['ETC','Ethereum Classic','ethereum-classic',7.5,1.1,.5],['FIL','Filecoin','filecoin',1.3,1.3,.55],['ICP','Internet Computer','internet-computer',2.6,1.3,.6],['PEPE','Pepe','pepe',.0000035,1.6,.8],['RENDER','Render','render-token',1.6,1.5,.65]].map(([s,n,cg,p,b,iv,src])=>({id:s,sym:s,name:n,cls:'crypto',sector:'Crypto',sub:'Cryptocurrency',anchor:p,betas:{cr:b},ivol:iv,cg,ref:src?{px:p,src}:null}));
const IPOD=[['ANT','Anthropic',121.64,83,'2026-11-12','Information Technology'],['SPCX','SpaceX',144.76,135,'2026-06-12','Industrials']].map(([s,n,p,ip,d,sec])=>({id:s,sym:s,name:n,cls:'stock',sector:sec,sub:'Recent IPO (priced '+d.slice(0,7)+' at $'+ip+')',anchor:p,ipoPx:ip,ipoDate:d,betas:{eq:1.4,tech:sec.startsWith('Info')?1.3:.4},ivol:.55,ref:{px:p,src:'fool'}}));
const UNIVERSE=[...ETF,...METALS,...FUT,...CRY,...IPOD,...SP_UNI];
const BY_ID=Object.fromEntries(UNIVERSE.map(a=>[a.id,a]));
UNIVERSE.forEach(a=>{a.slug=a.id.replace(/[^A-Za-z0-9]/g,'-');
 if(a.cls==='stock'&&!a.betas){a.betas={...(SECT_BETA[a.sector]||{eq:1})};const r=rng(hash(a.id+'b'));for(const k in a.betas)a.betas[k]*=.75+r()*.5;a.ivol=.16+r()*.22+(a.sector==='Information Technology'?.08:0);a.anchor=ANCH[a.id]||Math.round((15+Math.exp(gauss(r)*.9+4.3))*100)/100}});
/* ---------- real Yahoo Finance data (downloaded Dec 14 2026) ---------- */
const YOFF=[1,2,3,4,5,10,15,21,42,63,84,105,126,189,252,315,378,441,504,630,756,882,1008,1134,1260];
const YK=['px','d','n','A','v63','v252','rsi','s50','s200','x','mh','sl1','sl3','dd','dv','nt','nc','cur'];
UNIVERSE.forEach(a=>{const r=YREAL[a.id];if(!r)return;const Y={};YK.forEach((k,i)=>Y[k]=r[i]);
 a.anchor=Y.px;if(a.ref)a.ref.px=Y.px;if(Y.n<2){a.Ypx=Y;return}
 Y.P=[];Y.A.forEach((v,j)=>{if(v!=null&&YOFF[j]<=Y.n-1)Y.P.push([ybd(a,YOFF[j]),v])});Y.nb=ybd(a,Y.n-1);
 a.Y=Y;if(Y.v252>0)a.ivol=Y.v252/1e4*Math.sqrt(a.cls==='crypto'?365:252);
 if(YNEWS[a.id])a.ynews=YNEWS[a.id].map(([t,s,d])=>({t,s,d}));
 if(Y.cur==='USX')a.sub=(a.sub||'')+' · quoted in US cents';});
function ybd(a,k){if(a.cls!=='crypto')return k;const d=new Date(LAST_CLOSE+'T12:00:00');d.setDate(d.getDate()-k);const s=d.toISOString().slice(0,10);let n=0;for(let i=DATES.length-1;i>=0&&DATES[i]>s;i--)n++;return n} // bars back -> business days back
const BY_SLUG=Object.fromEntries(UNIVERSE.map(a=>[a.slug,a]));
const SPECIFIC={NVDA:{'2023-05-25':.24,'2025-01-27':-.17},META:{'2022-02-03':-.26,'2023-02-02':.23},'BRK.B':{},TSLA:{'2024-10-24':.22,'2024-11-06':.15},PLTR:{'2024-11-05':.23}};

/* ---------- modeled series (deterministic) ---------- */
function genCloses(a){
 if(a._c)return a._c;
 const r=rng(hash(a.id)),c=new Float32Array(NDAYS),v=new Float32Array(NDAYS);
 const isd=(a.ivol||.25)/Math.sqrt(252),alpha=(gauss(r)*(a.cls==='crypto'?.25:.07))/252;
 let lp=0,start=0;
 if(a.ipoDate){start=nearIdx(a.ipoDate)}
 const sp=SPECIFIC[a.id]||{};const earn=(a.cls==='stock');const eOff=Math.floor(r()*20);
 for(let i=0;i<NDAYS;i++){
  let x=alpha-isd*isd/2+isd*gauss(r);
  for(const k in a.betas)x+=a.betas[k]*FACT[k][i];
  if(earn&&(i+eOff)%63===0)x+=gauss(r)*(a.ivol*.15);
  if(sp[DATES[i]]!=null)x+=sp[DATES[i]];
  if(i>0)lp+=x;c[i]=lp;
  v[i]=Math.exp(gauss(r)*.35)*(1+Math.abs(x)/(isd*3+1e-9));
 }
 if(a.Y){ // bridge modeled daily wiggle through real Yahoo checkpoints
  const Y=a.Y,last=NDAYS-1,lpx=Math.log(Y.px);start=Math.max(0,last-Y.nb);
  const pts=[[last,0]];[...Y.P].sort((p,q)=>p[0]-q[0]).forEach(([b,v])=>{const ix=last-b;if(ix>=start&&ix<pts[pts.length-1][0])pts.push([ix,v/1000])});
  a._rd=pts.map(p=>DATES[p[0]]);
  if(pts[pts.length-1][0]>start)pts.push([start,pts[pts.length-1][1]]);
  pts.reverse();const L=Float64Array.from(c),off=L[last];
  let j=0;for(let i=0;i<NDAYS;i++){if(i<start){c[i]=NaN;continue}while(j<pts.length-2&&i>pts[j+1][0])j++;
   const [i0,t0]=pts[j],[i1,t1]=pts[j+1];const e0=lpx+t0-(L[i0]-off),e1=lpx+t1-(L[i1]-off);const w=i1>i0?(i-i0)/(i1-i0):0;
   c[i]=Math.exp(L[i]-off+e0+(e1-e0)*w)}
  c[last]=Y.px;a._c=c;a._v=v;a._start=start;return c}
 // scale so last close equals anchor; pre-IPO = NaN
 const k=Math.log(a.anchor)-c[NDAYS-1];
 if(a.ipoDate){ // pin IPO-day open near IPO price
  const adj=(Math.log(a.anchor)-Math.log(a.ipoPx*1.15)-(c[NDAYS-1]-c[start]))/(NDAYS-1-start);
  const c0=c[start];for(let i=start;i<NDAYS;i++)c[i]=Math.log(a.ipoPx*1.15)+(c[i]-c0)+adj*(i-start);
  for(let i=0;i<NDAYS;i++)c[i]=i<start?NaN:Math.exp(c[i]);
 } else for(let i=0;i<NDAYS;i++)c[i]=Math.exp(c[i]+k);
 a._c=c;a._v=v;a._start=start;return c}
function series(a){ // OHLCV objects for charting
 if(a.liveSeries)return a.liveSeries;
 const c=genCloses(a),v=a._v,r=rng(hash(a.id+'o')),out=[];const isd=(a.ivol||.25)/Math.sqrt(252);
 const baseVol=a.Y&&a.Y.dv>0?a.Y.dv*1e6/a.Y.px:a.cls==='crypto'?2e9:a.cls==='stock'?8e6:a.fut?3e5:5e6;
 for(let i=a._start;i<NDAYS;i++){const cl=c[i];const pc=i>a._start?c[i-1]:cl;const o=pc*Math.exp(gauss(r)*isd*.3);const h=Math.max(o,cl)*Math.exp(Math.abs(gauss(r))*isd*.6);const l=Math.min(o,cl)*Math.exp(-Math.abs(gauss(r))*isd*.6);out.push({d:DATES[i],t:new Date(DATES[i]+'T12:00:00'),o,h,l,c:cl,v:baseVol*v[i]})}
 return out}
function closesOf(a){return a.liveSeries?Float32Array.from(a.liveSeries.map(x=>x.c)):genCloses(a).subarray(a._start||0)}

/* ---------- signals that are not price-based ---------- */
const SMART={ // real disclosed positions (see sources); value in [-1,1]
 AAPL:[['brk','Berkshire: largest holding (~25% of stock portfolio)',.35]],BAC:[['brk','Berkshire: trimmed <6% in Q3 2026, still top-5',-.15]],DAL:[['brk','Berkshire: added ~12% in Q3 2026 (64M+ shares)',.55]],
 LEN:[['brk','Berkshire: Class A stake up 99% in Q3 2026',.65]],M:[['brk','Berkshire: added <3% in Q3 2026 (2nd straight add)',.3]],KR:[['brk','Berkshire: trimmed >10% in Q3 2026',-.3]],
 COF:[['brk','Berkshire: cut 62% in Q3 2026',-.6]],DVA:[['brk','Berkshire: trimmed <1% in Q3 2026',-.05]],NUE:[['brk','Berkshire: trimmed ~15% in Q3 2026',-.3]],
 AXP:[['brk','Berkshire: long-term core holding',.3]],KO:[['brk','Berkshire: long-term core holding',.3]],CVX:[['brk','Berkshire: top-10 holding',.2]],OXY:[['brk','Berkshire: major holder',.2]],MCO:[['brk','Berkshire: long-term holding',.2]],CB:[['brk','Berkshire: holding (added in 2025)',.25]],GOOGL:[['brk','Berkshire: bought Alphabet in 2025-26',.4]],
 MSFT:[['gates','Gates Foundation Trust: largest holding historically, trimmed in 2025',.05]],'BRK.B':[['gates','Gates Foundation Trust: large holding',.25]],WM:[['gates','Gates Foundation Trust: core holding',.25]],CAT:[['gates','Gates Foundation Trust: core holding',.2]],DE:[['gates','Gates Foundation Trust: core holding',.2]],WMT:[['gates','Gates Foundation Trust: holding',.15]],ECL:[['gates','Gates Foundation Trust: holding',.15]],
 TSLA:[['musk','Elon Musk: largest shareholder; bought ~$1B of shares in Sept 2025',.5]],DOGE:[['musk','Elon Musk: long-time public supporter of Dogecoin',.3]],
 NVDA:[['burry','Michael Burry/Scion: disclosed puts in Q3 2025 13F (bearish)',-.35]],PLTR:[['burry','Michael Burry/Scion: disclosed puts in Q3 2025 13F (bearish)',-.4]],
};
const INVESTORS=[
 {k:'brk',n:'Berkshire Hathaway (Warren Buffett, Greg Abel)',as:'Q3 2026 13F, filed Nov 2026',src:SRC.brk,real:true,summary:'Net seller of about $426M of stock in Q3. Apple is still about 25% of the stock portfolio; top 10 holdings are about 90% of value.',
  moves:[['Bending Spoons','BSP','New position, 20M+ shares (~$689M)','buy'],['Lennar (Class A)','LEN','+99%','buy'],['Lennar (Class B)','LEN.B','+86%','buy'],['Delta Air Lines','DAL','+12%, 64M+ shares (~$5.4B)','buy'],['Macy\'s','M','up to +3%, 7.5M shares','buy'],['Capital One','COF','-62%','sell'],['Nucor','NUE','about -15%','sell'],['Kroger','KR','more than -10%','sell'],['Bank of America','BAC','down up to 6% (still top 5)','sell'],['DaVita','DVA','down under 1%','sell']]},
 {k:'gates',n:'Gates Foundation Trust (Bill Gates)',as:'2025 13F filings; not re-checked for 2026',src:SRC.sec13f,real:true,summary:'Concentrated, long-term holdings: Microsoft (cut sharply in 2025), Berkshire Hathaway, Waste Management, Canadian National Railway, Caterpillar, Deere, Walmart, Ecolab.',moves:[['Microsoft','MSFT','Large 2025 reduction','sell'],['Berkshire Hathaway','BRK.B','Core holding','hold'],['Waste Management','WM','Core holding','hold'],['Caterpillar','CAT','Core holding','hold'],['Deere','DE','Core holding','hold'],['Walmart','WMT','Holding','hold'],['Ecolab','ECL','Holding','hold']]},
 {k:'musk',n:'Elon Musk',as:'Form 4 filings and public posts through 2025',src:{t:'SEC EDGAR Tesla insider filings',u:'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=0001318605&type=4'},real:true,summary:'Largest Tesla shareholder; bought about $1B of TSLA on the open market in Sept 2025. His posts move Dogecoin and Tesla; SpaceX (SPCX) listed in June 2026.',moves:[['Tesla','TSLA','~$1B open-market buy (Sept 2025)','buy'],['Dogecoin','DOGE','Frequent public support','hold'],['SpaceX','SPCX','Founder/CEO; IPO June 2026','hold']]},
 {k:'cot',n:'CFTC positioning (big speculators)',as:'Commitments of Traders, Dec 8 2026 report',src:{t:'CFTC Commitments of Traders',u:'https://publicreporting.cftc.gov/'},real:true,summary:'',moves:[]},
 {k:'burry',n:'Michael Burry (Scion)',as:'Q3 2025 13F (Scion deregistered later in 2025)',src:SRC.sec13f,real:true,summary:'Disclosed put options against Nvidia and Palantir, a bearish bet on AI valuations.',moves:[['Nvidia','NVDA','Puts (bearish)','sell'],['Palantir','PLTR','Puts (bearish)','sell']]},
];
function demoSignals(a){
 if(a._sig)return a._sig;const r=rng(hash(a.id+'s'));const c=closesOf(a);const n=c.length;const r21=n>22?c[n-1]/c[n-22]-1:0;
 const s={sent:clamp(Math.tanh(r21/.08)*.5,-1,1),sentSrc:'model',
  insider:a.cls==='stock'?clamp(-.12+gauss(r)*.3,-1,1):null,insSrc:'model',
  analyst:(a.cls==='stock')?clamp(.2+gauss(r)*.3,-1,1):null,anSrc:'model',
  smart:SMART[a.id]?SMART[a.id].reduce((x,m)=>x+m[2],0):null,smartNotes:SMART[a.id]||[],
  social:clamp(Math.tanh(r21/.1),-1,1),socialSrc:'Estimate: there is no social-media feed, so this tracks the last month of price action'};s.insider=null;s.analyst=null;
 if(a.cls==='crypto'||a.cls==='future'||a.cls==='metal'||a.cls==='etf'){s.insider=null}
 if(s.smart==null&&typeof COT!=='undefined'&&COT[a.id]){const cs=cotSignal(a.id);s.smart=cs.v;s.smartNotes=[['cot',cs.note,cs.v]]}
 if(a.Y&&a.Y.nc>0){s.sent=clamp(a.Y.nt/Math.max(4,a.Y.nc)*1.6,-1,1);s.sentSrc='Yahoo Finance headlines ('+a.Y.nc+' recent stories), keyword tone'}
 a._sig=s;return s}

/* ---------- indicators ---------- */
function sma(c,k,end=c.length){if(end<k)return NaN;let s=0;for(let i=end-k;i<end;i++)s+=c[i];return s/k}
function ema(c,k){const out=new Float64Array(c.length);const a=2/(k+1);out[0]=c[0];for(let i=1;i<c.length;i++)out[i]=a*c[i]+(1-a)*out[i-1];return out}
function rsi(c,k=14,end=c.length){if(end<k+2)return 50;let g=0,l=0;const st=Math.max(1,end-k*6);for(let i=st;i<end;i++){const d=c[i]-c[i-1];const up=Math.max(d,0),dn=Math.max(-d,0);if(i<st+k){g+=up/k;l+=dn/k}else{g=(g*(k-1)+up)/k;l=(l*(k-1)+dn)/k}}return l===0?100:100-100/(1+g/l)}
function sdLog(c,k){const n=c.length;k=Math.min(k,n-1);if(k<5)return .02;let m=0;const r=[];for(let i=n-k;i<n;i++){const x=Math.log(c[i]/c[i-1]);r.push(x);m+=x}m/=k;let s=0;for(const x of r)s+=(x-m)**2;return Math.sqrt(s/(k-1))}
function slope(c,k){const n=c.length;k=Math.min(k,n);if(k<10)return 0;let sx=0,sy=0,sxx=0,sxy=0;for(let j=0;j<k;j++){const y=Math.log(c[n-k+j]);sx+=j;sy+=y;sxx+=j*j;sxy+=j*y}return(k*sxy-sx*sy)/(k*sxx-sx*sx)}
function maxDD(c,k){const n=c.length;let pk=0,dd=0;for(let i=Math.max(0,n-k);i<n;i++){pk=Math.max(pk,c[i]);dd=Math.min(dd,c[i]/pk-1)}return dd}
function macdHist(c){if(c.length<40)return 0;const e12=ema(c,12),e26=ema(c,26);const m=e12.map((x,i)=>x-e26[i]);const s=ema(m,9);return m[m.length-1]-s[s.length-1]}

/* ---------- forecasting ---------- */
const PERIODS=[['1D',1],['1W',5],['1M',21],['3M',63],['6M',126],['1Y',252],['2Y',504],['3Y',756],['4Y',1008],['5Y',1260]];
const PLABEL={'1D':'1 day','1W':'1 week','1M':'1 month','3M':'quarter','6M':'6 months','1Y':'1 year','2Y':'2 years','3Y':'3 years','4Y':'4 years','5Y':'5 years'};
const FNAMES={mom:'Momentum',trend:'Trend (50/200-day)',rsi:'RSI mean-reversion',macd:'MACD',drift:'Regression drift',sent:'News sentiment',social:'Social buzz',insider:'Insider activity',analyst:'Analyst consensus',smart:'Notable investors',risk:'Volatility / drawdown'};
function weights(h){if(h<=5)return{mom:.14,rsi:.22,macd:.18,sent:.16,social:.12,trend:.08,drift:.04,insider:.02,analyst:.02,smart:.02};
 if(h<=126)return{mom:.22,trend:.18,macd:.08,rsi:.06,sent:.1,social:.05,insider:.1,analyst:.1,drift:.07,smart:.04};
 return{trend:.18,drift:.22,mom:.14,analyst:.12,insider:.1,smart:.12,sent:.06,social:.02,rsi:.02,macd:.02}}
const BASE={stock:.08,etf:.07,crypto:.04,future:.02,metal:.04};
function forecast(a,h,risk='balanced'){
 const c=closesOf(a),n=c.length,px=c[n-1];const sig=demoSignals(a);
 const Y=a.Y;const sd=Y&&Y.v252>0?(h<=21&&Y.v63>0?Y.v63:Y.v252)/1e4:sdLog(c,h<=21?63:252);const lb=clamp(h,5,252);
 const f={};
 f.mom=n>lb+1?Math.tanh(Math.log(px/c[n-1-lb])/(sd*Math.sqrt(lb))/1.5):0;
 if(Y&&Y.s200!=null&&Y.x!=null)f.trend=Math.tanh((Y.s200/1e3+Y.x/1e3)*4);else{const s50=sma(c,Math.min(50,n)),s200=sma(c,Math.min(200,n));f.trend=Math.tanh(((px/s200-1)+(s50/s200-1))*4)}
 const R=Y&&Y.rsi!=null?Y.rsi:rsi(c);f.rsi=clamp((50-R)/35,-1,1);
 f.macd=Math.tanh((Y&&Y.mh!=null?Y.mh/1e4:macdHist(c)/px)/sd*2);
 const sl=Y&&Y.sl1!=null?(h>252&&Y.sl3!=null?Y.sl3:Y.sl1)/1e5:slope(c,Math.min(n,Math.max(2*h,252)));f.drift=Math.tanh(sl*252/(sd*Math.sqrt(252)));
 f.sent=sig.sentSrc!=='model'?sig.sent:null;f.social=null;f.insider=sig.insSrc&&sig.insSrc!=='model'?sig.insider:null;f.analyst=sig.anSrc&&sig.anSrc!=='model'?sig.analyst:null;f.smart=sig.smart!=null?clamp(sig.smart,-1,1):null;
 const W=weights(h);let S=0,wt=0;const contrib={};
 for(const k in W){if(f[k]==null||isNaN(f[k]))continue;contrib[k]=W[k]*f[k];S+=contrib[k];wt+=W[k]}
 S/=wt;for(const k in contrib)contrib[k]/=wt;
 const cal=a.cls==='crypto'?7/5:1,sh=sd*Math.sqrt(h*cal);const E=edgeOf(a,h);
 const base=Math.log(1+BASE[a.cls])*h/252*.6,sigMax=S*.45*sd*Math.sqrt(Math.min(h,63)*cal);
 const mu=base+sigMax*E.k,rawMu=base+sigMax;
 const er=Math.exp(mu)-1,pUp=normCdf(mu/sh);
 const q=z=>px*Math.exp(mu+z*sh);
 const target=q(.8416),stop=q(-.8416),up=Math.log(target/px),dn=Math.log(px/stop),rr=dn<=1e-9?9.99:Math.max(0,Math.min(9.99,up/dn));
 const volA=sd*Math.sqrt(a.cls==='crypto'?365:252),dd=Y&&Y.dd!=null?Y.dd/1e3:maxDD(c,252);
 let rank=risk==='aggressive'?rawMu*3+S*.2:risk==='conservative'?rawMu/sh-volA*.8+dd*.5:rawMu/sh;
 let agree=0,tw=0;for(const k in contrib){tw+=Math.abs(contrib[k]);if(Math.sign(contrib[k])===Math.sign(S))agree+=Math.abs(contrib[k])}
 const conf=E.n>=12?Math.round(E.hit*100):50;
 const past=n>h?px/c[n-1-h]-1:NaN;
 const riskLvl=volA<.22?'Low':volA<.45?'Medium':volA<.8?'High':'Very high';
 return{a,h,px,S,f,contrib,mu,sh,edge:E,er,pUp,p10:q(-1.2816),p50:q(0),p90:q(1.2816),target,stop,rr,volA,dd,rsi:R,score:Math.round(50+50*Math.tanh(rank*1.2)),rank,conf,past,riskLvl}}
function edgeOf(a,h){const g=a.cls==='etf'||a.cls==='stock'?'stocks':(a.fut||a.id==='HG')?'fut':a.cls;const key='e|'+g+'|'+h;if(TR_CACHE[key])return TR_CACHE[key];
 let T=null,b=null;try{T=trackRecord(g,h);b=trackBase(g,h)}catch(err){}
 if(!T||T.n<12||b==null)return TR_CACHE[key]={g,n:T?T.n:0,hit:null,base:b,edge:null,k:0,label:'Not enough history to test'};
 const bar=Math.max(b,1-b),edge=T.hit-bar,k=edge>.02?Math.min(1,edge/.08):0;
 return TR_CACHE[key]={g,n:T.n,hit:T.hit,base:b,bar,edge,k,label:edge>.06?'Proven edge':edge>.02?'Slight edge':'No proven edge'}}
function rrClass(rr){return rr>=1.25?'rr-good':rr>=.95?'rr-mid':'rr-bad'}
function rationale(F){const ks=Object.entries(F.contrib).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]));const pos=ks.filter(([,v])=>v>0).slice(0,3),neg=ks.filter(([,v])=>v<0).slice(0,2);
 const P={mom:'price momentum is strong relative to its volatility',trend:'price sits above its 50- and 200-day averages',rsi:'RSI shows it is oversold, which tends to snap back short term',macd:'MACD is turning up',drift:'the long-run log-price trend is rising',sent:'news tone is positive',social:'social chatter is bullish',insider:'insiders have been net buyers',analyst:'analysts lean Buy',smart:'notable investors have been adding'};
 const N={mom:'momentum is weak',trend:'it trades below key moving averages',rsi:'RSI is overbought',macd:'MACD is rolling over',drift:'the long-run trend is down',sent:'news tone is negative',social:'social chatter is bearish',insider:'insiders have been selling',analyst:'analysts are cautious',smart:'notable investors have been selling'};
 let t=pos.length?'In favor: '+pos.map(([k])=>P[k]).join(', ')+'.':'No strong bullish signals.';if(neg.length)t+=' Against: '+neg.map(([k])=>N[k]).join(', ')+'.';t+=F.edge&&F.edge.k>0?'':' These signals have not beaten a simple guess in past tests for this group, so the odds shown lean on the long-run average.';
 t+=` Risk is ${F.riskLvl.toLowerCase()} (annualized volatility ${(F.volA*100).toFixed(0)}%, worst 1-year drawdown ${(F.dd*100).toFixed(0)}%).`;return t}

/* ---------- history: biggest moves with reasons ---------- */
/* ---------- walk-forward track record on real Yahoo closes only ---------- */
function anchorsOf(a){if(!a.Y)return null;const m=[[0,0]];[...a.Y.P].sort((p,q)=>p[0]-q[0]).forEach(([b,v])=>{if(b>0)m.push([b,v/1000])});return m} // [bars back, log(C/px)]
function coreSignal(M,o){const at=t=>{let b=null;for(const p of M)if(Math.abs(p[0]-t)<=Math.max(2,t*.12)&&(!b||Math.abs(p[0]-t)<Math.abs(b[0]-t)))b=p;return b};
 const c0=M.find(p=>p[0]===o);const l=at(o+252),s=at(o+63);if(!c0||!l||!s)return null;const sc=(c0[1]-l[1])+.5*(c0[1]-s[1]);return Math.abs(sc)<.02?0:Math.sign(sc)}
const TR_CACHE={};
function trackRecord(group,h){const key=group+'|'+h;if(TR_CACHE[key])return TR_CACHE[key];let n=0,hit=0,ups=0,cov=0,cn=0,longR=0,nl=0,shortR=0,ns=0;
 for(const a of UNIVERSE){if(!a.Y||!(group==='all'||(group==='stocks'?(a.cls==='stock'||a.cls==='etf'):group==='fut'?(!!a.fut||a.id==='HG'):a.cls===group)))continue;const M=anchorsOf(a);if(!M)continue;const hb=h;
  for(const [o,lo] of M){const t=M.find(p=>p[0]>o&&Math.abs(p[0]-(o+hb))<=Math.max(0,hb*.15));if(!t)continue;const r=lo-t[1];const sig=coreSignal(M,t[0]);
   const older=M.filter(p=>p[0]>t[0]).sort((x,y)=>x[0]-y[0]);let vs=0,vn=0;for(let j=1;j<older.length;j++){const d=older[j][0]-older[j-1][0];vs+=(older[j-1][1]-older[j][1])**2/d;vn++}
   if(vn>=3){const sd=Math.sqrt(vs/vn*hb);cn++;if(Math.abs(r)<=1.2816*sd)cov++}
   if(r>0)ups++;if(sig){n++;if(Math.sign(r)===sig)hit++;if(sig>0){longR+=r;nl++}else{shortR+=r;ns++}}}}
 const tot=ups+0;return TR_CACHE[key]={n,hit:n?hit/n:null,base:null,cov:cn?cov/cn:null,cn,spread:nl&&ns?(Math.exp(longR/nl)-Math.exp(shortR/ns)):null,nl,ns}}
function trackBase(group,h){const k='b|'+group+'|'+h;if(TR_CACHE[k]!=null)return TR_CACHE[k];let u=0,m=0;for(const a of UNIVERSE){if(!a.Y||!(group==='all'||(group==='stocks'?(a.cls==='stock'||a.cls==='etf'):group==='fut'?(!!a.fut||a.id==='HG'):a.cls===group)))continue;const M=anchorsOf(a);const hb=h;for(const [o,lo] of M){const t=M.find(p=>p[0]>o&&Math.abs(p[0]-(o+hb))<=Math.max(0,hb*.15));if(!t)continue;if(coreSignal(M,t[0])==null)continue;m++;if(lo>t[1])u++}}return TR_CACHE[k]=m?u/m:null}
function nowSignal(a){const M=anchorsOf(a);return M?coreSignal(M,0):null}
/* ---------- refresh: roll the calendar forward and re-anchor every asset on new quotes ---------- */
function bdaysBetween(d0,d1){let k=0;const t=new Date(d0+'T12:00:00');while(true){t.setDate(t.getDate()+1);const s=t.toISOString().slice(0,10);if(s>d1)break;if(isTD(s))k++}return k}
const REFRESH_HOOKS=[];
function applyRefresh(newDate,quotes){ // quotes: {id:{px, prev?}}
 const k=newDate>LAST_CLOSE?bdaysBetween(LAST_CLOSE,newDate):0;
 if(k>0){const add=[];const t=new Date(LAST_CLOSE+'T12:00:00');while(add.length<k){t.setDate(t.getDate()+1);const s=t.toISOString().slice(0,10);if(isTD(s))add.push(s)}
  DATES.splice(0,k);DATES.push(...add);for(const key in DIDX)delete DIDX[key];DATES.forEach((d,i)=>DIDX[d]=i);LAST_CLOSE=DATES[DATES.length-1]}
 let n=0;
 for(const a of UNIVERSE){const q=quotes[a.id];const Y=a.Y;
  if(Y){const old=Y.px,px=q&&q.px>0?q.px:old;const sh=1000*Math.log(old/px);
   let P=Y.P.map(([b,v])=>[b+k,v+sh]);if(k>0)P.push([k,sh]);P=P.filter(p=>p[0]>0);
   if(q&&q.prev>0){P=P.filter(p=>p[0]!==1);P.push([1,1000*Math.log(q.prev/px)])}
   Y.P=P;Y.nb+=k;Y.px=px;Y.d=LAST_CLOSE;if(q){n++;a.stale=false}else if(k>0)a.stale=true}
  else if(q&&q.px>0){a.anchor=q.px;n++}
  if(q&&q.px>0){a.live={px:q.px,ch24:q.prev>0?q.px/q.prev-1:undefined,t:q.t||new Date().toISOString()}}
  delete a._c;delete a._v;delete a._rd;delete a._start}
 // recompute the technical stats the forecast reads, from the re-anchored series
 for(const a of UNIVERSE){const Y=a.Y;if(!Y)continue;const c=closesOf(a),m=c.length;if(m<30)continue;const px=c[m-1];const sma=p=>{let s=0;const w=Math.min(p,m);for(let i=m-w;i<m;i++)s+=c[i];return s/w};
  const s50=sma(50),s200=sma(200);Y.s50=(px/s50-1)*1e3;Y.s200=(px/s200-1)*1e3;Y.x=(s50/s200-1)*1e3;Y.rsi=rsi(c,14,m);let pk=0,dd=0;for(let i=Math.max(0,m-252);i<m;i++){pk=Math.max(pk,c[i]);dd=Math.min(dd,c[i]/pk-1)}Y.dd=dd*1e3}
 [NA_CACHE,TR_CACHE,MOOD_CACHE].forEach(o=>{for(const key in o)delete o[key]});
 REFRESH_HOOKS.forEach(f=>f());
 return {k,n}}
function realMoves(a,from,k=7){closesOf(a);if(!a._rd)return bigMoves(a,from,k);const s=series(a);const byD={};s.forEach((x,i)=>byD[x.d]=i);
 const R=a._rd.filter(d=>byD[d]!=null).sort();const sd=Math.max(.004,(a.Y&&a.Y.v?a.Y.v/1e4:.02));const cand=[];
 for(let j=1;j<R.length;j++){if(R[j]<from)continue;const i0=byD[R[j-1]],i1=byD[R[j]];const r=s[i1].c/s[i0].c-1;const len=Math.max(1,i1-i0);cand.push({i0,i1,r,z:Math.abs(Math.log(1+r))/(sd*Math.sqrt(len))})}
 cand.sort((x,y)=>y.z-x.z);const out=[];
 for(const c of cand){if(out.length>=k||c.z<1.6)break;const d0=s[c.i0].d,d1=s[c.i1].d;
  const ev=EVENTS.find(e=>e.d>d0&&e.d<=d1&&(e.s==='all'||e.s===(a.cls==='crypto'?'cr':'eq')||(e.s==='tech'&&/Tech|Comm/.test(a.sector))||(e.s==='eq'&&a.cls!=='crypto')))||null;
  const m=+d1.slice(5,7);const earn=a.cls==='stock'&&c.i1-c.i0<=25&&[1,2,4,5,7,8,10,11].includes(m);
  out.push({i:c.i1,pk:c.i1,pd:d1,day:c.i1-c.i0===1?c.r:null,d:d1,from:d0,r:c.r,ev,real:!!ev,src:ev?.src,checkpoint:true,
   why:ev?ev.w:'No dated event is stored for this window. '+(earn?'It overlaps a typical earnings season, so quarterly results or guidance are a possible cause (unconfirmed).':a.cls==='crypto'?'Possible causes: leverage liquidations, ETF or exchange flows, or token news (unconfirmed).':'Use the news search below to find the cause.')})}
 return out.sort((x,y)=>x.i-y.i)}
function bigMoves(a,from,k=8){const s=series(a);const st=s.findIndex(x=>x.d>=from);const out=[];const used=new Set();const W=5;const cand=[];
 for(let i=Math.max(st,W);i<s.length;i++)cand.push([i,s[i].c/s[i-W].c-1]);
 cand.sort((x,y)=>Math.abs(y[1])-Math.abs(x[1]));
 for(const [i,r] of cand){if(out.length>=k)break;let clash=false;for(let j=i-W*2;j<=i+W*2;j++)if(used.has(j)){clash=true;break}if(clash)continue;used.add(i);
  let ev=null;for(let j=i-W-2;j<=i+2;j++){const e=s[j]&&EVBYD[s[j].d];if(e&&(e.s==='all'||e.s===(a.cls==='crypto'?'cr':'eq')||(e.s==='tech'&&/Tech|Comm/.test(a.sector))||(e.s==='eq'&&a.cls!=='crypto'))){ev=e;break}}
  const m=+s[i].d.slice(5,7),dd=+s[i].d.slice(8,10);const earn=a.cls==='stock'&&(([1,4,7,10].includes(m)&&dd>=15)||([2,5,8,11].includes(m)&&dd<=10));
  let pk=i,best=0;for(let j=i-W+1;j<=i;j++){const dr=s[j].c/s[j-1].c-1;if(Math.sign(dr)===Math.sign(r)&&Math.abs(dr)>best){best=Math.abs(dr);pk=j}}
  out.push({i,pk,pd:s[pk].d,day:s[pk].c/s[pk-1].c-1,d:s[i].d,from:s[i-W].d,r,ev,why:ev?ev.w:earn?'Falls in a typical earnings window: likely a reaction to quarterly results or guidance.':a.cls==='crypto'?'Crypto-specific flow: likely leverage liquidations, exchange/ETF flows or token news.':'Company- or contract-specific move.',real:!!ev,src:ev?.src})}
 return out.sort((x,y)=>x.i-y.i)}

/* ---------- IPO model ---------- */
const IPOS={
 upcoming:[{n:'Primagrove Ltd.',s:'YHTE',when:'Week of Dec 21, 2026',lo:4,hi:6,sh:6.3,uw:'Eddid Securities',sec:'Not disclosed',src:'scoop'}],
 priced:[{n:'Research Alliance Corp. V',s:'RACV',when:'Dec 2, 2026',lo:10,hi:10,sh:6.2,uw:'Leerink Partners',sec:'SPAC (blank check)',spac:true,src:'scoop'},{n:'Football Manager SPAC',s:'FBLLU',when:'Dec 4, 2026',lo:10,hi:10,sh:8,uw:'D. Boral Capital',sec:'SPAC (blank check)',spac:true,src:'scoop'}],
 pipeline:[['OpenAI','AI','Confidential draft S-1 filed June 2026; last valued ~$852B; 2027 earliest realistic window','fool'],['Discord','Social / chat','Confidentially filed for US IPO; 200M+ monthly users','cb'],['Wonder','Food delivery','Filed confidentially in November; $3B+ equity raised','cb'],['Oura','Wearables','Filed publicly for up to $2.2B Nasdaq offering in Sept, then postponed','cb'],['Anduril Industries','Defense tech','No filing; $61B valuation (May); $2.2B 2025 revenue','cb'],['Canva','Design software','No filing; co-founder expects 2027 listing','cb'],['Shield','Autonomous aircraft','No filing; $28.8B valuation','cb'],['Whoop','Wearables','No filing; $10.1B valuation (March)','cb'],['Lambda','AI cloud','No filing; ~$9.3B valuation','cb'],['Commure','Healthcare AI','No filing; $7B valuation','cb'],['Socure','Fraud/identity','No filing; $5.2B valuation','cb'],['1Password','Security software','No filing; $500M+ ARR','cb'],['Claroty','Industrial cybersecurity','No filing','cb'],['Axiom Space','Space stations','No filing; $525M+ raised in June','cb'],['Madison Reed','Consumer','No filing; $200M+ raised','cb']],
 market:{vix:23.25,avg2026:-.0097,n2026:142,up2026:58,last100:.001,src:'scoop'}};
function ipoForecast(x){const mid=(x.lo+x.hi)/2,size=mid*x.sh;const tier=/Goldman|Morgan Stanley|J\.?P\.? Morgan|BofA|Citi/i.test(x.uw)?1:/Leerink|Jefferies|Cowen|Piper|Evercore|UBS/i.test(x.uw)?.5:0;
 if(x.spac)return{d1:[-.01,.003,.02],m3:[-.03,.01,.05],y1:[-.25,.02,.15],score:48,rr:.6,f:{'Trust-backed $10 floor':.4,'No operating business yet':-.2,'Market regime (VIX 23, rate hikes)':-.15,'2026 IPO scorecard':-.05},why:'A SPAC trades near its $10 trust value until it announces a merger, so the near-term range is tight; long-run returns depend entirely on the deal, and de-SPACs have historically underperformed.'};
 const micro=size<50;const base=micro?.05:.12+tier*.06;const sig=micro?.45:.25;const reg=-.04;
 const d1m=base+reg,y1m=(micro?-.25:-.05)+tier*.08+reg;
 const f={'Deal size':micro?-.4:.2,'Underwriter tier':tier*.6-.2,'Market regime (VIX 23, Fed hiking)':-.3,'2026 IPO scorecard (58 of 142 up)':-.15,'Sector visibility':x.sec==='Not disclosed'?-.2:.1};
 const S=Object.values(f).reduce((s,v)=>s+v,0)/5;
 const L=(m,s)=>[Math.exp(m-1.28*s)-1,Math.exp(m)-1,Math.exp(m+1.28*s)-1];
 return{d1:L(d1m,sig),m3:L(d1m-.05,sig*1.25),y1:L(y1m,sig*1.7),score:Math.round(50+50*Math.tanh(S*2)),rr:Math.max(.2,(d1m+.674*sig)/Math.min(.5,sig)),f,
  why:micro?'Small-cap (microcap) IPOs have wide outcome ranges: thin floats can spike on day one, but historically most trade below their offer price within a year. With 2026 IPOs averaging slightly negative returns and the Fed hiking, our base case is cautious.':'Larger deals with established underwriters usually price to leave a modest first-day pop. Current conditions (VIX in the low 20s, rate hikes) temper the outlook.'}}

/* ---------- formatting ---------- */
function fmtPx(p){if(p==null||isNaN(p))return'—';const a=Math.abs(p);return a>=1000?p.toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2}):a>=1?p.toFixed(2):a>=.01?p.toFixed(4):p.toPrecision(3)}
function pct(x,d=1){if(x==null||isNaN(x))return'—';return(x>=0?'+':'')+(x*100).toFixed(d)+'%'}
function money(x){if(Math.abs(x)<0.005)x=0;return(x<0?'-$':'$')+Math.abs(x).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2})}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const CLS_LABEL={stock:'Stock',etf:'ETF',crypto:'Crypto',future:'Futures',metal:'Metals'};
function srcOf(a){return a.liveSeries?{tag:'live',t:a.liveSrc}:a.Y?{tag:'real',t:'Real Yahoo Finance data as of '+a.Y.d+': price, 25 historical closes over 5 years, volatility, RSI, moving averages, MACD, drawdown and headlines. Daily candles between the real checkpoints are interpolated.'}:a.ref?{tag:'ref',t:'Reference close '+LAST_CLOSE+' ('+SRC[a.ref.src].t+'); history modeled'}:{tag:'model',t:'Modeled demo data'}}

const PULSE=[['S&P 500','7,066.17',-.0316,'recap'],['Nasdaq','23,587.96',-.0248,'recap'],['Dow','48,998.91',-.0348,'recap'],['Russell 2000','2,646.16',-.0457,'recap'],['VIX','23.25',.073,'recap'],['10Y yield','4.90%',null,'recap'],['Gold','$3,730',-.017,'recap'],['WTI crude','$76.96',-.074,'recap'],['Bitcoin','$46,934',.015,'recap'],['Dollar (DXY)','105.49',.005,'recap']];
const CATALYSTS=[['Mon Dec 14','Oracle Q2 earnings (after close)'],['Tue Dec 15','November PPI; General Mills earnings'],['Wed Dec 16','Retail sales, industrial production; FedEx, Jabil, Nike earnings'],['Thu Dec 17','ECB and Bank of England decisions; Accenture and Micron earnings'],['Fri Dec 18','Quarterly options expiration and S&P 500 rebalance']];
