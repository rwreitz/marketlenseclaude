/* average-cost basis for each sell, replayed in trade order like positions() */
function sellBasis(trades){const L=ledger({start:0,trades});return L.rows.map(r=>r.t.side==='sell'?{...r.t,_avg:r.avg,_pl:r.pl}:r.t)}
/* ---------- Saving, performance, sharing and competition ---------- */
const TODAY=new Date().toISOString().slice(0,10);
const CLOUD={db:null,user:null,id:null,state:'local'}; // state: local | connecting | cloud | error
async function cloudInit(){if(!window.claude||!window.claude.use)return false;CLOUD.state='connecting';
 try{const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!db||!user){CLOUD.state='local';return false}
  const id=await user.id();if(!id){CLOUD.state='local';return false}CLOUD.db=db;CLOUD.user=user;CLOUD.id=id;CLOUD.state='cloud';return true}catch(e){CLOUD.state='error';return false}}
const myDoc=k=>CLOUD.db.doc('data/users/'+CLOUD.id+'/'+k);
async function cloudGet(k){try{const s=await myDoc(k).get();if(!s.exists)return s.metadata&&s.metadata.fromCache?undefined:null;return s.metadata&&s.metadata.fromCache?undefined:s.data()}catch(e){return undefined}}
const cloudPut=(()=>{const t={};return(k,v)=>{clearTimeout(t[k]);t[k]=setTimeout(()=>{if(CLOUD.state==='cloud')myDoc(k).set(JSON.parse(JSON.stringify(v))).catch(()=>{})},900)}})();

function useCloudSync({pf,setPfRaw,favs,setFavs,hist,setHist,toast}){
 const [st,setSt]=useState(window.claude?'connecting':'local');const loaded=useRef(false);
 useEffect(()=>{let dead=false;(async()=>{const ok=await cloudInit();if(dead)return;if(!ok){setSt(CLOUD.state);return}
  const [rp,rf]=await Promise.all([cloudGet('portfolio'),cloudGet('prefs')]);
  if(rp===undefined||rf===undefined){setSt('error');return} // could not confirm what is stored: do not overwrite
  if(rp&&rp.pf&&(rp.pf.updated||0)>(pf.updated||0)){setPfRaw(rp.pf);toast('Loaded your saved portfolio from your claude.ai account')}
  if(rf&&(rf.updated||0)>(store.get('prefsUpdated',0))){if(rf.favs)setFavs(rf.favs);if(rf.hist)setHist(rf.hist)}
  loaded.current=true;setSt('cloud')})();return()=>{dead=true}},[]);
 useEffect(()=>{if(loaded.current&&CLOUD.state==='cloud')cloudPut('portfolio',{pf,v:1})},[pf]);
 useEffect(()=>{const u=Date.now();store.set('prefsUpdated',u);if(loaded.current&&CLOUD.state==='cloud')cloudPut('prefs',{favs,hist,updated:u})},[favs,hist]);
 return st}

function curPxNow(a){return curPx(a)}
function isBt(t){if(t.bt)return true;if(!t.ts||t.ts<1e12)return false;const placed=new Date(t.ts);placed.setDate(placed.getDate()-5);return t.date<placed.toISOString().slice(0,10)}
const livePf=pf=>({...pf,trades:pf.trades.filter(t=>!isBt(t))});
function pfEquityAt(pf,d,last){const q={};let c=pf.start;for(const t of pf.trades){if(t.date>d)break;q[t.id]=(q[t.id]||0)+(t.side==='buy'?t.qty:-t.qty);c+=(t.side==='buy'?-1:1)*t.qty*t.px}
 let v=c;for(const id in q){const a=BY_ID[id];if(q[id]&&a)v+=q[id]*(last?curPxNow(a):priceAt(a,d))}return v}
function pfCurve(pf){if(!pf.trades.length)return[];const TR=ledgerOrder(pf.trades);const st=nearIdx(TR[0].date);const spy=BY_ID.SPY;const sc=genCloses(spy);const out=[];let ti=0;const q={};let c=pf.start,bq=0;
 for(let i=st;i<NDAYS;i++){const d=DATES[i];while(ti<TR.length&&(TR[ti].date<=d||i===NDAYS-1)){const t=TR[ti];const cc=tCash(t);q[t.id]=(q[t.id]||0)+(t.side==='buy'?t.qty:-t.qty);c=C2(c+(t.side==='buy'?-cc:cc));bq+=(t.side==='buy'?1:-1)*cc/sc[i];ti++}
  let v=c;for(const id in q){const a=BY_ID[id];if(q[id]&&a)v+=q[id]*(i===NDAYS-1?curPxNow(a):priceAt(a,d))}out.push({d,t:new Date(d+'T12:00:00'),v,b:c+bq*sc[i]})}
 // check-ins recorded after the snapshot date (live prices)
 const snaps=pf.snaps||{};Object.keys(snaps).filter(d=>d>LAST_CLOSE).sort().forEach(d=>{const l=out[out.length-1];out.push({d,t:new Date(d+'T12:00:00'),v:snaps[d],b:l?l.b:pf.start})});
 return out}
function pfStats(pf){const {P,cash}=positions(pf);let val=0;for(const id in P){const a=BY_ID[id];if(P[id].qty>1e-9&&a)val+=P[id].qty*curPxNow(a)}const eq=cash+val;
 const curve=pfCurve(pf);const n=curve.length;const back=k=>n>k?curve[n-1-k].v:pf.start;
 const ytd=(()=>{const i=curve.findIndex(x=>x.d>'2025-12-31');return i>0?curve[i-1].v:pf.start})();
 const per=[['1D',eq/back(1)-1],['1W',eq/back(5)-1],['1M',eq/back(21)-1],['3M',eq/back(63)-1],['YTD',eq/ytd-1],['Since start',eq/pf.start-1]];
 const bench=n?curve[n-1].b:pf.start;
 return{eq,cash,val,ret:eq/pf.start-1,vsSpy:n?eq/bench-1:0,curve,per,P,trades:pf.trades.length,first:pf.trades[0]?.date}}

/* ---- export / import ---- */
function exportPayload(pf,name){const s=pfStats(pf);return{app:'MarketLens',kind:'portfolio',v:1,name:name||'MarketLens player',exported:new Date().toISOString(),dataAsOf:LAST_CLOSE,score:{returnPct:+(s.ret*100).toFixed(2),equity:+s.eq.toFixed(2),vsSpyPct:+(s.vsSpy*100).toFixed(2)},pf:{start:pf.start,trades:pf.trades.map(t=>({id:t.id,side:t.side,qty:t.qty,px:t.px,date:t.date,ts:t.ts,...(isBt(t)?{bt:true}:{})}))}}}
function parseImport(txt){let j;try{j=JSON.parse(txt)}catch(e){throw new Error('That is not a MarketLens export file.')}
 if(!j||j.app!=='MarketLens'||!j.pf||!Array.isArray(j.pf.trades))throw new Error('That is not a MarketLens export file.');
 const okPx=t=>{const a=BY_ID[t.id];const ref=t.date>=LAST_CLOSE?curPx(a):priceAt(a,t.date);return ref>0&&Math.abs(t.px/ref-1)<=.02};let bad=0;const trades=j.pf.trades.filter(t=>t&&BY_ID[t.id]&&(t.side==='buy'||t.side==='sell')&&t.qty>0&&t.px>0&&/^\d{4}-\d\d-\d\d$/.test(t.date)&&(okPx(t)||(bad++,false))).slice(0,2000).map(t=>({id:String(t.id),side:t.side,qty:+t.qty,px:+t.px,date:t.date,ts:+t.ts||0,...(t.bt?{bt:true}:{})}));
 if(bad)throw new Error(bad+' trade'+(bad>1?'s in that file use':' in that file uses')+' prices that do not match MarketLens prices for their dates, so the file was not imported.');
 return{name:String(j.name||'Imported player').slice(0,40),exported:String(j.exported||'').slice(0,25),pf:{start:+j.pf.start||100000,trades}}}
async function saveFile(name,text){try{if(window.claude&&window.claude.use){const dl=await window.claude.use('downloads');if(dl){await dl.save({filename:name,data:text});return'saved'}}}catch(e){if(String(e).match(/declin|cancel|abort/i))return'declined'}
 try{const b=new Blob([text],{type:'application/json'});const u=URL.createObjectURL(b);const el=document.createElement('a');el.href=u;el.download=name;document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);return'saved'}catch(e){return'failed'}}
function validCopy(mine,theirs){const all=ledgerOrder([...mine.trades,...theirs.trades.map(t=>({...t,ts:(t.ts||0)+1}))]);const L=ledger({start:mine.start,trades:all});
 if(!L.ok){const e=L.errs[0];return{ok:false,why:e.why==='cash'?'Not enough play cash on '+e.t.date+' to copy all of their trades.':'Their sells of '+(BY_ID[e.t.id]?.sym||e.t.id)+' would exceed holdings.'}}
 return{ok:true,trades:all}}

/* ---- charts ---- */
function EquityChart({curve,h=280,label}){return html`<${D3Box} label=${label||'Equity curve'} h=${h} deps=${[curve]} draw=${(svg,W,H)=>{const m={l:60,r:12,t:10,b:24};const x=d3.scaleTime().domain(d3.extent(curve,d=>d.t)).range([m.l,W-m.r]);const lo=d3.min(curve,d=>Math.min(d.v,d.b)),hi=d3.max(curve,d=>Math.max(d.v,d.b));const y=d3.scaleLinear().domain([lo*.98,hi*1.02]).range([H-m.b,m.t]);
 const g=svg.append('defs').append('linearGradient').attr('id','eqg').attr('x1',0).attr('y1',0).attr('x2',0).attr('y2',1);g.append('stop').attr('offset','0%').attr('stop-color','var(--hi)').attr('stop-opacity',.35);g.append('stop').attr('offset','100%').attr('stop-color','var(--hi)').attr('stop-opacity',0);
 svg.append('g').attr('class','axis').attr('transform',`translate(0,${H-m.b})`).call(d3.axisBottom(x).ticks(Math.min(5,Math.max(2,curve.length))).tickFormat(d3.timeFormat((curve[curve.length-1].t-curve[0].t)<2e10?'%b %d':'%b %Y')));svg.append('g').attr('class','axis').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('$,.0f')));
 svg.append('path').datum(curve).attr('d',d3.area().x(d=>x(d.t)).y0(H-m.b).y1(d=>y(d.v))).attr('fill','url(#eqg)');
 svg.append('path').datum(curve).attr('d',d3.line().x(d=>x(d.t)).y(d=>y(d.b))).attr('fill','none').attr('stroke','var(--mut)').attr('stroke-dasharray','4 3');
 drawIn(svg.append('path').datum(curve).attr('d',d3.line().x(d=>x(d.t)).y(d=>y(d.v))).attr('fill','none').attr('stroke','var(--hi)').attr('stroke-width',2.2));
 svg.append('text').attr('x',m.l+6).attr('y',m.t+12).attr('class','note').text('Portfolio (solid) vs the same buys and sells in SPY (dashed)')}}/>`}
function DailyPL({curve}){const d=curve.slice(-31);const rows=d.slice(1).map((x,i)=>({t:x.t,d:x.d,pl:x.v-d[i].v}));if(!rows.length)return null;
 return html`<${D3Box} label="Daily profit and loss" h=${200} deps=${[curve]} draw=${(svg,W,H)=>{const m={l:56,r:8,t:8,b:22};const x=d3.scaleBand().domain(rows.map(r=>r.d)).range([m.l,W-m.r]).padding(.18);const mx=d3.max(rows,r=>Math.abs(r.pl))||1;const y=d3.scaleLinear().domain([-mx,mx]).range([H-m.b,m.t]);
  svg.append('g').attr('class','axis').attr('transform',`translate(${m.l},0)`).call(d3.axisLeft(y).ticks(4).tickFormat(d3.format('$.2~s')));
  svg.append('g').attr('class','axis').attr('transform',`translate(0,${H-m.b})`).call(d3.axisBottom(x).tickValues(rows.filter((r,i)=>i%Math.ceil(rows.length/6)===0).map(r=>r.d)).tickFormat(d=>d.slice(5)));
  svg.append('line').attr('x1',m.l).attr('x2',W-m.r).attr('y1',y(0)).attr('y2',y(0)).attr('stroke','var(--line)');
  svg.selectAll('rect.b').data(rows).join('rect').attr('x',r=>x(r.d)).attr('width',x.bandwidth()).attr('y',r=>y(Math.max(0,r.pl))).attr('height',r=>Math.abs(y(r.pl)-y(0))).attr('rx',2).attr('fill',r=>r.pl>=0?'var(--up)':'var(--dn)').append('title').text(r=>r.d+': '+money(r.pl))}}/>`}
function PeriodStrip({per}){return html`<div class="pstrip">${per.map(([k,v])=>html`<div><span>${k}</span><b class=${v>=0?'up':'dn'}>${pct(v,2)}</b></div>`)}</div>`}

/* ---- my portfolio ---- */
function PortfolioV2({pf,setPf,go,trade,live,cloudSt,toast,profiles,setProfiles,myName,setMyName}){
 const S=useMemo(()=>pfStats(pf),[pf,live]);const {P,cash,eq}=S;const ids=Object.keys(P).filter(k=>P[k].qty>1e-9&&BY_ID[k]);
 const rows=ids.map(id=>{const a=BY_ID[id];const px=curPx(a);const v=P[id].qty*px;return{a,q:P[id].qty,avg:P[id].cost/P[id].qty,px,v,pl:v-P[id].cost,d1:dayChg(a),F:forecast(a,21)}}).sort((x,y)=>y.v-x.v);
 const real=Object.values(P).reduce((s,p)=>s+p.real,0);const [imp,setImp]=useState(false);const [showCode,setShowCode]=useState(false);
 const doExport=async()=>{const txt=JSON.stringify(exportPayload(pf,myName),null,1);const r=await saveFile('marketlens-'+(myName||'portfolio').replace(/[^A-Za-z0-9]+/g,'-').toLowerCase()+'-'+TODAY+'.json',txt);if(r==='saved')toast('Export file saved');else{setShowCode(true);toast('Download was blocked here, so the export is shown as text to copy')}};
 return html`<div class="wrap" style=${{paddingTop:26}}>
  <div class="pageh"><div><div class="eyebrow">${Tm('Play-money','paper')} portfolio · <span class=${'save '+cloudSt}>${cloudSt==='cloud'?'Saved to your claude.ai account':cloudSt==='connecting'?'Connecting to your account…':'Saved on this device'}</span></div>
   <h2 style=${{fontSize:34}}>${money(eq)} <span class=${S.ret>=0?'up':'dn'} style=${{fontSize:22}}>${pct(S.ret,2)}</span></h2></div>
   <div style=${{display:'flex',gap:8,flexWrap:'wrap'}}><button class="btn" onClick=${doExport} disabled=${!pf.trades.length}>Export my portfolio</button><button class="btn" onClick=${()=>setImp(true)}>Import a friend's file</button><a class="btn pri" href="#compete">Competition</a></div></div>
  <${PeriodStrip} per=${S.per}/>
  <div class="kv" style=${{marginTop:12}}><div><span>${Tm('Cash','cash')}</span><b>${money(cash)}</b></div><div><span>${Tm('Invested','paper')}</span><b>${money(eq-cash)}</b></div><div><span>${Tm('Unrealized P/L','upl')}</span><b class=${rows.reduce((s,r)=>s+r.pl,0)>=0?'up':'dn'}>${money(rows.reduce((s,r)=>s+r.pl,0))}</b></div><div><span>${Tm('Realized P/L','rpl')}</span><b class=${real>=0?'up':'dn'}>${money(real)}</b></div><div><span>Trades</span><b>${pf.trades.length}</b></div><div><span>${Tm('vs S&P 500 (SPY)','bench')}</span><b class=${S.vsSpy>=0?'up':'dn'}>${S.curve.length?pct(S.vsSpy,2):'—'}</b></div></div>
  <div class="grid g2" style=${{marginTop:14}}><div class="card"><h3>Performance over time</h3>${S.curve.length>1?html`<${EquityChart} curve=${S.curve}/>`:html`<p class="mut">${pf.trades.length?'The curve fills in as days pass. Tip: backdate a trade to see how it would have done.':'Make a trade to start tracking. Tip: backdate a buy to see how it would have done.'}</p>`}</div>
   <div class="card"><h3>Day by day: last 30 sessions</h3>${S.curve.length>2?html`<${DailyPL} curve=${S.curve}/>`:html`<p class="mut">Daily gains and losses appear once you hold positions for more than a day.</p>`}<p class="note">Each bar is one trading day's change in total value. Your portfolio is saved after every trade${cloudSt==='cloud'?' to your claude.ai account (so it follows you to other devices)':' in this browser'}, and a check-in is recorded each day you open MarketLens.</p></div></div>
  <div class="card" style=${{marginTop:14,padding:0}}><div class="scroll"><table><thead><tr><th>Asset</th><th>Name</th><th>Units</th><th>${Tm('Avg cost','avgcost')}</th><th>Price</th><th>Today</th><th>Value</th><th>${Tm('P/L','pl')}</th><th>${Tm('1M outlook','er')}</th><th>${Tm('R:R','rr')}</th><th></th></tr></thead><tbody>
   ${rows.length?rows.map(r=>html`<tr><td class="sym rowlink" onClick=${()=>go(r.a)}>${r.a.sym} <${NewsAlert} a=${r.a} compact=${true}/><${PfIcons} a=${r.a}/></td><td><span class="nm">${r.a.name}</span></td><td>${r.q.toFixed(r.q<1?6:2)}</td><td>${fmtPx(r.avg)}</td><td>${fmtPx(r.px)}</td><td><${Chg} v=${r.d1}/></td><td>${money(r.v)}</td><td class=${r.pl>=0?'up':'dn'}>${money(r.pl)} (${pct(r.pl/(r.v-r.pl))})</td><td><${Pct} v=${r.F.er}/></td><td><${RR} rr=${r.F.rr}/></td><td><button class="btn sm" onClick=${()=>trade(r.a,'buy')}>Buy</button> <button class="btn sm" onClick=${()=>trade(r.a,'sell')}>Sell</button></td></tr>`):html`<tr><td colspan="11" class="mut" style=${{textAlign:'left'}}>No positions yet. Open any asset and press "Buy (play money)".</td></tr>`}
  </tbody></table></div></div>
  ${pf.trades.length>0&&html`<details class="card" style=${{marginTop:14}}><summary><b>Trade log (${pf.trades.length})</b></summary><div class="scroll"><table><thead><tr><th>Trade date</th><th>Placed</th><th>Asset</th><th>Side</th><th>Units</th><th title="Average cost of the units sold (sells only)">Bought at</th><th>Price</th><th title="Per-share change from your average buy price to the sell price">Gain / share</th><th>Total</th><th>${Tm('Profit','pl')}</th></tr></thead><tbody>${sellBasis(pf.trades).reverse().map(t=>html`<tr><td>${t.date}${isBt(t)?html` <span class="tag model" title="Backdated what-if trade: not counted in competitions">backtest</span>`:''}</td><td class="mut">${t.ts>1e12?new Date(t.ts).toLocaleString():''}</td><td class="sym">${t.id}</td><td class=${t.side==='buy'?'up':'dn'}>${t.side}</td><td>${t.qty.toFixed(4)}</td><td class="mut">${t.side==='sell'&&t._avg!=null?fmtPx(t._avg):''}</td><td>${fmtPx(t.px)}</td><td class=${t._pl==null?'':t._pl>=0?'up':'dn'}>${t._pl==null?'':html`${t.px>=t._avg?'+':'-'}$${fmtPx(Math.abs(t.px-t._avg))} <span class="mut">(${pct(t._avg?t.px/t._avg-1:0)})</span>`}</td><td>${money(t.qty*t.px)}</td><td class=${t._pl==null?'':t._pl>=0?'up':'dn'} style=${{fontWeight:700}}>${t._pl==null?'':html`${t._pl>=0?'+':''}${money(t._pl)}`}</td></tr>`)}</tbody></table></div></details>`}
  ${profiles.length>0&&html`<div class="card" style=${{marginTop:14}}><h3>Imported portfolios</h3>${profiles.map((p,i)=>{const s=pfStats(p.pf);return html`<div class="inv-row" style=${{gridTemplateColumns:'1fr auto auto'}}><div><b>${p.name}</b><div class="note">${p.pf.trades.length} trades · imported ${new Date(p.imported).toLocaleDateString()}</div></div><b class=${s.ret>=0?'up':'dn'}>${pct(s.ret,2)}</b><span><a class="btn sm" href=${'#profile-'+i}>View</a> <button class="btn sm" onClick=${()=>setProfiles(ps=>ps.filter((_,j)=>j!==i))}>Remove</button></span></div>`})}</div>`}
  <div style=${{marginTop:14,display:'flex',gap:8,flexWrap:'wrap',alignItems:'end'}} class="ctl"><label>Your player name<input type="text" value=${myName} maxlength="30" placeholder="e.g. Jeep Thing" onInput=${e=>setMyName(e.target.value)}/></label><label>Starting cash<input type="number" value=${pf.start} min="1000" step="1000" onChange=${e=>pf.trades.length===0&&setPf({...pf,start:+e.target.value||100000})} disabled=${pf.trades.length>0}/></label><${ResetBtn} onReset=${()=>setPf({start:pf.start,trades:[],snaps:{}})}/></div>
  <p class="note">Prices are the real Yahoo Finance close of ${LAST_CLOSE}. A buy at the latest price shows 0% until prices are updated; use "Trade as of" in the buy window (1W, 1M, 3M, 6M or 1Y ago) to see right away how a trade would have done.</p>
  ${imp&&html`<${ImportModal} onClose=${()=>setImp(false)} onDone=${p=>{setProfiles(ps=>[...ps,{...p,imported:Date.now()}].slice(-20));setImp(false);location.hash='profile-'+profiles.length}}/>`}
  ${showCode&&html`<${Modal} onClose=${()=>setShowCode(false)}><h2>Your export</h2><p class="mut">Copy this text and send it to a friend. They paste it into "Import a friend's file".</p><textarea readonly style=${{width:'100%',height:220,fontFamily:'monospace',fontSize:12}} onFocus=${e=>e.target.select()} value=${JSON.stringify(exportPayload(pf,myName))}></textarea><div style=${{display:'flex',gap:8,marginTop:8}}><button class="btn pri" onClick=${()=>navigator.clipboard?.writeText(JSON.stringify(exportPayload(pf,myName))).then(()=>toast('Copied'),()=>toast('Select the text and copy it'))}>Copy</button><button class="btn" onClick=${()=>setShowCode(false)}>Close</button></div></${Modal}>`}
 </div>`}

function ImportModal({onClose,onDone}){const [txt,setTxt]=useState('');const [err,setErr]=useState('');
 const read=t=>{try{onDone(parseImport(t))}catch(e){setErr(e.message)}};
 return html`<${Modal} onClose=${onClose}><h2>Import a MarketLens portfolio</h2><p class="mut">Opens someone's exported portfolio as a separate, view-only profile. Your own portfolio is not changed unless you choose "Copy their choices" afterwards.</p>
  <label class="btn" style=${{display:'inline-block'}}>Choose file…<input type="file" accept=".json,application/json" style=${{display:'none'}} onChange=${e=>{const f=e.target.files[0];if(!f)return;if(f.size>2e6){setErr('File is too large.');return}const r=new FileReader();r.onload=()=>read(String(r.result));r.readAsText(f)}}/></label>
  <p class="note" style=${{marginTop:10}}>Or paste the export text:</p><textarea style=${{width:'100%',height:140,fontFamily:'monospace',fontSize:12}} value=${txt} onInput=${e=>setTxt(e.target.value)}></textarea>
  ${err&&html`<p class="dn">${err}</p>`}<div style=${{display:'flex',gap:8,marginTop:8}}><button class="btn pri" disabled=${!txt.trim()} onClick=${()=>read(txt)}>Import</button><button class="btn" onClick=${onClose}>Cancel</button></div></${Modal}>`}

function ProfileView({p,idx,mine,setPf,go,toast,setProfiles}){const S=useMemo(()=>pfStats(p.pf),[p]);const M=useMemo(()=>pfStats(mine),[mine]);const [conf,setConf]=useState(null);
 const ids=Object.keys(S.P).filter(k=>S.P[k].qty>1e-9&&BY_ID[k]);
 const doCopy=mode=>{if(mode==='merge'){const r=validCopy(mine,p.pf);if(!r.ok){toast(r.why);return}setPf({...mine,trades:r.trades})}else setPf({start:p.pf.start,trades:p.pf.trades.map(t=>({...t})),snaps:{}});toast('Copied '+p.name+"'s choices into your portfolio");setConf(null);location.hash='portfolio'};
 return html`<div class="wrap" style=${{paddingTop:26}}>
  <div class="pageh"><div><div class="eyebrow">Imported portfolio · view only</div><h2 style=${{fontSize:32}}>${p.name}: ${money(S.eq)} <span class=${S.ret>=0?'up':'dn'} style=${{fontSize:22}}>${pct(S.ret,2)}</span></h2><div class="note">Exported ${p.exported?new Date(p.exported).toLocaleString():'(unknown)'} · started with ${money(p.pf.start)} · first trade ${S.first||'—'}</div></div>
   <div style=${{display:'flex',gap:8,flexWrap:'wrap'}}><button class="btn pri" onClick=${()=>setConf('merge')}>Copy their choices</button><a class="btn" href="#portfolio">Back to mine</a></div></div>
  <${PeriodStrip} per=${S.per}/>
  <div class="kv" style=${{marginTop:12}}><div><span>Their score</span><b class=${S.ret>=0?'up':'dn'}>${pct(S.ret,2)}</b></div><div><span>Your score</span><b class=${M.ret>=0?'up':'dn'}>${pct(M.ret,2)}</b></div><div><span>vs SPY</span><b class=${S.vsSpy>=0?'up':'dn'}>${pct(S.vsSpy,2)}</b></div><div><span>Trades</span><b>${p.pf.trades.length}</b></div></div>
  <div class="grid g2" style=${{marginTop:14}}><div class="card"><h3>Their performance</h3>${S.curve.length>1?html`<${EquityChart} curve=${S.curve}/>`:html`<p class="mut">Not enough history yet.</p>`}</div><div class="card"><h3>Day by day</h3>${S.curve.length>2?html`<${DailyPL} curve=${S.curve}/>`:html`<p class="mut">Not enough history yet.</p>`}</div></div>
  <div class="card" style=${{marginTop:14,padding:0}}><div class="scroll"><table><thead><tr><th>Asset</th><th>Units</th><th>Avg cost</th><th>Price</th><th>Value</th><th>P/L</th></tr></thead><tbody>${ids.map(id=>{const a=BY_ID[id];const q=S.P[id].qty,v=q*curPx(a),c=S.P[id].cost;return html`<tr><td class="sym rowlink" onClick=${()=>go(a)}>${a.sym} <span class="mut">${a.name.slice(0,22)}</span></td><td>${q.toFixed(q<1?6:2)}</td><td>${fmtPx(c/q)}</td><td>${fmtPx(curPx(a))}</td><td>${money(v)}</td><td class=${v>=c?'up':'dn'}>${money(v-c)}</td></tr>`})}</tbody></table></div></div>
  <div class="card" style=${{marginTop:14}}><h3>Their trades and timing</h3><div class="scroll"><table><thead><tr><th>Trade date</th><th>Placed</th><th>Asset</th><th>Side</th><th>Units</th><th>Price</th><th>Total</th></tr></thead><tbody>${[...p.pf.trades].reverse().map(t=>html`<tr><td>${t.date}${isBt(t)?html` <span class="tag model" title="Backdated what-if trade: not counted in competitions">backtest</span>`:''}</td><td class="mut">${t.ts>1e12?new Date(t.ts).toLocaleString():''}</td><td class="sym">${t.id}</td><td class=${t.side==='buy'?'up':'dn'}>${t.side}</td><td>${t.qty.toFixed(4)}</td><td class="mut">${t.side==='sell'&&t._avg!=null?fmtPx(t._avg):''}</td><td>${fmtPx(t.px)}</td><td class=${t._pl==null?'':t._pl>=0?'up':'dn'}>${t._pl==null?'':html`${t.px>=t._avg?'+':'-'}$${fmtPx(Math.abs(t.px-t._avg))} <span class="mut">(${pct(t._avg?t.px/t._avg-1:0)})</span>`}</td><td>${money(t.qty*t.px)}</td><td class=${t._pl==null?'':t._pl>=0?'up':'dn'} style=${{fontWeight:700}}>${t._pl==null?'':html`${t._pl>=0?'+':''}${money(t._pl)}`}</td></tr>`)}</tbody></table></div></div>
  <p style=${{marginTop:12}}><button class="btn sm" onClick=${()=>{setProfiles(ps=>ps.filter((_,j)=>j!==idx));location.hash='portfolio'}}>Remove this profile</button></p>
  ${conf&&html`<${Modal} onClose=${()=>setConf(null)}><h2>Copy ${p.name}'s choices</h2>
   <p><b>Add their trades to mine</b>: keeps your trades and adds theirs on the same dates and prices, if your play cash covers them.</p><button class="btn pri" onClick=${()=>doCopy('merge')}>Add their trades to my portfolio</button>
   <p style=${{marginTop:14}}><b>Replace mine with a copy of theirs</b>: your current trades are removed and your portfolio becomes an exact copy of theirs. Export yours first if you want to keep it.</p><button class="btn" onClick=${()=>doCopy('replace')}>Replace my portfolio</button> <button class="btn" onClick=${()=>setConf(null)}>Cancel</button></${Modal}>`}
 </div>`}

/* ---- competition ---- */
function Compete({pf,myName,setMyName,profiles,toast,go,cloudSt}){
 const [rows,setRows]=useState(null);const [err,setErr]=useState('');const [names,setNames]=useState({});const [busy,setBusy]=useState(false);const lp=livePf(pf);const me=pfStats(lp);const nbt=pf.trades.length-lp.trades.length;
 const load=async()=>{if(CLOUD.state!=='cloud'){setRows([]);return}setErr('');const t=setTimeout(()=>setErr('The shared leaderboard is taking a while to load.'),10000);
  try{const q=await CLOUD.db.collection('contest').get();clearTimeout(t);const L=q.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x&&typeof x.ret==='number');setRows(L);
   try{const ps=await CLOUD.user.profiles(L.map(x=>x.id));const n={};for(const id in ps)n[id]=ps[id]?.name||'';setNames(n)}catch(e){}}catch(e){clearTimeout(t);setErr('Could not load the shared leaderboard.');setRows([])}};
 useEffect(()=>{load()},[cloudSt]);
 const join=async()=>{if(CLOUD.state!=='cloud')return;setBusy(true);try{const ex=exportPayload(pf,myName);await CLOUD.db.doc('contest/'+CLOUD.id).set({nick:(myName||'').slice(0,30),ret:me.ret,eq:me.eq,vsSpy:me.vsSpy,start:pf.start,trades:lp.trades.length,first:me.first||null,updated:Date.now(),asOf:LAST_CLOSE,pf:{start:pf.start,trades:ex.pf.trades.filter(t=>!isBt(t))}});toast('Your score is on the leaderboard');await load()}catch(e){toast('Could not post your score (you may only have view access to this page)')}setBusy(false)};
 const leave=async()=>{try{await CLOUD.db.doc('contest/'+CLOUD.id).delete();toast('Removed from the leaderboard');load()}catch(e){toast('Could not remove your entry')}};
 const local=[{key:'me',name:myName?myName+' (you)':'You',ret:me.ret,eq:me.eq,trades:lp.trades.length,src:'This device'},...profiles.map((p,i)=>{const q=livePf(p.pf);const s=pfStats(q);return{key:'p'+i,name:p.name,ret:s.ret,eq:s.eq,trades:q.trades.length,src:'Imported file',href:'#profile-'+i}})];
 const shared=(rows||[]).map(x=>({key:x.id,name:x.nick||names[x.id]||'Player',ret:x.ret,eq:x.eq,trades:x.trades,src:'Shared board · '+new Date(x.updated).toLocaleDateString(),mine:x.id===CLOUD.id}));
 const board=[...shared,...local.filter(l=>!(l.key==='me'&&shared.some(s=>s.mine)))].sort((a,b)=>b.ret-a.ret);
 const inBoard=shared.some(s=>s.mine);
 return html`<div class="wrap" style=${{paddingTop:26}}>
  <div class="eyebrow">Competition</div><h2 style=${{fontSize:32}}>Who is the best play-money trader?</h2>
  <p class="mut" style=${{maxWidth:780}}>Everyone starts with play cash and trades any asset in MarketLens. The score is total return since your first trade, counting only trades made at the price of the day they were placed. Backdated "what if" trades never count. On the shared board, each player is identified by their claude.ai sign-in and can only post or change their own entry. Anyone else can join by sending you an export file to import.</p>
  <div class="ctl" style=${{display:'flex',gap:8,flexWrap:'wrap',alignItems:'end',marginTop:10}}><label>Your player name<input type="text" value=${myName} maxlength="30" placeholder="e.g. Jeep Thing" onInput=${e=>setMyName(e.target.value)}/></label>
   ${cloudSt==='cloud'?html`<button class="btn pri" disabled=${busy||!lp.trades.length} onClick=${join}>${inBoard?'Update my score':'Join the shared leaderboard'}</button>${inBoard&&html`<button class="btn" onClick=${leave}>Leave</button>`}<button class="btn" onClick=${load}>Refresh</button>`:html`<span class="note">The shared leaderboard works on the published claude.ai page when you are signed in. Here, compare by importing friends' export files.</span>`}
   <a class="btn" href="#portfolio">Export / import files</a></div>
  ${!lp.trades.length&&html`<p class="note">Make at least one trade at the latest price before joining.</p>`}${nbt>0&&html`<p class="note">${nbt} backdated ("trade as of") ${nbt===1?'trade does':'trades do'} not count here, so nobody can win with hindsight. They still show in your portfolio as backtests.</p>`}${err&&html`<p class="dn">${err}</p>`}
  <div class="card" style=${{marginTop:14}}><h3>Leaderboard</h3>${board.map((x,i)=>html`<div class="inv-row" style=${{gridTemplateColumns:'44px 1fr auto'}}><div class=${'rank'+(i<3?' m'+(i+1):'')}>${i+1}</div><div><b>${x.name}</b>${x.mine?html` <span class="tag real">you</span>`:''}<div class="note">${x.trades} trades · ${money(x.eq)} · ${x.src}${x.href?html` · <a href=${x.href}>view</a>`:''}</div></div><div class=${'big '+(x.ret>=0?'up':'dn')}>${pct(x.ret,2)}</div></div>`)}
   ${rows===null&&cloudSt==='cloud'?html`<p class="mut">Loading the shared board…</p>`:''}</div>
  <p class="note">Shared entries show the name each player typed. Scores use the same price snapshot for everyone (latest close ${LAST_CLOSE}), so results are comparable.</p></div>`}

/* ---- menu ---- */
function MyMenu({route}){const [o,setO]=useState(false);const ref=useRef();useEffect(()=>{const f=e=>{if(ref.current&&!ref.current.contains(e.target))setO(false)};addEventListener('pointerdown',f);return()=>removeEventListener('pointerdown',f)},[]);
 const items=[['portfolio','Play portfolio','💼'],['report',"How I'm doing",'📈'],['compete','Competition','🏆'],['favorites','Favorites','★'],['recent','Recent searches','🕘']];const cur=items.find(i=>route===i[0]||(i[0]==='portfolio'&&route.startsWith('profile-')));
 return html`<div class="mymenu" ref=${ref}><button class=${'ic menu-btn'+(cur?' on':'')} aria-haspopup="true" aria-expanded=${o} onClick=${()=>setO(!o)} title="My portfolio, favorites and recents"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span class="lbl">${cur?cur[1]:'My stuff'}</span></button>
  ${o&&html`<div class="menu-pop" role="menu">${items.map(([k,l,ic])=>html`<a role="menuitem" href=${'#'+k} class=${route===k?'on':''} onClick=${()=>setO(false)}><span>${ic}</span>${l}</a>`)}</div>`}</div>`}
