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
    box.textContent = 'Photo not uploaded yet';
    box.classList.add('visible');
    img.replaceWith(box);
  };
  if (img.complete && img.naturalWidth === 0) swap();
  else img.addEventListener('error', swap);
});

// ===== My Works: small live previews (scaled to fit each card) =====
const previews = document.querySelectorAll('.mini-preview iframe');
function fitPreviews() {
  previews.forEach((f) => { f.style.transform = 'scale(' + f.parentElement.offsetWidth / 1000 + ')'; });
}
if (previews.length) {
  fitPreviews();
  window.addEventListener('resize', fitPreviews);
  const pio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.src = e.target.dataset.preview; pio.unobserve(e.target); }
    });
  }, { rootMargin: '200px' });
  previews.forEach((f) => pio.observe(f));
}

// ===== My Works: category filters =====
document.querySelectorAll('.filter').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.pub-card').forEach((card) => {
      card.classList.toggle('hide', f !== 'all' && card.dataset.category !== f);
    });
    fitPreviews && previews.length && fitPreviews();
  });
});

// ===== Pop-up viewer for flipbooks and photos =====
const viewer = document.querySelector('.viewer');
if (viewer) {
  const box = viewer.querySelector('.viewer-box');
  const body = viewer.querySelector('.viewer-body');
  const title = viewer.querySelector('.viewer-title');
  const openLink = viewer.querySelector('.viewer-open');
  let lastFocus = null;

  const open = (html, label, url, isPhoto) => {
    lastFocus = document.activeElement;
    body.innerHTML = html;
    title.textContent = label;
    openLink.href = url;
    box.classList.toggle('is-photo', isPhoto);
    viewer.hidden = false;
    document.body.style.overflow = 'hidden';
    viewer.querySelector('.viewer-close').focus();
  };
  const close = () => {
    viewer.hidden = true;
    body.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('.pub-card').forEach((card) => {
    card.addEventListener('click', () => {
      const iframe = document.createElement('iframe');
      iframe.src = card.dataset.src;
      iframe.title = card.dataset.title;
      iframe.allowFullscreen = true;
      open('', card.dataset.title, card.dataset.src, false);
      body.appendChild(iframe);
    });
  });
  document.querySelectorAll('.photo').forEach((p) => {
    p.addEventListener('click', () => {
      const img = p.querySelector('img');
      if (!img) return;
      const big = document.createElement('img');
      big.src = p.dataset.full;
      big.alt = img.alt;
      open('', img.alt, p.dataset.full, true);
      body.appendChild(big);
    });
  });
  viewer.querySelector('.viewer-close').addEventListener('click', close);
  viewer.addEventListener('click', (e) => { if (e.target === viewer) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !viewer.hidden) close(); });
}
