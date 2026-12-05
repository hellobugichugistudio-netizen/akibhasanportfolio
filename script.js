(() => {
  const body = document.body;
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  const progress = document.querySelector('.reading-progress span');
  const year = document.getElementById('year');
  const themeToggle = document.querySelector('.theme-toggle');
  const filterButtons = [...document.querySelectorAll('.filter-button')];
  const workCards = [...document.querySelectorAll('.work-card[data-category]')];
  year.textContent = new Date().getFullYear();

  // Theme preference: persist when browser storage is available.
  const savedTheme = (() => { try { return localStorage.getItem('akib-portfolio-theme'); } catch (_) { return null; } })();
  const systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const applyTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
      themeToggle.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    }
  };
  applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (systemDark ? 'dark' : 'light'));
  themeToggle?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('akib-portfolio-theme', next); } catch (_) {}
  });

  // Filter the selected-work gallery without removing its content from the page.
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      workCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(/\\s+/);
        card.hidden = filter !== 'all' && !categories.includes(filter);
      });
    });
  });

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