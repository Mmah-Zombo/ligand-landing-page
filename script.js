const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

document.querySelectorAll('.bento-card, .feature-row, .integration-card').forEach((card) => {
  card.addEventListener('pointermove', (event) => {
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
  });
});

const hero = document.querySelector('.hero');
const heroImage = document.querySelector('.hero-architecture');
if (hero && heroImage && window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  hero.addEventListener('pointermove', (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - .5) * -10;
    const y = ((event.clientY - bounds.top) / bounds.height - .5) * -8;
    heroImage.style.setProperty('--hero-x', `${x}px`);
    heroImage.style.setProperty('--hero-y', `${y}px`);
  });
  hero.addEventListener('pointerleave', () => {
    heroImage.style.setProperty('--hero-x', '0px');
    heroImage.style.setProperty('--hero-y', '0px');
  });
}

const testimonials = [
  {
    quote: 'Connect Ligand with external apps, including email, so your team can bring company knowledge into the tools it already uses.',
    name: 'External App Integrations', title: 'Coming soon', portrait: 'assets/illustrations/iso-integrations.svg', logo: 'assets/illustrations/iso-integrations.svg'
  },
  {
    quote: 'A customer support bot to help answer common questions with guidance drawn from your company knowledge.',
    name: 'Customer Support Bot', title: 'Coming soon', portrait: 'assets/illustrations/iso-support.svg', logo: 'assets/illustrations/iso-support.svg'
  },
  {
    quote: 'Intelligent dashboards to bring useful company information into a clearer view for your team.',
    name: 'Intelligent Dashboards', title: 'Coming soon', portrait: 'assets/illustrations/iso-dashboard.svg', logo: 'assets/illustrations/iso-dashboard.svg'
  }
];
let activeTestimonial = 0;
function renderTestimonial() {
  const slide = testimonials[activeTestimonial];
  document.querySelector('.quote').textContent = slide.quote;
  document.querySelector('.person-name').textContent = slide.name;
  document.querySelector('.person-title').textContent = slide.title;
  document.querySelector('.portrait').src = slide.portrait;
  document.querySelector('.portrait').alt = 'Ligand upcoming feature preview';
  document.querySelector('.customer-brand').src = slide.logo;
  document.querySelector('.customer-brand').alt = 'Ligand upcoming feature visual';
}
function changeSlide(direction) {
  activeTestimonial = (activeTestimonial + direction + testimonials.length) % testimonials.length;
  const stage = document.querySelector('.testimonial-stage');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    stage.animate([{ opacity: .25, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 360, easing: 'ease-out' });
  }
  renderTestimonial();
}
document.querySelector('.slide-prev').addEventListener('click', () => changeSlide(-1));
document.querySelector('.slide-next').addEventListener('click', () => changeSlide(1));
renderTestimonial();

const securityTrack = document.querySelector('.security-deck-track');
const securityDeck = document.querySelector('.security-list');
const securityCards = [...document.querySelectorAll('.security-card')];
const securityStickyTop = () => window.innerWidth <= 700 ? 80 : 112;
let securityScrollFrame = 0;
function syncSecurityDeck() {
  securityScrollFrame = 0;
  if (!securityTrack || !securityDeck || !securityCards.length) return;
  if (window.innerWidth <= 700) {
    securityCards.forEach((card) => {
      card.style.removeProperty('transform');
      card.style.removeProperty('opacity');
      card.style.removeProperty('pointer-events');
    });
    return;
  }
  const travelDistance = Math.max(1, securityTrack.offsetHeight - securityDeck.offsetHeight);
  const trackTop = securityTrack.getBoundingClientRect().top;
  const rawProgress = Math.max(0, Math.min(1, (securityStickyTop() - trackTop) / travelDistance)) * (securityCards.length - 1);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = reducedMotion ? Math.round(rawProgress) : rawProgress;
  securityCards.forEach((card, index) => {
    const relative = index - progress;
    let y;
    let scale;
    let opacity;
    let rotation;
    if (relative < 0) {
      const leaving = Math.min(1, -relative);
      y = -360 * leaving;
      scale = 1 - .035 * leaving;
      opacity = 1 - leaving;
      rotation = -1.6 * leaving;
    } else {
      const waiting = Math.min(2, relative);
      y = 14 * waiting;
      scale = 1 - .025 * waiting;
      opacity = 1;
      rotation = .15 * waiting;
    }
    card.style.transform = 'translate3d(0, ' + y + 'px, 0) scale(' + scale + ') rotate(' + rotation + 'deg)';
    card.style.opacity = String(opacity);
    card.style.pointerEvents = relative < 0 ? 'none' : 'auto';
  });
}
function requestSecurityDeckSync() {
  if (!securityScrollFrame) securityScrollFrame = requestAnimationFrame(syncSecurityDeck);
}
window.addEventListener('scroll', requestSecurityDeckSync, { passive: true });
window.addEventListener('resize', requestSecurityDeckSync);
syncSecurityDeck();

const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
menuButton.addEventListener('click', () => {
  const open = header.classList.toggle('menu-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
document.querySelectorAll('.main-nav a').forEach((link) => link.addEventListener('click', () => {
  header.classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
}));
document.querySelector('.newsletter').addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('.newsletter-feedback').textContent = 'Thank you for subscribing.';
  event.currentTarget.reset();
});
