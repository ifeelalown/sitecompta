/* ============================================
   PAGE LOADER
   ============================================ */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 1600);
});

/* ============================================
   SCROLL PROGRESS BAR
   ============================================ */
const progress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (scrollY / max * 100) + '%';
}, { passive: true });

/* ============================================
   HEADER SCROLL
   ============================================ */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', scrollY > 60);
}, { passive: true });

/* ============================================
   BURGER MENU
   ============================================ */
const burger       = document.getElementById('burger');
const mobileMenu   = document.getElementById('mobileMenu');
const mobileOverlay = document.getElementById('mobileOverlay');
const mobileClose  = document.getElementById('mobileClose');

function openMenu() {
  burger.classList.add('open');
  mobileMenu.classList.add('open');
  mobileOverlay.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeMenu() {
  burger.classList.remove('open');
  mobileMenu.classList.remove('open');
  mobileOverlay.classList.remove('show');
  document.body.style.overflow = '';
}

burger.addEventListener('click', openMenu);
mobileClose.addEventListener('click', closeMenu);
mobileOverlay.addEventListener('click', closeMenu);
document.querySelectorAll('.mobile-link, .mobile-cta').forEach(l => l.addEventListener('click', closeMenu));

/* ============================================
   HERO CANVAS — RÉSEAU DE POINTS
   ============================================ */
const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: null, y: null };

function resizeCanvas() {
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x  = Math.random() * canvas.width;
    this.y  = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.3;
    this.vy = (Math.random() - 0.5) * 0.3;
    this.r  = Math.random() * 1.5 + 0.5;
    this.opacity = Math.random() * 0.4 + 0.1;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width)  this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    // couleur variable : indigo ou teal
    const c = this.opacity > 0.28 ? '100,80,255' : '45,212,191';
    ctx.fillStyle = `rgba(${c},${this.opacity})`;
    ctx.fill();
  }
}

function initParticles() {
  const count = Math.floor((canvas.width * canvas.height) / 14000);
  particles = Array.from({ length: Math.min(count, 90) }, () => new Particle());
}

function drawConnections() {
  const maxDist = 150;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < maxDist) {
        const alpha = (1 - d / maxDist) * 0.18;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(80,60,220,${alpha})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
    // connect to mouse — gold
    if (mouse.x) {
      const dx = particles[i].x - mouse.x;
      const dy = particles[i].y - mouse.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 200) {
        const alpha = (1 - d / 200) * 0.4;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(212,168,67,${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => { p.update(); p.draw(); });
  drawConnections();
  requestAnimationFrame(animate);
}

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});
canvas.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });
resizeCanvas();
initParticles();
animate();

/* ============================================
   SCROLL REVEAL
   ============================================ */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.reveal, .service-card, .secteur-item').forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 0.08}s`;
  revealObs.observe(el);
});

/* ============================================
   COUNTER ANIMATION
   ============================================ */
const statsObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.counter').forEach(el => {
      const target = +el.dataset.target;
      const dur = 1600;
      const step = target / (dur / 16);
      let cur = 0;
      const t = setInterval(() => {
        cur = Math.min(cur + step, target);
        el.textContent = Math.floor(cur).toLocaleString('fr-FR');
        if (cur >= target) clearInterval(t);
      }, 16);
    });
    statsObs.unobserve(entry.target);
  });
}, { threshold: 0.4 });

const statsEl = document.getElementById('stats');
if (statsEl) statsObs.observe(statsEl);

/* ============================================
   TESTIMONIALS SLIDER
   ============================================ */
const track = document.getElementById('temoignagesTrack');
const dots  = document.querySelectorAll('.dot');
let current = 0;
const total = dots.length;

function goTo(idx) {
  current = (idx + total) % total;
  track.style.transform = `translateX(-${current * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === current));
}

document.getElementById('sliderPrev').addEventListener('click', () => goTo(current - 1));
document.getElementById('sliderNext').addEventListener('click', () => goTo(current + 1));
dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.index)));

// Auto-advance
setInterval(() => goTo(current + 1), 6000);

// Touch swipe
let touchStart = 0;
track.addEventListener('touchstart', e => { touchStart = e.touches[0].clientX; });
track.addEventListener('touchend',   e => {
  const dx = touchStart - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 50) goTo(current + (dx > 0 ? 1 : -1));
});

/* ============================================
   FAQ ACCORDION
   ============================================ */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    // close all
    document.querySelectorAll('.faq-question').forEach(b => {
      b.setAttribute('aria-expanded', 'false');
      b.nextElementSibling.classList.remove('open');
    });
    // open current if it was closed
    if (!expanded) {
      btn.setAttribute('aria-expanded', 'true');
      btn.nextElementSibling.classList.add('open');
    }
  });
});

/* ============================================
   SMOOTH SCROLL
   ============================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' });
  });
});

/* ============================================
   CONTACT FORM
   ============================================ */
const form      = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const success   = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    submitBtn.querySelector('.btn-text').hidden = true;
    submitBtn.querySelector('.btn-loader').hidden = false;
    submitBtn.disabled = true;

    await new Promise(r => setTimeout(r, 1200));

    form.reset();
    submitBtn.querySelector('.btn-text').hidden = false;
    submitBtn.querySelector('.btn-loader').hidden = true;
    submitBtn.disabled = false;
    success.hidden = false;
    setTimeout(() => { success.hidden = true; }, 7000);
  });
}

/* ============================================
   STICKY BAR — apparaît après le hero
   ============================================ */
const stickyBar   = document.getElementById('stickyBar');
const heroSection = document.getElementById('hero');
const floatingCta = document.getElementById('floatingCta');

window.addEventListener('scroll', () => {
  if (!heroSection || !stickyBar) return;
  const heroBottom = heroSection.getBoundingClientRect().bottom;
  const pastHero   = heroBottom < 0;
  stickyBar.classList.toggle('show', pastHero);
  if (floatingCta) floatingCta.style.opacity = scrollY > 400 ? '1' : '0';
}, { passive: true });

/* ============================================
   COOKIE BANNER
   ============================================ */
const cookieBanner = document.getElementById('cookieBanner');
if (!localStorage.getItem('cookie_consent')) {
  setTimeout(() => cookieBanner.classList.remove('hidden'), 2500);
}
document.getElementById('cookieAccept').addEventListener('click', () => {
  localStorage.setItem('cookie_consent', '1');
  cookieBanner.classList.add('hidden');
});
document.getElementById('cookieDecline').addEventListener('click', () => {
  cookieBanner.classList.add('hidden');
});

// init cookie hidden
cookieBanner.classList.add('hidden');
