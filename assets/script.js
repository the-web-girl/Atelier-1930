document.addEventListener('DOMContentLoaded', () => {
  /* ====================================================
     NAVIGATION — hamburger
     ==================================================== */
  const toggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    navList.classList.toggle('open');
  });

  // Close on link click (mobile)
  navList.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', 'false');
      navList.classList.remove('open');
    });
  });

  /* ====================================================
     SCROLL REVEAL
     ==================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 60);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ====================================================
     GALLERY FILTER
     ==================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update aria-pressed and active class
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filter = btn.dataset.filter;
      galleryItems.forEach(item => {
        const match = filter === 'all' || item.dataset.category === filter;
        item.style.display = match ? 'block' : 'none';
      });
    });
  });

  /* ====================================================
     FAQ ACCORDION
     ==================================================== */
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });
      // Toggle clicked
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ====================================================
     GALLERY MODAL
     ==================================================== */
  const modalOverlay = document.getElementById('modal');
  const modalClose   = document.getElementById('modal-close');
  const modalBody    = document.getElementById('modal-body');
  let lastFocused    = null;

  function openModal(item) {
    lastFocused = item;
    const title = item.dataset.modalTitle;
    const desc  = item.dataset.modalDesc;
    const svgClone = item.querySelector('svg').cloneNode(true);

    modalBody.innerHTML = '';
    modalBody.appendChild(svgClone);
    const h2 = document.createElement('h2');
    h2.id = 'modal-title';
    h2.textContent = title;
    const p = document.createElement('p');
    p.textContent = desc;
    modalBody.appendChild(h2);
    modalBody.appendChild(p);

    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    modalClose.focus();
  }

  function closeModal() {
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => openModal(item));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(item); }
    });
  });

  modalClose.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeModal();
  });

  /* Trap focus inside modal */
  modalOverlay.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const focusable = modalOverlay.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (e.shiftKey) { if (document.activeElement === first) { e.preventDefault(); last.focus(); } }
    else { if (document.activeElement === last) { e.preventDefault(); first.focus(); } }
  });

  /* ====================================================
     FORM — simulated submit
     ==================================================== */
  const form = document.getElementById('contact-form');
  const successMsg = document.getElementById('form-success');

  form.addEventListener('submit', e => {
    e.preventDefault();
    // Basic validation
    let valid = true;
    form.querySelectorAll('[required]').forEach(field => {
      if (!field.value.trim()) {
        valid = false;
        field.style.borderColor = '#e05252';
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.style.borderColor = '';
        field.removeAttribute('aria-invalid');
      }
    });
    if (!valid) return;

    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Envoi en cours…';

    setTimeout(() => {
      form.reset();
      btn.disabled = false;
      btn.innerHTML = '✓ Envoyé !';
      successMsg.style.display = 'block';
      successMsg.focus();
      setTimeout(() => { btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Envoyer ma demande'; }, 3000);
    }, 1200);
  });

  /* ====================================================
     NAV SCROLL — active section highlight
     ==================================================== */
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-list a[href^="#"]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.removeAttribute('aria-current');
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.setAttribute('aria-current', 'page');
          }
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sectionObserver.observe(s));

  /* ====================================================
     FAQ responsive layout fix
     ==================================================== */
  function fixFaqLayout() {
    const layout = document.querySelector('.faq-layout');
    if (!layout) return;
    if (window.innerWidth < 900) {
      layout.style.gridTemplateColumns = '1fr';
      layout.style.gap = '2rem';
    } else {
      layout.style.gridTemplateColumns = '1fr 1fr';
      layout.style.gap = '5rem';
    }
  }
  fixFaqLayout();
  window.addEventListener('resize', fixFaqLayout);

}); // end DOMContentLoaded