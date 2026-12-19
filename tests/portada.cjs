'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const out = path.resolve(__dirname, '../test-output/portada');
const user = {id:'11111111-1111-4111-8111-111111111111',email:'local@example.invalid',role:'authenticated',app_metadata:{},user_metadata:{}};
const session = {user, access_token:'local-test-only', refresh_token:'test', token_type:'bearer', expires_in:3600};

// Exercise the real SDK and editor UI against synthetic Supabase responses.
// No browser request may leave the local test server.
async function connect(page, base) {
  const state = {membership:'active', role:'editor', requests:[],errors:[]};
  page.setDefaultTimeout(9500);
  page.on('pageerror', e => { state.errors.push(e.message); console.log('JS:', e.message); });
  await page.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin === base) return route.continue();
    if (!url.hostname.endsWith('.supabase.co')) return route.abort();
    const api = url.pathname;
    state.requests.push(api);
    const reply = (json,status=200) => route.fulfill({status,json,headers:{'Access-Control-Allow-Origin':'*'}});
    if (api.endsWith('/token')) {
      if (req.postDataJSON().password === 'invalid') return reply({error_code:'invalid_credentials',msg:'Invalid login credentials'},400);
      return reply(session);
    }
    if (api.endsWith('/user')) return reply(user);
    if (api.endsWith('/logout')) return reply({});
    if (api.endsWith('/divas_members')) return reply(state.membership==='active' ? [
      {user_id:user.id,active:true,role:state.role,display_name:'Prueba'}
    ] : []);
    if (api.endsWith('/divas_access_requests')) return reply(state.membership==='denied' ? [] :
      [{user_id:user.id,status:state.membership,display_name:'Prueba'}]);
    if (api.endsWith('/divas_admin_accounts')) return reply({ok:true, members:[], requests:[],
      settings:{version:1,member_limit:10,app_url:base+'/editor'}});
    if (api.endsWith('/divas_admin_access_summary')) return reply({pending:0,ready:0});
    if (api.endsWith('/divas_home_stats')) return state.statsError ? reply({message:'offline'},503)
      : reply({today:12,last7:85,total:321});
    return reply([]);
  });
  return state;
}
async function picture(page,name) {
  await fs.mkdir(out,{recursive:true});
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:path.join(out,name+'.jpg'),fullPage:true,type:'jpeg',quality:88});
}
async function signIn(page,pass='only-a-test') {
  await page.locator('#loginEmail').fill(user.email);
  await page.locator('#loginPassword').fill(pass);
  await page.locator('#loginForm [type=submit]').click();
}
async function visit(page,base,width) {
  const state = await connect(page,base);
  await page.goto(base);
  await picture(page,'inicio-'+width);
  assert.equal(await page.locator('#projects').count(),0);
  assert.equal(state.requests.length,0);
  assert.equal(await page.evaluate(()=>document.body.scrollWidth > innerWidth),false);
  assert.equal(await page.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth>0)),true);
  const links = await page.locator('main a[target]').evaluateAll(links=>links.map(a=>a.href.split('?')[0]));
  assert.deepEqual([...new Set(links)].sort(),['https://wa.me/573143457935','https://www.tiktok.com/@divass_agency']);
  if (width <= 760) {
    await page.getByRole('button',{name:'Abrir menú'}).click();
    await page.locator('nav [href="#contacto"]').click();
    assert.equal(await page.locator('nav').isVisible(),false);
    await page.goto(base);
  }
  await page.locator('.questions summary').first().click();
  assert.ok(await page.locator('details[open] p').first().isVisible());
  await page.locator('.login').click();
  await page.locator('#loginForm').waitFor();
  await picture(page,'acceso-'+width);
  assert.ok(!await page.locator('#projects').isVisible());
  assert.ok(!await page.locator('#guestNotice').isVisible());
  await page.keyboard.press('Escape');
  await page.waitForURL(base+'/');
  await page.goto(base+'/#solicitar');
  await page.locator('#registerForm').waitFor();
  await page.goto(base+'/#divas-recovery=example-link-not-for-real-use');
  await page.locator('#recoveryDialog').waitFor();
  assert.ok(!page.url().includes('divas-recovery'));
  await page.goto(base+'/#video');
  await page.locator('#loginForm').waitFor();
  assert.equal(await page.locator('#divasVideoDialog').isVisible(),false);
  await page.goto(base+'/editor.html');
  await page.locator('#loginForm').waitFor();
  await signIn(page,'invalid');
  // Wait for the rejection, not the transient "Entrando…" message.
  await page.locator('body:not(.is-processing) #accountStatus')
    .filter({hasText:'El correo o la contraseña no coinciden'}).waitFor();
  assert.ok(!await page.locator('#projects').isVisible());
  state.membership='denied';
  await signIn(page);
  await page.locator('#accountStatus').filter({hasText:'todavía no tiene acceso'}).waitFor();
  assert.ok(!await page.locator('#projects').isVisible());
  state.membership='pending';
  await signIn(page);
  await page.locator('#accountPending').waitFor();
  assert.ok(!await page.locator('#projects').isVisible());
  state.membership='active';
  await page.locator('#checkApprovalButton').click();
  await page.locator('#projects').waitFor();
  await page.reload();
  await page.locator('#projects').waitFor();
  assert.ok(!state.requests.some(api=>api.endsWith('/divas_home_stats')));
  assert.ok(!await page.locator('#homeVisits').isVisible());
  await page.locator('#accountButton').click();
  await page.locator('#accountSession [data-action=logout]').click();
  await page.waitForURL(base+'/');
  await page.locator('.login').click();
  await page.locator('#loginForm').waitFor();
  await signIn(page);
  await page.locator('#projects').waitFor();
  assert.deepEqual(state.errors,[]);
  console.log('PASS '+width+'px: home, navigation, contact, recovery, approval, denial, logout, sign-in and session');
}
async function adminStats(page,base,width) {
  const state = await connect(page,base);
  state.role = 'admin';
  await page.goto(base+'/editor.html');
  await signIn(page);
  await page.locator('#projects').waitFor();
  await page.locator('#accountButton').click();
  await page.locator('#accountMembers').click();
  await page.locator('#visitsTotal').filter({hasText:'321'}).waitFor();
  assert.deepEqual(await page.locator('#homeVisits dd').allTextContents(), ['12','85','321']);
  assert.ok(await page.locator('#homeVisits').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await picture(page,'visitas-'+width);
  state.statsError = true;
  await page.getByRole('button',{name:'Actualizar cuentas'}).click();
  await page.locator('#homeVisitsNote').filter({hasText:'no disponibles'}).waitFor();
  assert.ok(await page.locator('#memberSearch').isVisible());
  assert.equal(await page.locator('#visitsToday').textContent(), '—');
  assert.deepEqual(state.errors,[]);
  console.log('PASS '+width+'px: admin totals and independent error handling');
}
module.exports = {visit,picture,adminStats};
