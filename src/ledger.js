/* ---------- Play-money ledger: the one source of truth for cash and holdings ----------
   Every view and every check calls ledger(). Cash is kept in whole cents, so the cash a person
   sees is exactly the cash they can spend. Trades replay in one fixed order: date, then time placed. */
const QEPS=1e-9;
const C2=x=>Math.round(x*100)/100;
function tCash(t){return t.amt!=null&&isFinite(t.amt)?C2(t.amt):C2(t.qty*t.px)}
function ledgerOrder(trades){return(trades||[]).map((t,i)=>[t,i]).sort((x,y)=>x[0].date<y[0].date?-1:x[0].date>y[0].date?1:((x[0].ts||0)-(y[0].ts||0))||x[1]-y[1]).map(x=>x[0])}
function ledger(pf){const P={};let cents=Math.round((+pf.start||0)*100);const errs=[];const order=ledgerOrder(pf.trades);const rows=[];
 for(const t of order){const p=P[t.id]||(P[t.id]={qty:0,cost:0,real:0,first:null});const c=Math.round(tCash(t)*100);
  if(t.side==='buy'){if(p.qty<=QEPS){p.qty=0;p.cost=0;p.first=t.date}p.qty+=t.qty;p.cost+=c/100;cents-=c;if(cents<0)errs.push({t,why:'cash',short:-cents/100});rows.push({t,avg:null,pl:null,cash:cents/100})}
  else{if(t.qty>p.qty*(1+1e-9)+QEPS)errs.push({t,why:'qty',held:p.qty});const avg=p.qty>QEPS?p.cost/p.qty:t.px;const pl=c/100-avg*t.qty;p.real+=pl;p.cost-=avg*t.qty;p.qty-=t.qty;cents+=c;
   if(p.qty<=QEPS*Math.max(1,t.qty)){p.qty=0;p.cost=0}rows.push({t,avg,pl,cash:cents/100})}}
 return{P,cash:cents/100,order,rows,errs,ok:!errs.length}}
function positions(pf){return ledger(pf)}
function lastTradeDate(pf){let d='';for(const t of pf.trades||[])if(t.date>d)d=t.date;return d}
/* build a trade the same way everywhere; live trades are dated so they always sort after every earlier trade */
function makeTrade(pf,a,side,{qty,usd,px,date,held}){const live=!date;const d=live?(lastTradeDate(pf)>LAST_CLOSE?lastTradeDate(pf):LAST_CLOSE):date;
 let q,amt;
 if(usd!=null){amt=C2(usd);q=amt/px;if(side==='sell'&&held>0&&Math.abs(amt-Math.floor(held*px*100+1e-6)/100)<0.01){q=held;amt=Math.floor(held*px*100+1e-6)/100}}
 else{q=+qty;if(side==='sell'&&held>0&&Math.abs(q-held)<=held*1e-9+1e-12)q=held;amt=side==='buy'?Math.ceil(q*px*100-1e-6)/100:Math.floor(q*px*100+1e-6)/100}
 return{id:a.id,side,qty:q,px,amt,date:d,ts:Date.now(),...(live?{live:true}:{bt:true})}}
/* units held of one asset as of a date (for backdated sells) */
function heldAt(pf,id,date){if(!date)return ledger(pf).P[id]?.qty||0;return ledger({...pf,trades:(pf.trades||[]).filter(t=>t.date<=date)}).P[id]?.qty||0}
/* the most cash a new trade on this date can use without leaving any later trade short */
function spendable(pf,date){const L=ledger(pf);if(!date||date>=lastTradeDate(pf))return L.cash;let before=+pf.start,minAfter=Infinity;for(const r of L.rows){if(r.t.date<=date)before=r.cash;else minAfter=Math.min(minAfter,r.cash)}return Math.max(0,Math.min(before,minAfter))}
/* competition view: backdated trades never count, and sells only count against units bought live */
function liveTrades(pf){const held={};const out=[];for(const t of ledgerOrder(pf.trades)){if(isBt(t))continue;if(t.side==='buy'){held[t.id]=(held[t.id]||0)+t.qty;out.push(t);continue}
  const h=held[t.id]||0;if(h<=QEPS)continue;if(t.qty<=h*(1+1e-9)){held[t.id]=Math.max(0,h-t.qty);out.push(t);continue}
  const f=h/t.qty;held[t.id]=0;out.push({...t,qty:h,amt:Math.floor(tCash(t)*f*100)/100,partial:true})}
 return{...pf,trades:out}}
function sanePf(pf){const s=+pf.start;if(!(s>=100&&s<=1e8))return'The starting cash in that file is not valid.';const L=ledger(pf);if(!L.ok){const e=L.errs[0];return e.why==='cash'?'Its trades spend more cash than it had (on '+e.t.date+').':'It sells '+(BY_ID[e.t.id]?.sym||e.t.id)+' units it never bought (on '+e.t.date+').'}return null}
/* the single check: replay the whole ledger with the new trade in it */
function checkTrade(pf,t){if(!(t.qty>0)||!(t.px>0)||!(t.amt>=0.01))return'Enter an amount of at least one cent.';
 const a=BY_ID[t.id];if(a&&a.ipoDate&&t.date<a.ipoDate)return'Not listed yet on that date.';
 const L=ledger({...pf,trades:[...(pf.trades||[]),t]});if(L.ok)return null;const e=L.errs[0];
 if(e.why==='cash')return e.t===t?'Not enough play cash: this needs '+money(t.amt)+' and you have '+money(ledgerCashBefore(pf,t))+(t.bt?' on '+t.date:'')+'.':'Not enough play cash on '+e.t.date+': this backdated trade would leave a later trade without the cash it used.';
 if(e.why==='qty')return e.t===t?'You only hold '+fmtQty(e.held)+' '+(a?a.sym:t.id)+(t.bt?' on '+t.date:'')+'.':'This backdated trade would leave a later sell of '+(BY_ID[e.t.id]?.sym||e.t.id)+' on '+e.t.date+' without enough units.';
 return'That trade is not possible.'}
function ledgerCashBefore(pf,t){const L=ledger({...pf,trades:(pf.trades||[]).filter(x=>x.date<t.date||(x.date===t.date&&(x.ts||0)<=t.ts))});return L.cash}
function fmtQty(q){if(!(q>0))return'0';const s=q>=1?q.toFixed(4):q.toFixed(8);return s.replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')}
function addTrade(pf,t){return{...pf,trades:ledgerOrder([...(pf.trades||[]),t])}}
function numStr(v){return(+v||0).toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:10})}
