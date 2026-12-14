/* ---------- Live data through the viewer's Twelve Data connector ---------- */
const TD='Twelve Data';
const TD_ST={mcp:undefined,qp:null,np:null,batch:8,queue:[],done:new Set(),timer:null,lastErr:null,credits:null,news:new Set()};
const TD_PROGRESS={n:0,total:0,msg:'',busy:false,err:null,at:null};
function tdSym(a){if(a.fut||a.id==='HG'||a.ipoOnly)return null;if(a.cls==='crypto')return a.sym+'/USD';if(a.cls==='stock'||a.cls==='etf')return a.sym;return null}
async function tdMcp(){if(TD_ST.mcp!==undefined)return TD_ST.mcp;let m=null;try{m=window.claude&&window.claude.use?await window.claude.use('mcp'):null}catch(e){m=null}TD_ST.mcp=m||null;return TD_ST.mcp}
function tdTexts(res){const out=[];if(!res)return out;if(res.structuredContent!=null)out.push(res.structuredContent);for(const b of res.content||[])if(b&&b.type==='text'&&typeof b.text==='string'){try{out.push(JSON.parse(b.text))}catch(e){out.push(b.text)}}if(!out.length&&res.payload!=null)out.push(res.payload);return out}
const num=v=>{const x=typeof v==='string'?parseFloat(v):v;return typeof x==='number'&&isFinite(x)?x:null};
function tdWalkQuotes(x,out,depth=0){if(x==null||depth>6)return;if(typeof x==='string'){try{tdWalkQuotes(JSON.parse(x),out,depth+1)}catch(e){}return}
 if(Array.isArray(x)){x.forEach(v=>tdWalkQuotes(v,out,depth+1));return}
 if(typeof x==='object'){const close=num(x.close??x.price);if(typeof x.symbol==='string'&&close!=null){out.push({sym:x.symbol,px:close,prev:num(x.previous_close),d:String(x.datetime||x.date||'').slice(0,10),pc:num(x.percent_change)});return}
  for(const k in x)tdWalkQuotes(x[k],out,depth+1)}}
function tdWalkNews(x,out,depth=0){if(x==null||depth>6)return;if(typeof x==='string'){try{tdWalkNews(JSON.parse(x),out,depth+1)}catch(e){}return}
 if(Array.isArray(x)){x.forEach(v=>tdWalkNews(v,out,depth+1));return}
 if(typeof x==='object'){const t=x.title||x.headline;if(typeof t==='string'&&t.length>8){const u=typeof x.url==='string'&&/^https:\/\//.test(x.url)?x.url:(typeof x.link==='string'&&/^https:\/\//.test(x.link)?x.link:null);const dt=String(x.datetime||x.published_at||x.date||x.time||'').slice(0,10);out.push({t:t.slice(0,200),s:String(x.source||x.publisher||'News').slice(0,60),d:/^\d{4}-\d\d-\d\d$/.test(dt)?dt:TODAY,u});return}
  for(const k in x)tdWalkNews(x[k],out,depth+1)}}
async function tdSchema(m,tool,re){try{const d=await m.describeTool(TD,tool);const p=(d.inputSchema&&d.inputSchema.properties)||{};const ks=Object.keys(p);return ks.find(k=>re.test(k))||((d.inputSchema&&d.inputSchema.required)||[])[0]||ks[0]||null}catch(e){return null}}
function errText(e){const c=e&&e.code;return c==='server_not_connected'?'Twelve Data is not connected for this page. Check claude.ai Settings → Connectors.':c==='needs_reauth'?'Twelve Data needs to be reconnected in claude.ai Settings → Connectors.':c==='not_in_manifest'||c==='approval_required'?'Twelve Data was not allowed for this page. Press ⟳ to be asked again.':c==='blocked_by_policy'?'Twelve Data is not available to this page.':c==='selection_required'?'Choose which Twelve Data connection to use in the prompt claude.ai shows.':c==='not_granted'||c==='capability_disabled'||c==='held_export'?(e.message||'Live data is not available in this view.'):(e&&e.message?String(e.message).slice(0,160):'Twelve Data did not answer.')}
const isRate=e=>/credit|limit|429|too many|minute/i.test(String(e&&(e.message||''))+JSON.stringify((e&&e.result)||''));
// cached quotes survive reloads, so a refresh only spends credits on what is old
function qCache(){return store.get('quotes',{})}
function qSave(q){const c=qCache();for(const id in q)c[id]=q[id];store.set('quotes',c)}
function tdPriority(){const ids=[];const add=id=>{if(id&&BY_ID[id]&&!ids.includes(id)&&tdSym(BY_ID[id]))ids.push(id)};
 const pf=store.get('portfolio',{trades:[]});(pf.trades||[]).forEach(t=>add(t.id));store.get('favs',[]).forEach(add);(store.get('history',[])||[]).forEach(h=>add(h.id));
 ['SPY','QQQ','DIA','IWM','BTC','ETH','SOL','NVDA','AAPL','MSFT','TSLA','META','AMZN','GOOGL','ANT','XRP','GLD','SLV','USO','TLT'].forEach(add);
 UNIVERSE.filter(a=>tdSym(a)).sort((x,y)=>((y.Y&&y.Y.dv)||0)-((x.Y&&x.Y.dv)||0)).forEach(a=>add(a.id));return ids}
function tdApply(list,byTd){const q={};let date=null;for(const r of list){const id=byTd[r.sym]||byTd[r.sym.toUpperCase()];if(!id)continue;const a=BY_ID[id];if(!a||!(r.px>0))continue;
  const prev=r.prev>0?r.prev:(r.pc!=null?r.px/(1+r.pc/100):null);q[id]={px:r.px,prev,d:r.d||TODAY,t:new Date().toISOString()};if(a.cls!=='crypto'&&r.d&&(!date||r.d>date))date=r.d}
 if(!Object.keys(q).length)return 0;if(!date)date=Object.values(q).map(x=>x.d).sort().pop();qSave(q);applyRefresh(date>LAST_CLOSE?date:LAST_CLOSE,q);Object.keys(q).forEach(id=>TD_ST.done.add(id));return Object.keys(q).length}
async function tdQuoteBatch(m,ids){const byTd={};ids.forEach(id=>byTd[tdSym(BY_ID[id])]=id);const syms=Object.keys(byTd);const input={};input[TD_ST.qp||'symbol']=syms.join(',');
 const res=await m.callTool(TD,'get_quote',input,{cache:{staleTime:60000,gcTime:600000}});const list=[];tdTexts(res).forEach(x=>tdWalkQuotes(x,list));
 if(syms.length>1&&list.length<=1)TD_ST.batch=1; // connector takes one symbol per call
 return tdApply(list,byTd)}
async function tdNews(m,ids){if(TD_ST.np===null)TD_ST.np=await tdSchema(m,'get_company_news',/symbol|ticker/i)||'symbol';
 for(const id of ids){if(TD_ST.news.has(id))continue;TD_ST.news.add(id);const a=BY_ID[id];if(!a||a.cls==='crypto')continue;try{const input={};input[TD_ST.np]=a.sym;const res=await m.callTool(TD,'get_company_news',input,{cache:{staleTime:3600000,gcTime:86400000}});const L=[];tdTexts(res).forEach(x=>tdWalkNews(x,L));
   if(L.length){const seen=new Set((a.ynews||[]).map(n=>n.t));a.ynews=[...L.filter(n=>!seen.has(n.t)).slice(0,6),...(a.ynews||[])].slice(0,10);delete NA_CACHE[a.id];if(typeof SA_CACHE!=='undefined')delete SA_CACHE[a.id]}}catch(e){if(isRate(e))break}}}
function tdWalkEarn(x,out,depth=0){if(x==null||depth>6)return;if(typeof x==='string'){try{tdWalkEarn(JSON.parse(x),out,depth+1)}catch(e){}return}
 if(Array.isArray(x)){x.forEach(v=>tdWalkEarn(v,out,depth+1));return}
 if(typeof x==='object'){const d=String(x.date||x.report_date||x.datetime||'').slice(0,10);if(/^\d{4}-\d\d-\d\d$/.test(d)&&('eps_estimate' in x||'eps_actual' in x||'time' in x||'eps' in x)){out.push({d,time:typeof x.time==='string'?x.time:'',est:num(x.eps_estimate),act:num(x.eps_actual)});return}
  for(const k in x)tdWalkEarn(x[k],out,depth+1)}}
TD_ST.ep=null;
async function tdEarnings(m,ids){const E=store.get('earn',{})||{};let ch=false;
 for(const id of ids){const a=BY_ID[id];if(!a||a.cls!=='stock')continue;const old=E[id];if(old&&old.at&&Date.now()-Date.parse(old.at)<12*3600e3)continue;
  if(TD_ST.ep===null)TD_ST.ep=await tdSchema(m,'get_earnings',/symbol|ticker/i)||'symbol';
  try{const input={};input[TD_ST.ep]=a.sym;const res=await m.callTool(TD,'get_earnings',input,{cache:{staleTime:43200000,gcTime:86400000}});const L=[];tdTexts(res).forEach(x=>tdWalkEarn(x,L));
   const nx=L.filter(e=>e.d>=TODAY).sort((p,q)=>p.d<q.d?-1:1)[0];E[id]=nx?{d:nx.d,time:nx.time,est:nx.est,at:new Date().toISOString()}:{d:null,at:new Date().toISOString()};ch=true}catch(e){if(isRate(e))break}}
 if(ch)store.set('earn',E)}
// one pass: as many batches as the plan allows now, the rest trickle in once a minute while the page is open
async function tdPass(onStep,first){const m=await tdMcp();if(!m)return{ok:false,why:'nomcp'};
 if(first&&TD_ST.qp===null){try{await m.callTool(TD,'get_api_usage',{})}catch(e){if(['server_not_connected','needs_reauth','not_in_manifest','blocked_by_policy','not_granted','capability_disabled','held_export','selection_required','approval_required'].includes(e&&e.code)){TD_PROGRESS.err=errText(e);return{ok:false,why:'err',msg:TD_PROGRESS.err}}}
  TD_ST.qp=await tdSchema(m,'get_quote',/symbol|ticker/i)||'symbol'}
 if(first){TD_ST.queue=tdPriority().filter(id=>!TD_ST.done.has(id));TD_PROGRESS.total=TD_ST.queue.length+TD_ST.done.size}
 let got=0,calls=0;TD_PROGRESS.busy=true;TD_PROGRESS.err=null;
 while(TD_ST.queue.length&&calls<(TD_ST.batch>1?1:8)){const ids=TD_ST.queue.splice(0,TD_ST.batch);calls++;onStep&&onStep('Updating prices from Twelve Data ('+TD_ST.done.size+' of '+TD_PROGRESS.total+')…');
  try{got+=await tdQuoteBatch(m,ids)}catch(e){TD_ST.queue.unshift(...ids);if(isRate(e)||e.code==='server_unavailable'||e.code==='rate_limited'){TD_PROGRESS.msg='Free plan limit reached for this minute; more prices load automatically.';break}TD_PROGRESS.err=errText(e);TD_PROGRESS.busy=false;return{ok:got>0,why:'err',msg:TD_PROGRESS.err,got}}}
 if(first){const held=[...new Set((store.get('portfolio',{trades:[]}).trades||[]).map(t=>t.id))].slice(0,3);const heldAll=[...new Set((store.get('portfolio',{trades:[]}).trades||[]).map(t=>t.id))];tdNews(m,held).then(()=>tdEarnings(m,heldAll.slice(0,8))).then(()=>REFRESH_HOOKS.forEach(f=>f()))}
 TD_PROGRESS.n=TD_ST.done.size;TD_PROGRESS.busy=false;TD_PROGRESS.at=new Date();
 clearTimeout(TD_ST.timer);if(TD_ST.queue.length&&!document.hidden)TD_ST.timer=setTimeout(()=>tdPass(null,false).then(()=>REFRESH_HOOKS.forEach(f=>f())),61000);
 return{ok:true,got}}
// cached quotes from earlier visits apply at once, before any network call
(function(){const c=qCache();const ids=Object.keys(c).filter(id=>BY_ID[id]&&c[id]&&c[id].px>0);if(!ids.length)return;const q={};let date=null;ids.forEach(id=>{q[id]=c[id];if(BY_ID[id].cls!=='crypto'&&c[id].d&&(!date||c[id].d>date))date=c[id].d});try{applyRefresh(date&&date>LAST_CLOSE?date:LAST_CLOSE,q)}catch(e){}})();
QUOTE_PROVIDERS.push({name:'Twelve Data',available:async()=>!!(await tdMcp()),fetch:async(ids,onStep)=>{const r=await tdPass(onStep,true);if(!r.ok&&!r.got)throw new Error(r.msg||'Twelve Data is not available');return{done:true,n:TD_PROGRESS.n}}});
