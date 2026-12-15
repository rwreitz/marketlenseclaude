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
 let q,amt;if(usd!=null){amt=C2(usd);q=amt/px}else{q=+qty;amt=C2(q*px)}
 if(side==='sell'&&held>0&&(q>=held*(1-1e-6)||(usd!=null&&amt>=C2(held*px)-0.005))){q=held;amt=C2(held*px)}
 return{id:a.id,side,qty:q,px,amt,date:d,ts:Date.now(),...(live?{}:{bt:true})}}
/* the single check: replay the whole ledger with the new trade in it */
function checkTrade(pf,t){if(!(t.qty>0)||!(t.px>0)||!(t.amt>=0.01))return'Enter an amount of at least one cent.';
 const a=BY_ID[t.id];if(a&&a.ipoDate&&t.date<a.ipoDate)return'Not listed yet on that date.';
 const L=ledger({...pf,trades:[...(pf.trades||[]),t]});if(L.ok)return null;const e=L.errs[0];
 if(e.why==='cash')return e.t===t?'Not enough play cash: this needs '+money(t.amt)+' and you have '+money(ledgerCashBefore(pf,t))+(t.bt?' on '+t.date:'')+'.':'Not enough play cash on '+e.t.date+': this backdated trade would leave a later trade without the cash it used.';
 if(e.why==='qty')return e.t===t?'You only hold '+fmtQty(e.held)+' '+(a?a.sym:t.id)+(t.bt?' on '+t.date:'')+'.':'This backdated trade would leave a later sell of '+(BY_ID[e.t.id]?.sym||e.t.id)+' on '+e.t.date+' without enough units.';
 return'That trade is not possible.'}
function ledgerCashBefore(pf,t){const L=ledger({...pf,trades:(pf.trades||[]).filter(x=>x.date<t.date||(x.date===t.date&&(x.ts||0)<=t.ts))});return L.cash}
function fmtQty(q){return q.toFixed(q<1?6:4).replace(/\.?0+$/,'')||'0'}
function addTrade(pf,t){return{...pf,trades:ledgerOrder([...(pf.trades||[]),t])}}
