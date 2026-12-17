(() => {
  const R = document.documentElement;
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches && !rm;

  // Dynamic footer year
  const yEl = document.getElementById('y');
  if (yEl) yEl.textContent = new Date().getFullYear();

  // Theme initialization & toggle
  try {
    const saved = localStorage.getItem('th');
    if (saved) R.dataset.theme = saved;
  } catch (e) {}

  const tgBtn = document.getElementById('tg');
  if (tgBtn) {
    tgBtn.addEventListener('click', () => {
      const next = R.dataset.theme === 'light' ? 'dark' : 'light';
      R.dataset.theme = next;
      try { localStorage.setItem('th', next); } catch (e) {}
    });
  }

  // Page transition curtain
  const curtain = document.getElementById('page-curtain');
  if (curtain) {
    window.addEventListener('pageshow', () => {
      curtain.classList.remove('active');
    });
    setTimeout(() => curtain.classList.remove('active'), 250);

    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('http') || link.target === '_blank') return;
      link.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        curtain.classList.add('active');
        setTimeout(() => { window.location.href = href; }, 220);
      });
    });
  }

  // Mobile Drawer
  const menuBtn = document.getElementById('menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => drawer.classList.add('open'));
    if (drawerClose) drawerClose.addEventListener('click', () => drawer.classList.remove('open'));
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => drawer.classList.remove('open'));
    });
  }

  // Scroll progress & parallax
  const pg = document.getElementById('pg');
  let ticking = false;
  window.addEventListener('scroll', () => {
    const doc = document.documentElement;
    if (pg) {
      const pct = (window.scrollY / Math.max(1, doc.scrollHeight - window.innerHeight)) * 100;
      pg.style.width = pct + '%';
    }
    if (!rm && !ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        R.style.setProperty('--sy', window.scrollY);
        ticking = false;
      });
    }
  }, { passive: true });

  // Scroll reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        entry.target.querySelectorAll('.skill-fill[data-w]').forEach((bar) => {
          bar.style.width = bar.dataset.w;
        });
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.rv').forEach((el, idx) => {
    el.style.transitionDelay = Math.min((idx % 4) * 70, 210) + 'ms';
    io.observe(el);
  });

  // Animated counters
  const cntIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      cntIo.unobserve(entry.target);
      const el = entry.target;
      const target = +el.dataset.n;
      const suffix = el.dataset.s || '';
      let t0;
      const step = (t) => {
        t0 = t0 || t;
        const p = Math.min((t - t0) / 1100, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  });
  document.querySelectorAll('[data-n]').forEach((el) => cntIo.observe(el));

  // Typing animation (Home page)
  const ty = document.getElementById('ty');
  if (ty && !rm) {
    const words = ['AI-powered software.', 'multi-agent systems.', 'RAG pipelines.', 'full-stack apps.'];
    let w = 0, i = words[0].length, del = true;
    setTimeout(function tick() {
      const s = words[w];
      i += del ? -1 : 1;
      ty.textContent = s.slice(0, i);
      let ms = del ? 32 : 70;
      if (!del && i === s.length) {
        del = true;
        ms = 1800;
      } else if (del && i === 0) {
        del = false;
        w = (w + 1) % words.length;
        ms = 280;
      }
      setTimeout(tick, ms);
    }, 1500);
  }

  // 3D Card Spotlight & Tilt + Magnetic Buttons + Cursor
  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      if (fine) {
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(950px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) translateY(-4px)`;
      }
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });

  if (fine) {
    // 3D Portrait Stage
    const hero = document.querySelector('.hero');
    const stage = document.querySelector('.ph-stage');
    if (hero && stage) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        stage.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 20).toFixed(2) + 'deg');
        stage.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - 0.5) * 20).toFixed(2) + 'deg');
      });
      hero.addEventListener('pointerleave', () => {
        stage.style.setProperty('--rx', '0deg');
        stage.style.setProperty('--ry', '0deg');
      });
    }

    // Magnetic buttons
    document.querySelectorAll('.btn, .tg').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.22;
        const dy = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // Custom cursor
    const cr = document.getElementById('cr');
    if (cr) {
      window.addEventListener('pointermove', (e) => {
        cr.style.opacity = '1';
        cr.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        cr.classList.toggle('h', !!e.target.closest('a, button, .card, .filter-btn'));
      });
      document.addEventListener('pointerleave', () => {
        cr.style.opacity = '0';
      });
    }
  }

  // Toast helper
  window.showToast = (msg) => {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 2600);
  };
})();

