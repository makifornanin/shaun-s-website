/* =========================
   Glass nav on scroll
========================= */
(() => {
  const nav = document.querySelector('nav');
  if (!nav) return;

  const onScroll = () => nav.classList.toggle('glass', window.scrollY > 0);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* =========================
   Init after DOM is ready
========================= */
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- Hero parallax (guarded) ---------- */
  (() => {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
    const strength = 50, speed = 0.1;

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      targetX = ((x - centerX) / centerX) * strength;
      targetY = ((y - centerY) / centerY) * strength;
    });

    hero.addEventListener('mouseleave', () => { targetX = 0; targetY = 0; });

    (function animate(){
      currentX += (targetX - currentX) * speed;
      currentY += (targetY - currentY) * speed;
      hero.style.backgroundPosition = `${50 + currentX}% ${50 + currentY}%`;
      requestAnimationFrame(animate);
    })();
  })();

  /* ---------- Tabs (click + keyboard + hash) ---------- */
  (() => {
    const tabButtons = document.querySelectorAll('.tabs .tab[role="tab"]');
    const panels     = document.querySelectorAll('.panels .panel');
    if (!tabButtons.length || !panels.length) return;

    function activateTab(name){
      tabButtons.forEach(btn => {
        const on = btn.dataset.tab === name;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.setAttribute('tabindex', on ? '0' : '-1');
      });
      panels.forEach(p => p.classList.toggle('is-active', p.id === `panel-${name}`));
    }

    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.tab;
        activateTab(name);
        history.replaceState(null, '', `#${name}`);
      });
      btn.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const list = Array.from(tabButtons);
        const i = list.indexOf(btn);
        const next = e.key === 'ArrowRight' ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
        list[next].focus(); list[next].click();
      });
    });

    const initial = location.hash.replace('#','');
    if (initial && document.querySelector(`[data-tab="${initial}"]`)) activateTab(initial);
    else activateTab('site'); // default
  })();

  /* ---------- Unit Interior: single-image auto carousel ---------- */
  (() => {
    const panel    = document.getElementById('panel-interior');
    if (!panel) return;

    const carouselEl = panel.querySelector('.carousel');
    const slides     = Array.from(panel.querySelectorAll('.carousel .slide'));
    const titleEl    = document.getElementById('interior-title');
    const dotsWrap   = document.getElementById('interior-dots');

    if (!carouselEl || !slides.length || !titleEl || !dotsWrap) return;

    // Normalize first active slide
    let current = slides.findIndex(s => s.classList.contains('is-active') || s.classList.contains('is-showing'));
    if (current === -1) current = 0;
    slides.forEach((s, i) => {
      s.classList.remove('is-showing');
      s.classList.toggle('is-active', i === current);
    });

    // Build "lines" indicators
    dotsWrap.innerHTML = '';
    const dots = slides.map((_, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'dot' + (i === current ? ' is-active' : '');
      d.setAttribute('aria-label', `Go to slide ${i + 1}`);
      d.addEventListener('click', () => { stop(); go(i); start(); });
      dotsWrap.appendChild(d);
      return d;
    });

    function updateTitle(i){
      const s = slides[i];
      titleEl.textContent = s.dataset.title || s.querySelector('img')?.alt || '';
    }
    updateTitle(current);

    function go(next){
      if (next === current) return;
      slides[current].classList.remove('is-active');
      dots[current].classList.remove('is-active');

      current = (next + slides.length) % slides.length;

      slides[current].classList.add('is-active');
      dots[current].classList.add('is-active');
      updateTitle(current);
    }

    // Optional: wire Prev/Next buttons if present
    const prevBtn = panel.querySelector('#prev-interior');
    const nextBtn = panel.querySelector('#next-interior');
    prevBtn?.addEventListener('click', () => { stop(); go(current - 1); start(); });
    nextBtn?.addEventListener('click', () => { stop(); go(current + 1); start(); });

    // Auto-advance with safety guards
    const DURATION = 4500;
    let timer = null;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    function start(){
      if (prefersReduced) return;                 // respect reduced motion
      if (!panel.classList.contains('is-active')) return; // only when this tab is visible
      if (document.hidden) return;
      stop();
      timer = setInterval(() => go(current + 1), DURATION);
    }
    function stop(){
      if (timer){ clearInterval(timer); timer = null; }
    }

    // Pause on hover
    carouselEl.addEventListener('mouseenter', stop);
    carouselEl.addEventListener('mouseleave', start);

    // Pause when page hidden/shown
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });

    // Pause/resume when user switches tabs (panels)
    const observer = new MutationObserver(() => {
      panel.classList.contains('is-active') ? start() : stop();
    });
    observer.observe(panel, { attributes: true, attributeFilter: ['class'] });

    // Initial state
    if (panel.classList.contains('is-active')) start();
  })();
});

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('ctaBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const contact = document.querySelector('#contact');
    if (contact) contact.scrollIntoView({ behavior: 'smooth' });
  });
});
// Reveal .fade-in-on-scroll when in view
(() => {
  const els = document.querySelectorAll('.fade-in-on-scroll');
  if (!els.length) return;

  // Respect reduced motion
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (prefersReduced) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target); // animate once
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -10% 0px' // start a bit before full view
  });

  els.forEach(el => io.observe(el));
})();

document.addEventListener('DOMContentLoaded', () => {
  const scroller = document.querySelector('#amenitiesHc');
  if (!scroller) return;

  // Drag to scroll (pointer events cover mouse + touch)
  let isDown = false, startX = 0, startLeft = 0;
  scroller.addEventListener('pointerdown', (e) => {
    isDown = true;
    scroller.setPointerCapture(e.pointerId);
    startX = e.clientX;
    startLeft = scroller.scrollLeft;
  });
  scroller.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    scroller.scrollLeft = startLeft - (e.clientX - startX);
  });
  ['pointerup','pointercancel','pointerleave'].forEach(evt =>
    scroller.addEventListener(evt, () => (isDown = false))
  );

  // Convert vertical mouse wheel to horizontal
  scroller.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      scroller.scrollBy({ left: e.deltaY, behavior: 'auto' });
      e.preventDefault();
    }
  }, { passive: false });
});

  // Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const btn  = document.querySelector('.hamburger');
  const menu = document.getElementById('mobile-menu');
  const dim  = document.querySelector('.nav-dim'); // optional

  if (!btn || !menu) return;

  const open = () => {
    document.body.classList.add('nav-open');
    btn.setAttribute('aria-expanded', 'true');

    menu.hidden = false;            // unhide
    menu.classList.add('open');     // <-- expand via CSS

    if (dim) dim.hidden = false;    // only if you want the dimmer
  };

  const close = () => {
    document.body.classList.remove('nav-open');
    btn.setAttribute('aria-expanded', 'false');

    menu.classList.remove('open');  // start collapse
    setTimeout(() => {
      menu.hidden = true;           // re-hide after the transition
      if (dim) dim.hidden = true;
    }, 320);                        // matches your max-height .3s ease
  };

  btn.addEventListener('click', () => {
    menu.classList.contains('open') ? close() : open();
  });

  // close when a link or the CTA in the dropdown is clicked
  menu.addEventListener('click', (e) => {
    const t = e.target;
    if (t.tagName === 'A' || t.classList.contains('mobile-cta')) {
      close();
    }
  });

  // ESC to close
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  // clicking the (optional) dimmer closes
  if (dim) dim.addEventListener('click', close);
});
