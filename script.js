// ===== Mobile menu =====
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
if (toggle) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  });
}

// ===== Header shadow when scrolling =====
const header = document.querySelector('.site-header');
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 20));

// ===== Fade-in elements as they scroll into view =====
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((el) => observer.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add('visible'));
}

// ===== Count-up numbers on the home page =====
document.querySelectorAll('[data-count]').forEach((el) => {
  const target = +el.dataset.count;
  const run = () => {
    let n = 0;
    const step = () => { n++; el.textContent = n; if (n < target) setTimeout(step, 1200 / target); };
    step();
  };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); io.disconnect(); } });
  io.observe(el);
});

// ===== Show a neat placeholder if an image file is missing =====
document.querySelectorAll('img').forEach((img) => {
  const swap = () => {
    const box = document.createElement('div');
    box.className = 'img-missing ' + img.className;
    box.textContent = 'Add ' + img.getAttribute('src');
    box.classList.add('visible');
    img.replaceWith(box);
  };
  if (img.complete && img.naturalWidth === 0) swap();
  else img.addEventListener('error', swap);
});
