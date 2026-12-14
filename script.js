const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

// ---------- Mobile navigation ----------
const toggle = document.querySelector('.nav-toggle');
const links = document.querySelector('.nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  })
);

// ---------- Hero headline: split into animated words ----------
document.querySelectorAll('.split').forEach(el => {
  let i = 0;
  const wrap = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'word';
          const inner = document.createElement('span');
          inner.textContent = part;
          inner.style.setProperty('--i', i++);
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        wrap(child);
      }
    });
  };
  wrap(el);
});

// ---------- Header shrink, progress bar, steps line, active nav ----------
const header = document.querySelector('.site-header');
const progress = document.querySelector('.scroll-progress');
const steps = document.querySelector('.steps');
const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];

const onScroll = () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  header.classList.toggle('scrolled', y > 20);
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  const r = steps.getBoundingClientRect();
  const p = Math.min(Math.max((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3), 0), 1);
  steps.style.setProperty('--progress', p);

  let current = '';
  sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- Product filter with pop-in animation ----------
const chips = document.querySelectorAll('.chip');
const products = document.querySelectorAll('.product');
chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const f = chip.dataset.filter;
    let n = 0;
    products.forEach(p => {
      const show = f === 'all' || p.dataset.cat.split(' ').includes(f);
      p.classList.toggle('hidden', !show);
      p.classList.remove('pop');
      if (show) {
        void p.offsetWidth; // restart animation
        p.style.animationDelay = `${n++ * 60}ms`;
        p.classList.add('pop');
      }
    });
  });
});

// Stocks: retail / foodservice pack toggle
const fmtToggle = document.querySelector('.format-toggle');
fmtToggle.querySelectorAll('button').forEach(btn =>
  btn.addEventListener('click', () => {
    const fmt = btn.dataset.format;
    fmtToggle.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
    fmtToggle.classList.toggle('food', fmt === 'food');
    document.querySelectorAll('.pack').forEach((el, i) => {
      el.classList.add('swap');
      setTimeout(() => {
        el.textContent = el.dataset[fmt];
        el.classList.remove('swap');
      }, 220 + i * 40);
    });
  })
);

// Partner buttons preselect the contact form type
document.querySelectorAll('[data-subject]').forEach(btn =>
  btn.addEventListener('click', () => {
    document.querySelector('.contact-form select[name="type"]').value = btn.dataset.subject;
  })
);

// ---------- Animated counters ----------
const counters = document.querySelectorAll('[data-count]');
const runCounter = el => {
  const target = +el.dataset.count;
  if (reduceMotion) { el.textContent = target.toLocaleString('en-US'); return; }
  const start = performance.now();
  const dur = 1800;
  const step = now => {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.floor(target * (1 - Math.pow(1 - t, 4))).toLocaleString('en-US');
    if (t < 1) requestAnimationFrame(step);
    else el.classList.add('done');
  };
  requestAnimationFrame(step);
};

// ---------- Staggered reveal on scroll ----------
const revealTargets = document.querySelectorAll('.section-head, .stocks-head, .about-grid, .value, .product, .stock-card, .stock-perks > div, .steps li, .partner-card, .contact-grid');
revealTargets.forEach(el => {
  el.classList.add('reveal');
  const siblings = [...el.parentElement.children].filter(c => c.matches('.value, .product, .stock-card, .stock-perks > div, .steps li, .partner-card'));
  const idx = siblings.indexOf(el);
  if (idx > 0) el.style.setProperty('--d', `${(idx % 4) * 0.12}s`);
});

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target.dataset.count) runCounter(e.target);
      else e.target.classList.add('visible');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => io.observe(el));
  counters.forEach(el => io.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add('visible'));
  counters.forEach(el => (el.textContent = el.dataset.count));
}

// ---------- Pointer effects (desktop only) ----------
if (finePointer && !reduceMotion) {
  document.body.classList.add('has-pointer');
  const glow = document.querySelector('.cursor-glow');
  let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
  addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
  (function loop() {
    gx += (tx - gx) * 0.12;
    gy += (ty - gy) * 0.12;
    glow.style.transform = `translate(${gx - 210}px, ${gy - 210}px)`;
    requestAnimationFrame(loop);
  })();

  // Hero parallax
  const hero = document.querySelector('.hero');
  const layers = hero.querySelectorAll('[data-depth]');
  hero.addEventListener('mousemove', e => {
    const cx = e.clientX - innerWidth / 2;
    const cy = e.clientY - innerHeight / 2;
    layers.forEach(l => {
      const d = +l.dataset.depth;
      l.style.translate = `${-cx * d}px ${-cy * d}px`;
    });
  });
  hero.addEventListener('mouseleave', () => layers.forEach(l => (l.style.translate = '0 0')));

  // 3D tilt cards
  document.querySelectorAll('.product, .value, .stock-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      card.classList.add('tilt');
      card.style.transform = `perspective(800px) rotateX(${(0.5 - py) * 12}deg) rotateY(${(px - 0.5) * 14}deg) translateY(-6px)`;
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      setTimeout(() => card.classList.remove('tilt'), 150);
    });
  });

  // Magnetic buttons
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    btn.addEventListener('mouseleave', () => (btn.style.transform = ''));
  });
}

// Ripple on button click
document.querySelectorAll('.btn').forEach(btn =>
  btn.addEventListener('click', e => {
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height);
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    btn.appendChild(span);
    setTimeout(() => span.remove(), 650);
  })
);

// ---------- Floating particles in hero ----------
const canvas = document.querySelector('.particles');
if (canvas && !reduceMotion) {
  const ctx = canvas.getContext('2d');
  const colors = ['#e9c46a', '#f4a261', '#2d6a4f', '#8ab17d'];
  let w, h, dots;
  const resize = () => {
    const dpr = devicePixelRatio || 1;
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(60, Math.floor(w / 22));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 3 + 1.2,
      vx: (Math.random() - 0.5) * 0.3, vy: -Math.random() * 0.4 - 0.1,
      c: colors[Math.floor(Math.random() * colors.length)],
      a: Math.random() * 0.5 + 0.2,
    }));
  };
  resize();
  addEventListener('resize', resize);
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  (function draw() {
    if (visible) {
      ctx.clearRect(0, 0, w, h);
      dots.forEach(d => {
        d.x += d.vx; d.y += d.vy;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        ctx.globalAlpha = d.a;
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    requestAnimationFrame(draw);
  })();
}

// ---------- Contact form (front-end only) ----------
const form = document.querySelector('.contact-form');
const status = form.querySelector('.form-status');
form.addEventListener('submit', e => {
  e.preventDefault();
  let valid = true;
  form.querySelectorAll('[required]').forEach(f => {
    const ok = f.value.trim() && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
    f.classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  });
  if (!valid) {
    status.textContent = 'Please fill in the required fields with valid information.';
    status.className = 'form-status err';
    form.classList.remove('shake');
    void form.offsetWidth;
    form.classList.add('shake');
    return;
  }
  status.textContent = 'Thank you! Our team will get back to you within one business day.';
  status.className = 'form-status ok';
  form.reset();
});

document.getElementById('year').textContent = new Date().getFullYear();
