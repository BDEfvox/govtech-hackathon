const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const out=[];
await p.goto('file:///home/claude/r2/sites/demo/dist/index.html');await p.click('text=Start');
const vs=await p.$$eval('#aankoop-tender option',xs=>xs.map(x=>[x.value,x.innerText]).filter(x=>x[0]&&x[0]!=='anders'));
for(const [v,l] of vs){ await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()}); await p.goto('file:///home/claude/r2/sites/demo/dist/index.html');await p.click('text=Start');
 await p.fill('#aankoop-organisatie','Utrecht');await p.click('#org-opt-0');await p.selectOption('#aankoop-tender',v);await p.click('[data-actie="snel"]');await p.waitForTimeout(150);
 for(let i=0;i<4;i++){ if(await p.$('[data-actie="er-word"]'))break; await p.click('#knop-volgende');await p.waitForTimeout(120);}
 const t=await p.evaluate(()=>document.querySelector('main').innerText);
 out.push({v,l,seal:(t.match(/SEAL-niveau voor deze tender: (\d)/)||[])[1]||(/Geen SEAL-niveau nodig/.test(t)?'geen':undefined),eisen:+(t.match(/(\d+) eisen passen/)||[])[1],cloud:/CLOUD Act/.test(t),sleutel:/Versleuteling en sleutelbeheer/.test(t),kd:(t.match(/Kritikaliteit (K\d) en gegevens (D\d)/)||[]).slice(1).join('')});}
require('fs').writeFileSync('alle.json',JSON.stringify(out,null,0));await b.close()})();
