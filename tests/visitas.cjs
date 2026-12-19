'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');

// Fulfill the production origin locally so tests never affect real counters.
async function testVisits(browser) {
  const session = await browser.newContext({ serviceWorkers:'block' });
  const code = await fs.readFile(path.resolve(__dirname,'../public/assets/portada/visitas.js'),'utf8');
  const origin = 'https://divas-agency.com';
  const key = 'divas:portada:ultima-visita';
  const calls = [], errors = [];
  let offline = false;
  try {
    const page = await session.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(4500);
    await session.route('**/*', async route => {
      const r = route.request();
      const url = new URL(r.url());
      if (url.origin === origin) {
        if (url.pathname === '/visitas.js') return route.fulfill({contentType:'text/javascript',body:code});
        return route.fulfill({contentType:'text/html',body:'<script defer src="/visitas.js"></script><a href="/editor">Entrar</a>'});
      }
      if (url.pathname !== '/rest/v1/rpc/divas_home_visit') {
        errors.push('unexpected API request'); return route.abort();
      }
      if (r.method() === 'POST') calls.push({body:r.postData(),headers:r.headers()});
      return route.fulfill({status:offline ? 503 : 204,headers:{'Access-Control-Allow-Origin':'*'}});
    });
    const done = async () => page.evaluate(k => navigator.locks.request(k,()=>{}),key);
    for (const suffix of ['/#solicitar','/#video','/#divas-recovery=test','/?code=demo','/editor']) {
      await page.goto(origin+suffix);
      await done();
    }
    assert.equal(calls.length,0);
    await page.goto(origin+'/?utm_source=demo#contacto');
    await done();
    assert.equal(calls.length,1);
    assert.equal(calls[0].body,'{}');
    assert.ok(calls[0].headers.apikey.startsWith('sb_publishable_'));
    for(const header of ['authorization','cookie','referer']) assert.equal(calls[0].headers[header],undefined);
    await page.reload();
    await done();
    assert.equal(calls.length,1);
    await page.evaluate(k=>localStorage.setItem(k,String(Date.now()-31*60*1000)),key);
    offline = true;
    await page.reload();
    await done();
    assert.equal(calls.length,2);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
    assert.ok(await page.getByRole('link',{name:'Entrar'}).isVisible());
    offline = false;
    await page.reload();
    await done();
    assert.equal(calls.length,3);
    await page.addInitScript(()=>{
      Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}});
      Object.defineProperty(window,'sessionStorage',{get(){throw new Error('blocked');}});
    });
    await page.reload();
    await done();
    assert.equal(calls.length,3);
    assert.deepEqual(errors,[]);
    console.log('PASS private payload, 30 min suppression, login links, error recovery, blocked storage');
  } finally { await session.close(); }
}
module.exports = { testVisits };
