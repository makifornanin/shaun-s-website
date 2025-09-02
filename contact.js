// contact.js
document.addEventListener('DOMContentLoaded', () => {
  const nav  = document.querySelector('nav');
  const btn  = document.querySelector('.hamburger');
  const menu = document.getElementById('mobile-menu');
  const dim  = document.querySelector('.nav-dim');

  if (!nav || !btn || !menu) return;

  // “glass on scroll” like index page
  const onScroll = () => nav.classList.toggle('glass', window.scrollY > 0);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // keep drawer aligned to nav height
  const setMenuTop = () => {
    menu.style.top = `${nav.getBoundingClientRect().height}px`;
  };
  setMenuTop();
  window.addEventListener('resize', setMenuTop);

  const open = () => {
    btn.setAttribute('aria-expanded', 'true');
    menu.hidden = false;

    // force reflow so the transition runs
    // eslint-disable-next-line no-unused-expressions
    menu.offsetHeight;

    menu.classList.add('open');
    if (dim) dim.hidden = false;
  };

  const close = () => {
    btn.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
    setTimeout(() => {
      menu.hidden = true;
      if (dim) dim.hidden = true;
    }, 320); // match your CSS transition
  };

  btn.addEventListener('click', () => {
    menu.classList.contains('open') ? close() : open();
  });

  // close when a link/CTA in the drawer is clicked
  menu.addEventListener('click', (e) => {
    const t = e.target;
    if (t.tagName === 'A' || t.classList.contains('mobile-cta')) close();
  });

  // ESC to close
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  // click the (optional) dimmer to close
  if (dim) dim.addEventListener('click', close);
});
