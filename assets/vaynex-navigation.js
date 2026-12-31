(() => {
  const nav = document.getElementById('navlinks');
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')].filter(a => a.getAttribute('href') !== '#contact');
  const sections = [...links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean), document.querySelector('#enquiry')].filter(Boolean);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setActive(id) {
    links.forEach(link => {
      const active = link.getAttribute('href') === '#' + id;
      link.classList.toggle('nav-active', active);
      if (active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  links.forEach(link => link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    setActive(target.id);
    target.classList.remove('nav-arrival');
    void target.offsetWidth;
    target.classList.add('nav-arrival');
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + target.id);
    nav.classList.remove('open');
    const menu = document.getElementById('menu');
    if (menu) { menu.classList.remove('is-open'); menu.setAttribute('aria-expanded','false'); }
    window.setTimeout(() => target.classList.remove('nav-arrival'), 1100);
  }));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('section-away', !entry.isIntersecting));
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio-a.intersectionRatio)[0];
      if (visible) { if (links.some(link => link.getAttribute('href') === '#' + visible.target.id)) setActive(visible.target.id); else setActive(''); }
    }, { rootMargin: '-8% 0px -8% 0px', threshold: [0,.08,.2,.4] });
    sections.forEach(section => observer.observe(section));
  }
})();
