// Coder Fkie Portfolio interactions
(() => {
  const menuButton = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  const navLinks = [...document.querySelectorAll('.nav-link')];

  menuButton?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });

  navLinks.forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  const sections = [...document.querySelectorAll('main section[id]')];
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  const roles = ['web experiences', 'useful applications', 'software projects', 'digital solutions'];
  const roleEl = document.getElementById('typed-role');
  let roleIndex = 0, charIndex = 0, deleting = false;
  function typeRole() {
    if (!roleEl) return;
    const current = roles[roleIndex];
    roleEl.textContent = current.slice(0, charIndex);
    if (!deleting && charIndex < current.length) { charIndex++; setTimeout(typeRole, 85); }
    else if (!deleting) { deleting = true; setTimeout(typeRole, 1300); }
    else if (charIndex > 0) { charIndex--; setTimeout(typeRole, 42); }
    else { deleting = false; roleIndex = (roleIndex + 1) % roles.length; setTimeout(typeRole, 350); }
  }
  typeRole();

  document.getElementById('year').textContent = new Date().getFullYear();

  // Certificate preview modal
  const modal = document.getElementById('image-modal');
  const modalImage = document.getElementById('modal-image');
  document.querySelectorAll('.certificate-card').forEach(card => card.addEventListener('click', () => {
    modalImage.src = card.dataset.image;
    modalImage.alt = card.dataset.title;
    document.getElementById('modal-title').textContent = card.dataset.title;
    document.getElementById('modal-provider').textContent = card.dataset.provider;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }));
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.getElementById('modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });

  // EmailJS settings retained from the uploaded portfolio.
 
// EmailJS contact form configuration
const EMAILJS_PUBLIC_KEY = 'GdbjHLQIgGkSO9iDQ';
const EMAILJS_SERVICE_ID = 'service_es9akxc';
const EMAILJS_TEMPLATE_ID = 'template_roynqjh';

const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');
const submit = document.getElementById('submit-button');

if (form && status && submit) {

    if (window.emailjs) {

        emailjs.init({
            publicKey: EMAILJS_PUBLIC_KEY
        });

        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            submit.disabled = true;
            submit.textContent = 'Sending...';
            status.textContent = 'Sending your message. Please wait.';
            status.style.color = '';

            try {
                const response = await emailjs.sendForm(
                    EMAILJS_SERVICE_ID,
                    EMAILJS_TEMPLATE_ID,
                    form
                );

                console.log('EmailJS success:', response);

                status.textContent =
                    'Message sent successfully! Thank you for contacting me.';

                status.style.color = '#00f5d4';

                form.reset();

            } catch (error) {

                console.error('EmailJS sending error:', error);

                status.textContent =
                    'Message could not be sent. ' +
                    (error.text || error.message || 'Please try again.');

                status.style.color = '#ff8abf';

            } finally {

                submit.disabled = false;
                submit.innerHTML = 'Send message <span>↗</span>';
            }
        });

    } else {

        status.textContent =
            'Email service failed to load. Please refresh the page.';

        console.error('EmailJS library is not loaded.');
    }
}


  // Lightweight animated particle field. No external 3D library required.
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas?.getContext('2d');
  if (canvas && ctx) {
    let width = 0, height = 0, particles = [];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = width * dpr; canvas.height = height * dpr;
      canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(75, Math.floor(width / 17));
      particles = Array.from({length: count}, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
        r: Math.random() * 1.5 + .5
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0,245,212,.55)'; ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
          if (d < 115) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(168,85,247,${(1 - d / 115) * .12})`; ctx.lineWidth = 1; ctx.stroke();
          }
        }
      });
      if (!reducedMotion) requestAnimationFrame(draw);
    }
    resize(); draw();
    window.addEventListener('resize', resize);
  }
})();
