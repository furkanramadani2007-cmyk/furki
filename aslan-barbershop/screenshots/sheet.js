const { chromium } = require('playwright'); const fs=require('fs');
const [dir, out, title] = process.argv.slice(2);
const names=['1-hero','2-sequenz','3-preise','4-termin','5-zeiten','6-footer'];
const label={'1-hero':'Hero','2-sequenz':'Haarschnitt-Sequenz','3-preise':'Preise','4-termin':'Termin','5-zeiten':'Öffnungszeiten','6-footer':'Footer'};
const img=f=>'data:image/png;base64,'+fs.readFileSync(`${dir}/${f}.png`).toString('base64');
const cell=(d,n,w)=>`<figure style="margin:0;width:${w}px"><img src="${img(d+'-'+n)}" style="width:100%;display:block;border:1px solid #bbb"><figcaption style="font:14px Georgia;margin-top:6px">${label[n]}</figcaption></figure>`;
const html=`<body style="margin:0;padding:40px;background:#f3f2ee;font-family:Georgia">
<h1 style="font:28px Georgia;margin:0 0 6px">${title}</h1><p style="margin:0 0 28px;color:#444">Designkonzept, Platzhalterfotos in der Sequenz</p>
<h2 style="font:20px Georgia">Handy (390 × 844)</h2><div style="display:flex;gap:20px">${names.map(n=>cell('handy',n,230)).join('')}</div>
<h2 style="font:20px Georgia;margin-top:36px">Desktop (1440 × 900)</h2><div style="display:grid;grid-template-columns:repeat(3,468px);gap:20px">${names.map(n=>cell('desktop',n,468)).join('')}</div></body>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:800},deviceScaleFactor:Number(process.argv[5]||1)});await p.setContent(html);await p.screenshot({path:out,fullPage:true});await b.close();})();
