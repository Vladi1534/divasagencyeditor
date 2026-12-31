'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function loadHeaders(output) {
  const [rule, ...lines] = fs.readFileSync(path.join(output, '_headers'), 'utf8').trimEnd().split('\n');
  assert.equal(rule, '/*');
  const headers = new Map();
  for (const line of lines) {
    assert.ok(line.length <= 2000);
    const [, name, value] = line.match(/^  ([A-Za-z-]+): (.+)$/);
    assert.ok(!headers.has(name));
    headers.set(name, value);
  }
  return headers;
}

async function checkHeaders(browser, base, output) {
  for (const route of ['/', '/editor.html', '/registro', '/assets/divas-video-studio.js']) {
    const response = await fetch(base + route);
    assert.equal(response.status, 200);
    const h = response.headers;
    assert.match(h.get('strict-transport-security'), /^max-age=[1-9]\d*$/);
    assert.equal(h.get('x-frame-options'), 'SAMEORIGIN');
    assert.equal(h.get('x-content-type-options'), 'nosniff');
    assert.equal(h.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.match(h.get('permissions-policy'), /microphone=\(self\)/);
    const csp = h.get('content-security-policy');
    assert.ok(csp.includes("frame-ancestors 'self'") && csp.includes("object-src 'none'"));
    const scripts = csp.split('; ').find(s => s.startsWith('script-src '));
    assert.match(scripts, /'sha256-/);
    assert.doesNotMatch(scripts, /'unsafe-inline'|'unsafe-eval'|\*/);
    await response.arrayBuffer();
  }

  // Exercise the real caption script with a local stand-in. No audio or model download.
  const page = await browser.newPage();
  try {
    const studio = fs.readFileSync(path.join(output, 'assets/divas-video-studio.js'), 'utf8');
    const frameHTML = studio.match(/frame\.srcdoc\s*=\s*`([^`]*)`/)[1].replaceAll('<\\/script>', '</script>');
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === base) return route.continue();
      if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.endsWith('/transformers.min.js')) {
        return route.fulfill({contentType:'text/javascript', headers:{'access-control-allow-origin':'*'},
          body:'export const env={backends:{onnx:{wasm:{}}}}; export async function pipeline(){return async () => ({chunks:[]})}'});
      }
      return route.abort();
    });
    await page.goto(base);
    const result = await page.evaluate(html => new Promise(resolve => {
      const frame = document.createElement('iframe');
      frame.sandbox = 'allow-scripts';
      const channel = new MessageChannel();
      channel.port1.onmessage = event => resolve(event.data);
      frame.onload = () => frame.contentWindow.postMessage(new Float32Array(1), '*', [channel.port2]);
      frame.srcdoc = html;
      document.body.append(frame);
      setTimeout(() => resolve('timeout'), 5000);
    }), frameHTML);
    assert.equal(result, 'loaded');
    await page.goto(base + '/registro');
    await page.waitForURL(base + '/editor.html?registro=1');
    const sample = fs.readFileSync(path.join(__dirname, 'fixtures/manual-prueba.pdf'));
    const pdf = await page.evaluate(async data => {
      const file = new File([Uint8Array.from(data)], 'manual.pdf', {type:'application/pdf'});
      const reader = await window.DivasDocumentReader.parse(file);
      try { return [reader.count, (await reader.unit(20)).text]; }
      finally { await reader.close(); }
    }, [...sample]);
    assert.equal(pdf[0], 24);
    assert.match(pdf[1], /micrófono/);
    console.log('PASS headers, caption iframe, registration redirect and PDF worker');
  } finally { await page.close(); }
}

module.exports = {loadHeaders, checkHeaders};
