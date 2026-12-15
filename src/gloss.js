/* ---------- Glossary: every term gets a plain-English popup ---------- */
const GLOSS={
 score:['MarketLens score','A 0 to 100 ranking that blends the price signals (momentum, trend, RSI, MACD, drift), real headline tone and notable-investor positioning, weighted for the chosen horizon. It orders assets; it is not a probability. Check the track record before relying on it.'],
 rr:['Reward : risk (R:R)','Potential gain for each $1 of potential loss. MarketLens divides the move up to the target by the move down to the stop (measured as compounded percentage moves). 2.00 : 1 means about $2 of potential gain per $1 at risk; 1.00 : 1 is even. The target and stop are matching percentiles, so R:R is above 1 only when the forecast leans upward. Capped at 9.99.'],
 target:['Target','The 80th-percentile forecast price: about 1 in 5 outcomes end higher.'],
 stop:['Stop (stop-loss)','The 20th-percentile forecast price: about 1 in 5 outcomes end lower. Selling there caps the loss in the worst fifth of outcomes.'],
 er:['Median change','The middle forecast outcome over the horizon: half of the model\'s scenarios end above it and half below, before fees and taxes. It is not a promise; the p10 to p90 range shows how wide outcomes can be.'],
 pup:['Chance of gain (P(up))','The model\'s probability that the price ends the horizon higher than today, calibrated to its track record. Near 50% means a coin flip.'],
 conf:['Track record','How MarketLens\'s trend-and-momentum signal has actually done: tested on real past closes using only data known at the time. "Proven edge" means it called direction more often than always guessing the usual direction; "No proven edge" means it did not, so the forecast leans on the long-run average.'],
 risklvl:['Risk level','Based on annualized volatility: Low under 22%, Medium to 45%, High to 80%, Very high above that.'],
 pct:['Percentiles (p10, p50, p90)','Points in the range of forecast outcomes. p10: only 10% of outcomes are lower. p50 (median): the middle outcome. p90: only 10% are higher.'],
 median:['Median','The middle forecast outcome: half of outcomes land above it and half below.'],
 fan:['Probability fan','The shaded cone after today\'s price. The darker inner band holds the middle 50% of likely prices, the lighter outer band about 80%. It widens because the future gets less certain.'],
 horizon:['Forecast horizon','How far ahead the forecast looks, from the next trading day to 5 years. Short horizons lean on momentum and sentiment; long ones on trend and fundamentals.'],
 oppmap:['Opportunity map','Every asset as a dot. The closer to the glowing center, the higher it ranks for the chosen horizon. Colour shows expected gain (green) or loss (red); bright labeled dots are your Top N.'],
 payoff:['Payoff bar','Shows the stop (red), today\'s price (white marker) and the target (green) on one line, so you can see the reward next to the risk.'],
 radar:['Signal radar','Each spoke is one signal. Points outside the dashed middle ring are bullish, inside are bearish. A big, even shape means the signals agree.'],
 mom:['Momentum','How strongly the price has been moving recently, compared with how much it normally swings. Assets that have risen tend to keep rising for a while.'],
 trend:['Trend (50/200-day)','Whether the price sits above its 50-day and 200-day average prices. Above both is an uptrend.'],
 sma:['SMA (simple moving average)','The average closing price over the last N days (e.g. 20, 50, 200). Smooths out noise to show the trend.'],
 ema:['EMA (exponential moving average)','A moving average that gives more weight to recent days, so it reacts faster than an SMA.'],
 rsi:['RSI (Relative Strength Index)','A 0 to 100 gauge of how fast price has risen versus fallen over 14 days. Above 70 = overbought (may pull back); below 30 = oversold (may bounce).'],
 macd:['MACD','Moving Average Convergence Divergence: the gap between a 12-day and 26-day EMA, compared with its own 9-day average. When it crosses above, momentum is turning up.'],
 bb:['Bollinger Bands','A band two standard deviations above and below the 20-day average. Price near the top band is stretched high; near the bottom, stretched low.'],
 volume:['Volume','How many shares or contracts traded. Big moves on high volume are more meaningful.'],
 drift:['Regression drift','The slope of a straight-line fit through the log of price over months or years: the long-run growth rate.'],
 vol:['Volatility (annualized)','How much the price typically swings in a year, as a percent. 20% is calm for a stock; crypto is often 50 to 80%.'],
 dd:['Max drawdown','The biggest fall from a peak to a later low over the period. It shows how painful the worst stretch was.'],
 sent:['News sentiment','Whether recent headlines about the asset are mostly positive or negative.'],
 social:['Social buzz (estimate)','MarketLens has no social-media feed, so this is an estimate that tracks the last month of price action (crowds tend to cheer rallies and sour on drops). It is shown for context and is not used in the forecast. Use the StockTwits, Reddit and X links to see the real chatter.'],
 insider:['Insider activity','Buying and selling by a company\'s own executives and directors, reported on SEC Form 4. Insider buying is usually a stronger signal than selling.'],
 form4:['Form 4','The SEC filing insiders must submit within two business days of buying or selling their company\'s stock.'],
 analyst:['Analyst consensus','The balance of Buy, Hold and Sell ratings from Wall Street research analysts.'],
 smart:['Notable investors','Moves by famous investors (Berkshire Hathaway, Gates Foundation, Elon Musk, Michael Burry) disclosed in public filings.'],
 f13:['13F filing','A quarterly SEC report where large investment managers list their US stock holdings, filed up to 45 days after quarter end.'],
 mood:['Market mood (fear & greed)','A 0 to 100 gauge for the market you are looking at, built from five readings: share of assets above their 200-day and 50-day averages, share up over the last month, share near their 52-week high, and how calm recent swings are versus the past year. Under 25 = extreme fear, over 75 = extreme greed. Use the buttons or the line to see past readings.'],
 track:['Track record','How often this kind of call was right in the past. MarketLens replays its trend + momentum signal at past dates using only real closes known on each date, then checks what happened next. "The bar to beat" is the score you would get by always guessing the more common direction; a useful signal must beat it. "80% range held" checks that about 8 in 10 outcomes landed inside the predicted range.'],
 high52:['52-week high','The highest closing price over the past year. Many assets trading within a few percent of it is a sign of broad strength.'],
 breadth:['Market breadth','How many stocks are participating in a move. "30% above the 200-day average" means most stocks are in downtrends.'],
 vix:['VIX','The "fear index": expected S&P 500 volatility over the next 30 days, from options prices. Below 15 is calm; above 25 is stressed.'],
 fed:['The Fed','The US Federal Reserve, the central bank. Raising interest rates ("hiking") cools the economy and usually pressures stocks.'],
 cpi:['CPI','Consumer Price Index: the main measure of US inflation. A "firm" or "hot" CPI means prices rose faster than expected.'],
 ppi:['PPI','Producer Price Index: inflation in prices businesses pay, often an early hint for CPI.'],
 bp:['Basis point (bp)','One hundredth of a percent. A 0.25% rate hike is 25 basis points.'],
 yield10:['10-year Treasury yield','The interest rate on 10-year US government bonds. Rising yields make stocks, especially growth stocks, less attractive.'],
 dxy:['DXY (Dollar Index)','The US dollar\'s value against a basket of major currencies. A strong dollar often weighs on gold and commodities.'],
 etf:['ETF','Exchange-traded fund: a basket of stocks, bonds or commodities that trades like a single stock.'],
 fut:['Futures','A contract to buy or sell something (oil, gold, an index) at a set price on a future date. Prices here follow the nearest (front-month) contract.'],
 spot:['Spot price','The price for immediate delivery today, as opposed to a futures price for later.'],
 front:['Front month (continuous)','The futures contract closest to expiring. A continuous series rolls to the next contract, which can cause small jumps.'],
 sp500:['S&P 500','An index of 500 large US companies; the standard benchmark for the US stock market.'],
 ndx:['Nasdaq-100','An index of the 100 largest non-financial companies on the Nasdaq, heavy in technology.'],
 dow:['Dow Jones Industrial Average','A price-weighted index of 30 large, well-known US companies.'],
 rut:['Russell 2000','An index of 2,000 smaller US companies (small caps).'],
 es:['E-mini futures (ES, NQ, YM, RTY)','Futures on the S&P 500, Nasdaq-100, Dow and Russell 2000. They trade nearly 24 hours, so they show moves before the stock market opens.'],
 wti:['WTI and Brent crude','The two main oil benchmarks: West Texas Intermediate (US) and Brent (North Sea, global).'],
 comex:['COMEX / NYMEX','CME Group exchanges where gold, silver, platinum, palladium and copper futures trade.'],
 oz:['Troy ounce (oz)','The unit for precious metals: about 31.1 grams, a little heavier than a normal ounce.'],
 metal:['Precious metals','Gold, silver, platinum and palladium: scarce metals held as stores of value and used in industry.'],
 crypto:['Cryptocurrency','A digital asset on a blockchain, such as bitcoin or ether. Trades 24/7 and is far more volatile than stocks.'],
 halving:['Bitcoin halving','Every ~4 years the reward for mining new bitcoin is cut in half, slowing new supply.'],
 stable:['Stablecoin','A crypto token designed to hold a steady value, usually $1, backed by cash or bonds.'],
 btcetf:['Spot bitcoin ETF','A fund that holds actual bitcoin and trades on the stock market (e.g. IBIT). Inflows mean investors are buying.'],
 ipo:['IPO','Initial public offering: when a private company first sells shares on a stock exchange.'],
 spac:['SPAC','Special purpose acquisition company: a "blank check" shell that lists at $10 a share, then looks for a private company to merge with.'],
 despac:['De-SPAC','The merger that turns a SPAC into an operating company. Historically these have often fallen after the deal.'],
 pricerange:['Price range (IPO)','The range the company and its bankers expect to sell shares at; the final price is set the night before trading.'],
 dealsize:['Deal size','Shares offered × offer price: how much money the IPO raises. Under about $50M is a microcap deal.'],
 day1:['Day-1 return (pop)','How much an IPO rises or falls on its first trading day versus the offer price.'],
 uw:['Underwriter','The investment bank that runs the IPO, sets the price and sells the shares. Bigger banks usually mean larger, steadier deals.'],
 pipeline:['IPO pipeline','Companies that have filed (often confidentially) or are expected to go public, but have not set a date.'],
 s1:['S-1 / draft registration','The SEC filing a company makes to go public. A confidential draft lets it prepare without revealing details yet.'],
 mcap:['Market cap','Share price × number of shares: what the market says the whole company is worth.'],
 paper:['Paper trading','Practice trading with play money. No real orders or money are involved.'],
 cash:['Cash','Play money not invested yet.'],
 pl:['P/L (profit and loss)','Your gain or loss in dollars.'],
 upl:['Unrealized P/L','Gain or loss on positions you still hold ("on paper").'],
 rpl:['Realized P/L','Gain or loss locked in by selling.'],
 avgcost:['Average cost','The average price you paid per unit, across all your buys.'],
 backtest:['Backtest','Testing a trade as if you had made it on a past date, using historical prices.'],
 bench:['Benchmark (vs S&P 500)','Compares your results with putting the same money into SPY (an S&P 500 fund) on the same dates.'],
 riskprof:['Risk profile','How picks are ranked. Conservative penalizes volatility and drawdowns; Balanced ranks by return per unit of risk; Aggressive ranks by highest expected return.'],
 candle:['Candlestick','Each bar shows a day\'s open, high, low and close. The body is green if it closed up, red if down; thin wicks show the high and low.'],
 ohlc:['OHLC bars','Open-High-Low-Close bars: a vertical line for the day\'s range, a tick left for the open and right for the close.'],
 heikin:['Heikin-Ashi','"Average bar" candles that smooth out noise so trends are easier to see; colours change less often than normal candles.'],
 baseline:['Baseline chart','Shades the area above the starting price green and below it red, so you see at a glance when you would be up or down.'],
 logscale:['Log scale','Equal distances on the chart mean equal percentage moves, so a 10% move looks the same at $10 or $1,000.'],
 heatmap:['Heatmap / treemap','Boxes sized by score and coloured by expected return: big green boxes are the strongest opportunities.'],
 scatter:['Risk vs return','Each dot plots risk (volatility, across) against expected return (up). Up and to the left is the sweet spot: more return for less risk.'],
 catalyst:['Catalyst','An upcoming event that can move a price: earnings, economic data, central bank decisions, product launches.'],
 earnings:['Earnings','A company\'s quarterly results. Stocks often jump or drop sharply on the day after.'],
 opex:['Options expiration','The day options contracts expire (quarterly ones are bigger). Can cause extra volatility.'],
 rebalance:['Index rebalance','When an index updates its members and weights, forcing index funds to buy and sell.'],
 meanrev:['Mean reversion','The tendency of a stretched price to drift back toward its average.'],
 gbm:['Geometric Brownian motion','The standard random-walk model for prices, with a drift (trend) and volatility (spread). MarketLens uses it to turn signals into a range of outcomes.'],
 bull:['Bullish / bearish','Bullish = expecting prices to rise. Bearish = expecting them to fall.'],
 overbought:['Overbought / oversold','A price that has risen (or fallen) so fast it may be due for a pause or reversal, often flagged by RSI above 70 (below 30).'],
 modeled:['Modeled data','Simulated data used where real feeds are not available on this page. It is shaped by real events and reference prices but is not actual market history.'],
 clone:['Holdings clone','A way to measure a famous investor without their private records: take their disclosed top holdings, weight them, and price them with real market data. It shows how their picks did, not their exact fund return (fees, trading and undisclosed positions are missing).'],
 cot:['Commitments of Traders (COT)','A weekly CFTC report showing how different groups hold futures: speculators like hedge funds ("managed money" or "leveraged funds"), hedgers like producers and dealers, and asset managers. Net = long contracts minus short contracts.'],
 cotpct:['3-year percentile','Where the current net position sits versus the last 3 years of weekly reports. 90th means speculators have rarely been this long; 5th means rarely this short. Extremes often mark crowded trades that can reverse.'],
 hedger:['Commercials and dealers','Producers, merchants and swap dealers who mostly use futures to hedge real business risk. They often take the other side of speculators.'],
 oi:['Open interest','The total number of futures contracts still open. Rising open interest with a price move means new money is joining the move.'],
 realdata:['Real data','Downloaded from Yahoo Finance on Dec 14 2026: the latest close, 25 real historical closes spread over 5 years, and real indicators (volatility, RSI, 50/200-day averages, MACD, drawdown, dollar volume) plus recent headlines. The daily candles between the real checkpoints are filled in smoothly, so individual in-between days are approximate.'],
 refclose:['Reference close','A real closing price from a published source, used to anchor the asset.'],
 put:['Put option','A contract that gains value when a price falls: a bearish bet.'],
 short:['Short / short selling','Borrowing shares to sell now and buy back later, profiting if the price falls.'],
};
const GALIAS={'reward : risk':'rr','reward:risk':'rr','r:r':'rr','min reward:risk':'rr','risk / reward':'rr','score':'score','target':'target','target (p80)':'target','stop':'stop','expected':'er','expected return':'er','chance of gain':'pup','p(up)':'pup','prob. up':'pup','probability up':'pup','confidence':'conf','conf.':'conf','risk':'risklvl','risk level':'risklvl','median':'median','p10 to p90':'pct','range p10 to p90':'pct','rsi':'rsi','rsi(14)':'rsi','macd':'macd','sma20':'sma','sma50':'sma','sma200':'sma','bollinger':'bb','volume':'volume','log':'logscale','volatility (ann.)':'vol','max drawdown 1y':'dd','market mood':'mood','vix':'vix','price range':'pricerange','deal size':'dealsize','day-1 median':'day1','1y range':'pct','spac':'spac','cash':'cash','invested':'paper','unrealized p/l':'upl','realized p/l':'rpl','avg cost':'avgcost','p/l':'pl','vs s&p 500 (spy)':'bench','1m outlook':'er','risk profile':'riskprof','opportunity map':'oppmap','heatmap':'heatmap','risk vs return':'scatter','forecast bars':'pct','ranked list':'score','show':'score'};
const FKEY={mom:'mom',trend:'trend',rsi:'rsi',macd:'macd',drift:'drift',sent:'sent',social:'social',insider:'insider',analyst:'analyst',smart:'smart',risk:'vol'};
function Term({k,children}){const key=k||GALIAS[String(children).trim().toLowerCase()];if(!key||!GLOSS[key])return children;return html`<span class="gl" data-g=${key} tabindex="0">${children}</span>`}
const Tm=(label,k)=>html`<${Term} k=${k}>${label}</${Term}>`;
function GlossPop(){const [st,setSt]=useState(null);const pin=useRef(false);
 useEffect(()=>{const show=(el,p)=>{const k=el.dataset.g;const r=el.getBoundingClientRect();pin.current=!!p;setSt({k,x:r.left+r.width/2,y:r.bottom,top:r.top})};
  const over=e=>{const el=e.target.closest&&e.target.closest('.gl');if(el&&!pin.current)show(el)};
  const out=e=>{const el=e.target.closest&&e.target.closest('.gl');if(el&&!pin.current&&!(e.relatedTarget&&el.contains(e.relatedTarget)))setSt(null)};
  const click=e=>{const el=e.target.closest&&e.target.closest('.gl');if(el){if(!el.closest('button,a,select'))e.preventDefault();show(el,true)}else if(!e.target.closest('.gpop')){pin.current=false;setSt(null)}};
  const fin=e=>{const el=e.target.closest&&e.target.closest('.gl');if(el)show(el)};const fout=()=>{if(!pin.current)setSt(null)};
  const key=e=>{if(e.key==='Escape'){pin.current=false;setSt(null)}};const sc=()=>{if(!pin.current)setSt(null)};
  document.addEventListener('pointerover',over);document.addEventListener('pointerout',out);document.addEventListener('click',click,true);document.addEventListener('focusin',fin);document.addEventListener('focusout',fout);addEventListener('keydown',key);addEventListener('scroll',sc,true);
  return()=>{document.removeEventListener('pointerover',over);document.removeEventListener('pointerout',out);document.removeEventListener('click',click,true);document.removeEventListener('focusin',fin);document.removeEventListener('focusout',fout);removeEventListener('keydown',key);removeEventListener('scroll',sc,true)}},[]);
 if(!st)return null;const g=GLOSS[st.k];const W=Math.min(330,innerWidth-24);const left=clamp(st.x-W/2,12,innerWidth-W-12);const below=st.y+170<innerHeight;
 return html`<div class="gpop" role="tooltip" style=${{left,width:W,...(below?{top:st.y+8}:{bottom:innerHeight-st.top+8})}}><b>${g[0]}</b><div>${g[1]}</div></div>`}
function Glossary({onClose}){const [q,setQ]=useState('');const ks=Object.keys(GLOSS).filter(k=>(GLOSS[k][0]+' '+GLOSS[k][1]).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>GLOSS[a][0].localeCompare(GLOSS[b][0]));
 return html`<${Modal} onClose=${onClose}><div style=${{display:'flex',justifyContent:'space-between',gap:10}}><h2>Glossary</h2><button class="ic" onClick=${onClose} aria-label="Close">✕</button></div>
  <p class="note">Every underlined term in MarketLens opens its definition when you hover, focus or tap it. All ${Object.keys(GLOSS).length} are here.</p>
  <input type="text" placeholder="Search terms, e.g. RSI, SPAC, drawdown" value=${q} onInput=${e=>setQ(e.target.value)} style=${{width:'100%',margin:'6px 0 14px'}} aria-label="Search glossary"/>
  <div class="grid g2" style=${{gap:10}}>${ks.map(k=>html`<div class="kv" style=${{display:'block'}}><div style=${{height:'100%'}}><b style=${{fontSize:15}}>${GLOSS[k][0]}</b><div style=${{fontSize:13.5,marginTop:4,color:'var(--ink)',opacity:.88}}>${GLOSS[k][1]}</div></div></div>`)}</div>
  ${!ks.length&&html`<p class="mut">No match.</p>`}</${Modal}>`}
const AUTO=[[/\bRSI\b/,'rsi'],[/\bMACD\b/,'macd'],[/\bVIX\b/,'vix'],[/\bCPI\b/,'cpi'],[/\bPPI\b/,'ppi'],[/\bthe Fed\b|\bFed\b/,'fed'],[/\b200-day\b|50- and 200-day averages|moving averages/,'sma'],[/\bmomentum\b/i,'mom'],[/\boverbought\b|\boversold\b/i,'overbought'],[/\bdrawdown\b/i,'dd'],[/\bvolatility\b/i,'vol'],[/\binsiders\b/i,'insider'],[/\banalysts\b/i,'analyst'],[/\bSPACs?\b|\bblank check\b/,'spac'],[/\bde-SPACs?\b/i,'despac'],[/\bIPOs?\b/,'ipo'],[/\bETFs?\b/,'etf'],[/\bearnings\b/i,'earnings'],[/options expiration/i,'opex'],[/\brebalance\b/i,'rebalance'],[/bitcoin ETFs?/i,'btcetf'],[/\bunderwriters?\b/i,'uw'],[/\bmicrocap\b/i,'dealsize'],[/news tone/i,'sent'],[/social chatter/i,'social'],[/notable investors/i,'smart'],[/log-price trend/i,'drift'],[/\bbear market\b|\bbearish\b|\bbullish\b/i,'bull'],[/\bhalving\b/i,'halving'],[/\bstablecoins?\b/i,'stable'],[/\b0\.25%|0\.50%|0\.75%/,'bp'],[/\bS&P 500\b/,'sp500'],[/\bcrude\b/i,'wti'],[/\bputs?\b(?= \()|\bput options\b/i,'put'],[/\b13F\b/,'f13'],[/\bForm 4\b/,'form4'],[/\bfutures\b/i,'fut'],[/\bregression\b/i,'drift'],[/\bcatalysts?\b/i,'catalyst'],[/\bmean-revert|mean reversion/i,'meanrev']];
const AUTORE=new RegExp(AUTO.map(([r])=>'('+r.source+')').join('|'),'gi');
function autoT(text){if(text==null)return text;text=String(text);const out=[];let last=0,m;AUTORE.lastIndex=0;const used=new Set();
 while((m=AUTORE.exec(text))){const s=m[0];let k=null;for(const [r,key] of AUTO){if(new RegExp('^(?:'+r.source+')$',r.flags.replace('g','')).test(s)){k=key;break}}
  if(!k||used.has(k)){continue}used.add(k);if(m.index>last)out.push(text.slice(last,m.index));out.push(html`<${Term} k=${k}>${s}</${Term}>`);last=m.index+s.length}
 if(last<text.length)out.push(text.slice(last));return out}
/* ---------- News reader popup ---------- */
const openNews=n=>dispatchEvent(new CustomEvent('ml-news',{detail:n}));
function NewsLink({n,children}){return html`<button class="newslink" onClick=${e=>{e.preventDefault();openNews(n)}}>${children||n.t}</button>`}
const NEGX=/\bmiss(es|ed)?\b|plung|plummet|tumbl|\bsinks?\b|sank|slump|crash|sell-?off|downgrad|\bcuts? (its |full-year |annual )?(guidance|outlook|forecast)|lower(s|ed)? (guidance|outlook|forecast)|warns?\b|warning|lawsuit|\bsued\b|probe|under investigation|investigation into|recall|fraud|subpoena|delist|bankrupt|default|layoff|halt|short.seller|resign|disappoint|\b(falls?|fell|drops?|dropped|slides?|slid|tanks?|tanked|sheds?|loses|lost)\b|kicked out|exit/i;
const POSX=/\bbeats?\b|surg|soar|record high|jumps?|rall(y|ies)|upgrad|tops estimates|recover|\brise|risen|rising|hold up|upside|\bgains?\b|rebound/i;
const EARNX=/earnings|guidance|outlook|quarter|\bQ[1-4]\b|results|revenue|\bEPS\b|profit/i;
const HYPO=/^(if|could|should|is|are|will|what|how|here'?s|can|does|do)\b|\?/i;
const NA_CACHE={};
function daysBefore(d,n){const t=new Date(d+'T12:00:00');t.setDate(t.getDate()-n);return t.toISOString().slice(0,10)}
function newsAlert(a){if(a.id in NA_CACHE)return NA_CACHE[a.id];let out=null;
 const since=daysBefore(LAST_CLOSE,10);
 const STOPW=/^(ishares|spdr|invesco|nasdaq|nasdaq-100|qqq|vanguard|the|select|sector|global|x|proshares|direxion|ark|wisdomtree|schwab|first|trust|inc\.?|corp\.?|co\.?|e-mini|micro|futures?|comex|nymex|cbot|class|a|b)$/i;const keys=[a.sym.replace(/=F$/,'')].concat(String(a.name).split(/[\s,()\/]+/).filter(w=>w.length>2&&!STOPW.test(w)).slice(0,2));const about=t=>keys.some(k=>new RegExp('\\b'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i').test(t));
 for(const n of (a.ynews||[])){if(!n.d||n.d<since||HYPO.test(n.t)||!about(n.t))continue;if(NEGX.test(n.t)&&!POSX.test(n.t)){out={kind:EARNX.test(n.t)?'earnings':'news',n:{t:n.t,s:n.s+' (Yahoo Finance)',d:n.d,q:n.t,sym:a.sym,tone:-1,tag:'live',body:'MarketLens flagged this headline as bad news for '+a.sym+' because of its wording ('+(n.t.match(NEGX)||[''])[0].trim()+').'+(EARNX.test(n.t)?' It is tied to earnings or guidance, which often moves a stock sharply for days.':'')}};break}}
 const c=closesOf(a),m=c.length;if(m>6){const cr=a.cls==='crypto',r5=c[m-1]/c[m-6]-1,r1=c[m-1]/c[m-2]-1;const lim5=cr?-.18:-.10,lim1=cr?-.10:-.06;
  if(r5<=lim5||r1<=lim1){const mv=r1<=lim1?r1:r5;if(out){out.move=mv;out.n.move=mv}else out={kind:'drop',move:mv,n:{t:a.sym+' '+(r1<=lim1?'fell '+(-r1*100).toFixed(1)+'% on the latest day':'fell '+(-r5*100).toFixed(1)+'% over the last 5 sessions'),s:'MarketLens price alert',d:LAST_CLOSE,move:mv,sym:a.sym,tone:-1,tag:'live',q:a.name+' stock news',body:'A drop this sharp usually has a news cause: earnings or guidance, a downgrade, a legal or regulatory issue, or a market-wide selloff. Use the buttons below to see the news from those days.'}}}}
 return NA_CACHE[a.id]=out}
function NewsAlert({a,compact}){const al=newsAlert(a);if(!al)return null;const lbl=al.kind==='earnings'?'Earnings warning':al.kind==='drop'?'Sharp drop':'Bad news';
 return html`<button class=${'nalert'+(compact?' c':'')} title=${al.n.t} onClick=${e=>{e.stopPropagation();e.preventDefault();openNews(al.n)}}>⚠ ${compact?(al.kind==='earnings'?'Earnings':al.kind==='drop'?'Drop':'News'):lbl+': '+al.n.t.slice(0,70)+(al.n.t.length>70?'…':'')}</button>`}
/* move hotspot: the news behind a sharp chart move */
const openMove=(a,mv)=>dispatchEvent(new CustomEvent('ml-move',{detail:{a,mv}}));
const mdY=d=>{const [y,m,dd]=d.split('-');return m+'/'+dd+'/'+y};
function MoveModal({a,mv,onClose}){const from=daysBefore(mv.from,2),to=mv.d;const inWin=d=>d&&d>=from&&d<=to;
 const yn=(a.ynews||[]).filter(n=>inWin(n.d));const mk=HEADLINES.filter(n=>inWin(n.d));const evs=EVENTS.filter(e=>inWin(e.d));
 const q=encodeURIComponent((a.cls==='crypto'?a.name:a.name+' stock'));const gn='https://www.google.com/search?tbm=nws&q='+q+'&tbs='+encodeURIComponent('cdr:1,cd_min:'+mdY(from)+',cd_max:'+mdY(to));
 const yf=a.cls==='crypto'?'https://www.coingecko.com/en/coins/'+(a.cg||a.name.toLowerCase()):'https://finance.yahoo.com/quote/'+encodeURIComponent((a.ysym||a.sym).replace('.','-'))+'/news/';
 return html`<${Modal} onClose=${onClose}><div style=${{display:'flex',justifyContent:'space-between',gap:12}}><div><div class="eyebrow">${a.sym} · ${a.name} · why it moved</div><h2 style=${{fontSize:24,marginTop:6}}>${mv.from} → ${mv.d}: <span class=${mv.r>=0?'up':'dn'}>${pct(mv.r)}</span></h2>
   <div class="note">${mv.checkpoint?'Between two real Yahoo Finance closes, '+mv.from+' and '+mv.d+'.':html`Sharpest day: ${mv.pd} (<span class=${mv.day>=0?'up':'dn'}>${pct(mv.day)}</span>)`}</div></div><button class="ic" onClick=${onClose} aria-label="Close">✕</button></div>
  <h3 style=${{marginTop:16}}>Explanation</h3><p>${mv.ev?html`<b>${autoT(mv.ev.t)}.</b> ${autoT(mv.ev.w)} ${mv.ev.src&&SRC[mv.ev.src]?html`<a href=${SRC[mv.ev.src].u} target="_blank" rel="noopener">Source ↗</a>`:''}`:html`${autoT(mv.why)} <span class="tag model">Unconfirmed</span>`}</p>
  ${(yn.length||mk.length||evs.length)?html`<h3>News articles from those days</h3><div class="news">${yn.map(n=>html`<div><${NewsLink} n=${{t:n.t,s:n.s,d:n.d,q:n.t,sym:a.sym,tag:'live'}}/><div class="note">${n.s} · ${n.d} · about ${a.sym}</div></div>`)}${mk.map(n=>html`<div class=${n.tone>0?'pos':n.tone<0?'neg':''}><${NewsLink} n=${{...n,tag:'live'}}/><div class="note">${n.s} · ${n.d} · whole market</div></div>`)}${evs.filter(e=>!mk.some(n=>n.d===e.d)).map(e=>html`<div><b>${e.d}: ${e.t}</b><div class="note">${e.w}</div></div>`)}</div>`:html`<p class="mut">MarketLens has no stored article for these dates. The buttons below open the news search already limited to ${from} to ${to}.</p>`}
  <div style=${{display:'flex',gap:8,flexWrap:'wrap',marginTop:14}}><a class="btn pri" href=${gn} target="_blank" rel="noopener">News from ${from} to ${to} ↗</a><a class="btn" href=${yf} target="_blank" rel="noopener">${a.cls==='crypto'?'CoinGecko':'Yahoo Finance news'} ↗</a>${a.cls==='stock'?html`<a class="btn" href=${'https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK='+encodeURIComponent(a.sym)+'&type=8-K&dateb='+to.replace(/-/g,'')+'&owner=include&count=10'} target="_blank" rel="noopener">SEC 8-K filings ↗</a>`:''}<button class="btn" onClick=${onClose}>Close</button></div></${Modal}>`}
function NewsModal({n,onClose}){const safe=n.u&&/^https:\/\//.test(n.u)?n.u:null;let host='';try{host=safe?new URL(safe).hostname.replace(/^www\./,''):''}catch(e){}
 return html`<${Modal} onClose=${onClose}><div style=${{display:'flex',justifyContent:'space-between',gap:12,alignItems:'start'}}><div><div class="eyebrow">${n.s||'MarketLens'}${n.d?' · '+n.d:''}${n.tone!=null?html` · <span class=${n.tone>0?'up':n.tone<0?'dn':'mut'}>${n.tone>0?'Positive tone':n.tone<0?'Negative tone':'Neutral tone'}</span>`:''}</div><h2 style=${{fontSize:24,marginTop:6,lineHeight:1.25}}>${n.t}</h2></div><button class="ic" onClick=${onClose} aria-label="Close">✕</button></div>
  ${n.move!=null&&html`<div style=${{margin:'12px 0'}}><span class=${'chg '+(n.move>=0?'up':'dn')}>${pct(n.move)}</span> <span class="note">${n.sym?n.sym+' move over that week':''}</span></div>`}
  <div style=${{fontSize:16,lineHeight:1.65,marginTop:12}}>${(n.body||'No summary was provided with this headline.').split('\n').map(p=>html`<p style=${{margin:'0 0 12px'}}>${autoT(p)}</p>`)}</div>
  ${n.why&&html`<div class="card" style=${{padding:14,marginTop:6}}><b>Why it matters</b><p style=${{margin:'6px 0 0'}}>${autoT(n.why)}</p></div>`}
  ${n.tag&&html`<p class="note" style=${{marginTop:12}}><span class=${'tag '+(n.tag==='model'?'model':'live')}>${n.tag==='model'?'Pattern-based explanation':'Sourced'}</span></p>`}
  <div style=${{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center',marginTop:16}}>${safe?html`<a class="btn pri" href=${safe} target="_blank" rel="noopener">Read the full article on ${host} ↗</a>`:''}${n.q?html`<a class="btn" href=${'https://www.google.com/search?tbm=nws&q='+encodeURIComponent(n.q)} target="_blank" rel="noopener">Search news from that week ↗</a>`:''}<button class="btn" onClick=${onClose}>Close</button></div>
  ${safe&&html`<p class="note" style=${{marginTop:10}}>News sites block being shown inside other apps, so MarketLens shows the summary here and opens the full page in a new tab.</p>`}</${Modal}>`}
const HEADLINES=[
 {t:'Fed raises rates 0.25% and signals more hikes in 2027',s:'Weekly market recap',d:'2026-12-09',u:SRC.recap.u,tone:-1,body:'The Federal Reserve raised its policy rate by a quarter point on Wednesday after a firm CPI print, and signaled that more increases are likely next year.\nYields fell slightly on the week (10-year near 4.90%) as markets weighed slower growth against sticky inflation.',why:'Higher rates raise borrowing costs and make future profits worth less today, which weighs most on growth stocks, small caps and crypto.'},
 {t:'Broad Thursday selloff hits nearly every sector; regional banks fall 10 sessions straight',s:'Weekly market recap',d:'2026-12-10',u:SRC.recap.u,tone:-1,body:'Stocks fell across the board on Thursday, including AI and chip names. Regional banks extended a record 10-session losing streak. For the week the S&P 500 lost 3.16%, the Dow 3.48% and the Russell 2000 4.57%; communication services was the only sector up.',why:'Weak breadth and bank stress are classic risk-off signals; MarketLens\' market mood gauge reads fear.'},
 {t:'Crude oil drops more than 7% on the week',s:'Weekly market recap',d:'2026-12-11',u:SRC.recap.u,tone:-1,body:'WTI crude settled near $76.96 and Brent near $84.77, both down about 7.5% for the week. Energy (XLE) was the worst sector, down 6.5%.',why:'Cheaper oil hurts energy producers but eases inflation pressure for consumers and airlines.'},
 {t:'Spot bitcoin ETFs snap six-week outflow streak with ~$570M of inflows',s:'Weekly market recap',d:'2026-12-11',u:SRC.recap.u,tone:1,body:'Bitcoin rose about 1.5% on the week to roughly $46,900 as spot bitcoin ETFs took in about $570 million, ending six straight weeks of outflows. Spot ether ETFs saw about $22 million of outflows.',why:'ETF flows are a key gauge of institutional demand for crypto; a turn to inflows can mark a bottoming attempt.'},
 {t:'SEC proposes simpler securities-lending and short-position reporting',s:'Daily market brief',d:'2026-12-11',u:SRC.brief.u,tone:0,body:'The SEC proposed amendments to Exchange Act Rule 10c-1a to simplify reporting of securities loans and short positions, and published a staff report on capital-raising dynamics.',why:'Rule changes on short-selling disclosure can affect heavily shorted stocks and market transparency.'},
 {t:'Berkshire Hathaway was a net seller in Q3, doubled its Lennar stake',s:'Kiplinger',d:'2026-11',u:SRC.brk.u,tone:0,body:'Berkshire sold about $426 million more stock than it bought in Q3 2026. It added to Lennar (+99%), Delta Air Lines (+12%) and Macy\'s, opened a position in Bending Spoons, and trimmed Capital One (-62%), Nucor, Kroger and Bank of America.',why:'Berkshire\'s buys and sells feed the "notable investors" signal for those stocks.'},
 {t:'Anthropic rallies back above $120 after volatile IPO debut',s:'Motley Fool',d:'2026-12-12',u:SRC.fool.u,tone:1,body:'Anthropic (ANT) priced at $83 in November and opened at $111.50. It fell below its IPO price within four trading days, then rallied above $120 in early December. OpenAI filed a confidential draft registration in June and could list in 2027.',why:'Big AI listings set the tone for the 2027 IPO pipeline.'},
];

/* short brief of a chart move for the hover card */
function moveBrief(a,mv){const from=daysBefore(mv.from,2),to=mv.d;const inWin=d=>d&&d>=from&&d<=to;
 const yn=(a.ynews||[]).filter(n=>inWin(n.d)).map(n=>({t:n.t,s:n.s,k:'asset'}));const mk=HEADLINES.filter(n=>inWin(n.d)).map(n=>({t:n.t,s:'whole market',k:'market',tone:n.tone}));const ev=EVENTS.filter(e=>inWin(e.d)&&!HEADLINES.some(n=>n.d===e.d)).map(e=>({t:e.t,s:e.d,k:'event'}));
 const why=mv.ev?mv.ev.t+'. '+mv.ev.w:(/unconfirmed/i.test(mv.why)?mv.why:mv.why+' (unconfirmed)').replace('No dated event is stored for this window. ','').replace('Use the news search below to find the cause.','Click to search the news from these dates.');return{why:why.length>220?why.slice(0,217)+'…':why,heads:[...yn,...ev,...mk]}}
