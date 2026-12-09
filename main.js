/**
 * BARICHO BOYS NATIONAL HIGH SCHOOL
 * main.js — Interactive features
 * Student showcase concept
 */

'use strict';

/* ============================================================
   UTILITY
   ============================================================ */
const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));

/* ============================================================
   1. DISCLAIMER BANNER DISMISS
   ============================================================ */
function dismissBanner() {
  const banner = $('#disclaimerBanner');
  if (!banner) return;
  banner.style.transition = 'opacity 0.3s ease, max-height 0.4s ease, padding 0.4s ease';
  banner.style.opacity = '0';
  banner.style.maxHeight = '0';
  banner.style.paddingTop = '0';
  banner.style.paddingBottom = '0';
  banner.style.overflow = 'hidden';
  setTimeout(() => banner.remove(), 420);

  // Adjust navbar top offset after banner removal
  setTimeout(adjustNavbarPosition, 450);
}

// Expose to inline onclick
window.dismissBanner = dismissBanner;

/* ============================================================
   2. NAVBAR — scroll shadow & active link tracking
   ============================================================ */
(function initNavbar() {
  const navbar = $('#navbar');
  if (!navbar) return;

  // Scroll shadow
  const onScroll = () => {
    if (window.scrollY > 48) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Active link on scroll via IntersectionObserver
  const sections = $$('section[id], div[id]').filter(el =>
    $$('.nav-link').some(a => a.getAttribute('href') === '#' + el.id)
  );

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            $$('.nav-link').forEach(link => link.classList.remove('active'));
            const active = $(`.nav-link[href="#${entry.target.id}"]`);
            if (active) active.classList.add('active');
          }
        });
      },
      { rootMargin: `-${getComputedStyle(document.documentElement).getPropertyValue('--nav-height').trim()} 0px -60% 0px` }
    );

    sections.forEach(section => observer.observe(section));
  }
})();

/* ============================================================
   3. MOBILE NAVIGATION TOGGLE
   ============================================================ */
(function initMobileNav() {
  const hamburger = $('#hamburger');
  const navMenu   = $('#navMenu');
  if (!hamburger || !navMenu) return;

  const toggle = (open) => {
    hamburger.classList.toggle('open', open);
    navMenu.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('open');
    toggle(!isOpen);
  });

  // Close on nav link click
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => toggle(false));
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) {
      toggle(false);
    }
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') toggle(false);
  });
})();

/* ============================================================
   4. DYNAMIC FOOTER YEAR
   ============================================================ */
(function setYear() {
  const el = $('#copyrightYear');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ============================================================
   5. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
(function initScrollReveal() {
  // Apply reveal class to key elements
  const revealTargets = [
    '.vmv-card', '.dept-card', '.academics-feature-card',
    '.news-card', '.sport-card', '.club-card',
    '.admin-card', '.pathway-step',
    '.about-intro-grid', '.philosophy-block',
    '.life-pillar', '.section-header',
    '.academic-pathway', '.contact-layout',
  ];

  revealTargets.forEach(selector => {
    $$(selector).forEach((el, i) => {
      el.classList.add('reveal');
      // Stagger siblings
      el.style.transitionDelay = `${(i % 6) * 80}ms`;
    });
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    $$('.reveal').forEach(el => observer.observe(el));
  } else {
    // Fallback for old browsers
    $$('.reveal').forEach(el => el.classList.add('visible'));
  }
})();

/* ============================================================
   6. GALLERY FILTER + LIGHTBOX
   ============================================================ */
(function initGallery() {
  const filterBtns  = $$('.filter-btn');
  const galleryItems = $$('.gallery-item');
  const lightbox    = $('#lightbox');
  const lbImg       = $('#lightboxImg');
  const lbCaption   = $('#lightboxCaption');
  const lbClose     = $('#lightboxClose');
  const lbPrev      = $('#lightboxPrev');
  const lbNext      = $('#lightboxNext');
  const lbBackdrop  = $('#lightboxBackdrop');

  if (!filterBtns.length || !galleryItems.length) return;

  // ---- Filter ----
  let activeFilter = 'all';
  let visibleItems = [];

  function applyFilter(filter) {
    activeFilter = filter;
    visibleItems = [];

    galleryItems.forEach(item => {
      const cat = item.dataset.category;
      const show = filter === 'all' || cat === filter;
      item.classList.toggle('hidden', !show);
      if (show) visibleItems.push(item);
    });

    filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
      btn.setAttribute('aria-selected', String(btn.dataset.filter === filter));
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
  });

  applyFilter('all'); // init

  // ---- Lightbox ----
  let currentIndex = 0;

  function openLightbox(item) {
    visibleItems = galleryItems.filter(i => !i.classList.contains('hidden'));
    currentIndex = visibleItems.indexOf(item);
    updateLightbox();
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.setAttribute('hidden', '');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  function updateLightbox() {
    const item = visibleItems[currentIndex];
    if (!item) return;
    lbImg.src = item.dataset.src || item.querySelector('img').src;
    lbImg.alt = item.querySelector('img').alt || '';
    lbCaption.textContent = item.dataset.caption || '';
    lbPrev.disabled = currentIndex === 0;
    lbNext.disabled = currentIndex === visibleItems.length - 1;
  }

  function prevImage() {
    if (currentIndex > 0) { currentIndex--; updateLightbox(); }
  }

  function nextImage() {
    if (currentIndex < visibleItems.length - 1) { currentIndex++; updateLightbox(); }
  }

  galleryItems.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(item); }
    });
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
  });

  lbClose.addEventListener('click', closeLightbox);
  lbBackdrop.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', prevImage);
  lbNext.addEventListener('click', nextImage);

  document.addEventListener('keydown', e => {
    if (lightbox.hasAttribute('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prevImage();
    if (e.key === 'ArrowRight') nextImage();
  });

  // Touch swipe support
  let touchStartX = 0;
  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].screenX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextImage(); else prevImage();
    }
  }, { passive: true });
})();

/* ============================================================
   7. CONTACT FORM VALIDATION
   ============================================================ */
(function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;

  const fields = {
    firstName:    { id: 'firstName',    errorId: 'firstNameError',   rule: v => v.trim().length >= 2,         msg: 'Please enter your first name (at least 2 characters).' },
    lastName:     { id: 'lastName',     errorId: 'lastNameError',    rule: v => v.trim().length >= 2,         msg: 'Please enter your last name (at least 2 characters).' },
    email:        { id: 'email',        errorId: 'emailError',       rule: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), msg: 'Please enter a valid email address.' },
    enquiryType:  { id: 'enquiryType',  errorId: 'enquiryTypeError', rule: v => v !== '',                    msg: 'Please select the nature of your enquiry.' },
    message:      { id: 'message',      errorId: 'messageError',     rule: v => v.trim().length >= 20,       msg: 'Please write a message of at least 20 characters.' },
  };

  function validateField(field) {
    const input = document.getElementById(field.id);
    const errorEl = document.getElementById(field.errorId);
    if (!input || !errorEl) return true;

    const valid = field.rule(input.value);
    input.classList.toggle('invalid', !valid);
    errorEl.textContent = valid ? '' : field.msg;
    return valid;
  }

  // Live validation on blur
  Object.values(fields).forEach(field => {
    const input = document.getElementById(field.id);
    if (!input) return;
    input.addEventListener('blur', () => validateField(field));
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) validateField(field);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();

    let allValid = true;
    Object.values(fields).forEach(field => {
      if (!validateField(field)) allValid = false;
    });

    if (!allValid) {
      // Focus first invalid
      const firstInvalid = form.querySelector('.invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Success state (demo — no actual submission)
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;

    setTimeout(() => {
      const successMsg = $('#formSuccess');
      if (successMsg) {
        successMsg.removeAttribute('hidden');
        successMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      form.reset();
      submitBtn.textContent = 'Send Message';
      submitBtn.disabled = false;
      Object.values(fields).forEach(field => {
        const input = document.getElementById(field.id);
        if (input) input.classList.remove('invalid');
      });
    }, 1000);
  });
})();

/* ============================================================
   8. BACK TO TOP BUTTON
   ============================================================ */
(function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ============================================================
   9. SMOOTH SCROLL FOR ANCHOR LINKS
   ============================================================ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Update URL hash without jumping
      history.pushState(null, '', hash);
    });
  });
})();

/* ============================================================
   10. NAVBAR POSITION HELPER (after banner dismiss)
   ============================================================ */
function adjustNavbarPosition() {
  // The navbar is sticky to the top; when the banner is removed
  // the browser reflows automatically — no manual offset needed.
  // This function is kept as a hook for future adjustments.
}

/* ============================================================
   11. IMAGE LOAD ERROR FALLBACK
   ============================================================ */
(function initImageFallbacks() {
  $$('img').forEach(img => {
    img.addEventListener('error', function() {
      // Replace broken images with a styled placeholder
      const wrapper = this.parentElement;
      this.style.display = 'none';

      if (!wrapper.querySelector('.img-fallback')) {
        const fallback = document.createElement('div');
        fallback.className = 'img-fallback';
        fallback.setAttribute('aria-hidden', 'true');
        fallback.innerHTML = `
          <div style="
            width:100%; height:100%; min-height:160px;
            background:linear-gradient(135deg,#142B4A 0%,#1a3660 100%);
            display:flex; flex-direction:column; align-items:center;
            justify-content:center; gap:8px; border-radius:inherit;
          ">
            <span style="font-size:2rem; opacity:.4">🏫</span>
            <span style="font-size:.7rem; color:rgba(255,255,255,.4); letter-spacing:1px; text-transform:uppercase;">Image placeholder</span>
          </div>`;
        wrapper.appendChild(fallback);
      }
    });
  });
})();

/* ============================================================
   12. ACCESSIBILITY — focus trap in mobile nav & lightbox
   ============================================================ */
(function initFocusTraps() {
  function trapFocus(container) {
    const focusable = container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    container.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
      }
    });
  }

  const lightbox = $('#lightbox');
  if (lightbox) trapFocus(lightbox);
})();

/* ============================================================
   13. SPORTS GALLERY — lightbox integration for .sg-item cards
   ============================================================ */
(function initSportsGallery() {
  const sgItems  = $$('.sg-item');
  if (!sgItems.length) return;

  const lightbox  = $('#lightbox');
  const lbImg     = $('#lightboxImg');
  const lbCaption = $('#lightboxCaption');
  const lbClose   = $('#lightboxClose');
  const lbPrev    = $('#lightboxPrev');
  const lbNext    = $('#lightboxNext');
  const lbBackdrop = $('#lightboxBackdrop');
  if (!lightbox) return;

  let sgIndex = 0;

  function openSgLightbox(item) {
    sgIndex = sgItems.indexOf(item);
    updateSgLightbox();
    lightbox.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function updateSgLightbox() {
    const item = sgItems[sgIndex];
    if (!item) return;
    const src = item.dataset.src || item.querySelector('img').src;
    const alt = item.querySelector('img').alt || '';
    const cap = item.dataset.caption || '';
    if (lbImg) { lbImg.src = src; lbImg.alt = alt; }
    if (lbCaption) lbCaption.textContent = cap;
    if (lbPrev) lbPrev.disabled = sgIndex === 0;
    if (lbNext) lbNext.disabled = sgIndex === sgItems.length - 1;
  }

  // Click on the card image (not the button) also opens lightbox
  sgItems.forEach(item => {
    // The .sg-zoom button
    const zoomBtn = item.querySelector('.sg-zoom');
    if (zoomBtn) {
      zoomBtn.addEventListener('click', e => {
        e.stopPropagation();
        openSgLightbox(item);
      });
    }
    // Clicking the image itself
    item.querySelector('img').addEventListener('click', () => openSgLightbox(item));
    // Keyboard support
    item.setAttribute('tabindex', '0');
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSgLightbox(item); }
    });
  });

  // Re-use existing lightbox nav buttons
  // Attach separate sg handlers (the main gallery handler won't interfere
  // because they check the visible gallery items array separately)
  if (lbPrev) lbPrev.addEventListener('click', () => {
    if (sgIndex > 0) { sgIndex--; updateSgLightbox(); }
  });
  if (lbNext) lbNext.addEventListener('click', () => {
    if (sgIndex < sgItems.length - 1) { sgIndex++; updateSgLightbox(); }
  });
})();

/* ============================================================
   INIT LOG
   ============================================================ */
console.log(
  '%cBaricho Boys National High School\n%cStudent showcase website — All interactions initialised.',
  'color:#C5A059;font-size:14px;font-weight:bold;',
  'color:#888;font-size:11px;'
);
