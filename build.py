import sys,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
mode=sys.argv[1]
head=open('src/head.html').read()
libs={'cdn':['https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js','https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js','https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js','https://unpkg.com/htm@3.1.1/dist/htm.umd.js'],
 'local':['../node_modules/react/umd/react.production.min.js','../node_modules/react-dom/umd/react-dom.production.min.js','../node_modules/d3/dist/d3.min.js','../node_modules/htm/dist/htm.umd.js']}.get(mode,None)
js=open('src/sp.js').read()+'\n'+open('src/real.js').read()+'\n'+open('src/engine.js').read()+'\n'+open('src/ledger.js').read()+'\n'+open('src/app.js').read()+'\n'+open('src/gloss.js').read()+'\n'+open('src/pficons.js').read()+'\n'+open('src/inv.js').read().replace('__FUNDS__',open('data/real/funds.txt').read()).replace('__COT__',open('data/real/cot.txt').read())+'\n'+open('src/pf.js').read()+'\n'+open('src/report.js').read()+'\n'+open('src/ui2.js').read()+'\n'+open('src/live.js').read()+('\nwindow.__M=moodSeries;window.__PF={ledger,makeTrade,checkTrade,liveTrades,sanePf,spendable,parseImport,pfStats,heldAt,addTrade};window.__LG=pf=>{const L=ledger(pf);return{cash:L.cash,ok:L.ok,P:Object.fromEntries(Object.entries(L.P).map(([k,v])=>[k,+v.qty.toFixed(8)]))}};window.__NA=newsAlert;window.__TR=trackRecord;if(window.__FAKEQ)QUOTE_PROVIDERS.push(window.__FAKEQ);window.__AR=applyRefresh;window.__TB=trackBase;window.__D={BY_ID,closesOf,forecast,srcOf,UNIVERSE,series};' if mode=='local' else '')
if mode=='inline':
  L=['node_modules/react/umd/react.production.min.js','node_modules/react-dom/umd/react-dom.production.min.js','node_modules/d3/dist/d3.min.js','node_modules/htm/dist/htm.umd.js']
  out=head+''.join('<script>'+open(u).read().replace('</script','<\\/script')+'</script>\n' for u in L)
else:
  out=head+''.join(f'<script src="{u}"></script>\n' for u in libs)
out+='<script>\nwindow.addEventListener("error",e=>{if(/ResizeObserver/.test(String(e.message)))return;const r=document.getElementById("root");if(r){r.insertAdjacentHTML("beforeend","<p style=\\"color:#ff5d7d;padding:0 16px\\">Error: "+String(e.message).replace(/[<>&]/g,"")+"</p>")}});\n{\n'+js+'\n}\n</script>\n</body>\n</html>\n'
open({'cdn':'dist/MarketLens.html','local':'dist/test.html','inline':'dist/inline.html'}[mode],'w').write(out)
