'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'public');
const { askBot,visit,picture,adminStats,owner,guide } = require('./portada.cjs');
const { testVisits } = require('./visitas.cjs');
const { loadHeaders, checkHeaders } = require('./security-headers.cjs');
const headers = loadHeaders(output);
const types = { '.ico':'image/x-icon', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.webp':'image/webp', '.html':'text/html', '.js':'application/javascript', '.mjs':'application/javascript', '.css':'text/css', '.json':'application/json', '.wasm':'application/wasm', '.png':'image/png' };
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.resolve(output, '.' + (pathname === '/' ? '/index.html' : pathname==='/registro'?'/registro.html':pathname));
    if (!file.startsWith(output + path.sep) || file === path.join(output, '_headers')) throw new Error('Outside build');
    const bytes = await fs.readFile(file);
    for (const [name, value] of headers) res.setHeader(name, value);
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(bytes);
  } catch { res.writeHead(404); res.end(); }
});

(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    for (const name of ['assets/divas-video-studio.js','assets/divas-video-studio.css','assets/divas-video-scrub.mjs','assets/divas-studio.css','assets/divas-video-route.js','assets/divas-video-mobile.js','assets/divas-video-mobile.css','assets/divas-flyer-layouts.js','assets/divas-navidad-art.js','assets/divas-navidad.js','assets/divas-navidad.css','assets/app-logos/divas.png','assets/app-logos/salsa.png','assets/app-logos/cafe.png','assets/app-logos/buzzcast.png','assets/divas-documents.js', 'assets/divas-documents.css', 'assets/divas-video.js', 'assets/divas-video.css', 'assets/divas-video-export.mjs', 'assets/divas-video-render.mjs', 'assets/vendor/pdfjs/pdf.min.mjs', 'assets/vendor/pdfjs/pdf.worker.min.mjs', 'assets/vendor/mediabunny/mediabunny.min.mjs', 'assets/vendor/pdfjs/wasm/openjpeg.wasm']) {
      const response = await fetch(base + '/' + name + '?deployment-check=1');
      assert.equal(response.status, 200, name);
      assert.ok(response.headers.get('Content-Type').startsWith(types[path.extname(name)]), name);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), await fs.readFile(path.join(root, name)), name);
    }
    for (const name of ['_headers', 'supabase/13-divas-documentos.sql', 'tests/mock-documents.js', 'wrangler.jsonc', '.git/config']) {
      assert.equal((await fetch(base + '/' + name)).status, 404, name);
    }
    browser = await chromium.launch({ ...(process.env.DIVAS_TEST_BROWSER ? {executablePath:process.env.DIVAS_TEST_BROWSER} : {}), args:['--no-sandbox','--disable-dev-shm-usage'] });
    const violations = [];
    browser.on('context', context => context.on('console', message => {
      if (/content security policy|permissions policy violation/i.test(message.text())) {
        violations.push(message.text().slice(0, 300));
        console.error('POLICY', violations.at(-1));
      }
    }));
    await checkHeaders(browser, base, output);
    await import('./ia.mjs');
    await testVisits(browser);
    for (const width of [390,1440]) {
      for(const check of [adminStats,owner]){
        const admin = await browser.newPage({ viewport:{width, height:900} });
        try { await check(admin, base, width); } catch(e) { await picture(admin,'error-'+width);throw e; } finally { await admin.close(); }
      }
    }
    for (const width of [1440,390,320,360,768,1024,1920]) {
      const page = await browser.newPage({ viewport:{width, height:900} });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      try {
        if (![390,1440].includes(width)) {
          await page.goto(base);
          await picture(page,'inicio-'+width);
          assert.equal(await page.evaluate(()=>document.body.scrollWidth > innerWidth),false);
          continue;
        }
        await visit(page,base,width);
        await page.locator('#projects .panel-return').click();
        await page.locator('#launchVideo').click();
        await page.locator('#divasVideoDialog').waitFor({state:'visible'});
        assert.ok(await page.locator('#dvCanvas').isVisible());
        assert.equal(await page.locator('#divasVideoDialog').evaluate(el => el.scrollWidth > el.clientWidth + 1), false);
        await picture(page,'video-'+width);
        await askBot(page,'¿Cómo agrego un clip?','#dvEmpty [data-dv=media]','bot-video-'+width);
        await guide(page,'#divasVideoDialog .dgTrigger:visible','Armar mi primer video');
        await require('./studio59.cjs')(page,width,picture);
        await page.locator('[data-dv=close]').click();
        await page.locator('#divasVideoDialog').waitFor({state:'hidden'});
        await page.locator('#launchEditor').click();
        await page.locator('.manual-home-entry').click();
        await page.locator('#manualDialog').waitFor({state:'visible'});
        await picture(page,'manuales-'+width);
        await askBot(page,'Usar manuales','#manualSearch');
        await guide(page,'#manualDialog .dgTrigger','Convertir un manual');
        console.log('PASS guides, search, account roles, nested dialogs, gift, video and library',width);
        assert.equal(await page.getByText('Faltan los archivos de la biblioteca.', {exact:false}).count(), 0);
        assert.deepEqual(errors, []);
        console.log('PASS delivered folder: Video and Manuales open at ' + width + 'px');
      } catch (error) {
        console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));
        await picture(page,'failure-'+width);
        throw error;
      } finally { await page.close(); }
    }
    assert.deepEqual(violations, []);
    console.log('PASS security policies, runtime files match sources, query strings work, development files excluded');
  } finally { if (browser) await browser.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
