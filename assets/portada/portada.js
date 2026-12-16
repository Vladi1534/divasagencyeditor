(() => {
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('.toggle');
  const mobile = matchMedia('(max-width:760px)');
  const links = Array.from(menu.querySelectorAll('a'));
  const header = document.querySelector('header');
  const destinations = links.map(link => document.querySelector(link.hash));
  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    toggle.hidden = !mobile.matches;
  }
  function markSection() {
    let index = 0;
    destinations.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= 48) index = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) index = links.length - 1;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  toggle.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    setMenu(open);
    if (open) links[0].focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  mobile.addEventListener('change', () => setMenu(false));
  addEventListener('scroll', markSection, {passive:true});
  addEventListener('pageshow', () => { setMenu(false); markSection(); });
  setMenu(false);
  header.classList.add('enhanced');
})();
