/* ---------- "How I'm doing": per-position story, hold/sell view, performance score ---------- */
function pfLots(pf){const P={};const closed=[];
 for(const t of ledgerOrder(pf.trades)){const a=BY_ID[t.id];if(!a)continue;const p=P[t.id]||(P[t.id]={id:t.id,qty:0,cost:0,first:null,bt:false});
  if(t.side==='buy'){if(p.qty<=1e-9){p.first=t.date;p.cost=0;p.qty=0}p.cost+=tCash(t);p.qty+=t.qty;if(isBt(t))p.bt=true}
  else{const avg=p.qty>0?p.cost/p.qty:t.px;closed.push({id:t.id,a,from:p.first||t.date,to:t.date,qty:t.qty,avg,px:t.px,pl:tCash(t)-avg*t.qty,r:t.px/avg-1,bt:isBt(t)||p.bt});p.cost-=avg*t.qty;p.qty-=t.qty;if(p.qty<1e-9){p.qty=0;p.cost=0}}}
 const open=Object.values(P).filter(p=>p.qty>1e-9).map(p=>{const a=BY_ID[p.id];const px=curPx(a);const avg=p.cost/p.qty;return{id:p.id,a,from:p.first,to:LAST_CLOSE,qty:p.qty,avg,px,v:p.qty*px,pl:p.qty*(px-avg),r:px/avg-1,bt:p.bt}});
 return{open,closed}}
function mktRet(from,to){const s=BY_ID.SPY;if(!s||!from)return null;const p0=priceAt(s,from),p1=to>=LAST_CLOSE?curPx(s):priceAt(s,to);return p0>0?p1/p0-1:null}
function grpOf(a){return a.cls==='etf'||a.cls==='stock'?'stocks':(a.fut||a.id==='HG')?'fut':a.cls}
function holdView(L){const a=L.a;const F=forecast(a,21);const T=trackRecord(grpOf(a),21);const base=trackBase(grpOf(a),21);const edge=T&&T.n>=12&&base!=null?T.hit-Math.max(base,1-base):null;
 const sa=sentAlert(a),en=earnNext(a),why=[];let v='Hold',tone='good';
 const pu=F.pUp,rr=F.rr,tr=F.f.trend||0,w=L.w||0;
 why.push(`Model view for the next month: ${(pu*100).toFixed(0)}% chance of a gain, median ${pct(F.er)}, likely range ${fmtPx(F.p10)} to ${fmtPx(F.p90)} (10th to 90th percentile).`);
 why.push(tr>.2?`The trend is up: the price is above its 50- and 200-day averages.`:tr<-.2?`The trend is down: the price is below its 50- and 200-day averages.`:`The trend is flat: the price sits near its 50- and 200-day averages.`);
 if(L.r<=-.15&&tr<-.2){v='Consider selling';tone='bad';why.push(`It is down ${pct(-L.r).replace('+','')} from your cost and still in a downtrend. A common rule is to cut a loss at 15% to 20% before it grows.`)}
 else if(w>.35){v='Consider trimming';tone='mid';why.push(`It is ${(w*100).toFixed(0)}% of your holdings. Trimming below about 25% limits how much one name can hurt you.`)}
 else if(en&&en.days<=7&&w>.15){v='Consider trimming before earnings';tone='mid';why.push(`Earnings are due in ${en.days} day${en.days===1?'':'s'} and this is a large position (${(w*100).toFixed(0)}% of holdings). Report days can gap several percent overnight.`)}
 else if(L.r>=.3&&tr<0){v='Consider taking some profit';tone='mid';why.push(`You are up ${pct(L.r)} and the trend is weakening. Selling part locks in some of the gain.`)}
 else if(sa&&sa.news&&tr<0){v='Consider trimming';tone='mid';why.push('News tone has turned negative while the trend is down.')}
 else{why.push(L.r<0?'The loss is within a normal range and nothing else calls for action, so holding is reasonable.':'Nothing calls for action, so holding is reasonable.')}
 if(sa&&!(sa.news&&tr<0&&v==='Consider trimming'))why.push(sa.news?'Watch the negative news tone (red alert on your portfolio).':'Social mood looks bearish (an estimate based on price action).');
 if(en&&en.days<=14&&!v.includes('earnings'))why.push(`Earnings are due in ${en.days} day${en.days===1?'':'s'} (${en.d}): expect a bigger move than usual either way.`);
 const conf=F.edge.label;
 const confWhy=edge==null?'Not enough real history to test the model here.':`In walk-forward tests on real prices, the model's trend-and-momentum direction calls over 1 month for ${{stocks:'stocks & ETFs',fut:'futures',crypto:'crypto',metal:'metals'}[grpOf(a)]||'this group'} were right ${(T.hit*100).toFixed(0)}% of the time, against ${(Math.max(base,1-base)*100).toFixed(0)}% for always guessing the common direction.`;
 return{v,tone,why,conf,confWhy,F}}
function lotStory(L){const a=L.a;const m=mktRet(L.from,L.to);const own=m!=null?L.r-m:null;
 const mv=realMoves(a,L.from,4).filter(x=>x.d>=L.from&&x.d<=L.to).sort((p,q)=>Math.abs(q.r)-Math.abs(p.r)).slice(0,3);
 const heads=(a.ynews||[]).filter(n=>n.d&&n.d>=L.from&&n.d<=daysBefore(L.to,-1)).slice(0,6).map(n=>({...n,tone:NEGX.test(n.t)&&!POSX.test(n.t)?-1:POSX.test(n.t)&&!NEGX.test(n.t)?1:0}));
 const evs=EVENTS.filter(e=>e.d>=L.from&&e.d<=L.to).slice(-3);
 let s=`${a.sym} is ${L.r>=0?'up':'down'} ${pct(Math.abs(L.r)).replace('+','')} from your ${L.avg!==L.px?'average ':''}cost of ${fmtPx(L.avg)} since ${L.from}`;
 if(m!=null){s+=`. Over the same time the S&P 500 moved ${pct(m)}, so `+(Math.abs(own)<.01?'it basically moved with the market.':own>0?`${a.sym} did ${pct(own).replace('+','')} better than the market on its own.`:`${a.sym} did ${pct(-own).replace('+','')} worse than the market on its own.`)}else s+='.';
 const main=L.r>=0?(m!=null&&m>0&&own<L.r*.4?'Mostly a rising market lifting everything.':'Mostly '+a.sym+'-specific strength.'):(m!=null&&m<0&&own>L.r*.4?'Mostly a falling market dragging everything down.':'Mostly '+a.sym+'-specific weakness.');
 return{s,main,m,own,mv,heads,evs}}
function scorePf(pf,lots){const all=[...lots.closed,...lots.open].filter(l=>l.avg>0);if(!all.length)return null;
 let w=0,ex=0;all.forEach(l=>{const m=mktRet(l.from,l.to);const c=l.qty*l.avg;w+=c;ex+=c*(l.r-(m||0))});const alpha=w?ex/w:0;
 const wins=all.filter(l=>l.pl>=0.005),loss=all.filter(l=>l.pl<=-0.005),dec=wins.length+loss.length;const winRate=dec?wins.length/dec:.5;const aw=wins.length?wins.reduce((s,l)=>s+l.pl,0)/wins.length:0,al=loss.length?-loss.reduce((s,l)=>s+l.pl,0)/loss.length:0;const payoff=al?aw/al:(aw>0?3:1);
 const tv=lots.open.reduce((s,l)=>s+l.v,0);const maxSh=tv?Math.max(...lots.open.map(l=>l.v/tv)):0;const nOpen=lots.open.length;
 const C=[['Beat the market',clamp(50+alpha*250,0,100),`While you held them, your picks did ${pct(Math.abs(alpha)).replace('+','')} ${alpha>=0?'better':'worse'} than the S&P 500 over the same dates (weighted by dollars invested).`,.4],
  ['Win rate',winRate*100,dec?`${wins.length} of ${dec} positions with a gain or loss are winners.`:'No gains or losses yet.',.25],
  ['Winners vs losers',clamp(payoff/2*100,0,100),loss.length?`Your average win is ${money(aw)} and your average loss is ${money(al)} (${payoff.toFixed(2)} to 1).`:'No losing positions yet.',.2],
  ['Diversification',nOpen?clamp(100-Math.max(0,maxSh-.25)*150-(nOpen<3?25:0),0,100):60,nOpen?`Your largest holding is ${(maxSh*100).toFixed(0)}% of what you hold, across ${nOpen} position${nOpen===1?'':'s'}.`:'All cash right now.',.15]];
 const total=Math.round(C.reduce((s,c)=>s+c[1]*c[3],0));const grade=total>=85?'A':total>=70?'B':total>=55?'C':total>=40?'D':'F';
 const first=(pf.trades||[]).map(t=>t.date).sort()[0];const cash=positions(pf).cash;const eq=cash+tv;const ret=eq/pf.start-1;const m=mktRet(first,LAST_CLOSE);
 return{C,total,grade,ret,eq,m,first,n:all.length,bt:all.filter(l=>l.bt).length}}
function PerfRing({v,grade}){const r=46,c=2*Math.PI*r,col=v>=70?'var(--up)':v>=55?'var(--warn)':'var(--dn)';
 return html`<svg width="120" height="120" viewBox="0 0 120 120" style=${{width:"120px",height:"120px",minWidth:"120px"}} role="img" aria-label=${'Score '+v+' of 100, grade '+grade}><circle cx="60" cy="60" r=${r} fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="60" cy="60" r=${r} fill="none" stroke=${col} stroke-width="10" stroke-linecap="round" stroke-dasharray=${c} stroke-dashoffset=${c*(1-v/100)} transform="rotate(-90 60 60)" style=${{transition:'stroke-dashoffset 1s'}}/><text x="60" y="58" text-anchor="middle" style=${{fill:'var(--ink)',fontSize:'30px',fontWeight:800,fontFamily:'Sora'}}>${v}</text><text x="60" y="80" text-anchor="middle" style=${{fill:col,fontSize:'14px',fontWeight:700}}>Grade ${grade}</text></svg>`}
function LotCard({L,closed,go,trade}){const a=L.a;const S=lotStory(L);const H=closed?null:holdView(L);const since=closed?curPx(a)/L.px-1:null;
 return html`<div class="card rpt">
  <div class="rpt-h"><div><button class="sym linkbtn" style=${{fontSize:'18px',color:'var(--ink)'}} onClick=${()=>go(a)}>${a.sym}</button> <span class="mut">${a.name}</span>${!closed?html`<${PfIcons} a=${a}/>`:''}${L.bt?html` <span class="tag model">backtest</span>`:''}
    <div class="note">${closed?`Sold ${fmtQty(L.qty)} on ${L.to} at ${fmtPx(L.px)}`:`${fmtQty(L.qty)} units · now ${fmtPx(L.px)}`}</div></div>
   <div style=${{textAlign:'right'}}><div class=${L.pl>=0?'up':'dn'} style=${{fontSize:'20px',fontWeight:800}}>${L.pl>=0?'+':''}${money(L.pl)}</div><${Chg} v=${L.r}/></div></div>
  <p style=${{margin:'10px 0 4px'}}>${S.s}</p><p class="note" style=${{marginTop:0}}><b>${L.pl>=0?'Why it made money':'Why it lost money'}:</b> ${S.main}</p>
  ${S.mv.length?html`<div class="rpt-k">Biggest swings while you ${closed?'held':'hold'} it</div><div class="rpt-mv">${S.mv.map(mv=>{const b=moveBrief(a,mv);return html`<button class="rpt-sw" onClick=${()=>openMove(a,mv)}><span class=${mv.r>=0?'up':'dn'}><b>${mv.r>=0?'▲':'▼'} ${pct(mv.r)}</b></span> <span class="mut">${mv.from} → ${mv.d}</span><div>${(b.heads.find(h=>h.k!=='market')||b.heads.find(h=>h.k==='market'&&h.tone&&Math.sign(h.tone)===Math.sign(mv.r))||{t:b.why}).t}</div><i>Open the news for these days</i></button>`})}</div>`:''}
  ${S.heads.length?html`<div class="rpt-k">Headlines about ${a.sym} since you bought</div><div class="news">${S.heads.slice(0,4).map(n=>html`<div class=${n.tone>0?'pos':n.tone<0?'neg':''}><${NewsLink} n=${{t:n.t,s:n.s,d:n.d,q:n.t,sym:a.sym,tag:'live',u:n.u,tone:n.tone}}/><div class="note">${n.s} · ${n.d}${n.tone?n.tone>0?' · good news':' · bad news':''}</div></div>`)}</div>`:''}
  ${S.evs.length?html`<div class="rpt-k">Market events in that time</div><ul class="newsl">${S.evs.map(e=>html`<li><b>${e.d}:</b> ${e.t}</li>`)}</ul>`:''}
  ${!S.heads.length&&!S.mv.length?html`<p class="note">No stored articles for these dates. <a href=${'https://www.google.com/search?tbm=nws&q='+encodeURIComponent(a.name+(a.cls==='crypto'?'':' stock'))} target="_blank" rel="noopener">Search the news ↗</a></p>`:''}
  ${H?html`<div class=${'rpt-v '+H.tone}><div style=${{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap',alignItems:'center'}}><b style=${{fontSize:'16px'}}>${H.v}</b><span class="mut">Track record: <b>${H.conf}</b></span></div><ul class="newsl" style=${{marginBottom:'4px'}}>${H.why.map(w=>html`<li>${w}</li>`)}</ul><div class="note">${H.confWhy}</div>
   <div style=${{display:'flex',gap:'8px',marginTop:'8px'}}><button class="btn sm" onClick=${()=>trade(a,'sell')}>Sell</button><button class="btn sm" onClick=${()=>trade(a,'buy')}>Buy more</button><button class="btn sm" onClick=${()=>go(a)}>Open chart</button></div></div>`:''}
  ${closed?html`<div class="rpt-v ${since>0.02?'mid':since<-.02?'good':''}"><b>Since you sold:</b> ${a.sym} has moved <${Pct} v=${since}/> (now ${fmtPx(curPx(a))}). ${since<-.02?'Selling saved you money so far.':since>.02?'It has kept rising since, so holding would have paid more so far.':'About where you sold it.'}</div>`:''}
 </div>`}
function Report({pf,go,trade}){const lots=useMemo(()=>pfLots(pf),[pf,LAST_CLOSE]);const sc=useMemo(()=>scorePf(pf,lots),[pf,lots]);
 if(!sc)return html`<div class="wrap" style=${{paddingTop:26}}><h1>How I'm doing</h1><div class="card"><p>No trades yet. Buy something with play money from any asset page, and this page will explain how each pick is doing and why.</p></div></div>`;
 const tv=lots.open.reduce((s,l)=>s+l.v,0);lots.open.forEach(l=>l.w=tv?l.v/tv:0);const op=[...lots.open].sort((x,y)=>Math.abs(y.pl)-Math.abs(x.pl)),cl=[...lots.closed].reverse();
 return html`<div class="wrap" style=${{paddingTop:26}}>
  <div class="eyebrow">My stuff</div><h1 style=${{margin:'4px 0 14px'}}>How I'm doing</h1>
  <div class="card rpt-score"><${PerfRing} v=${sc.total} grade=${sc.grade}/>
   <div style=${{flex:1,minWidth:'260px'}}><div style=${{fontSize:'15px',marginBottom:'8px'}}>Your play account is <b class=${sc.ret>=0?'up':'dn'}>${pct(sc.ret)}</b> (${money(sc.eq)}) since your first trade on ${sc.first}${sc.m!=null?html`; the S&P 500 did <b class=${sc.m>=0?'up':'dn'}>${pct(sc.m)}</b> over the same time`:''}.</div>
    <div class="mood-comp">${sc.C.map(([l,v,d])=>html`<div title=${d}><span>${l}</span><div class="track"><div class="fill" style=${{width:v.toFixed(0)+'%',background:v>=60?'var(--up)':v>=40?'var(--warn)':'var(--dn)'}}></div></div><b>${Math.round(v)}</b></div>`)}</div>
    <div class="note" style=${{marginTop:'8px'}}>${sc.C.map(c=>c[2]).join(' ')} Score = 40% beating the market, 25% win rate, 20% winners vs losers, 15% diversification.${sc.n<4?' With only '+sc.n+' position'+(sc.n===1?'':'s')+', this score will swing a lot.':''}${sc.bt?' Includes '+sc.bt+' backdated "trade as of" position'+(sc.bt===1?'':'s')+'.':''}</div></div></div>
  ${op.length?html`<h2 style=${{margin:'22px 0 10px'}}>What I hold now</h2><div class="rpt-grid">${op.map(L=>html`<${LotCard} L=${L} go=${go} trade=${trade}/>`)}</div>`:''}
  ${cl.length?html`<h2 style=${{margin:'22px 0 10px'}}>What I sold</h2><div class="rpt-grid">${cl.map(L=>html`<${LotCard} L=${L} closed=${true} go=${go} trade=${trade}/>`)}</div>`:''}
  <p class="note" style=${{marginTop:'18px'}}>Hold and sell views come from MarketLens's model and its tested track record. They are for learning with play money, not financial advice.</p></div>`}
