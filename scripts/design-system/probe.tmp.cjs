const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const llms = fs.readFileSync('apps/docs/dist/llms.txt','utf8');
  const routes = ['/', ...new Set([...llms.matchAll(/\]\((\/[^)\s]*)\.md\)/g)].map(m=>m[1]))];
  const b = await chromium.launch();
  for (const w of [390,1280,2300]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    const res=[];
    for (const r of routes) {
      await p.goto('http://localhost:6300'+r, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('h1',{timeout:15000}).catch(()=>{});
      const m = await p.evaluate(() => { const mains=[...document.querySelectorAll('main')]; const h=document.querySelector('h1'); return { main: mains.map(x=>Math.round(x.getBoundingClientRect().width)).join(','), h1: h?Math.round(h.getBoundingClientRect().width):-1 } });
      res.push([r,m.main,m.h1]);
    }
    res.sort((a,b)=>a[2]-b[2]); console.log('W',w,'min5', JSON.stringify(res.slice(0,5)));
  }
  await b.close();
})();
