// gebruik: node stap.js '<json acties>'  acties: ["click:text=Start", "fill:#id=waarde", "select:#id=waarde", "dump"]
const { chromium } = require('playwright');
(async()=>{
 const acties=JSON.parse(process.argv[2]); const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:900}});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 p.on('dialog',d=>{errs.push('DIALOG '+d.message());d.dismiss()});
 await p.goto('file://'+(process.env.SITE||'/home/claude/repo/sites/demo/dist/index.html')); await p.waitForTimeout(500);
 const dump=async(n)=>{const t=await p.evaluate(()=>document.querySelector('main')?.innerText||document.body.innerText);console.log('=== DUMP\n'+t.slice(0,+n||2500));
  const c=await p.evaluate(()=>[...document.querySelectorAll('main button,main select,main input,main textarea')].filter(e=>e.offsetParent).map(e=>{let s=e.tagName+(e.id?'#'+e.id:'')+(e.name?' name='+e.name:'')+(e.type&&e.tagName==='INPUT'?' type='+e.type:'')+(e.getAttribute('data-actie')?' ['+e.getAttribute('data-actie')+']':'')+' '+(e.innerText||e.value||e.placeholder||'').replace(/\s+/g,' ').slice(0,60); if(e.tagName==='SELECT') s+=' OPTS:'+[...e.options].slice(0,8).map(o=>o.value).join('|')+(e.options.length>8?'..('+e.options.length+')':''); return s}));const m={};for(const x of c){m[x]=(m[x]||0)+1};console.log('--- CTRLS\n'+Object.entries(m).map(([k,v])=>(v>1?v+'x ':'')+k).join('\n'))};
 for(const a of acties){ const [k,...r]=a.split(':'); const rest=r.join(':');
  try{ if(k==='click'){await p.click(rest,{timeout:3000})} else if(k==='fill'){const i=rest.indexOf('=',1);await p.fill(rest.slice(0,i),rest.slice(i+1))} else if(k==='select'){const i=rest.indexOf('=',1);await p.selectOption(rest.slice(0,i),rest.slice(i+1))} else if(k==='check'){await p.check(rest)} else if(k==='dump'){await dump(rest)} else if(k==='shot'){await p.screenshot({path:rest,fullPage:true})}
  await p.waitForTimeout(250);}catch(e){console.log('FOUT bij',a,e.message.split('\n')[0])}}
 console.log('ERR',errs); await b.close();})();
