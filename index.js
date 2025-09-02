(() => {
  const nav = document.querySelector('nav');

  const onScroll = () => {
    // When at the very top (scrollY <= 0) → transparent
    // Else → glass background
    nav.classList.toggle('glass', window.scrollY > 0);
  };

  onScroll(); // run once on page load
  window.addEventListener('scroll', onScroll, { passive: true });
})();

document.addEventListener("DOMContentLoaded", () => {
  const hero = document.querySelector('.hero');
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  const strength = 50;
  const speed = 0.1;

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    targetX = ((x - centerX) / centerX) * strength;
    targetY = ((y - centerY) / centerY) * strength;
  });

  hero.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  });

  function animate() {
    currentX += (targetX - currentX) * speed;
    currentY += (targetY - currentY) * speed;

    hero.style.backgroundPosition = `${50 + currentX}% ${50 + currentY}%`;
    requestAnimationFrame(animate);
  }

  animate();
  });

document.addEventListener('DOMContentLoaded', () => {
  const section = document.querySelector('#third');
  if (!section) return;

  const slides = Array.from(section.querySelectorAll('.lifestyle'));
  if (!slides.length) return;

  const contents = slides.map(s => s.querySelector('.content'));
  const medias   = slides.map(s => s.querySelector('.media'));

  const TEXT_SHIFT  = 18;
  const MEDIA_SHIFT = 80;
  const TXT_DUR     = 260;
  const IMG_DUR     = 800;
  const EASE        = 'cubic-bezier(.22,.61,.36,1)';

  let enabled = false;
  let active = 0;
  let lastY = 0;
  let ticking = false;

  const mq = window.matchMedia('(min-width: 1024px)');
  const clamp = (n,a,b)=>Math.max(a,Math.min(n,b));
  const perSlidePX = () => {
    const cs = getComputedStyle(section);
    const vh = parseFloat(cs.getPropertyValue('--per-slide')) || 170;
    return (vh / 100) * window.innerHeight;
  };

  function initDesktop() {
    if (enabled) return;
    enabled = true;

    slides.forEach((s, i) => {
      s.style.position = 'absolute';
      s.style.inset = '0';
      s.style.opacity = '1';
      s.style.transform = 'none';
      s.style.zIndex = i === 0 ? '2' : '1';
      s.style.pointerEvents = i === 0 ? 'auto' : 'none';
    });

    contents.forEach((c, i) => {
      c.style.willChange = 'opacity, transform';
      c.style.transition = `opacity ${TXT_DUR}ms ${EASE}, transform ${TXT_DUR}ms ${EASE}`;
      c.style.opacity   = i === 0 ? '1' : '0';
      c.style.transform = i === 0 ? 'translateY(0px)' : `translateY(${TEXT_SHIFT}px)`;
    });

    medias.forEach((m, i) => {
      m.style.willChange = 'opacity, transform';
      m.style.transition = `opacity ${IMG_DUR}ms ${EASE}, transform ${IMG_DUR}ms ${EASE}`;
      m.style.opacity   = i === 0 ? '1' : '0';
      m.style.transform = 'translateY(0px)';
    });

    active = 0;
    lastY = window.scrollY;
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function destroyDesktop() {
    if (!enabled) return;
    enabled = false;

    window.removeEventListener('scroll', onScroll);

    slides.forEach(s => {
      s.style.position = '';
      s.style.inset = '';
      s.style.opacity = '';
      s.style.transform = '';
      s.style.zIndex = '';
      s.style.pointerEvents = '';
    });
    contents.forEach(c => {
      c.style.willChange = '';
      c.style.transition = '';
      c.style.opacity = '';
      c.style.transform = '';
    });
    medias.forEach(m => {
      m.style.willChange = '';
      m.style.transition = '';
      m.style.opacity = '';
      m.style.transform = '';
    });
  }

  function applySlide(next, dir){
    if (!enabled || next === active || !slides[next]) return;

    contents[active].style.opacity   = '0';
    contents[active].style.transform = `translateY(${dir > 0 ? -TEXT_SHIFT/2 : TEXT_SHIFT/2}px)`;
    medias[active].style.transform   = `translateY(${dir > 0 ? -MEDIA_SHIFT : MEDIA_SHIFT}px)`;
    medias[active].style.opacity     = '0';
    slides[active].style.pointerEvents = 'none';
    slides[active].style.zIndex = '1';

    contents[next].style.opacity   = '0';
    contents[next].style.transform = `translateY(${dir > 0 ? TEXT_SHIFT : -TEXT_SHIFT}px)`;
    medias[next].style.transform   = `translateY(${dir > 0 ? MEDIA_SHIFT : -MEDIA_SHIFT}px)`;
    medias[next].style.opacity     = '1';

    requestAnimationFrame(() => {
      contents[next].style.opacity   = '1';
      contents[next].style.transform = 'translateY(0px)';
      medias[next].style.transform   = 'translateY(0px)';
      slides[next].style.pointerEvents = 'auto';
      slides[next].style.zIndex = '2';
    });

    active = next;
  }

  function update(){
    if (!enabled) return;
    const startTop = section.offsetTop;
    const y        = window.scrollY;
    const dir      = Math.sign(y - lastY) || 1;
    const step     = perSlidePX();
    const rel      = clamp((y - startTop) / step, 0, slides.length - 1);
    const nextIdx  = Math.round(rel);

    if (nextIdx !== active) applySlide(nextIdx, dir);
    lastY = y;
  }

  function onScroll(){
    if (!ticking) {
      requestAnimationFrame(() => { update(); ticking = false; });
      ticking = true;
    }
  }

  // init/destroy based on current width
  function handleChange(e){
    if (e.matches) {
      initDesktop();
    } else {
      destroyDesktop();
    }
  }

  // initial run + subscribe to changes
  handleChange(mq);
  mq.addEventListener('change', handleChange);
});





const button = document.querySelector('.explore-btn');
const heading = document.querySelector('.last h1');

button.addEventListener('mouseenter', () => {
heading.style.textShadow =
  '0 0 20px #C44D4D, 0 0 40px #C44D4D, 0 0 80px #C44D4D, 0 0 120px #C44D4D';

});

button.addEventListener('mouseleave', () => {
  heading.style.textShadow = 'none';
});

  document.addEventListener("DOMContentLoaded", () => {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target); // optional: stop observing once visible
        }
      });
    }, {
      threshold: 0.1 // adjust when the animation triggers
    });

    // Attach the observer to all elements you want to animate
    document.querySelectorAll(".fade-in-on-scroll").forEach(el => {
      observer.observe(el);
    });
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



