/* ---------- v2 visual components ---------- */
let SPK=0;
function Spark({a,h,w=96,hgt=32}){const c=closesOf(a);const n=c.length;const k=clamp(Math.max(h,20),20,Math.min(n-1,1800));const step=Math.max(1,Math.floor(k/50));const pts=[];for(let i=n-1-k;i<n;i+=step)pts.push(c[i]);pts.push(c[n-1]);
 const mn=Math.min(...pts),mx=Math.max(...pts);const X=i=>(i/(pts.length-1)*w).toFixed(1),Y=v=>(hgt-2-(v-mn)/(mx-mn||1)*(hgt-6)).toFixed(1);const d=pts.map((v,i)=>(i?'L':'M')+X(i)+','+Y(v)).join('');
 const up=pts[pts.length-1]>=pts[0];const id='sg'+(SPK++);const col=up?'var(--up)':'var(--dn)';
 return html`<svg width=${w} height=${hgt} aria-hidden="true" style=${{display:'block'}}><defs><linearGradient id=${id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color=${col} stop-opacity=".35"/><stop offset="1" stop-color=${col} stop-opacity="0"/></linearGradient></defs><path d=${d+`L${w},${hgt}L0,${hgt}Z`} fill=${`url(#${id})`}/><path d=${d} fill="none" stroke=${col} stroke-width="1.7" stroke-linejoin="round"/></svg>`}
function Chg({v,d=2}){if(v==null||isNaN(v))return html`<span class="mut">—</span>`;return html`<span class=${'chg '+(v>=0?'up':'dn')}>${pct(v,d)}</span>`}
function ScoreRing({v,size=46,stroke=5,label}){const r=(size-stroke)/2,C=2*Math.PI*r;const col=v>=65?'var(--up)':v>=45?'var(--warn)':'var(--dn)';
 return html`<span class="gl nou" data-g="score" tabindex="0" style=${{display:'inline-block',lineHeight:0}}><svg width=${size} height=${size} viewBox=${`0 0 ${size} ${size}`} role="img" aria-label=${'Score '+v}><circle cx=${size/2} cy=${size/2} r=${r} fill="none" stroke="var(--line)" stroke-width=${stroke}/><circle cx=${size/2} cy=${size/2} r=${r} fill="none" stroke=${col} stroke-width=${stroke} stroke-linecap="round" stroke-dasharray=${C} stroke-dashoffset=${C*(1-v/100)} transform=${`rotate(-90 ${size/2} ${size/2})`} style=${{transition:'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)',filter:`drop-shadow(0 0 4px ${col})`}}/><text x="50%" y="50%" dy=".35em" text-anchor="middle" style=${{fill:'var(--ink)',fontWeight:700,fontSize:size*.3+'px',fontFamily:'Sora'}}>${v}</text>${label&&html`<text x="50%" y="50%" dy="1.9em" text-anchor="middle" style=${{fontSize:'9px'}}>${label}</text>`}</svg></span>`}
const RADAR_KEYS=[['mom','Momentum'],['trend','Trend'],['macd','MACD'],['rsi','Value (RSI)'],['sent','News'],['social','Social'],['insider','Insiders'],['analyst','Analysts'],['smart','Big money'],['drift','Drift']];
function Radar({F,size=250}){const ks=RADAR_KEYS.filter(([k])=>F.f[k]!=null&&!isNaN(F.f[k]));const n=ks.length;const R=size/2-38,cx=size/2,cy=size/2;
 const pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n;const rr=R*(v+1)/2;return[cx+rr*Math.cos(a),cy+rr*Math.sin(a)]};
 const poly=ks.map(([k],i)=>pt(i,clamp(F.f[k],-1,1)).join(',')).join(' ');const col=F.S>=0?'var(--up)':'var(--dn)';
 return html`<svg width="100%" viewBox=${`0 0 ${size} ${size}`} style=${{maxWidth:size+40,display:'block',margin:'0 auto'}} role="img" aria-label="Signal radar">
  ${[.25,.5,.75,1].map(s=>html`<polygon points=${ks.map((_,i)=>pt(i,s*2-1).join(',')).join(' ')} fill="none" stroke="var(--line)"/>`)}
  <polygon points=${ks.map((_,i)=>pt(i,0).join(',')).join(' ')} fill="none" stroke="var(--mut)" stroke-dasharray="3 3" opacity=".6"/>
  ${ks.map((_,i)=>{const [x,y]=pt(i,1);return html`<line x1=${cx} y1=${cy} x2=${x} y2=${y} stroke="var(--line)"/>`})}
  <polygon points=${poly} fill=${col} fill-opacity=".22" stroke=${col} stroke-width="2" style=${{filter:`drop-shadow(0 0 6px ${col})`,transformOrigin:'center',animation:'pop .6s'}}/>
  ${ks.map(([k,l],i)=>{const [x,y]=pt(i,1.28);return html`<text x=${x} y=${y} text-anchor="middle" dy=".35em" style=${{fontSize:'10px'}}>${l}</text>`})}
 </svg>`}
function Payoff({F}){const lo=Math.min(F.stop,F.p10)*0.99,hi=Math.max(F.target,F.p90)*1.01;const X=v=>((v-lo)/(hi-lo)*100);
 return html`<div class="payoff" role="img" aria-label=${`Stop ${fmtPx(F.stop)}, price ${fmtPx(F.px)}, target ${fmtPx(F.target)}`}>
  <div class="z" style=${{left:X(F.p10)+'%',width:(X(F.p90)-X(F.p10))+'%',background:'linear-gradient(90deg,color-mix(in srgb,var(--dn) 35%,transparent),color-mix(in srgb,var(--ink) 8%,transparent) 50%,color-mix(in srgb,var(--up) 35%,transparent))',opacity:.6}}></div>
  <div class="z" style=${{left:X(F.stop)+'%',width:(X(F.px)-X(F.stop))+'%',background:'var(--dn)',opacity:.85,top:18,height:10}}></div>
  <div class="z" style=${{left:X(F.px)+'%',width:Math.max(0,X(F.target)-X(F.px))+'%',background:'var(--up)',opacity:.85,top:18,height:10}}></div>
  <div class="mk" style=${{left:X(F.px)+'%'}}></div>
  <div class="lbl dn" style=${{left:X(F.stop)+'%',top:-16}}>Stop ${fmtPx(F.stop)}</div>
  <div class="lbl" style=${{left:X(F.px)+'%',top:42,color:'var(--ink)',fontWeight:600}}>Now ${fmtPx(F.px)}</div>
  <div class="lbl up" style=${{left:X(F.target)+'%',top:-16}}>Target ${fmtPx(F.target)}</div>
 </div>`}
const MOOD_GROUP={all:'Stocks',stock:'Stocks',stocks:'Stocks & ETFs',etf:'ETFs',crypto:'Crypto',future:'Futures',fut:'Futures',metal:'Metals'};
const MOOD_CACHE={};
function moodSeries(cls,N){const key=cls+'|'+N;if(MOOD_CACHE[key])return MOOD_CACHE[key];
 const g=UNIVERSE.filter(a=>cls==='all'?a.cls==='stock':inCls(a,cls)).map(a=>closesOf(a)).filter(c=>c&&c.length>260);
 const out=[];if(!g.length)return MOOD_CACHE[key]=out;
 const P=g.map(c=>{const p=new Float64Array(c.length+1);for(let i=0;i<c.length;i++)p[i+1]=p[i]+c[i];return p});
 const idx=[];const L=Math.min(...g.map(c=>c.length));
 for(let k=0;k<L;k++){let s=0;for(const c of g){const m=c.length;s+=Math.log(c[m-1-k]/c[m-2-k])}idx.unshift(s/g.length);if(idx.length>=L-2)break}
 const sd=(arr,a,b)=>{let m=0,n=b-a;for(let i=a;i<b;i++)m+=arr[i];m/=n;let v=0;for(let i=a;i<b;i++)v+=(arr[i]-m)**2;return Math.sqrt(v/n)};
 for(let off=N-1;off>=0;off--){let b200=0,b50=0,mom=0,hi=0,n=0;
  for(let j=0;j<g.length;j++){const c=g[j],p=P[j],e=c.length-1-off;if(e<252)continue;n++;const px=c[e];
   if(px>(p[e+1]-p[e-199])/200)b200++;if(px>(p[e+1]-p[e-49])/50)b50++;if(px>c[e-21])mom++;let h=0;for(let i=e-251;i<=e;i+=3)if(c[i]>h)h=c[i];if(px>=h*.95)hi++}
  if(!n)continue;const ie=idx.length-off;const rv=sd(idx,Math.max(0,ie-20),ie),rl=sd(idx,Math.max(0,ie-252),ie)||rv;const calm=clamp(1.5-rv/rl,0,1);
  const comp={b200:b200/n,b50:b50/n,mom:mom/n,hi:hi/n,calm};
  const val=Math.round(clamp(100*(comp.b200*.25+comp.b50*.2+comp.mom*.25+comp.hi*.15+comp.calm*.15),2,98));
  out.push({off,date:DATES[NDAYS-1-off]||'',val,comp,n})}
 return MOOD_CACHE[key]=out}
const moodLbl=v=>v<25?'Extreme fear':v<45?'Fear':v<55?'Neutral':v<75?'Greed':'Extreme greed';
function Gauge({val}){const [shown,setShown]=useState(0);useEffect(()=>{const t=setTimeout(()=>setShown(val),40);return()=>clearTimeout(t)},[val]);
 const deg=-90+180*shown/100;const r=62,cx=80,cy=76;
 const arc=(f0,f1,col)=>{const a0=-Math.PI+Math.PI*f0,a1=-Math.PI+Math.PI*f1;return html`<path d=${`M${cx+r*Math.cos(a0)},${cy+r*Math.sin(a0)} A${r},${r} 0 0 1 ${cx+r*Math.cos(a1)},${cy+r*Math.sin(a1)}`} stroke=${col} stroke-width="12" fill="none" stroke-linecap="round"/>`};
 return html`<svg width="160" height="96" role="img" aria-label=${'Market mood '+val+' '+moodLbl(val)}>${arc(0,.24,'#ff5d7d')}${arc(.26,.49,'#ff9a6b')}${arc(.51,.74,'#ffc35a')}${arc(.76,1,'#33e0a1')}
  <g style=${{transform:`rotate(${deg}deg)`,transformOrigin:`${cx}px ${cy}px`,transition:'transform 1.1s cubic-bezier(.34,1.56,.64,1)'}}><line x1=${cx} y1=${cy} x2=${cx} y2=${cy-r*.82} stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/></g><circle cx=${cx} cy=${cy} r="6" fill="var(--ink)"/>
  <text x=${cx} y=${cy+18} text-anchor="middle" style=${{fill:'var(--ink)',fontWeight:700,fontSize:'13px',fontFamily:'Sora'}}>${val} · ${moodLbl(val)}</text></svg>`}
const MOOD_BACK=[['Now',0],['1W ago',5],['1M ago',21],['3M ago',63],['6M ago',126],['1Y ago',250]];
function Mood({cls,live}){const ser=useMemo(()=>moodSeries(cls||'all',252),[cls,live]);const [off,setOff]=useState(0);const [hov,setHov]=useState(null);const [open,setOpen]=useState(false);
 if(!ser.length)return html`<div class="mut">Not enough history for a mood reading.</div>`;
 const cur=ser.find(x=>x.off===(hov??off))||ser[ser.length-1];const now=ser[ser.length-1];const prev=ser.find(x=>x.off===5);
 const W=260,H=56,lo=Math.max(0,Math.min(...ser.map(x=>x.val))-6),hi=Math.min(100,Math.max(...ser.map(x=>x.val))+6),xs=i=>i/(ser.length-1)*W,ys=v=>H-3-((v-lo)/(hi-lo||1))*(H-6);const path=ser.map((x,i)=>(i?'L':'M')+xs(i).toFixed(1)+','+ys(x.val).toFixed(1)).join('');
 const ci=ser.indexOf(cur);const C=cur.comp;const grp=MOOD_GROUP[cls||'all']||'Stocks';
 const bars=[['Above 200-day average','breadth',C.b200],['Above 50-day average','sma',C.b50],['Up over the last month','mom',C.mom],['Within 5% of 52-week high','high52',C.hi],['Calm (low volatility)','vol',C.calm]];
 return html`<div class="moodw"><div style=${{display:'flex',gap:14,alignItems:'center',flexWrap:'wrap'}}><${Gauge} val=${cur.val}/>
  <div style=${{flex:1,minWidth:180}}><div class="eyebrow" style=${{height:'2.7em',overflow:'hidden'}}>${Tm('Market mood','mood')} · ${grp} · ${cur.off===0?'latest close':cur.date}</div>
   <div style=${{fontSize:13.5,marginTop:4,height:'3em',overflow:'hidden'}}><b>${Math.round(C.b200*100)}%</b> of ${cur.n} ${grp.toLowerCase()} ${Tm('above their 200-day average','breadth')}${prev&&html`<span style=${{visibility:off===0&&hov==null?'visible':'hidden'}}> · ${now.val>=prev.val?html`<span class="up">▲ ${now.val-prev.val}</span>`:html`<span class="dn">▼ ${prev.val-now.val}</span>`} vs last week</span>`}</div>
   <div class="mood-back">${MOOD_BACK.map(([l,o])=>html`<button class=${off===o?'on':''} onClick=${()=>{setOff(o);setHov(null)}}>${l}</button>`)}</div></div></div>
  <svg class="mood-spark" viewBox=${`0 0 ${W} ${H}`} preserveAspectRatio="none" onMouseLeave=${()=>setHov(null)} onMouseMove=${e=>{const b=e.currentTarget.getBoundingClientRect();const i=Math.round(clamp((e.clientX-b.left)/b.width,0,1)*(ser.length-1));setHov(ser[i].off)}} onClick=${()=>hov!=null&&setOff(hov)}>
   ${lo<50&&hi>50&&html`<line x1="0" x2=${W} y1=${ys(50)} y2=${ys(50)} stroke="var(--mut)" stroke-opacity=".5" stroke-dasharray="3 3" vector-effect="non-scaling-stroke"/>`}<path d=${path} fill="none" stroke="var(--hi)" stroke-width="1.6" vector-effect="non-scaling-stroke"/>
   <line x1=${xs(ci)} x2=${xs(ci)} y1="0" y2=${H} stroke="var(--ink)" stroke-opacity=".5" vector-effect="non-scaling-stroke"/><circle cx=${xs(ci)} cy=${ys(cur.val)} r="3" fill="var(--ink)"/></svg>
  <div class="note" style=${{display:'flex',justifyContent:'space-between'}}><span>1 year of mood (dashed = neutral 50) · hover or tap to rewind</span><button class="linkbtn" onClick=${()=>setOpen(!open)}>${open?'Hide':'What drives it'}</button></div>
  ${open&&html`<div class="mood-comp">${bars.map(([l,g,v])=>html`<div><span>${Tm(l,g)}</span><div class="track"><div class="fill" style=${{width:(v*100).toFixed(0)+'%',background:v>=.5?'var(--up)':'var(--dn)'}}></div></div><b>${Math.round(v*100)}</b></div>`)}<p class="note">Mood = weighted blend of these five readings across ${cur.n} ${grp.toLowerCase()}. Switch the tab or the asset chips to see the mood of another market. Past readings (1W ago and earlier) are rebuilt from the price history, which has real closes only every few months before the last week, so treat the older points, and the Calm reading most of all, as estimates.</p></div>`}
 </div>`}
function marketMood(){const s=moodSeries('all',1);const x=s[s.length-1]||{val:50,comp:{b200:.5}};return{val:x.val,br:x.comp.b200}}
/* ---------- Opportunity Map: every asset as an orb; closer to the core = stronger score ---------- */
const CLS_ORDER=['stock','etf','metal','future','crypto'];
const CLS_COL={stock:'#3db8ff',etf:'#9b7bff',metal:'#ffc35a',future:'#ff9a6b',crypto:'#3ee6b0'};
function OppMap({all,top,sel,onSel,h}){const ref=useRef(),tip=useRef(),pos=useRef({});
 useEffect(()=>{const svgEl=ref.current;const draw=()=>{const W=svgEl.clientWidth||700,H=Math.min(640,Math.max(420,W*.78));const svg=d3.select(svgEl).attr('height',H);const cx=W/2,cy=H/2,R=Math.min(W,H)/2-26;
  let g=svg.select('g.root');if(g.empty()){g=svg.append('g').attr('class','root');const defs=svg.append('defs');const rg=defs.append('radialGradient').attr('id','core');rg.append('stop').attr('offset','0').attr('stop-color','var(--hi)').attr('stop-opacity',.35);rg.append('stop').attr('offset','1').attr('stop-color','var(--hi)').attr('stop-opacity',0);const f=defs.append('filter').attr('id','glow').attr('x','-50%').attr('y','-50%').attr('width','200%').attr('height','200%');f.append('feGaussianBlur').attr('stdDeviation',3.5).attr('result','b');const m=f.append('feMerge');m.append('feMergeNode').attr('in','b');m.append('feMergeNode').attr('in','SourceGraphic');g.append('g').attr('class','bgl');g.append('g').attr('class','orbs');g.append('g').attr('class','lbls')}
  const bg=g.select('g.bgl');bg.selectAll('*').remove();
  bg.append('circle').attr('cx',cx).attr('cy',cy).attr('r',R*.42).attr('fill','url(#core)');
  [[.1+.9*Math.sqrt(.02),'Top 2%'],[.1+.9*Math.sqrt(.1),'Top 10%'],[.1+.9*Math.sqrt(.3),'Top 30%'],[.1+.9*Math.sqrt(.6),'Top 60%'],[1,'']].forEach(([f,l])=>{bg.append('circle').attr('cx',cx).attr('cy',cy).attr('r',R*f).attr('fill','none').attr('stroke','var(--line)').attr('stroke-dasharray',f===1?null:'2 5');bg.append('text').attr('x',cx+4).attr('y',cy-R*f+12).text(l).style('font-size','10px')});
  const counts={};all.forEach(F=>counts[F.a.cls]=(counts[F.a.cls]||0)+1);const tot=all.length;let acc=0;const sect={};
  CLS_ORDER.forEach(c=>{if(!counts[c])return;const w=Math.max(.1,counts[c]/tot*.6+.08);sect[c]=[acc,w];acc+=w});
  CLS_ORDER.forEach(c=>{if(!sect[c])return;sect[c][0]=sect[c][0]/acc*2*Math.PI;sect[c][1]=sect[c][1]/acc*2*Math.PI;const mid=sect[c][0]+sect[c][1]/2-Math.PI/2;bg.append('text').attr('x',cx+(R+14)*Math.cos(mid)).attr('y',cy+(R+14)*Math.sin(mid)).attr('text-anchor','middle').attr('dy','.35em').style('fill',CLS_COL[c]).style('font-weight',700).style('font-size','11.5px').text(CLS_LABEL[c]);const a0=sect[c][0]-Math.PI/2;bg.append('line').attr('x1',cx+R*.12*Math.cos(a0)).attr('y1',cy+R*.12*Math.sin(a0)).attr('x2',cx+R*Math.cos(a0)).attr('y2',cy+R*Math.sin(a0)).attr('stroke','var(--line)')});
  const srt=[...all].sort((x,y)=>y.rank-x.rank);const rk={};srt.forEach((F,i)=>rk[F.a.id]=i/Math.max(1,srt.length-1));const ext=d3.quantile(all.map(F=>Math.abs(F.er)).sort(d3.ascending),.85)||.05;const col=d3.scaleDiverging([-ext,0,ext],t=>d3.interpolateRgbBasis(['#ff5d7d','#6b7285','#33e0a1'])(t)).clamp(true);const topSet=new Set(top.map(F=>F.a.id));
  const nodes=all.map(F=>{const [s0,sw]=sect[F.a.cls];const ang=s0+sw*(.08+.84*((hash(F.a.id)%1000)/1000))-Math.PI/2;const rr=R*(.1+.9*Math.sqrt(rk[F.a.id]));const p=pos.current[F.a.id];return{F,id:F.a.id,tx:cx+rr*Math.cos(ang),ty:cy+rr*Math.sin(ang),x:p?p[0]:cx,y:p?p[1]:cy,r:topSet.has(F.a.id)?7+F.conf/18:2.2+F.conf/40}});
  const sim=d3.forceSimulation(nodes).force('x',d3.forceX(d=>d.tx).strength(.35)).force('y',d3.forceY(d=>d.ty).strength(.35)).force('c',d3.forceCollide(d=>d.r+1.2)).stop();
  const st=nodes.map(d=>[d.x,d.y]);for(let i=0;i<140;i++)sim.tick();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const orb=g.select('g.orbs').selectAll('circle.orb').data(nodes,d=>d.id).join(en=>en.append('circle').attr('class','orb').attr('cx',cx).attr('cy',cy).attr('r',0));
  orb.attr('tabindex',d=>topSet.has(d.id)?0:null).attr('role',d=>topSet.has(d.id)?'button':null).attr('aria-label',d=>d.F.a.sym+' score '+d.F.score)
   .on('click',(e,d)=>onSel(d.F)).on('keydown',(e,d)=>{if(e.key==='Enter')onSel(d.F)})
   .on('pointerenter',(e,d)=>{const t=tip.current;t.style.display='block';t.textContent='';const F=d.F;[[F.a.sym+'  ·  '+F.a.name,1],['Score '+F.score+'  ·  expected '+pct(F.er)+'  ·  R:R 1:'+F.rr.toFixed(2)],['Price '+fmtPx(F.px)+'  ·  '+CLS_LABEL[F.a.cls]]].forEach(([s,b])=>{const dv=document.createElement('div');dv.textContent=s;if(b)dv.style.fontWeight=700;t.appendChild(dv)});t.style.left=Math.min(d.x+14,W-260)+'px';t.style.top=(d.y+12)+'px'}).on('pointerleave',()=>tip.current.style.display='none')
   .attr('fill',d=>col(d.F.er)).attr('stroke',d=>d.id===sel?'#fff':topSet.has(d.id)?CLS_COL[d.F.a.cls]:'none').attr('stroke-width',d=>d.id===sel?3:1.6).attr('filter',d=>topSet.has(d.id)?'url(#glow)':null).attr('opacity',d=>topSet.has(d.id)?1:.38)
   .transition().duration(reduce?0:900).ease(d3.easeCubicOut).delay((d,i)=>reduce?0:Math.min(300,i*.6)).attr('cx',d=>d.x).attr('cy',d=>d.y).attr('r',d=>d.id===sel?d.r+3:d.r);
  nodes.forEach(d=>pos.current[d.id]=[d.x,d.y]);
  const lb=g.select('g.lbls').selectAll('text').data(nodes.filter(d=>topSet.has(d.id)),d=>d.id).join('text').style('fill','var(--ink)').style('font-weight',700).style('font-size','11px').style('cursor','pointer').attr('text-anchor','middle').on('click',(e,d)=>onSel(d.F));
  lb.text(d=>d.F.a.sym).transition().duration(reduce?0:900).attr('x',d=>d.x).attr('y',d=>d.y-d.r-5);
 };draw();const ro=new ResizeObserver(draw);ro.observe(svgEl);return()=>ro.disconnect()},[all,top,sel]);
 return html`<div class="chartbox"><svg ref=${ref} width="100%" role="img" aria-label="Opportunity map of all assets"></svg><div class="tip" ref=${tip} style=${{display:'none'}}></div></div>`}

/* ---------- inline trade ---------- */
function InlineTrade({a,pf,setPf,toast}){const L=ledger(pf);const pos=L;const held=L.P[a.id]?.qty||0;const [side,setSide]=useState('buy');const [amtS,setAmtS]=useState('1000');const setAmt=v=>setAmtS(numStr(v));const amt=/^\s*\d*\.?\d+\s*$/.test(amtS.replace(/[,$]/g,''))?parseFloat(amtS.replace(/[,$]/g,'')):NaN;const px=curPx(a);
 const t=amt>0?makeTrade(pf,a,side,{usd:amt,px,held}):null;const qty=t?t.qty:0;
 const err=amtS.trim()===''?'Enter an amount':isNaN(amt)?'Use digits, like 250':!t?'Enter an amount above zero':side==='sell'&&held<=0?'You don\'t own any':checkTrade(pf,t);
 const go=()=>{if(err||!t)return;const t2={...t,ts:Date.now()};if(checkTrade(pf,t2))return;setPf(addTrade(pf,t2));toast(`${side==='buy'?'Bought':'Sold'} ${fmtQty(t2.qty)} ${a.sym} at ${fmtPx(px)} for ${money(t2.amt)}`)};
 return html`<div class="trade"><div style=${{display:'flex',justifyContent:'space-between',alignItems:'center'}}><b>Paper trade</b><span class="note">${money(L.cash)} cash · own ${fmtQty(held)}</span></div>
  <div class="seg" style=${{width:'100%'}}><button style=${{flex:1}} class=${side==='buy'?'on':''} onClick=${()=>setSide('buy')}>Buy</button><button style=${{flex:1}} class=${side==='sell'?'on':''} onClick=${()=>{setSide('sell');setAmt(C2(held*px))}}>Sell</button></div>
  <div style=${{display:'flex',gap:8,alignItems:'center'}}><input type="text" inputmode="decimal" autocomplete="off" aria-label="Dollar amount" value=${amtS} onInput=${e=>setAmtS(e.target.value)} style=${{flex:1}}/>${[500,1000,5000].map(v=>html`<button class="btn sm" onClick=${()=>setAmt(v)}>$${v>=1000?v/1000+'k':v}</button>`)}</div>
  <button class=${'btn '+(side==='buy'?'pri':'sell')} disabled=${!!err} onClick=${go}>${err||`${side==='buy'?'Buy':'Sell'} ${qty.toFixed(qty<1?5:2)} ${a.sym} · ${money(amt)}`}</button>
  <span class="note">Fills at the displayed price, no fees. Backdate trades from the full analysis page.</span></div>`}

/* ---------- detail side panel ---------- */
function DetailPanel({F,period,go,favs,toggleFav,pf,setPf,toast,openWhy}){const a=F.a;const s=series(a);const h=F.h;const prev=s[s.length-2]||s[s.length-1];const day=a.live?.ch24??(F.px/prev.c-1);
 const hb=h;const data=s.slice(-Math.min(s.length,Math.max(40,Math.round(hb*1.5))));const pr=pastRet(a,h);
 return html`<div class="card" key=${a.id} style=${{animation:'pop .35s'}}>
  <div style=${{display:'flex',justifyContent:'space-between',gap:10,alignItems:'start'}}><div><div class="eyebrow">${CLS_LABEL[a.cls]} · ${a.sector} <${SrcTag} a=${a}/></div><h2 style=${{fontSize:28,marginTop:4}}>${a.sym} <span style=${{fontSize:15,fontWeight:500,color:'var(--mut)'}}>${a.name}</span></h2><${NewsAlert} a=${a}/></div>
   <div style=${{display:'flex',gap:4}}><button class=${'ic star'+(favs.includes(a.id)?' on':'')} onClick=${()=>toggleFav(a.id)} aria-label="Toggle favorite">★</button><${ScoreRing} v=${F.score} size=${52}/></div></div>
  <div style=${{display:'flex',gap:12,alignItems:'baseline',margin:'8px 0 2px',flexWrap:'wrap'}}><span class="big num" style=${{fontSize:38}}>${fmtPx(F.px)}</span><${Chg} v=${day}/><span class="note">1 day</span>${period!=='1D'&&pr!=null?html`<${Chg} v=${pr}/><span class="note">past ${PLABEL[period]}</span>`:''}<span class="note" style=${{marginLeft:'auto'}}>${Tm('Forecast fan','fan')}</span></div>
  <${PriceChart} a=${a} data=${data} type="area" ind=${{}} height=${230} fc=${{n:hb,p10:F.p10,p50:F.p50,p90:F.p90,label:PLABEL[period]}} compact=${true} events=${realMoves(a,data[0].d,4).map((m,i)=>({...m,n:i+1,label:'Why it moved '+m.from+' to '+m.d}))} onEvent=${e=>openMove(a,e)}/>
  <div class="kv" style=${{marginTop:10}}><div><span>${Tm('Median change ('+period+')','er')}</span><b class=${F.er>=0?'up':'dn'}>${pct(F.er)}</b></div><div><span>${Tm('Chance of gain','pup')}</span><b>${(F.pUp*100).toFixed(0)}%</b></div><div><span>${Tm('Reward : risk','rr')}</span><b class=${F.rr>=1.5?'up':F.rr>=.9?'':'dn'}>${F.rr.toFixed(2)} : 1</b></div><div><span>${Tm('Risk','risklvl')}</span><b>${F.riskLvl}</b></div></div>
  <p class="verdict">${F.er>=.01?'Leaning up':F.er<=-.01?'Leaning down':'Flat'} · ${F.riskLvl.toLowerCase()} risk · ${F.pUp>=.6?'better than even':F.pUp>=.45?'close to a coin flip':'worse than even'} odds (${(F.pUp*100).toFixed(0)}%) for the next ${PLABEL[period]}</p>
  <${TrackRec} a=${a} h=${h} period=${period}/>
  <div class="eyebrow" style=${{marginTop:14}}>${Tm('Payoff','payoff')}: ${Tm('stop','stop')} vs ${Tm('target','target')}</div>
  <${Payoff} F=${F}/>
  <p style=${{margin:'4px 0 10px',fontSize:14.5}}>${autoT(rationale(F))}</p>
  <div class="eyebrow">${Tm('Signal radar','radar')}</div>
  <div class="grid" style=${{gridTemplateColumns:'minmax(0,1fr)',gap:10}}><${Radar} F=${F} size=${240}/></div>
  <${InlineTrade} a=${a} pf=${pf} setPf=${setPf} toast=${toast}/>
  <div style=${{display:'flex',gap:8,marginTop:12,flexWrap:'wrap'}}><button class="btn pri" onClick=${()=>go(a)}>Full analysis →</button><button class="btn" onClick=${()=>openWhy(F)}>Why picked · sources</button></div>
 </div>`}

/* ---------- Discover (home) ---------- */
function Discover({set,upd,go,favs,toggleFav,live,pf,setPf,toast,fixedCls,title}){
 const cls=fixedCls||set.cls;const pi=PERIODS.findIndex(p=>p[0]===set.period);const h=PERIODS[pi][1];const [why,setWhy]=useState(null);const [sort,setSort]=useState('score');const [selId,setSel]=useState(null);
 const all=useMemo(()=>UNIVERSE.filter(a=>inCls(a,cls)&&closesOf(a).length>Math.min(h,60)).map(a=>forecast(a,h,set.risk)),[set.period,cls,set.risk,live]);
 const rows=useMemo(()=>{let F=all;if(set.minRR)F=F.filter(f=>f.rr>=set.minRR);F=[...F].sort((x,y)=>y.rank-x.rank).slice(0,set.topN);if(sort!=='score')F=[...F].sort((x,y)=>sort==='rr'?y.rr-x.rr:sort==='er'?y.er-x.er:sort==='day'?dayChg(y.a)-dayChg(x.a):y.pUp-x.pUp);return F},[all,set.topN,set.minRR,sort,fixedCls]);
 const pick=id=>{setSel(id);if(innerWidth<1050)setTimeout(()=>document.querySelector('.side')?.scrollIntoView({behavior:'smooth'}),60)};
 const selF=rows.find(F=>F.a.id===selId)||all.find(F=>F.a.id===selId)||rows[0];
 const view=set.visual==='table'?'list':set.visual;
 return html`<div class="wrap">
  <div class="pageh"><div><div class="eyebrow">${title||'Discover'} · ${all.length} assets scored</div><h2>${fixedCls?(title+': best setups for the next '+PLABEL[set.period]):'Best opportunities for the next '+PLABEL[set.period]}</h2></div>
   <div class="ctl">
    <label>${Tm('Show','score')}<select value=${set.topN} onChange=${e=>upd({topN:+e.target.value})}>${[10,25,50].map(n=>html`<option value=${n}>Top ${n}</option>`)}</select></label>
    <label>${Tm('Risk profile','riskprof')}<select value=${set.risk} onChange=${e=>upd({risk:e.target.value})}><option value="conservative">Conservative</option><option value="balanced">Balanced</option><option value="aggressive">Aggressive</option></select></label>
    <label>${Tm('Min reward:risk','rr')}<select value=${set.minRR} onChange=${e=>upd({minRR:+e.target.value})}>${[0,.75,1,1.5,2].map(v=>html`<option value=${v}>${v?v+' : 1':'Any'}</option>`)}</select></label>
   </div></div>
  <div class="grid hzgrid">
   <div class="card hz"><div class="lab"><span class="eyebrow">${Tm('Forecast horizon','horizon')} · slide to re-rank everything</span><b class="gtext">${PLABEL[set.period][0].toUpperCase()+PLABEL[set.period].slice(1)}</b></div>
    <input type="range" min="0" max=${PERIODS.length-1} step="1" value=${pi} aria-label="Forecast horizon" onInput=${e=>upd({period:PERIODS[+e.target.value][0]})}/>
    <div class="ticks">${PERIODS.map(([k],i)=>html`<button class=${i===pi?'on':''} onClick=${()=>upd({period:k})}>${k}</button>`)}</div>
    ${!fixedCls&&html`<div style=${{display:'flex',gap:8,flexWrap:'wrap',marginTop:12}}>${[['all','All'],['stock','Stocks'],['etf','ETFs'],['crypto','Crypto'],['future','Futures'],['metal','Metals']].map(([k,l])=>html`<button class="chip" style=${cls===k?{borderColor:'var(--hi)',background:'color-mix(in srgb,var(--hi) 14%,transparent)',color:'var(--ink)'}:{}} onClick=${()=>upd({cls:k})}>${k!=='all'&&html`<i style=${{width:8,height:8,borderRadius:9,background:CLS_COL[k],display:'inline-block'}}></i>`}${{etf:Tm(l,'etf'),crypto:Tm(l,'crypto'),future:Tm(l,'fut'),metal:Tm(l,'metal')}[k]||l}</button>`)}</div>`}
   </div>
   <div class="card mood"><${Mood} cls=${cls} live=${live}/></div>
  </div>
  <div class="split" style=${{marginTop:16}}>
   <div>
    <div style=${{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap',marginBottom:10}}>
     <div class="seg" role="group" aria-label="View">${[['map','Opportunity map','oppmap'],['list','Ranked list','score'],['bars','Forecast bars','pct'],['tree','Heatmap','heatmap'],['scatter','Risk vs return','scatter']].map(([k,l,g])=>html`<button class=${view===k?'on':''} onClick=${()=>upd({visual:k})}>${Tm(l,g)}</button>`)}</div>
     ${view==='list'&&html`<label class="note">Sort <select value=${sort} onChange=${e=>setSort(e.target.value)} style=${{minHeight:34,padding:'5px 30px 5px 10px'}}><option value="score">Score</option><option value="er">Median change</option><option value="rr">Reward:risk</option><option value="pUp">Chance of gain</option><option value="day">1-day move</option></select></label>`}
    </div>
    ${view==='map'?html`<div class="card" style=${{padding:10}}><${OppMap} all=${all} top=${rows} sel=${selF&&selF.a.id} onSel=${F=>pick(F.a.id)} h=${h}/>
      <div class="legend" style=${{padding:'4px 10px 6px'}}><span>Closer to the glowing core = higher ranked</span><span><i style=${{background:'#33e0a1'}}></i>gain expected</span><span><i style=${{background:'#ff5d7d'}}></i>loss expected</span><span>Bright, labeled orbs = your top ${rows.length}; size = confidence</span></div></div>`:
     view==='list'?html`<div class="plist"><div class="prow phead"><span class="rank">#</span><div>Asset</div><div class="hs">Past ${set.period}</div><div class="r">Price · past ${set.period}</div><div class="r hs">Forecast ${set.period} · R:R</div><div class="hs">Score</div><span></span></div>${rows.map((F,i)=>html`<div class=${'prow'+(selF&&F.a.id===selF.a.id?' sel':'')} key=${F.a.id+set.period} style=${{animationDelay:i*25+'ms'}} onClick=${()=>pick(F.a.id)} tabindex="0" role="button" onKeyDown=${e=>e.key==='Enter'&&pick(F.a.id)}>
       <span class="rank">${i+1}</span>
       <div><span class="sym">${F.a.sym}</span> <${NewsAlert} a=${F.a} compact=${true}/> <span class="tag" style=${{color:CLS_COL[F.a.cls],borderColor:'transparent'}}>${CLS_LABEL[F.a.cls]}</span><span class="nm">${F.a.name}</span></div>
       <div class="hs"><${Spark} a=${F.a} h=${h}/></div>
       <div class="r"><div class="num" style=${{fontWeight:600}}>${fmtPx(F.px)}</div><${Chg} v=${pastRet(F.a,h)}/></div>
       <div class="r hs"><div class=${'num '+(F.er>=0?'up':'dn')} style=${{fontWeight:700}}>${pct(F.er)}</div><${RR} rr=${F.rr}/></div>
       <div class="hs"><${ScoreRing} v=${F.score} size=${42} stroke=${4}/></div>
       <button class=${'ic star'+(favs.includes(F.a.id)?' on':'')} aria-label="Favorite" onClick=${e=>{e.stopPropagation();toggleFav(F.a.id)}}>★</button></div>`)}</div>`:
     html`<div class="card">${view==='bars'?html`<h3>Median ${PLABEL[set.period]} change, with the likely range</h3><${D3Box} key="bars" label="Forecast bars" h=${Math.max(260,rows.length*26)} deps=${[rows]} draw=${(s,W,H)=>drawBars(s,W,H,rows,a=>setSel(a.id))}/>`:view==='tree'?html`<h3>Heatmap: size = score, colour = expected ${PLABEL[set.period]} return</h3><${D3Box} key="tree" label="Heatmap" h=${460} deps=${[rows]} draw=${(s,W,H)=>drawTree(s,W,H,rows,a=>setSel(a.id))}/>`:html`<h3>Risk vs median ${PLABEL[set.period]} change · colour = reward:risk · bigger dot = tested edge</h3><${D3Box} key="scatter" label="Risk return scatter" h=${460} deps=${[rows]} draw=${(s,W,H)=>drawScatter(s,W,H,rows,a=>setSel(a.id))}/>`}</div>`}
   </div>
   <div class="side">${selF&&html`<${DetailPanel} F=${selF} period=${set.period} go=${go} favs=${favs} toggleFav=${toggleFav} pf=${pf} setPf=${setPf} toast=${toast} openWhy=${setWhy}/>`}</div>
  </div>
  ${fixedCls&&html`<div class="grid g2" style=${{marginTop:18}}>
   <div class="card"><h3>Latest headlines (Yahoo Finance)</h3><div class="news">${(()=>{const seen=new Set();const L=[];for(const F of all.slice().sort((x,y)=>(y.a.Y?.dv||0)-(x.a.Y?.dv||0)))for(const n of (F.a.ynews||[])){if(seen.has(n.t)||L.length>=10)continue;seen.add(n.t);L.push({...n,sym:F.a.sym})}return L.length?L.map(n=>html`<div><${NewsLink} n=${{t:n.t,s:n.s,d:n.d,q:n.t,tag:'live'}}/><div class="note">${n.sym} · ${n.s} · ${n.d}</div></div>`):html`<p class="mut">No recent headlines in the snapshot for this group.</p>`})()}</div></div>
   ${(fixedCls==='fut'||fixedCls==='crypto'||fixedCls==='metal')?html`<div class="card"><h3>How the big players are positioned</h3><p class="note">Real CFTC Commitments of Traders, Dec 8 2026 report.</p><${COTTable} ids=${fixedCls==='crypto'?['BTC','ETH']:fixedCls==='metal'?['GC=F','SI=F','PL=F','PA=F','HG']:['CL=F','NG=F','ZC=F','ZS=F','ZW=F','ES=F','NQ=F','ZN=F','6E=F','DX=F']} go=${go}/><p class="note"><a href="#investors">Top funds and players in Big investors →</a></p></div>`:html`<div class="card"><h3>Big investors in this group</h3>${INV_INDIV.slice(0,8).map(x=>html`<div style=${{padding:'6px 0',borderTop:'1px solid var(--line)'}}><b>${x.n}</b> <span class="mut">${x.h.slice(0,4).map(h=>h[0]).join(', ')}</span></div>`)}<p class="note"><a href="#investors">Rankings and holdings →</a></p></div>`}
  </div>`}
  ${!fixedCls&&html`<div class="grid g4" style=${{marginTop:18}}>
   <div class="card"><h3>This week's ${Tm('catalysts','catalyst')}</h3>${CATALYSTS.map(c=>html`<div style=${{display:'grid',gridTemplateColumns:'92px 1fr',gap:10,padding:'7px 0',borderTop:'1px solid var(--line)',fontSize:14}}><b>${c[0]}</b><span>${autoT(c[1])}</span></div>`)}<p class="note">Sources: <a href=${SRC.recap.u} target="_blank" rel="noopener">weekly recap</a>, <a href=${SRC.brief.u} target="_blank" rel="noopener">daily brief</a></p></div>
   <div class="card"><h3>Headlines</h3><div class="news">${HEADLINES.map(n=>html`<div class=${n.tone>0?'pos':n.tone<0?'neg':''}><${NewsLink} n=${{...n,tag:'live'}}/><div class="note">${n.s} · ${n.d}</div></div>`)}</div></div>
   <div class="card"><h3>What's driving markets</h3><p style=${{marginTop:0}}>${autoT("The Fed hiked 0.25% on Dec 9 and signaled more for 2027 after a firm CPI print. Thursday's selloff hit nearly every sector; regional banks fell a record 10 straight sessions and crude dropped over 7% on the week.")}</p><p class="note">${autoT('Communication services was the only sector up. Spot bitcoin ETFs took in about $570M, ending six weeks of outflows.')}</p></div>
   <div class="card"><h3>Biggest movers in the top ${rows.length} · past ${PLABEL[set.period]}</h3>${[...rows].sort((x,y)=>Math.abs(pastRet(y.a,h)||0)-Math.abs(pastRet(x.a,h)||0)).slice(0,5).map(F=>html`<div class="rowlink" style=${{display:'flex',justifyContent:'space-between',padding:'7px 0',borderTop:'1px solid var(--line)',cursor:'pointer'}} onClick=${()=>setSel(F.a.id)}><span><b class="sym">${F.a.sym}</b> <span class="mut">${F.a.name.slice(0,24)}</span></span><${Chg} v=${pastRet(F.a,h)}/></div>`)}</div>
  </div>`}
  ${why&&html`<${WhyModal} F=${why} period=${set.period} onClose=${()=>setWhy(null)}/>`}
 <div style=${{height:8}}></div></div>`}
function inCls(a,cls){if(cls==='all')return true;if(cls==='fut')return !!a.fut||a.id==='HG';if(cls==='stocks')return a.cls==='stock'||a.cls==='etf';return a.cls===cls}
function TrackRec({a,h,period}){const grp=a.cls==='etf'||a.cls==='stock'?'stocks':(a.fut||a.id==='HG')?'fut':a.cls;const T=trackRecord(grp,h);const base=trackBase(grp,h);const ns=nowSignal(a);const gl={stocks:'stocks & ETFs',fut:'futures',crypto:'crypto',metal:'metals'}[grp]||grp;
 if(!T||T.n<12)return html`<div class="trk"><b>${Tm('Track record','track')}</b><span class="note">Not enough real price history to test ${PLABEL[period]} calls yet.</span></div>`;
 const edge=T.hit-Math.max(base,1-base);const grade=edge>.06?'Strong':edge>.02?'Some edge':edge>-.02?'Coin flip':'Weak';
 return html`<div class="trk"><div style=${{display:'flex',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><b>${Tm('Track record','track')} · ${PLABEL[period]} calls</b><span class=${'pill '+(edge>.02?'good':edge>-.02?'mid':'bad')}>${grade}</span></div>
  <div class="trk-g"><div><span>Direction right</span><b>${(T.hit*100).toFixed(0)}%</b><i>of ${T.n} past calls</i></div><div><span>Always guessing ${base>=.5?'up':'down'}</span><b>${(Math.max(base,1-base)*100).toFixed(0)}%</b><i>the bar to beat</i></div><div><span>80% range held</span><b>${T.cov!=null?(T.cov*100).toFixed(0)+'%':'—'}</b><i>target 80%</i></div></div>
  <div class="note">Walk-forward test of the model's trend + momentum core on real Yahoo closes for all ${gl}, using only data known at each date. ${ns!=null?html`Today that core says <b class=${ns>0?'up':ns<0?'dn':''}>${ns>0?'up':ns<0?'down':'no clear direction'}</b> for ${a.sym}.`:''} Past accuracy does not guarantee future results.</div></div>`}
/* ---------- data refresh: providers fill in quotes; the engine re-anchors and everything recomputes ---------- */
const QUOTE_PROVIDERS=[];
async function runRefresh(onStep){for(const p of QUOTE_PROVIDERS){let ok=false;try{ok=await p.available()}catch(e){}if(!ok)continue;onStep&&onStep('Updating from '+p.name+'…');
  const r=await p.fetch(UNIVERSE.map(a=>a.id),onStep);if(r&&r.done)return{ok:true,src:p.name,date:LAST_CLOSE,n:r.n||0,at:new Date()};if(r&&r.date&&r.quotes){const res=applyRefresh(r.date,r.quotes);return{ok:true,src:p.name,date:LAST_CLOSE,n:res.n,k:res.k,at:new Date()}}}
 return{ok:false,why:'none'}}
function RefreshIcon({spin}){return html`<svg class=${spin?'spin':''} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2"/><path d="M18.5 2.5v3.7h-3.7M5.5 21.5v-3.7h3.7"/></svg>`}
function pastRet(a,h){const c=closesOf(a);const n=c.length;const k=Math.min(h,n-1);return k>0?c[n-1]/c[n-1-k]-1:null}
function dayChg(a){if(a.live?.ch24!=null)return a.live.ch24;const c=closesOf(a);const n=c.length;return n>1?c[n-1]/c[n-2]-1:0}

/* ---------- Help & disclaimer ---------- */
function Help({onClose}){return html`<${Modal} onClose=${onClose}><div style=${{display:'flex',justifyContent:'space-between'}}><h2>How to use MarketLens</h2><button class="ic" onClick=${onClose} aria-label="Close">✕</button></div>
 <ol class="steps" style=${{marginTop:16}}>
  <li><div><b>Pick a horizon.</b> Drag the horizon slider from 1 day to 5 years. Every score, forecast and the Opportunity Map re-rank instantly.</div></li>
  <li><div><b>Read the map.</b> Each orb is an asset. The closer to the glowing core, the stronger its score. Green means a gain is expected, red a loss. Bright labeled orbs are your Top N.</div></li>
  <li><div><b>Inspect a pick.</b> Click any orb or row. The side panel shows the probability fan (where price is likely to be), the payoff bar (stop vs target), and the signal radar (which factors agree).</div></li>
  <li><div><b>Ask "why?".</b> "Why picked · sources" lists every input, whether it's real or modeled, and links to the source.</div></li>
  <li><div><b>Go deeper.</b> "Full analysis" opens six chart types, indicators, forecasts from tomorrow to 5 years, and "Expand full history" with the story behind each big move.</div></li>
  <li><div><b>Practice.</b> Buy and sell with play money from any panel. Backdate trades on the full analysis page, then track yourself against the S&P 500 in Play portfolio.</div></li>
  <li><div><b>Learn the lingo.</b> Every dotted-underlined term (RSI, SPAC, drawdown…) explains itself when you hover, focus or tap it. The book icon opens the full glossary.</div></li>
  <li><div><b>Make it yours.</b> Star favorites, revisit recent searches, and change the theme or risk profile in Settings. Press / to jump to search.</div></li>
 </ol>
 <h3 style=${{marginTop:18}}>Reading the numbers</h3>
 <p class="note">Score (0 to 100) ranks assets by momentum, trend, RSI, MACD, regression drift, real headline tone and notable-investor positioning, weighted for the horizon. Median change and chance of gain are calibrated to the measured track record: where the signals have not beaten a simple guess, they lean on the long-run average. Reward:risk = the move up to the 80th-percentile target ÷ the move down to the 20th-percentile stop.</p></${Modal}>`}
function Disclaimer({onClose}){return html`<${Modal} onClose=${onClose}><div style=${{display:'flex',justifyContent:'space-between'}}><h2>Disclaimer</h2><button class="ic" onClick=${onClose} aria-label="Close">✕</button></div>
 <p><b>Research and education only.</b> MarketLens gives general market information and simulated trading. It is not personalized investment, tax or legal advice and does not recommend buying or selling any asset.</p>
 <p><b>Forecasts.</b> Scores, targets and ranges are statistical estimates with no validated accuracy. Past performance does not predict future results. Losses can exceed the displayed stop, and you can lose your entire investment.</p>
 <p><b>Data.</b> Where tagged "Modeled", prices and history are simulated for demonstration. Reference closes, filings, events and IPO details come from the linked sources and can be delayed or wrong. Verify before acting.</p>
 <p><b>Paper trading.</b> Fills at displayed prices with no fees, spreads, slippage, taxes or dividends. Futures are tracked as units without margin, expiry or roll costs.</p>
 <p class="note">(C) 2026 Robert Reitz</p></${Modal}>`}

/* ---------- search ---------- */
function Search({go,set}){const [q,setQ]=useState('');const [open,setOpen]=useState(false);const [sel,setSel]=useState(0);const [ext,setExt]=useState([]);const inp=useRef();
 useEffect(()=>{const f=e=>{if(e.key==='/'&&document.activeElement.tagName!=='INPUT'){e.preventDefault();inp.current.focus()}};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[]);
 const res=useMemo(()=>{const s=q.trim().toUpperCase();if(!s)return[];const L=q.trim().toLowerCase();const sc=a=>a.sym===s?0:a.sym.startsWith(s)?1:a.name.toLowerCase().startsWith(L)?2:a.name.toLowerCase().includes(L)?3:9;return UNIVERSE.filter(a=>sc(a)<9).sort((x,y)=>sc(x)-sc(y)||x.sym.length-y.sym.length).slice(0,9)},[q]);
 useEffect(()=>{if(!set.fhKey||q.trim().length<2){setExt([]);return}const t=setTimeout(()=>fhSearch(q.trim(),set.fhKey).then(r=>setExt(r.filter(x=>!BY_ID[x.symbol]))).catch(()=>setExt([])),350);return()=>clearTimeout(t)},[q,set.fhKey]);
 const pick=a=>{setQ('');setOpen(false);inp.current.blur();go(a,true)};
 const addExt=x=>{const a={id:x.symbol,sym:x.symbol,name:x.description,cls:'stock',sector:'Equity',sub:'Added from Finnhub search',betas:{eq:1},ivol:.35,anchor:100,slug:x.symbol.replace(/[^A-Za-z0-9]/g,'-')};UNIVERSE.push(a);BY_ID[a.id]=a;BY_SLUG[a.slug]=a;pick(a)};
 return html`<div class="search"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
  <input ref=${inp} type="search" placeholder="Search 570+ stocks, crypto, futures, metals by name or ticker" aria-label="Search assets" value=${q} onInput=${e=>{setQ(e.target.value);setOpen(true);setSel(0)}} onFocus=${()=>setOpen(true)} onBlur=${()=>setTimeout(()=>setOpen(false),180)} onKeyDown=${e=>{if(e.key==='ArrowDown'){setSel(Math.min(sel+1,res.length-1));e.preventDefault()}else if(e.key==='ArrowUp'){setSel(Math.max(sel-1,0));e.preventDefault()}else if(e.key==='Enter'&&res[sel])pick(res[sel]);else if(e.key==='Escape'){setOpen(false);e.target.blur()}}}/><kbd>/</kbd>
  ${open&&(res.length>0||ext.length>0)&&html`<div class="drop" role="listbox">${res.map((a,i)=>{const F=forecast(a,21);return html`<button role="option" class=${i===sel?'on':''} onMouseDown=${e=>e.preventDefault()} onClick=${()=>pick(a)}><span class="sym" style=${{minWidth:58}}>${a.sym}</span><span style=${{flex:1,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>${a.name}<span class="nm">${CLS_LABEL[a.cls]} · ${a.sector}</span></span><${Spark} a=${a} h=${63} w=${60} hgt=${24}/><span class="num" style=${{minWidth:70,textAlign:'right'}}>${fmtPx(F.px)}</span></button>`})}
   ${ext.length>0&&html`<div class="hd">More from Finnhub</div>`}${ext.map(x=>html`<button onMouseDown=${e=>e.preventDefault()} onClick=${()=>addExt(x)}><span class="sym" style=${{minWidth:58}}>${x.symbol}</span><span style=${{flex:1}}>${x.description}</span><span class="tag live">Finnhub</span></button>`)}</div>`}</div>`}

function Tape({go}){const items=useMemo(()=>{const ids=['SPY','QQQ','ES=F','NQ=F','GC=F','SI=F','CL=F','BTC','ETH','SOL','NVDA','AAPL','MSFT','TSLA','META','AMZN','GOOGL','ANT','SPCX','XRP','PL=F','ZN=F','DX=F'];return ids.map(i=>BY_ID[i]).filter(Boolean)},[]);
 const row=items.map(a=>{const c=closesOf(a);const d=dayChg(a);return html`<button class="it" onClick=${()=>go(a)}><b class="sym">${a.sym}</b><span class="num">${fmtPx(c[c.length-1])}</span><span class=${'num '+(d>=0?'up':'dn')}>${d>=0?'▲':'▼'} ${pct(Math.abs(d)).replace('+','')}</span></button>`});
 return html`<div class="tape" aria-label="Ticker tape"><div class="rail">${row}${row}</div></div>`}

function App(){
 const [set,setSet]=usePersist('settings',DEF_SET);const S={...DEF_SET,...set};const upd=p=>setSet(s=>({...DEF_SET,...s,...p}));
 const [favs,setFavs]=usePersist('favs',['AAPL','NVDA','BTC','GC=F','ES=F']);const [hist,setHist]=usePersist('history',[]);const [pf,setPfRaw]=usePersist('portfolio',{start:100000,trades:[]});const setPf=v=>setPfRaw(p=>({...(typeof v==='function'?v(p):v),updated:Date.now()}));
 const [profiles,setProfiles]=usePersist('profiles',[]);const [myName,setMyName]=usePersist('name','');
 const [route,setRoute]=useState(location.hash.slice(1)||'discover');const [live,setLive]=useState(0);const bump=()=>setLive(x=>x+1);
 const [modal,setModal]=useState(null);const [news,setNews]=useState(null);useEffect(()=>{const f=e=>setNews(e.detail);addEventListener('ml-news',f);return()=>removeEventListener('ml-news',f)},[]);const [mvm,setMvm]=useState(null);const [rf,setRf]=useState({st:'idle'});useEffect(()=>{const f=()=>{bump();if(typeof TD_PROGRESS!=='undefined'&&TD_PROGRESS.at)setRf(r=>r.st==='busy'?r:{...r,st:'ok',n:TD_PROGRESS.n,date:LAST_CLOSE,at:TD_PROGRESS.at,src:'Twelve Data'})};REFRESH_HOOKS.push(f);return()=>{const i=REFRESH_HOOKS.indexOf(f);if(i>=0)REFRESH_HOOKS.splice(i,1)}},[]);
 const doRefresh=async(manual)=>{if(rf.st==='busy')return;setRf({st:'busy',msg:'Checking for new prices…'});try{const r=await runRefresh(m=>setRf({st:'busy',msg:m}));if(r.ok){setRf({st:'ok',...r});bump();if(manual)toast(r.n+' live prices from '+r.src+' · data to '+r.date)}else{setRf({st:'none'});if(manual)setModal('refresh')}}catch(e){setRf({st:'err',msg:String(e.message||e)});if(manual)setModal('rferr')}};
 useEffect(()=>{const t=setTimeout(()=>doRefresh(false),1500);return()=>clearTimeout(t)},[]);useEffect(()=>{const f=e=>setMvm(e.detail);addEventListener('ml-move',f);return()=>removeEventListener('ml-move',f)},[]);const [info,setInfo]=useState(null);useEffect(()=>{const f=e=>setInfo(e.detail);addEventListener('ml-info',f);return()=>removeEventListener('ml-info',f)},[]);const [tr,setTr]=useState(null);const [msg,setMsg]=useState('');const [liveState,setLiveState]=useState('checking…');
 const toast=m=>{setMsg(m);clearTimeout(window.__t);window.__t=setTimeout(()=>setMsg(''),3500)};
 const cloudSt=useCloudSync({pf,setPfRaw,favs,setFavs,hist,setHist,toast});
 useEffect(()=>{if(!pf.trades.length||(pf.snaps&&pf.snaps[TODAY])||TODAY<=LAST_CLOSE)return;const t=setTimeout(()=>{const e=pfStats(pf).eq;setPfRaw(p=>({...p,snaps:{...(p.snaps||{}),[TODAY]:e}}))},4000);return()=>clearTimeout(t)},[pf.trades.length,cloudSt]);
 useEffect(()=>{const f=()=>{setRoute(location.hash.slice(1)||'discover');scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[]);
 useEffect(()=>{const r=document.documentElement;let sk=S.skin;if(sk==='mint'||sk==='paper'||sk==='midnight')sk='aurora';if(sk==='auto')sk=matchMedia('(prefers-color-scheme: light)').matches?'daylight':'aurora';if(sk==='aurora')delete r.dataset.skin;else r.dataset.skin=sk},[S.skin]);
 const runLive=async()=>{setLiveState('connecting…');try{if(!S.liveCrypto)throw new Error('off');const n=await liveCryptoMarkets();LIVE.ok=true;setLiveState(`live: ${n} crypto prices from CoinGecko${S.fhKey?' + Finnhub':''}`);bump()}catch(e){LIVE.ok=false;setLiveState(e.message==='off'?'live crypto turned off':'offline snapshot')}};
 useEffect(()=>{runLive()},[]);
 const go=(a,fromSearch)=>{if(fromSearch)setHist(h=>[{id:a.id,t:Date.now()},...h.filter(x=>x.id!==a.id)].slice(0,30));location.hash='asset-'+a.slug};
 const toggleFav=id=>setFavs(f=>f.includes(id)?f.filter(x=>x!==id):[...f,id]);
 const trade=(a,side)=>setTr({a,side});
 const asset=route.startsWith('asset-')?(BY_SLUG[route.slice(6)]||BY_SLUG[route.slice(6).toUpperCase()]):null;
 const tabs=[['discover','Discover'],['stocks','Stocks'],['crypto','Crypto'],['futures','Futures'],['metals','Precious metals'],['ipos','IPOs'],['investors','Big investors & institutions']];
 const common={set:S,upd,go,favs,toggleFav,live,pf,setPf,toast};
 const view=asset?html`<${Asset} key=${asset.id} a=${asset} set=${S} upd=${upd} favs=${favs} toggleFav=${toggleFav} trade=${trade} live=${live} bump=${bump} toast=${toast}/>`:
  route==='ipos'?html`<${IPOs} set=${S} go=${go} live=${live}/>`:route==='investors'?html`<${BigInvestors} go=${go}/>`:route==='portfolio'?html`<${PortfolioV2} pf=${pf} setPf=${setPf} go=${go} trade=${trade} live=${live} cloudSt=${cloudSt} toast=${toast} profiles=${profiles} setProfiles=${setProfiles} myName=${myName} setMyName=${setMyName}/>`:
  route.startsWith('profile-')&&profiles[+route.slice(8)]?html`<${ProfileView} key=${route} p=${profiles[+route.slice(8)]} idx=${+route.slice(8)} mine=${pf} setPf=${setPf} go=${go} toast=${toast} setProfiles=${setProfiles}/>`:
  route==='report'?html`<${Report} pf=${pf} go=${go} trade=${trade}/>`:route==='compete'?html`<${Compete} pf=${pf} myName=${myName} setMyName=${setMyName} profiles=${profiles} toast=${toast} go=${go} cloudSt=${cloudSt}/>`:
  route==='watchlist'||route==='favorites'||route==='recent'?html`<${Watch} favs=${favs} hist=${hist} setHist=${setHist} go=${go} toggleFav=${toggleFav} set=${S} mode=${route==='recent'?'recent':route==='favorites'?'favorites':null}/>`:
  route==='metals'?html`<${Discover} key="metals" ...${common} fixedCls="metal" title="Precious metals"/>`:route==='stocks'?html`<${Discover} key="stocks" ...${common} fixedCls="stocks" title="Stocks & ETFs"/>`:route==='crypto'?html`<${Discover} key="crypto" ...${common} fixedCls="crypto" title="Crypto"/>`:route==='futures'?html`<${Discover} key="futures" ...${common} fixedCls="fut" title="Futures & commodities"/>`:html`<${Discover} key="disc" ...${common}/>`;
 const isLive=LIVE.ok===true;
 return html`<div>
  <header class="top"><div class="wrap"><div class="bar">
   <a href="#discover" class="brand"><span class="logo"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#03110c" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M7 12l2-2.5 2 1.5 2.5-3"/></svg></span><span><h1>Market<span>Lens</span></h1><small>(C) 2026 Robert Reitz</small></span></a>
   <${Search} go=${go} set=${S}/>
   <div style=${{display:'flex',gap:2,marginLeft:'auto'}}><button class="ic" aria-label="Refresh data" title=${rf.st==='ok'?'Updated '+rf.at.toLocaleTimeString()+' · click to refresh':'Refresh prices and recalculate'} onClick=${()=>doRefresh(true)} disabled=${rf.st==='busy'}><${RefreshIcon} spin=${rf.st==='busy'}/></button><button class="ic" aria-label="Glossary" title="Glossary of terms" onClick=${()=>setModal('gloss')}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5M8 7h7M8 11h5"/></svg></button><button class="ic" aria-label="How to use MarketLens" title="Help" onClick=${()=>setModal('help')}>?</button><${MyMenu} route=${route}/><button class="ic" aria-label="Settings" title="Settings" onClick=${()=>setModal('set')}>⚙</button></div></div>
   <div class="tabrow"><nav class="tabs">${tabs.map(([k,l])=>html`<a href=${'#'+k} class=${route===k||(k==='discover'&&!asset&&(!route||route==='discover'))?'on':''}>${l}</a>`)}</nav>
    <button class="status" style=${{border:0,background:'none',cursor:'pointer'}} onClick=${()=>setModal(rf.st==='err'?'rferr':'set')} title="Data status"><span class=${'dot'+(isLive?' ok':'')}></span>${rf.st==='busy'?rf.msg:rf.st==='err'?'Live data error · click for details':rf.st==='ok'?'Live · '+rf.n+' prices · updated '+rf.at.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):isLive?liveState:'Snapshot · close '+LAST_CLOSE+' · '+UNIVERSE.length+' assets'}</button></div></div>
   <${Tape} go=${go}/></header>
  ${view}
  <footer class="wrap"><div style=${{display:'flex',justifyContent:'space-between',gap:16,flexWrap:'wrap'}}><span><b style=${{color:'var(--ink)'}}>MarketLens</b> · (C) 2026 Robert Reitz · Research and education only, not financial advice.</span><span><button class="btn sm" onClick=${()=>setModal('gloss')}>Glossary</button> <button class="btn sm" onClick=${()=>setModal('help')}>How to use</button> <button class="btn sm" onClick=${()=>setModal('disc')}>Disclaimer</button></span></div>
   <p>Sources: <a href=${SRC.recap.u} target="_blank" rel="noopener">market recap</a>, <a href=${SRC.brk.u} target="_blank" rel="noopener">Berkshire 13F</a>, <a href=${SRC.scoop.u} target="_blank" rel="noopener">IPOScoop</a>, <a href=${SRC.sp.u} target="_blank" rel="noopener">S&P 500 list</a>; prices, history and headlines from Yahoo Finance (close ${LAST_CLOSE}); futures positioning from CFTC Commitments of Traders; live feeds when opened locally: CoinGecko, Finnhub, Alpha Vantage. Rows tagged Modeled use simulated history. Built with React and D3.</p></footer>
  ${modal==='set'&&html`<${Settings} set=${S} upd=${upd} onClose=${()=>setModal(null)} liveState=${liveState} runLive=${runLive}/>`}
  ${modal==='help'&&html`<${Help} onClose=${()=>setModal(null)}/>`}
  ${modal==='disc'&&html`<${Disclaimer} onClose=${()=>setModal(null)}/>`}
  ${modal==='gloss'&&html`<${Glossary} onClose=${()=>setModal(null)}/>`}
  ${news&&html`<${NewsModal} n=${news} onClose=${()=>setNews(null)}/>`}${modal==='rferr'&&html`<${Modal} onClose=${()=>setModal(null)}><h2>Live prices could not load</h2><p>${rf.msg||''}</p><p class="mut">MarketLens keeps showing the last prices it has (latest ${LAST_CLOSE}).</p>${/connect|allowed|not available|sign/i.test(rf.msg||"")&&html`<div class="conn"><h3 style=${{margin:".6em 0 .3em"}}>Connect your own live data</h3><ol style=${{margin:".2em 0 .6em 1.2em",lineHeight:1.6}}><li>Sign in to claude.ai with your own account.</li><li>Open <a href="https://claude.ai/settings/connectors" target="_blank" rel="noopener">claude.ai Settings → Connectors</a> and add <a href="https://claude.com/marketplace/connectors/twelvedata" target="_blank" rel="noopener">Twelve Data</a> (free plan works). Sign in to Twelve Data when it asks.</li><li>Come back here and press <b>Try again</b>, then choose <b>Allow</b> when claude.ai asks if MarketLens may use it.</li></ol><p class="mut">Your sign-in stays with claude.ai and Twelve Data. MarketLens never sees your password or key, and each person uses their own connection.</p></div>`}<button class="btn pri" onClick=${()=>{setModal(null);doRefresh(true)}}>Try again</button> <button class="btn" onClick=${()=>setModal(null)}>Close</button></${Modal}>`}${modal==='refresh'&&html`<${Modal} onClose=${()=>setModal(null)}><h2>Live updates need a data connection</h2><p>MarketLens is showing the Yahoo Finance close of ${LAST_CLOSE}. A claude.ai page cannot reach market websites on its own, so live prices come through a market-data connector on your claude.ai account (Twelve Data).</p><p class="mut">Once it is connected, MarketLens updates prices, sentiment, your portfolio and every forecast each time you open it, and whenever you press the ⟳ button.</p><div class="conn"><h3 style=${{margin:".6em 0 .3em"}}>Connect your own live data</h3><ol style=${{margin:".2em 0 .6em 1.2em",lineHeight:1.6}}><li>Sign in to claude.ai with your own account.</li><li>Open <a href="https://claude.ai/settings/connectors" target="_blank" rel="noopener">claude.ai Settings → Connectors</a> and add <a href="https://claude.com/marketplace/connectors/twelvedata" target="_blank" rel="noopener">Twelve Data</a> (free plan works). Sign in to Twelve Data when it asks.</li><li>Come back here and press <b>Try again</b>, then choose <b>Allow</b> when claude.ai asks if MarketLens may use it.</li></ol><p class="mut">Your sign-in stays with claude.ai and Twelve Data. MarketLens never sees your password or key, and each person uses their own connection.</p></div><button class="btn pri" onClick=${()=>{setModal(null);doRefresh(true)}}>Try again</button> <button class="btn" onClick=${()=>setModal(null)}>Close</button></${Modal}>`}${info&&html`<${InfoModal} kind=${info.kind} a=${info.a} onClose=${()=>setInfo(null)}/>`}${mvm&&html`<${MoveModal} a=${mvm.a} mv=${mvm.mv} onClose=${()=>setMvm(null)}/>`}
  <${GlossPop}/>
  ${tr&&html`<${TradeModal} a=${tr.a} side=${tr.side} pf=${pf} setPf=${setPf} onClose=${()=>setTr(null)} toast=${toast}/>`}
  ${msg&&html`<div class="toast" role="status">${msg}</div>`}
 </div>`}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
