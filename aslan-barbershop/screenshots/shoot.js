const { chromium } = require('playwright');
const out = process.argv[2]; const url = 'http://127.0.0.1:8766/';
const targets = [
  ['1-hero', `0`],
  ['2-sequenz', `(()=>{const s=document.querySelector('#schnitt');const st=ScrollTrigger.getAll().find(t=>t.pin);return st?st.start+(st.end-st.start)*0.5:s.offsetTop})()`],
  ['3-preise', `document.querySelector('#preise').getBoundingClientRect().top+scrollY-52`],
  ['4-termin', `document.querySelector('#termin').getBoundingClientRect().top+scrollY-52`],
  ['5-zeiten', `document.querySelector('#besuch').getBoundingClientRect().top+scrollY-52`],
  ['6-footer', `document.documentElement.scrollHeight`],
];
(async () => {
  const b = await chromium.launch();
  for (const [dev, vp] of [['handy', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2, hasTouch: dev==='handy', isMobile: dev==='handy' });
    await p.goto(url, { waitUntil: 'networkidle' });
    await p.waitForTimeout(2500);
    for (const [n, expr] of targets) {
      await p.evaluate(`(()=>{const y=${expr}; window.__lenis.scrollTo(y,{immediate:true,force:true}); window.scrollTo(0,y);})()`);
      await p.waitForTimeout(1800);
      await p.screenshot({ path: `${out}/${dev}-${n}.png` });
    }
    await p.close();
  }
  await b.close();
})();
