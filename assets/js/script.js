// Coder Fkie Portfolio | Upgraded Core Interactions
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  /* --- Mobile Navigation --- */
  const menuButton = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  const navLinks = [...document.querySelectorAll('.nav-link')];

  menuButton?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton?.setAttribute('aria-expanded', 'false');
    });
  });

  /* --- Scroll Progress & Header Elevation --- */
  const progressEl = document.getElementById('scroll-progress');
  const headerEl = document.getElementById('site-header');
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progressEl && maxScroll > 0) {
      progressEl.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100)}%`;
    }
    headerEl?.classList.toggle('scrolled', scrollTop > 24);
    scrollTicking = false;
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  /* --- Active Section Spy --- */
  const sections = [...document.querySelectorAll('main section[id]')];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('active', isMatch);
          if (isMatch) link.setAttribute('aria-current', 'page');
          else link.removeAttribute('aria-current');
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });

  sections.forEach((section) => sectionObserver.observe(section));

  /* --- Scroll Reveal --- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* --- Typing Role Effect --- */
  const roles = ['web experiences', 'useful applications', 'software projects', 'digital solutions'];
  const roleEl = document.getElementById('typed-role');
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeRole() {
    if (!roleEl) return;
    if (reducedMotion) {
      roleEl.textContent = roles[0];
      return;
    }
    const current = roles[roleIndex];
    roleEl.textContent = current.slice(0, charIndex);

    if (!deleting && charIndex < current.length) {
      charIndex++;
      setTimeout(typeRole, 80);
    } else if (!deleting) {
      deleting = true;
      setTimeout(typeRole, 1300);
    } else if (charIndex > 0) {
      charIndex--;
      setTimeout(typeRole, 40);
    } else {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      setTimeout(typeRole, 320);
    }
  }
  typeRole();

  /* --- Project Category Filters --- */
  const filterButtons = [...document.querySelectorAll('.filter-pill')];
  const projectCards = [...document.querySelectorAll('.project-card')];

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      projectCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !matches);
        if (matches) card.classList.add('visible');
      });
    });
  });

  /* --- Spotlight Glow & Subtle 3D Tilt (Desktop Only) --- */
  if (!isTouchDevice && !reducedMotion) {
    document.querySelectorAll('.glass-card, .project-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);

        if (card.classList.contains('project-card')) {
          const rx = ((y / rect.height) - 0.5) * -5;
          const ry = ((x / rect.width) - 0.5) * 5;
          card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        if (card.classList.contains('project-card')) {
          card.style.transform = '';
        }
      });
    });
  }

  /* --- Footer Year --- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* --- Upgraded Certificate Lightbox (Prev/Next + Keyboard) --- */
  const certCards = [...document.querySelectorAll('.certificate-card')];
  const modal = document.getElementById('image-modal');
  const modalImage = document.getElementById('modal-image');
  const modalTitle = document.getElementById('modal-title');
  const modalProvider = document.getElementById('modal-provider');
  const modalCounter = document.getElementById('modal-counter');
  const modalClose = document.getElementById('modal-close');
  const modalPrev = document.getElementById('modal-prev');
  const modalNext = document.getElementById('modal-next');

  let activeCertIndex = -1;
  let lastTrigger = null;

  function renderModal(index) {
    if (!certCards.length) return;
    activeCertIndex = (index + certCards.length) % certCards.length;
    const card = certCards[activeCertIndex];
    modalImage.src = card.dataset.image;
    modalImage.alt = card.dataset.title;
    modalTitle.textContent = card.dataset.title;
    modalProvider.textContent = card.dataset.provider;
    if (modalCounter) {
      modalCounter.textContent = `${activeCertIndex + 1} / ${certCards.length}`;
    }
  }

  function openModal(index, trigger) {
    lastTrigger = trigger;
    renderModal(index);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  }

  function closeModal() {
    if (!modal?.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    lastTrigger?.focus();
  }

  certCards.forEach((card, index) => {
    card.addEventListener('click', () => openModal(index, card));
  });

  modalClose?.addEventListener('click', closeModal);
  modalPrev?.addEventListener('click', () => renderModal(activeCertIndex - 1));
  modalNext?.addEventListener('click', () => renderModal(activeCertIndex + 1));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal?.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') renderModal(activeCertIndex - 1);
    if (e.key === 'ArrowRight') renderModal(activeCertIndex + 1);
  });

  /* --- EmailJS Contact Form --- */
  const EMAILJS_PUBLIC_KEY = 'GdbjHLQIgGkSO9iDQ';
  const EMAILJS_SERVICE_ID = 'service_es9akxc';
  const EMAILJS_TEMPLATE_ID = 'template_roynqjh';

  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const submit = document.getElementById('submit-button');

  if (form && status && submit) {
    if (window.emailjs) {
      emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const nameVal = form.from_name.value.trim();
        const emailVal = form.reply_to.value.trim();
        const msgVal = form.message.value.trim();

        if (!nameVal || !emailVal || !msgVal || !form.checkValidity()) {
          status.textContent = 'Please fill out all fields with a valid email address.';
          status.style.color = '#ff8abf';
          return;
        }

        submit.disabled = true;
        submit.textContent = 'Sending...';
        status.textContent = 'Sending your message. Please wait...';
        status.style.color = '';

        try {
          await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form);
          status.textContent = 'Message sent successfully! Thank you for contacting me.';
          status.style.color = '#00f5d4';
          form.reset();
        } catch (error) {
          console.error('EmailJS sending error:', error);
          status.textContent = 'Message could not be sent. ' + (error.text || error.message || 'Please try again.');
          status.style.color = '#ff8abf';
        } finally {
          submit.disabled = false;
          submit.innerHTML = 'Send message <span>↗</span>';
        }
      });
    } else {
      status.textContent = 'Email service failed to load. Please refresh the page or message me on Telegram.';
    }
  }

  /* --- Lightweight Particle Field (Pauses on Hidden Tab) --- */
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas?.getContext('2d');
  if (canvas && ctx) {
    let width = 0;
    let height = 0;
    let particles = [];
    let resizeTimer;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(65, Math.floor(width / 20));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.5 + 0.5,
      }));
    }

    function draw() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 245, 212, 0.5)';
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < 110) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - d / 110) * 0.12})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
      }
      if (!reducedMotion) requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    }, { passive: true });
  }
})();
