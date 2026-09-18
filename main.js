const button = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function setMenu(open, focus = false) {
  button.setAttribute('aria-expanded', String(open));
  button.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  nav.classList.toggle('is-open', open);
  if (focus) button.focus();
}
button.addEventListener('click', () => setMenu(button.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => { if (event.key === 'Escape') setMenu(false, nav.classList.contains('is-open')); });
document.addEventListener('click', event => { if (!event.target.closest('.site-header')) setMenu(false); });
window.matchMedia('(max-width: 1050px)').addEventListener('change', () => setMenu(false));

// Scroll motion stays CSS-driven after the observer toggles a class, so content
// remains readable when JavaScript is unavailable and respects reduced motion.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealTargets = document.querySelectorAll('main > section, .care-strip, footer, .section-heading, .treatment-card, .feature-grid > div, .process-grid li, .contact-card, .footer-inner');
revealTargets.forEach((target, index) => {
  target.classList.add('scroll-reveal');
  if (target.matches('.treatment-card, .process-grid li')) target.style.setProperty('--reveal-delay', `${(index % 3) * 80}ms`);
  if (motionPreference.matches) target.classList.add('is-visible');
});
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: .1, rootMargin: '0px 0px -7% 0px' });
if (!motionPreference.matches) revealTargets.forEach(target => revealObserver.observe(target));
motionPreference.addEventListener('change', event => {
  if (!event.matches) revealTargets.forEach(target => revealObserver.observe(target));
  else revealTargets.forEach(target => target.classList.add('is-visible'));
});

const progress = document.querySelector('.reading-progress');
const parallaxTargets = document.querySelectorAll('.hero-visual > img, .treatment-media img');
const sectionLinks = [...document.querySelectorAll('#navigation a[href^="#"]')];
let framePending = false;
function updateScrollEffects() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0})`;
  if (!motionPreference.matches) {
    parallaxTargets.forEach(target => {
      const box = target.parentElement.getBoundingClientRect();
      if (box.bottom < -80 || box.top > window.innerHeight + 80) return;
      const distance = (window.innerHeight / 2 - (box.top + box.height / 2)) / Math.max(box.height, 1);
      target.style.setProperty('--scroll-shift', `${Math.max(-9, Math.min(9, distance * -14)).toFixed(2)}px`);
    });
  }
  framePending = false;
}
function requestScrollEffects() {
  if (!framePending) { framePending = true; requestAnimationFrame(updateScrollEffects); }
}
window.addEventListener('scroll', requestScrollEffects, { passive: true });
window.addEventListener('resize', requestScrollEffects);
updateScrollEffects();

const activeSectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    sectionLinks.forEach(link => link.toggleAttribute('aria-current', link.getAttribute('href') === `#${entry.target.id}`));
  });
}, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
document.querySelectorAll('main section[id]').forEach(section => activeSectionObserver.observe(section));
