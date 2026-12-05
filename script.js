(() => {
  const body = document.body;
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  const progress = document.querySelector('.reading-progress span');
  const year = document.getElementById('year');
  year.textContent = new Date().getFullYear();

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.textContent = open ? '×' : '☰';
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    body.classList.add('reveal-ready');
  }

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) })).filter(x => x.section);
  let scheduled = false;
  const updateScroll = () => {
    scheduled = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
    progress.style.transform = `scaleX(${ratio})`;
    const marker = Math.max(90, window.innerHeight * 0.3);
    const active = sections.filter(({section}) => section.getBoundingClientRect().top <= marker).at(-1);
    links.forEach(link => link.removeAttribute('aria-current'));
    active?.link.setAttribute('aria-current', 'location');
  };
  const requestUpdate = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateScroll);
  };
  window.addEventListener('scroll', requestUpdate, {passive:true});
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);
  updateScroll();
})();