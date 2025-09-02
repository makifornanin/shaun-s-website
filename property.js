(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const form = document.querySelector('.filter-form');
  const cards = $$('.property-card');

  const elSearch = $('#search');
  const elLocation = $('#location');
  const elPrice = $('#price');
  const counterEl = document.getElementById('results-count');

  const getChecked = (name) =>
    $$( `input[name="${name}"]:checked`, form ).map(i => i.value.toLowerCase());

  const parsePrice = (val) => {
    if (!val) return null;
    const s = String(val).trim().toLowerCase().replace(/[, ]/g,'');
    if (/^\d+(\.\d+)?m$/.test(s)) return Math.round(parseFloat(s) * 1_000_000);
    if (/^\d+(\.\d+)?$/.test(s))  return Math.round(parseFloat(s));
    return null;
  };

  const matchSearch = (card, q) => {
    if (!q) return true;
    return (card.dataset.name || '').toLowerCase().includes(q);
  };

  const matchLocation = (card, loc) => {
    if (!loc) return true;
    return (card.dataset.location || '').toLowerCase() === loc.toLowerCase();
  };

  const matchTypes = (card, types) => {
    if (types.length === 0) return true;
    const list = (card.dataset.type || '')
      .toLowerCase()
      .split(/[, ]+/)
      .map(s => s.trim())
      .filter(Boolean);
    return types.some(t => list.includes(t));
  };

  const matchAvailability = (card, avails) => {
    if (avails.length === 0) return true;
    const a = (card.dataset.availability || '').toLowerCase();
    return avails.includes(a);
  };

  const matchPrice = (card, target) => {
    if (target == null) return true;
    const min = Number(card.dataset.priceMin || 0);
    const max = Number(card.dataset.priceMax || 9e15);
    return target >= min && target <= max;
  };

  const matchAmenities = (card, need) => {
    if (need.length === 0) return true;
    const list = (card.dataset.amenities || '')
      .toLowerCase()
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    return need.every(a => list.includes(a));
  };

  // ✅ single apply() that also updates the counter
// ✅ single apply() that also updates the counter
    const apply = () => {
      const q = (elSearch?.value || '').trim().toLowerCase();
      const location = elLocation?.value || '';
      const types = getChecked('type');
      const avails = getChecked('availability');
      const amens = getChecked('amenity');
      const price = parsePrice(elPrice?.value);

      let visibleCount = 0;

      cards.forEach(card => {
        const ok =
          matchSearch(card, q) &&
          matchLocation(card, location) &&
          matchTypes(card, types) &&
          matchAvailability(card, avails) &&
          matchPrice(card, price) &&
          matchAmenities(card, amens);

        card.style.display = ok ? '' : 'none';
        if (ok) visibleCount++;
      });

      // ✅ Update desktop counter
      if (counterEl) {
        counterEl.textContent =
          visibleCount === 0
            ? 'No results found'
            : `Showing ${visibleCount} ${visibleCount === 1 ? 'result' : 'results'}`;
      }

      // ✅ Update mobile counter (your new snippet)
      const counterMobile = document.getElementById('results-count-mobile');
      if (counterMobile) {
        counterMobile.textContent =
          visibleCount === 0
            ? 'No results'
            : `Showing ${visibleCount} ${visibleCount === 1 ? 'result' : 'results'}`;
      }
    };


  // listeners
  if (elSearch)   elSearch.addEventListener('input', () => { clearTimeout(elSearch._t); elSearch._t = setTimeout(apply, 120); });
  if (elLocation) elLocation.addEventListener('change', apply);
  if (elPrice)    elPrice.addEventListener('input', () => { clearTimeout(elPrice._t); elPrice._t = setTimeout(apply, 120); });

  $$('#location, input[name="type"], input[name="availability"], input[name="amenity"]', form)
    .forEach(el => el.addEventListener('change', apply));

  form.addEventListener('reset', () => setTimeout(apply, 0));

  apply(); // initial render updates the text immediately
})();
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
// Mobile L filters dropdown
(() => {
  const toggleBtn = document.querySelector('.filter-toggle');
  const panel = document.getElementById('mobile-filters');
  if (!toggleBtn || !panel) return;

  toggleBtn.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(open));
  });
})();
