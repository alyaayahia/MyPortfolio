(() => {
  'use strict';

  // ── DOM references ──────────────────────────────────────────────
  const navbar       = document.getElementById('navbar');
  const navLinks     = document.getElementById('navLinks');
  const hamburger    = document.getElementById('hamburgerBtn');
  const mobileOverlay= document.getElementById('mobileOverlay');
  const backToTop    = document.getElementById('backToTopBtn');
  const yearSpan     = document.getElementById('currentYear');
  const themeToggle  = document.getElementById('themeToggle');
  const waveOverlay  = document.getElementById('waveOverlay');
  const contactForm  = document.getElementById('contactForm');
  const feedback     = document.getElementById('formFeedback');
  const copyEmailBtns = document.querySelectorAll('.copy-email-btn, #copyEmailBtn');
  const canvas       = document.getElementById('particle-canvas');
  const ctx          = canvas ? canvas.getContext('2d') : null;

  // Set year
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // ── Particle Constellation ──────────────────────────────────────
  if (ctx) {
    let particles = [];
    const COUNT = 55;
    const DIST  = 110;
    const DISTSQ = DIST * DIST;
    let dotColor  = '#a78bfa';
    let lineColor = '#06b6d4';

    const updateColors = () => {
      const s = getComputedStyle(document.documentElement);
      dotColor  = s.getPropertyValue('--clr-accent-purple-glow').trim() || '#a78bfa';
      lineColor = s.getPropertyValue('--clr-accent-cyan').trim()        || '#06b6d4';
    };

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const init = () => {
      particles = Array.from({ length: COUNT }, () => ({
        x:  Math.random() * canvas.width,
        y:  Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r:  1.5 + Math.random() * 2,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Move & bounce
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      }

      // Lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dSq = dx * dx + dy * dy;
          if (dSq < DISTSQ) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = lineColor;
            ctx.lineWidth   = 0.4;
            ctx.globalAlpha = 1 - Math.sqrt(dSq) / DIST;
            ctx.stroke();
          }
        }
      }

      // Dots
      ctx.globalAlpha = 0.75;
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(draw);
    };

    window.addEventListener('resize', () => { resize(); init(); }, { passive: true });
    resize();
    init();
    updateColors();
    draw();

    // Expose for theme toggle
    window._particleUpdateColors = updateColors;
  }

  // ── Wave Theme Toggle ──────────────────────────────────────────
  const waveSwitch = (theme) => {
    const rect = themeToggle.getBoundingClientRect();
    const cx = Math.round(rect.left + rect.width / 2);
    const cy = Math.round(rect.top  + rect.height / 2);

    waveOverlay.style.backgroundColor = theme === 'light' ? '#f5f7fc' : '#0b1120';
    waveOverlay.style.transition = 'none';
    waveOverlay.style.clipPath = `circle(0px at ${cx}px ${cy}px)`;

    // Force reflow
    waveOverlay.getBoundingClientRect();

    waveOverlay.style.transition = 'clip-path 0.75s ease-out';
    waveOverlay.style.clipPath = `circle(150% at ${cx}px ${cy}px)`;

    waveOverlay.addEventListener('transitionend', function handler() {
      waveOverlay.removeEventListener('transitionend', handler);
      document.body.classList.toggle('light-mode', theme === 'light');
      window._particleUpdateColors?.();
      waveOverlay.style.transition = 'none';
      waveOverlay.style.clipPath = 'circle(0px at 0 0)';
    }, { once: true });
  };

  themeToggle?.addEventListener('click', () => {
    const going = document.body.classList.contains('light-mode') ? 'dark' : 'light';
    waveSwitch(going);
  });

  // ── Scroll: nav state & active link ───────────────────────────
  const sections = Array.from(document.querySelectorAll('section[id]'));

  const getCurrentSection = (items, scrollPosition) => {
    for (let i = items.length - 1; i >= 0; i--) {
      if (items[i].offsetTop <= scrollPosition) return items[i];
    }
    return null;
  };

  const updateScroll = () => {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle('nav--scrolled', y > 10);
    if (backToTop) backToTop.classList.toggle('back-to-top--visible', y > 500);

    const offset = navbar.offsetHeight + 40;
    const current = getCurrentSection(sections, y + offset);
    document.querySelectorAll('.nav__links a[data-section]').forEach(a => {
      a.classList.toggle('nav--active', current && a.dataset.section === current.id);
    });
  };

  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // ── Mobile nav ─────────────────────────────────────────────────
  const openNav = () => {
    navLinks.classList.add('nav--open');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeNav = () => {
    navLinks.classList.remove('nav--open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileOverlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  hamburger?.addEventListener('click', () => 
    navLinks.classList.contains('nav--open') ? closeNav() : openNav()
  );

  mobileOverlay?.addEventListener('click', closeNav);

  document.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', closeNav));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('nav--open')) closeNav();
  });

  // ── Back to top ────────────────────────────────────────────────
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ── Scroll Reveal ──────────────────────────────────────────────
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ── Contact Form ───────────────────────────────────────────────
  const showFeedback = (msg, ok) => {
    feedback.textContent = msg;
    feedback.style.color = ok ? '#34d399' : '#f87171';
    if (ok) setTimeout(() => { feedback.textContent = ''; }, 4500);
  };

  const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const copyText = async (text) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    const copied = document.execCommand('copy');
    temp.remove();
    if (!copied) throw new Error('Copy failed');
  };

  copyEmailBtns.forEach((button) => {
    button.addEventListener('click', async () => {
      const email = button.dataset.email;
      try {
        await copyText(email);
        showFeedback('Email copied to clipboard.', true);
      } catch {
        showFeedback(`Copy this email: ${email}`, false);
      }
    });
  });

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name    = contactForm.name.value.trim();
    const email   = contactForm.email.value.trim();
    const message = contactForm.message.value.trim();

    if (!name || !email || !message) {
      showFeedback('❌ Please fill in all fields.', false);
      return;
    }
    if (!isValidEmail(email)) {
      showFeedback('❌ Please enter a valid email address.', false);
      return;
    }

    showFeedback('Sending message...', true);

    fetch(contactForm.action, {
      method: 'POST',
      body: new FormData(contactForm),
      headers: {
        'Accept': 'application/json'
      }
    }).then(response => {
      if (response.ok) {
        showFeedback('✅ Thanks! Your message has been sent.', true);
        contactForm.reset();
      } else {
        showFeedback('❌ Oops! There was a problem submitting your form.', false);
      }
    }).catch(() => {
      showFeedback('❌ Network error. Please try again.', false);
    });
  });

  // ── Vue.js Projects ────────────────────────────────────────────
  const { createApp } = Vue;

  const initProjects = () => {
    const projects = typeof projectsData !== 'undefined' && Array.isArray(projectsData)
      ? projectsData
      : [];

    const app = createApp({
      data: () => ({ projects }),
      mounted() {
        // ننتظر حتى ينتهي Vue من تحديث الـ DOM تماماً
        this.$nextTick(() => {
          document.querySelectorAll('#projects-app .reveal').forEach(el => revealObserver.observe(el));
        });
      }
    });
    app.mount('#projects-app');
  };

  initProjects();

})();
