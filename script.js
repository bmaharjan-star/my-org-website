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

// ===== My Works: dark showcase carousel =====
const stage = document.querySelector('.sc-stage');
if (stage) {
  const items = [...stage.querySelectorAll('.sc-item')];
  const dots = [...document.querySelectorAll('.sc-dot')];
  const metaEl = document.querySelector('.sc-meta');
  const titleEl = document.querySelector('.sc-title');
  const openBtn = document.querySelector('.sc-open');
  let active = 0;

  // Landscape covers are shown whole instead of cropped
  items.forEach((item) => {
    const img = item.querySelector('img');
    if (!img) return;
    const check = () => { if (img.naturalWidth > img.naturalHeight) item.classList.add('landscape'); };
    img.complete ? check() : img.addEventListener('load', check);
  });

  const layout = () => {
    const small = window.innerWidth < 560;
    const gap = small ? 150 : 230;
    items.forEach((item, i) => {
      let off = i - active;
      const n = items.length;
      if (off > n / 2) off -= n;          // wrap around so it loops
      if (off < -n / 2) off += n;
      const abs = Math.abs(off);
      const scale = abs === 0 ? 1 : abs === 1 ? 0.74 : 0.56;
      const x = off === 0 ? 0 : Math.sign(off) * (gap + (abs - 1) * gap * 0.78);
      item.style.transform = 'translateX(' + x + 'px) scale(' + scale + ')';
      item.style.opacity = abs > 2 ? 0 : 1;
      item.style.zIndex = 10 - abs;
      item.style.pointerEvents = abs > 2 ? 'none' : '';
      item.classList.toggle('is-active', off === 0);
      item.tabIndex = -1;
    });
    dots.forEach((d, i) => { d.classList.toggle('is-active', i === active); d.setAttribute('aria-selected', i === active); });
    const cur = items[active];
    metaEl.textContent = cur.dataset.meta;
    titleEl.textContent = cur.dataset.title;
    [metaEl, titleEl].forEach((el) => { el.style.animation = 'none'; el.offsetHeight; el.style.animation = ''; });
    fitPreviews();
  };
  const go = (i) => { active = (i + items.length) % items.length; layout(); };

  // Small live previews for publications without a cover image
  const previews = stage.querySelectorAll('.mini-preview iframe');
  function fitPreviews() {
    previews.forEach((f) => { f.style.transform = 'scale(' + f.parentElement.offsetWidth / 1000 + ')'; });
  }
  previews.forEach((f) => { f.src = f.dataset.preview; });

  document.querySelector('.sc-prev').addEventListener('click', () => go(active - 1));
  document.querySelector('.sc-next').addEventListener('click', () => go(active + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  let swiped = false;
  items.forEach((item, i) => item.addEventListener('click', () => {
    if (swiped) { swiped = false; return; }
    if (i === active) openBtn.click(); else go(i);
  }));
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(active - 1);
    if (e.key === 'ArrowRight') go(active + 1);
    if (e.key === 'Enter') openBtn.click();
  });

  // Swipe on phones
  let startX = null;
  stage.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) { swiped = true; go(active + (dx < 0 ? 1 : -1)); setTimeout(() => { swiped = false; }, 300); }
    startX = null;
  });

  window.addEventListener('resize', layout);
  layout();
}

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

  const scOpen = document.querySelector('.sc-open');
  if (scOpen) {
    scOpen.addEventListener('click', () => {
      const cur = document.querySelector('.sc-item.is-active');
      if (!cur) return;
      const iframe = document.createElement('iframe');
      iframe.src = cur.dataset.src;
      iframe.title = cur.dataset.title;
      iframe.allowFullscreen = true;
      open('', cur.dataset.title, cur.dataset.src, false);
      body.appendChild(iframe);
    });
  }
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
