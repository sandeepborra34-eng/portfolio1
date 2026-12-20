(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  $('#year').textContent = new Date().getFullYear();

  // Theme toggle (Dark / Light mode with persistence)
  const themeToggle = $('#themeToggle');
  const themeIcon = $('.theme-icon', themeToggle);
  const themeLabel = $('.theme-label', themeToggle);
  const themeMeta = $('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    const isLight = theme === 'light';
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    themeIcon.textContent = isLight ? '☾' : '☀';
    themeLabel.textContent = isLight ? 'DARK' : 'LIGHT';
    if (themeMeta) themeMeta.setAttribute('content', isLight ? '#e8e0ff' : '#09090f');
  };

  const savedTheme = localStorage.getItem('sandeepTheme') || 'dark';
  applyTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    applyTheme(next);
    localStorage.setItem('sandeepTheme', next);
  });

  // Mobile navigation
  const menuToggle = $('#menuToggle');
  const navMenu = $('#navMenu');
  menuToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('#navMenu a').forEach(link => link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // Scroll progress
  const progress = $('#scrollProgress');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Reveal sections only when they enter the viewport
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  // Rotating role label (kept subtle and disabled for reduced-motion users)
  const roleText = $('#roleText');
  const roles = ['ASPIRING SOFTWARE DEVELOPER', 'WEB DEVELOPMENT ENTHUSIAST', 'LIFELONG LEARNER'];
  let roleIndex = 0;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      roleText.textContent = roles[roleIndex];
    }, 2800);
  }

  // Pointer tilt on desktop; disabled for touch and reduced motion
  const canTilt = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canTilt) {
    $$('.tilt-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.transform = `perspective(900px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg) translateY(-3px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  // Project details modal with keyboard and focus handling
  const modal = $('#projectModal');
  const projectCard = $('[data-project="portfolio"]');
  const closeButton = $('#modalClose');
  let previousFocus = null;
  const openModal = () => {
    previousFocus = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeButton.focus();
  };
  const closeModal = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (previousFocus) previousFocus.focus();
  };
  projectCard.addEventListener('click', openModal);
  projectCard.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openModal(); }
  });
  $('#projectDetails').addEventListener('click', event => { event.stopPropagation(); openModal(); });
  closeButton.addEventListener('click', closeModal);
  $('[data-close]').addEventListener('click', closeModal);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal.classList.contains('open')) closeModal();
    if (event.key === 'Tab' && modal.classList.contains('open')) {
      const focusable = $$('button, [href], [tabindex]:not([tabindex="-1"])', modal).filter(el => !el.disabled);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  // Small welcome signal; no canvas or perpetual animation loop
  const toast = $('#toast');
  if (!sessionStorage.getItem('sandeepWelcomeShown')) {
    setTimeout(() => {
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 1900);
    }, 650);
    sessionStorage.setItem('sandeepWelcomeShown', '1');
  }
})();