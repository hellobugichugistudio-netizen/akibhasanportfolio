(() => {
  const body = document.body;
  const theme = document.querySelector('.theme');
  const meta = document.getElementById('theme-color');
  const menu = document.querySelector('.menu');
  const nav = document.getElementById('nav');
  const themeKey = 'akib-portfolio-theme';

  const setTheme = (mode) => {
    const dark = mode === 'dark';
    body.classList.toggle('dark', dark);
    theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    theme.textContent = dark ? '☀' : '◐';
    meta.setAttribute('content', dark ? '#141111' : '#f6f3ee');
  };

  let savedTheme;
  try { savedTheme = localStorage.getItem(themeKey); } catch {}
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  theme.addEventListener('click', () => {
    const next = body.classList.contains('dark') ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem(themeKey, next); } catch {}
  });

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.textContent = open ? '×' : '☰';
  };

  menu.addEventListener('click', (event) => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open && event.detail === 0) nav.querySelector('a')?.focus();
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !nav.classList.contains('open')) return;
    setMenu(false);
    menu.focus();
  });

  document.getElementById('year').textContent = new Date().getFullYear();
  body.classList.add('interactive');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    body.classList.add('reveal-ready');
  }
})();

(() => {
  const header = document.querySelector('.header');
  const progress = document.querySelector('.reading-progress span');
  const navSections = [...header.querySelectorAll('nav a[href^="#"]')].map((link) => ({
    link, section: document.getElementById(link.hash.slice(1)),
  })).filter(({ section }) => section);

  let framePending = false;
  let activeLink;
  const updateReadingPosition = () => {
    framePending = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
    progress.style.transform = `scaleX(${ratio})`;
    header.classList.toggle('is-scrolled', window.scrollY > 12);

    const marker = Math.max(header.offsetHeight, window.innerHeight * 0.33);
    const nextLink = (ratio === 1 ? navSections.at(-1) : navSections.findLast(({ section }) => (
      section.getBoundingClientRect().top <= marker
    )))?.link;
    if (activeLink === nextLink) return;
    activeLink?.removeAttribute('aria-current');
    nextLink?.setAttribute('aria-current', 'location');
    activeLink = nextLink;
  };
  const scheduleReadingUpdate = () => {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(updateReadingPosition);
  };
  window.addEventListener('scroll', scheduleReadingUpdate, { passive: true });
  window.addEventListener('resize', scheduleReadingUpdate);
  window.addEventListener('load', scheduleReadingUpdate);
  updateReadingPosition();

  const controls = document.querySelector('.gallery-controls');
  const filters = [...controls.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.field-card[data-category]')];
  const galleryStatus = document.querySelector('.fieldwork .gallery-status');
  let visibleCards = cards;

  filters.forEach((button) => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    for (const card of cards) {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
    }
    visibleCards = cards.filter((card) => !card.hidden);
    galleryStatus.textContent = `Showing ${visibleCards.length} of ${cards.length} photographs.`;
    scheduleReadingUpdate();
  }));
  controls.hidden = false;

  const dialog = document.querySelector('.image-lightbox');
  if (typeof dialog.showModal !== 'function') return;

  const image = dialog.querySelector('.lightbox-image');
  const caption = dialog.querySelector('.lightbox-caption');
  const count = dialog.querySelector('.lightbox-count');
  const status = dialog.querySelector('.lightbox-status');
  const closeButton = dialog.querySelector('.lightbox-close');
  let index = 0;
  let opener;

  const showImage = (next) => {
    index = (next + visibleCards.length) % visibleCards.length;
    const card = visibleCards[index];
    const title = card.querySelector('h3').textContent.trim();
    image.src = card.href;
    image.alt = card.querySelector('img').alt;
    caption.textContent = title;
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(visibleCards.length).padStart(2, '0')}`;
    status.textContent = `${title}. Photograph ${index + 1} of ${visibleCards.length}.`;
  };

  cards.forEach((card) => card.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const selected = visibleCards.indexOf(card);
    if (selected < 0) return;
    event.preventDefault();
    opener = card;
    showImage(selected);
    dialog.showModal();
    document.body.classList.add('lightbox-open');
  }));
  closeButton.addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox-prev').addEventListener('click', () => showImage(index - 1));
  dialog.querySelector('.lightbox-next').addEventListener('click', () => showImage(index + 1));
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog || event.detail === 0) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('lightbox-open');
    opener?.focus({ preventScroll: true });
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showImage(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
})();
