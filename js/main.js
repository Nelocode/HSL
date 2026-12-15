/**
 * HOGAR San Lucas (HSL) - Master Logic
 * - Menú responsive adaptable y accesible
 * - Herramienta de accesibilidad rápida (A- / A / A+)
 * - Scroll Reveal con IntersectionObserver
 * - Parallax sutil en Hero
 * - Filtros interactivos de instalaciones
 * - Formularios de agendamiento rápido con notificaciones toast
 */

document.addEventListener('DOMContentLoaded', () => {
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. MOBILE MENU TOGGLE CON BLOQUEO DE SCROLL
  // =========================================================================
  const mobileToggleBtn = document.getElementById('mobileToggleBtn');
  const navLinks = document.getElementById('navLinks');

  if (mobileToggleBtn && navLinks) {
    mobileToggleBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('active');
      mobileToggleBtn.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        mobileToggleBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // =========================================================================
  // 2. HERRAMIENTA DE ACCESIBILIDAD RÁPIDA (A- / A / A+)
  // =========================================================================
  const a11yDec = document.getElementById('a11yDec');
  const a11yReset = document.getElementById('a11yReset');
  const a11yInc = document.getElementById('a11yInc');
  const a11yButtons = [a11yDec, a11yReset, a11yInc];

  const setFontSize = (size) => {
    document.documentElement.setAttribute('data-font-size', size);
    localStorage.setItem('hsl-font-size', size);
    a11yButtons.forEach(btn => {
      if (!btn) return;
      btn.classList.remove('active');
      if (
        (size === 'small' && btn === a11yDec) ||
        (size === 'normal' && btn === a11yReset) ||
        ((size === 'large' || size === 'larger') && btn === a11yInc)
      ) {
        btn.classList.add('active');
      }
    });
  };

  const savedSize = localStorage.getItem('hsl-font-size') || 'normal';
  setFontSize(savedSize);

  if (a11yDec) a11yDec.addEventListener('click', () => setFontSize('small'));
  if (a11yReset) a11yReset.addEventListener('click', () => setFontSize('normal'));
  if (a11yInc) {
    a11yInc.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-font-size');
      setFontSize(current === 'large' ? 'larger' : 'large');
    });
  }

  // =========================================================================
  // 3. SCROLL REVEAL CON INTERSECTION OBSERVER
  // =========================================================================
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (revealElements.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }

  // =========================================================================
  // 4. PARALLAX SUTIL HERO & CONTENEDOR
  // =========================================================================
  const heroSection = document.querySelector('.hero-clean-section');
  const parallaxNodes = document.querySelectorAll('[data-parallax-depth]');
  const scrollParallaxNodes = document.querySelectorAll('[data-scroll-parallax]');

  if (heroSection && parallaxNodes.length > 0 && !isReducedMotion) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const relX = (e.clientX - rect.left) - rect.width / 2;
      const relY = (e.clientY - rect.top) - rect.height / 2;

      parallaxNodes.forEach(node => {
        const depth = parseFloat(node.dataset.parallaxDepth) || 0.02;
        const baseTransform = node.dataset.baseTransform || '';
        const moveX = relX * depth;
        const moveY = relY * depth;
        node.style.transform = `${baseTransform} translate3d(${moveX}px, ${moveY}px, 0)`;
      });
    });

    heroSection.addEventListener('mouseleave', () => {
      parallaxNodes.forEach(node => {
        const baseTransform = node.dataset.baseTransform || '';
        node.style.transform = baseTransform;
      });
    });
  }

  if (scrollParallaxNodes.length > 0 && !isReducedMotion) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      scrollParallaxNodes.forEach(node => {
        const speed = parseFloat(node.dataset.scrollParallax) || 0.05;
        node.style.transform = `translate3d(0, ${scrolled * speed}px, 0)`;
      });
    }, { passive: true });
  }

  // =========================================================================
  // 5. FILTROS INTERACTIVOS DE INSTALACIONES
  // =========================================================================
  const filterBtns = document.querySelectorAll('.filter-pill-btn');
  const facilityCards = document.querySelectorAll('.facility-card-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      facilityCards.forEach(card => {
        const cat = card.dataset.category;
        if (filter === 'all' || cat === filter) {
          card.style.display = 'flex';
          setTimeout(() => { card.style.opacity = '1'; }, 50);
        } else {
          card.style.opacity = '0';
          setTimeout(() => { card.style.display = 'none'; }, 250);
        }
      });
    });
  });

  // =========================================================================
  // 6. TOAST NOTIFICATIONS & FORMULARIOS DE AGENDAMIENTO RÁPIDO
  // =========================================================================
  const showToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'toast-alert';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('visible'), 50);
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  };

  const bookingMainForm = document.getElementById('bookingMainForm');
  if (bookingMainForm) {
    bookingMainForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inputName')?.value || 'Amigo/a';
      showToast(`¡Gracias ${name}! Nos comunicaremos de inmediato para agendar tu visita.`);
      bookingMainForm.reset();
    });
  }

  const heroFastForm = document.getElementById('heroFastForm');
  if (heroFastForm) {
    heroFastForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const phone = document.getElementById('heroPhoneInput')?.value || '';
      showToast(`¡Recibido! Nos pondremos en contacto al número ingresado (${phone}).`);
      heroFastForm.reset();
    });
  }
});
