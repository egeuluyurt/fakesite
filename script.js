// Mobile navigation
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

// Product filter
const chips = document.querySelectorAll('.chip');
const products = document.querySelectorAll('.product');
chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const f = chip.dataset.filter;
    products.forEach(p => {
      const cats = p.dataset.cat.split(' ');
      p.classList.toggle('hidden', f !== 'all' && !cats.includes(f));
    });
  });
});

// Partner buttons preselect the contact form type
document.querySelectorAll('[data-subject]').forEach(btn =>
  btn.addEventListener('click', () => {
    document.querySelector('.contact-form select[name="type"]').value = btn.dataset.subject;
  })
);

// Animated counters
const counters = document.querySelectorAll('[data-count]');
const runCounter = el => {
  const target = +el.dataset.count;
  const start = performance.now();
  const dur = 1400;
  const step = now => {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.floor(target * (1 - Math.pow(1 - t, 3))).toLocaleString('en-US');
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

// Reveal on scroll
const revealTargets = document.querySelectorAll('.section-head, .about-grid, .product, .steps li, .partner-card, .contact-grid');
revealTargets.forEach(el => el.classList.add('reveal'));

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

// Contact form (front-end only: connect to a backend or form service to receive messages)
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
    return;
  }
  status.textContent = 'Thank you! Our team will get back to you within one business day.';
  status.className = 'form-status ok';
  form.reset();
});

document.getElementById('year').textContent = new Date().getFullYear();
