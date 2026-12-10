const { chromium, devices } = require('playwright');
const fs=require('fs');
const URL='file://'+(process.env.SITE||require('path').resolve(__dirname,'../../sites/demo/dist/index.html'));
// 10 dec: aangepast aan de demo na PR 87 (downloads via er-dl, eerst per eis aftekenen door een jurist).
// tijdschatting (aanname): 12 s lezen per scherm, 3 s per klik, 6 s per keuzelijst, 20 s zoeken in een lange lijst (>40 opties), 0,3 s per getypt teken, 15 s per foutmelding
const P = require('./personas.js');
const IRRELEVANT={gemeente:/^(rijk|prov|ws)-/,ministerie:/^(soc|prov|ws|fys-(afval|riolering|groen|parkeren|woz|verlichting))-?/,provincie:/^(rijk|ws|soc)-/,waterschap:/^(rijk|prov|soc)-/,uitvoering:/^(soc|prov|ws)-/,veiligheidsregio:/^(rijk|prov|ws|soc)-/};
(async()=>{
 const b=await chromium.launch(); const uit=[];
 const filter=process.argv[2]?process.argv[2].split(',').map(Number):null;
 for(const per of P){ if(filter&&!filter.includes(per.nr)) continue;
  const ctx=await b.newContext(per.mobiel?{...devices['iPhone 13'],acceptDownloads:true}:{viewport:{width:1280,height:900},acceptDownloads:true});
  const p=await ctx.newPage(); const r={nr:per.nr,naam:per.naam,errs:[],fouten:[],obs:[],t:0,klik:0};
  p.on('pageerror',e=>r.errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')r.errs.push(m.text())});
  await p.addInitScript(()=>{window.__print=0;window.print=()=>{window.__print++}});
  const sec=(s)=>{r.t+=s}; const klik=async(sel)=>{await p.click(sel,{timeout:4000});sec(3);r.klik++;await p.waitForTimeout(150)};
  const scherm=async()=>{sec(12)}; const fout=async()=>{const f=await p.$$eval('.foutsamenvatting li, [role=alert] li, .fout-melding',xs=>xs.map(x=>x.innerText.trim()).filter(Boolean)).catch(()=>[]); if(f.length){r.fouten.push(...f);sec(15)} return f};
  try{
   await p.goto(URL); await p.waitForTimeout(300); await scherm();
   if(per.casus){ await klik(`text=${per.casus}`); }
   else{
    await klik('#knop-volgende'); await scherm();
    if(per.tegel){ await klik(`[data-org-soort="${per.tegel}"]`); }
    await p.fill('#aankoop-organisatie',per.org); sec(per.org.length*0.3);
    await p.waitForTimeout(150);
    const opts=await p.$$eval('.zoeklijst__optie',xs=>xs.map(x=>x.innerText));
    if(per.kiesSuggestie!==false && opts.length){ const i=Math.max(0,opts.findIndex(o=>o.toLowerCase().includes((per.zoekKies||per.org).toLowerCase()))); 
       if(per.toetsenbord){await p.press('#aankoop-organisatie','ArrowDown');for(let k=0;k<i;k++)await p.press('#aankoop-organisatie','ArrowDown');await p.press('#aankoop-organisatie','Enter');sec(3)} else await klik(`#org-opt-${i}`); r.orgGekozen=opts[i]; }
    else if(!opts.length) r.obs.push(`organisatie "${per.org}" niet gevonden in de lijst`);
    const st=await p.evaluate(()=>{try{return JSON.parse(JSON.stringify(window.CS&&CS.app&&CS.app.state&&CS.app.state.aankoop||null))}catch(e){return null}});
    // tender kiezen zoals een mens: zoek label met trefwoord
    const tOpts=await p.$$eval('#aankoop-tender option',xs=>xs.map(x=>({v:x.value,l:x.innerText})));
    const t=tOpts.find(o=>o.l.toLowerCase().includes(per.tenderZoek.toLowerCase()));
    sec(tOpts.length>40?20:6);
    if(!t){ r.obs.push(`tender met "${per.tenderZoek}" niet te vinden; kiest Anders`); await p.selectOption('#aankoop-tender','anders'); r.tender='anders';}
    else { await p.selectOption('#aankoop-tender',t.v); r.tender=t.v; }
    if(per.orgSoort && IRRELEVANT[per.orgSoort]) r.irrelevant=tOpts.filter(o=>IRRELEVANT[per.orgSoort].test(o.v)).length;
    r.tenderOpties=tOpts.length;
    if(r.tender==='anders'){ await p.fill('#aankoop-anders',per.anders||'drones'); sec(10); }
    if((per.vinkjes||[]).length){ const open=await p.$eval('main details:has(summary:has-text("Meer"))',d=>d.open).catch(()=>true); if(!open) await klik('main summary:has-text("Meer")'); }
    for(const v of (per.vinkjes||[])) { await klik(`label:has-text("${v}")`); }
    if(per.eerstFout){ /* klikt Volgende voor alles klaar is */ }
    if(per.data.soort==='snel'){ await klik('[data-actie="snel"]'); await fout(); await scherm(); }
    else { await klik('#knop-volgende'); await fout(); }
    if(await p.$('#aankoop-tender')) { r.obs.push('bleef hangen op stap 1'); throw new Error('stap1'); }
    await scherm();
    // stap 2 gegevens
    if(per.eerstFout){ await klik('#knop-volgende'); await fout(); }
    const d=per.data;
    if(d.soort==='snel'){ for(let i=0;i<4;i++){ const h=await p.$eval('main h1',x=>x.innerText).catch(()=>''); r.koppen=(r.koppen||[]).concat(h); if(/contractsjablonen|eisen|rapport/i.test(h)&&await p.$('[data-actie="er-dl"]')) break; await klik('#knop-volgende'); await fout(); await scherm(); } }
    else {
    if(d.soort==='plak'){ await p.selectOption('#aanleveren-bron-keuze','computer'); sec(6); await klik('text=Liever plakken?'); await p.fill('#aanleveren-plak',d.kolommen.join('\n')); sec(5); }
    else if(d.soort==='upload'){ await p.selectOption('#aanleveren-bron-keuze','computer'); sec(6); await p.setInputFiles('#aanleveren-bestand','/home/claude/sim/zaken.xlsx'); sec(10); await p.waitForTimeout(600); }
    else if(d.soort==='bron'){ await p.selectOption('#aanleveren-bron-keuze',d.bron); sec(6); await p.waitForTimeout(200); const txt=await p.evaluate(()=>document.querySelector('main').innerText.slice(0,3000)); r.bronTekst=txt.length; if(d.redding&&await p.$('#catalogus-zoek')){await p.fill('#catalogus-zoek',d.redding);sec(10);const l=await p.$('main label:has-text("'+d.redding+'")'); if(l){await l.click();sec(3)}} if(d.daarnaCatalogus){await klik('#aanleveren-catalogus-link'); for(const z of d.zoek){await p.fill('#catalogus-zoek',z);sec(z.length*0.3+5);const l=await p.$('main label:has-text("'+z+'")'); if(l){await l.click();sec(3)} else r.obs.push(`catalogus: niets voor "${z}"`)}} }
    else if(d.soort==='catalogus'){ await klik('#aanleveren-catalogus-link'); for(const z of d.zoek){await p.fill('#catalogus-zoek',z);sec(z.length*0.3+8);const l=await p.$('main label:has-text("'+z+'")'); if(l){await l.click();sec(3)} else r.obs.push(`catalogus: niets voor "${z}"`)} }
    await klik('#knop-volgende'); const f2=await fout();
    if(f2.length){ r.obs.push('stap 2 niet door: '+f2.join('; ')); if(d.redding){ await klik('#aanleveren-catalogus-link'); await p.fill('#catalogus-zoek',d.redding); const l=await p.$('main label:has-text("'+d.redding+'")'); if(l){await l.click();sec(10)} await klik('#knop-volgende'); await fout(); } }
    }
    await scherm();
    // stap 3 controle, stap 4 indeling
    for(let i=0;i<3;i++){ const h=await p.$eval('main h1',x=>x.innerText).catch(()=>''); if(await p.$('[data-actie="er-dl"]')) break; if(per.terug&&i===1){await klik('#knop-vorige');await scherm();await klik('#knop-volgende')} await klik('#knop-volgende'); await fout(); await scherm(); }
   }
   if(per.casus){ for(let i=0;i<4;i++){ const h=await p.$eval('main h1',x=>x.innerText).catch(()=>''); if(await p.$('[data-actie="er-dl"]')) break; await klik('#knop-volgende'); await scherm(); } }
   const h=await p.$eval('main h1',x=>x.innerText).catch(()=>'');
   r.resultaat=!!(await p.$('[data-actie="er-dl"]')); r.eindkop=h;
   if(r.resultaat){
     const m=await p.evaluate(()=>{const t=document.querySelector('main').innerText;return {seal:(t.match(/SEAL-niveau voor deze tender: (\d)/)||[])[1]||(/Geen SEAL-niveau nodig/.test(t)?'geen':undefined),eisen:(t.match(/(\d+) eisen passen/)||[])[1],woorden:t.split(/\s+/).length,knoppen:[...document.querySelectorAll('main button')].filter(b=>b.offsetParent).length,leeg:[...document.querySelectorAll('main button')].filter(b=>b.offsetParent&&!b.innerText.trim()&&!b.getAttribute('aria-label')).length,redteam:/redteam/i.test(t),logo:(document.querySelector('.er-rapport, .rapport')||document.body).innerText.slice(0,0)}});
     Object.assign(r,m);
     r.rapportKop=await p.evaluate(()=>{const t=document.querySelector('main').innerText;const i=t.indexOf('Rapport: niveau');return t.slice(i,i+120).replace(/\s+/g,' ')});
     sec(30);
     if(await p.$('#aft-naam')){ await p.fill('#aft-naam','Jurist '+per.naam); await klik('[data-actie="af-login"]'); } { let n=0; for(;;){ const k=await p.$('[data-actie="af-teken"]'); if(!k) break; await k.click(); n++; } r.afgetekend=n; sec(n*20); } /* jurist tekent elke eis apart af (ca. 20 s per eis, aanname) */
     try{ const [dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.click('[data-actie="er-dl"] >> nth=0')]); r.word=(await dl.suggestedFilename()); const pth=await dl.path(); r.wordKB=Math.round(fs.statSync(pth).size/1024); sec(5);}catch(e){r.word='MISLUKT '+e.message.split('\n')[0]}
     try{ const [dr]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.click('[data-actie="er-dl"]:has-text("Rapport")')]); r.print=1; r.rapport=dr.suggestedFilename(); sec(5);}catch(e){r.print=0; r.obs.push('rapport-download mislukt')} /* printen gaat nu via de download Rapport */
     if(per.nr===1) await p.screenshot({path:'res1.png',fullPage:false});
   }
  }catch(e){ r.obs.push('afgebroken: '+e.message.split('\n')[0]); }
  r.minuten=+(r.t/60).toFixed(1);
  uit.push(r); console.log(JSON.stringify(r)); await ctx.close(); }
 fs.writeFileSync(process.env.UIT||'uitkomst.json',JSON.stringify(uit,null,1)); await b.close();})();
