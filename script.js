const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const journeySteps = [...document.querySelectorAll('.journey-step')];
const journeyDiagram = document.querySelector('.journey-diagram');
const journeyTrack = document.querySelector('.journey-scroll-track');
const journeyPanel = document.querySelector('.journey-panel');
const journeyImages = [
  'assets/illustrations/company-policy.png',
  'assets/illustrations/product-services.png',
  'assets/illustrations/team-processes.png',
  'assets/illustrations/approved-websites.png',
];
journeyImages.forEach((src) => { const preload = new Image(); preload.src = src; });
const journeyImage = document.querySelector('.journey-illustration');
let journeyImageTimer = 0;
function activateJourneyStep(index) {
  const next = String(index);
  const changed = journeyDiagram.dataset.active !== next;
  journeySteps.forEach((step, stepIndex) => {
    const active = stepIndex === index;
    step.classList.toggle('active', active);
    step.setAttribute('aria-pressed', String(active));
  });
  journeyDiagram.dataset.active = next;
  if (changed && journeyImage) {
    window.clearTimeout(journeyImageTimer);
    journeyImage.classList.remove('is-visible');
    journeyImageTimer = window.setTimeout(() => {
      journeyImage.src = journeyImages[index];
      requestAnimationFrame(() => journeyImage.classList.add('is-visible'));
    }, 40);
  }
}

function getJourneyTravelDistance() {
  if (!journeyTrack || !journeyPanel) return 0;
  return Math.max(0, journeyTrack.offsetHeight - journeyPanel.offsetHeight);
}

journeySteps.forEach((step, index) => {
  step.addEventListener('click', () => {
    if (window.innerWidth > 700 && journeyTrack && journeyPanel) {
      const trackTop = journeyTrack.getBoundingClientRect().top + window.scrollY;
      const stopCount = Math.max(1, journeySteps.length - 1);
      const targetOffset = getJourneyTravelDistance() * (index / stopCount);
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      history.replaceState(null, '', `#step-${index + 1}`);
      window.scrollTo({ top: trackTop + targetOffset + 12, behavior });
    } else {
      activateJourneyStep(index);
    }
  });
});

let journeyScrollFrame = 0;
function syncJourneyStepToScroll() {
  journeyScrollFrame = 0;
  if (!journeyTrack || !journeyPanel || window.innerWidth <= 700) return;
  const trackTop = journeyTrack.getBoundingClientRect().top;
  const travelDistance = getJourneyTravelDistance();
  const progress = travelDistance ? Math.max(0, Math.min(1, -trackTop / travelDistance)) : 0;
  const index = Math.round(progress * Math.max(0, journeySteps.length - 1));
  activateJourneyStep(index);
}
window.addEventListener('scroll', () => {
  if (!journeyScrollFrame) journeyScrollFrame = requestAnimationFrame(syncJourneyStepToScroll);
}, { passive: true });
window.addEventListener('resize', syncJourneyStepToScroll);
syncJourneyStepToScroll();

if ('IntersectionObserver' in window && journeySteps.length) {
  const mobileJourneyObserver = new IntersectionObserver((entries) => {
    if (window.innerWidth > 700) return;
    const visibleStep = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visibleStep) activateJourneyStep(Number(visibleStep.target.dataset.step));
  }, { rootMargin: '-25% 0px -25% 0px', threshold: [0, .2, .4, .6, .8] });
  journeySteps.forEach((step) => mobileJourneyObserver.observe(step));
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
  stage.animate([{ opacity: .25, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 360, easing: 'ease-out' });
  renderTestimonial();
}
document.querySelector('.slide-prev').addEventListener('click', () => changeSlide(-1));
document.querySelector('.slide-next').addEventListener('click', () => changeSlide(1));
renderTestimonial();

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
