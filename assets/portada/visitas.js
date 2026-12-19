// Solo portadas publicadas. Los enlaces que se reenvían al editor no son visitas.
(() => {
  const allowed = ['https://divas-agency.com', 'https://www.divas-agency.com',
    'https://divasagencyeditor.v-jimenez-moroni.workers.dev'];
  if (!allowed.includes(location.origin) || window.top !== window.self ||
      !['/', '/index.html'].includes(location.pathname) ||
      !/^#?(inicio|plataformas|unirte|contacto)?$/.test(location.hash) ||
      new URLSearchParams(location.search).has('code')) return;

  const key = 'divas:portada:ultima-visita';
  const windowMs = 30 * 60 * 1000;
  function storage() {
    for (const type of ['localStorage', 'sessionStorage']) {
      try {
        const store = window[type];
        store.getItem(key);
        return store;
      } catch { /* Algunas vistas privadas bloquean el almacenamiento. */ }
    }
  }

  async function count() {
    const store = storage();
    if (!store) return;
    const now = Date.now();
    const last = Number(store.getItem(key));
    if (last > 0 && now >= last && now - last < windowMs) return;
    // Reservar la visita antes de salir de la página o de abrir otra pestaña.
    const stamp = String(now);
    store.setItem(key, stamp);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://nmwdjakqzssccceedfif.supabase.co/rest/v1/rpc/divas_home_visit', {
        method: 'POST',
        headers: {
          apikey: 'sb_publishable_ZgAjzfGBgEjj0p2Cjazzhg_FND3vIi-',
          'Content-Type': 'application/json'
        },
        body: '{}', credentials: 'omit', referrerPolicy: 'no-referrer',
        keepalive: true, signal: controller.signal
      });
      if (!response.ok) throw new Error('Visita no registrada');
    } catch {
      // Solo reintentar ante otra navegación real.
      if (store.getItem(key) === stamp) store.removeItem(key);
    } finally {
      clearTimeout(timer);
    }
  }
  function visible() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', visible);
    const task = navigator.locks ? navigator.locks.request(key, count) : count();
    task.catch(() => {}); // El contador nunca debe impedir el uso de la portada.
  }
  document.addEventListener('visibilitychange', visible);
  visible();
})();
