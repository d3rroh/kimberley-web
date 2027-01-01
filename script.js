/* =====================================================
   KIMBERLEY MUBIRU PORTFOLIO – SCRIPT.JS
   Canvas animations, scroll effects, interactivity
   ===================================================== */

'use strict';

// ---- Utility ----
const qs = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => ctx.querySelectorAll(s);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===================== SCROLL PROGRESS BAR =====================
const progressBar = qs('#progress-bar');
function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = `${docHeight > 0 ? (scrollTop / docHeight) * 100 : 0}%`;
}

// ===================== NAVBAR =====================
const navbar = qs('#navbar');
const navLinks = qsa('.nav-link');
const hamburger = qs('#hamburger');
const mobileMenu = qs('#mobile-menu');

// Active nav link on scroll
const navSections = ['about', 'experience', 'skills', 'philosophy', 'education', 'contact']
  .map(id => qs(`#${id}`))
  .filter(Boolean);
let activeSection = null;
function updateActiveNav() {
  let current = '';
  navSections.forEach(el => {
    if (el.getBoundingClientRect().top <= 100) current = el.id;
  });
  if (current === activeSection) return;
  activeSection = current;
  navLinks.forEach(link => {
    const active = link.dataset.section === current;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
  moveIndicator();
}

// Slide the highlight to the active link
const navList = qs('.nav-links');
function moveIndicator() {
  const active = qs('.nav-link.active', navList);
  navList.style.setProperty('--on', active ? 1 : 0);
  if (!active) return;
  navList.style.setProperty('--x', `${active.offsetLeft}px`);
  navList.style.setProperty('--w', `${active.offsetWidth}px`);
}
window.addEventListener('resize', moveIndicator, { passive: true });
document.fonts.ready.then(moveIndicator);

// ===================== SCROLL-BASED PARALLAX (subtle) =====================
const heroContent = qs('.hero-content');
function updateParallax(y) {
  // Only when the hero fits one screen: on phones the roadmap sits below the text
  if (!heroContent || prefersReducedMotion || y > 800 || window.innerWidth <= 1180) return;
  heroContent.style.transform = `translateY(${y * 0.15}px)`;
  heroContent.style.opacity = Math.max(0, 1 - y / 600);
}

// ===================== TIMELINE: line fills as the reader moves down =====================
const timeline = qs('.timeline');
function updateTimeline() {
  const { top, height } = timeline.getBoundingClientRect();
  const read = (window.innerHeight * 0.6 - top) / height;
  timeline.style.setProperty('--read', Math.min(1, Math.max(0, read)).toFixed(3));
}

// Single scroll listener, batched to one update per animation frame
let scrollTicking = false;
function onScrollFrame() {
  const y = window.scrollY;
  updateProgress();
  navbar.classList.toggle('scrolled', y > 30);
  updateActiveNav();
  updateParallax(y);
  updateTimeline();
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(onScrollFrame);
}, { passive: true });

// Hover glow: glides between links for the mouse and for keyboard focus
const navHover = qs('.nav-hover');
function showHover(link) {
  if (!link) return;
  const wasHidden = navList.style.getPropertyValue('--hon') !== '1';
  navHover.classList.toggle('jump', wasHidden);
  navList.style.setProperty('--hx', `${link.offsetLeft}px`);
  navList.style.setProperty('--hw', `${link.offsetWidth}px`);
  navList.style.setProperty('--hs', 1);
  navList.style.setProperty('--hon', 1);
}
function hideHover() { navList.style.setProperty('--hon', 0); }
navList.addEventListener('pointerover', e => {
  if (e.pointerType === 'mouse') showHover(e.target.closest('.nav-link'));
});
navList.addEventListener('pointerleave', hideHover);
navList.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) showHover(e.target); });
navList.addEventListener('focusout', hideHover);

// Light that follows the pointer along the bar
const navBar = qs('.nav-container');
navBar.addEventListener('pointermove', e => {
  const r = navBar.getBoundingClientRect();
  navBar.style.setProperty('--px', `${e.clientX - r.left}px`);
  navBar.style.setProperty('--py', `${e.clientY - r.top}px`);
}, { passive: true });

// Mobile menu
function setMenu(open) {
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
  mobileMenu.classList.toggle('open', open);
  navbar.classList.toggle('menu-open', open);
}
hamburger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
mobileMenu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('click', e => { if (!navbar.contains(e.target)) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !mobileMenu.classList.contains('open')) return;
  setMenu(false);
  hamburger.focus();
});

// ===================== SMOOTH SCROLL =====================
qsa('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = qs(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  });
});

// ===================== TYPING ANIMATION =====================
const phrases = [
  'banking technology projects.',
  'UAT and go-live plans.',
  'schedules and risk registers.',
];
let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;

const typingEl = qs('#typing-text');

function typeLoop() {
  if (!typingEl) return;
  if (prefersReducedMotion) {
    typingEl.textContent = phrases[0];
    return;
  }
  const phrase = phrases[phraseIndex];
  if (!isDeleting) {
    typingEl.textContent = phrase.slice(0, charIndex + 1);
    charIndex++;
    if (charIndex === phrase.length) {
      isDeleting = true;
      setTimeout(typeLoop, 2200);
      return;
    }
  } else {
    typingEl.textContent = phrase.slice(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
    }
  }
  setTimeout(typeLoop, isDeleting ? 50 : 85);
}
typeLoop();

// ===================== NETWORK CANVAS =====================
// Network-nodes animation, one fixed canvas behind the whole page.

// One shared pointer position for every canvas
const netMouse = { x: -9999, y: -9999 };
window.addEventListener('mousemove', e => {
  netMouse.x = e.clientX;
  netMouse.y = e.clientY;
}, { passive: true });

// Pre-rendered glow sprites (one per hue) instead of a new gradient per node per frame
const glowSprites = {};
function getGlowSprite(hue) {
  if (glowSprites[hue]) return glowSprites[hue];
  const size = 32;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, `hsla(${hue}, 90%, 70%, 0.15)`);
  grad.addColorStop(1, 'transparent');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return (glowSprites[hue] = c);
}

function debounce(fn, ms) {
  let t;
  return () => { clearTimeout(t); t = setTimeout(fn, ms); };
}

function initNetworkCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  let W, H, nodes = [];
  let visible = false;
  let rafId = null;

  const NODE_COUNT = window.innerWidth < 768 ? 30 : 60;
  const MAX_DIST = 130;
  const MAX_DIST_SQ = MAX_DIST * MAX_DIST;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createNodes() {
    nodes = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 1,
        hue: Math.random() > 0.5 ? 195 : 220, // cyan or blue
        alpha: Math.random() * 0.5 + 0.3,
      });
    }
  }

  resize();
  createNodes();
  // Recreate nodes when the width changes. Phones fire resize whenever the
  // address bar hides, which must not restart the animation.
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', debounce(() => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    resize();
    createNodes();
    if (!rafId) draw();
  }, 150), { passive: true });

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Mouse repulsion (mouse is viewport-based, canvas is section-based offset)
    const canvasRect = canvas.getBoundingClientRect();
    const mx = netMouse.x - canvasRect.left;
    const my = netMouse.y - canvasRect.top;

    // Update positions
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;

      const dx = n.x - mx;
      const dy = n.y - my;
      const distSq = dx * dx + dy * dy;
      if (distSq < 6400 && distSq > 0) {
        const dist = Math.sqrt(distSq);
        const f = (80 - dist) / 80 * 0.4;
        n.vx += (dx / dist) * f;
        n.vy += (dy / dist) * f;
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 2) { n.vx /= speed; n.vy /= speed; }
      }
    }

    // Draw connections
    ctx.lineWidth = 0.6;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < MAX_DIST_SQ) {
          const alpha = (1 - Math.sqrt(distSq) / MAX_DIST) * 0.25;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
          ctx.stroke();
        }
      }
    }

    // Draw nodes
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${n.hue}, 90%, 70%, ${n.alpha})`;
      ctx.fill();

      // Glow
      const g = n.r * 3;
      ctx.drawImage(getGlowSprite(n.hue), n.x - g, n.y - g, g * 2, g * 2);
    }

    // Diagonal light beam
    const t = Date.now() * 0.0003;
    const bx = (Math.sin(t) * 0.5 + 0.5) * W;
    const beamGrad = ctx.createLinearGradient(bx - 80, 0, bx + 80, H);
    beamGrad.addColorStop(0, 'transparent');
    beamGrad.addColorStop(0.5, 'rgba(34,211,238,0.04)');
    beamGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, W, H);
  }

  // Reduced motion: render a single still frame
  if (prefersReducedMotion) {
    draw();
    return;
  }

  // Only animate while the canvas is near the viewport. The rafId guard
  // ensures there is never more than one loop running per canvas.
  // Phones draw every other frame to save battery.
  const SKIP = window.innerWidth < 768 ? 2 : 1;
  let frame = 0;
  function loop() {
    if (!visible) { rafId = null; return; }
    if (frame++ % SKIP === 0) draw();
    rafId = requestAnimationFrame(loop);
  }

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !rafId) rafId = requestAnimationFrame(loop);
  }, { rootMargin: '100px' }).observe(canvas);
}

// ===================== PAGE CANVAS (Network Nodes) =====================
(function initHeroCanvas() {
  const canvas = qs('#net-canvas');
  if (!canvas) return;
  initNetworkCanvas(canvas);
})();

// ===================== FLOATING PARTICLES (whole page) =====================
function createParticlesIn(container, count) {
  const colors = ['#22d3ee', '#3b82f6', '#a855f7', '#34d399'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = `${Math.random() * 100}%`;
    p.style.width = p.style.height = `${Math.random() * 3 + 1}px`;
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDuration = `${Math.random() * 10 + 8}s`;
    p.style.animationDelay = `${Math.random() * 8}s`;
    container.appendChild(p);
  }
}

(function createParticles() {
  if (prefersReducedMotion) return;
  const heroContainer = qs('#particles');
  if (heroContainer) createParticlesIn(heroContainer, 25);
})();

// ===================== FOOTER CANVAS (Grid) =====================
(function initFooterCanvas() {
  const canvas = qs('#footer-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    drawGrid();
  }

  function drawGrid() {
    ctx.clearRect(0, 0, W, H);
    const step = 40;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.07)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // Dot intersections
    ctx.fillStyle = 'rgba(34, 211, 238, 0.15)';
    for (let x = 0; x <= W; x += step) {
      for (let y = 0; y <= H; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  resize();
  window.addEventListener('resize', debounce(resize, 150), { passive: true });
})();

// ===================== SCROLL REVEAL =====================
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, entry.target.dataset.delay || 0);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

// Stagger sibling reveals
function setupRevealDelays() {
  const groups = [
    '.philosophy-cards .philosophy-card',
    '.edu-grid .edu-card',
    '.certs-grid .cert-card',
    '.impact-grid .impact-card',
    '.languages-grid .language-card',
    '.skills-grid .skills-category',
    '.about-highlights .highlight-item',
  ];
  groups.forEach(selector => {
    qsa(selector).forEach((el, i) => {
      el.dataset.delay = i * 100;
    });
  });
}
setupRevealDelays();

qsa('.reveal').forEach(el => revealObserver.observe(el));

// ===================== CONTACT FORM =====================
// There is no backend, so the form composes an email in the visitor's mail
// client instead of pretending to send. All values are URL-encoded.
const CONTACT_EMAIL = 'kimberleymubiru21@gmail.com';
const contactForm = qs('#contact-form');
const formSuccess = qs('#form-success');

if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!contactForm.reportValidity()) return;

    const field = name => contactForm.elements[name].value.trim().slice(0, 2000);
    const subject = field('subject');
    const body = `${field('message')}\n\n— ${field('name')} <${field('email')}>`;
    window.location.href =
      `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    formSuccess.classList.add('show');
    setTimeout(() => formSuccess.classList.remove('show'), 6000);
  });
}

// ===================== BUTTON RIPPLE EFFECT =====================
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn || prefersReducedMotion) return;
  const ripple = document.createElement('span');
  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 1.5;
  ripple.className = 'ripple';
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
});

// ===================== HOVER GLOW on CARDS =====================
qsa('.timeline-card, .edu-card, .cert-card, .impact-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mouse-x', `${x}%`);
    card.style.setProperty('--mouse-y', `${y}%`);
  });
});

// ===================== FOOTER YEAR =====================
qs('#year').textContent = new Date().getFullYear();

// ===================== INIT =====================
// The script is loaded with `defer`, so the DOM is already parsed here.
updateProgress();
updateTimeline();
updateActiveNav();
