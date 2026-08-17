/* ==========================================================================
   Komanda Otchere-Jan — Portfolio
   script.js

   Plain ES6+ JavaScript. No libraries, no build step.

   Features:
   1. Footer year
   2. Mobile navigation toggle
   3. Header shadow on scroll
   4. Scroll-spy — highlights the nav link for the section you're viewing
   5. Reveal-on-scroll animation (IntersectionObserver)
   6. Contact form validation
   ========================================================================== */

'use strict';

document.addEventListener('DOMContentLoaded', function () {

  /* ------------------------------------------------------------------
     1. FOOTER YEAR
     Keeps the copyright current without editing the HTML every January.
     ------------------------------------------------------------------ */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }


  /* ------------------------------------------------------------------
     2. MOBILE NAVIGATION
     aria-expanded is kept in sync so screen readers announce the state.
     ------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('nav');

  function closeMenu() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('menu-open');
  }

  function openMenu() {
    if (!nav || !navToggle) return;
    nav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('menu-open');
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeMenu() : openMenu();
    });

    // Close the menu after tapping a link so the section is actually visible
    nav.addEventListener('click', function (event) {
      if (event.target.closest('.nav-link')) {
        closeMenu();
      }
    });

    // Escape closes the menu and returns focus to the button
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    // Reset state if the viewport grows past the mobile breakpoint
    window.addEventListener('resize', function () {
      if (window.innerWidth > 720) {
        closeMenu();
      }
    });
  }


  /* ------------------------------------------------------------------
     3. HEADER SHADOW ON SCROLL
     ------------------------------------------------------------------ */
  const header = document.getElementById('site-header');

  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  }

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });


  /* ------------------------------------------------------------------
     4. SCROLL-SPY
     Marks the nav link matching whichever section is currently in view.
     rootMargin pulls the trigger line down below the fixed header.
     ------------------------------------------------------------------ */
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

  const sections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        navLinks.forEach(function (link) {
          const isCurrent = link.getAttribute('href') === '#' + entry.target.id;
          link.classList.toggle('is-active', isCurrent);
        });
      });
    }, {
      rootMargin: '-80px 0px -60% 0px',
      threshold: 0
    });

    sections.forEach(function (section) {
      spy.observe(section);
    });
  }


  /* ------------------------------------------------------------------
     5. REVEAL ON SCROLL
     Classes are added in JS so the content is never hidden if JS fails.
     ------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll(
    '.section-title, .section-intro, .about-grid, .skill-card, .timeline-item, .project-card, .contact-grid'
  );

  const prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // animate once, then stop watching
      });
    }, {
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.05
    });

    revealTargets.forEach(function (el) {
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }


  /* ------------------------------------------------------------------
     6. CONTACT FORM VALIDATION
     The form has `novalidate` so these messages replace the browser's.

     NOTE: there is no back end here, so this only validates and shows a
     confirmation. See README.md for how to wire it to a real inbox.
     ------------------------------------------------------------------ */
  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  // Deliberately simple: something@something.something
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(input, message) {
    const field = input.closest('.field');
    const errorEl = document.getElementById(input.id + '-error');

    if (field) field.classList.toggle('has-error', Boolean(message));
    if (errorEl) errorEl.textContent = message || '';
    input.setAttribute('aria-invalid', message ? 'true' : 'false');

    return !message;
  }

  function validateField(input) {
    const value = input.value.trim();

    if (!value) {
      const label = input.previousElementSibling
        ? input.previousElementSibling.textContent
        : 'This field';
      return setFieldError(input, label + ' is required.');
    }

    if (input.type === 'email' && !EMAIL_PATTERN.test(value)) {
      return setFieldError(input, 'Please enter a valid email address.');
    }

    if (input.id === 'message' && value.length < 10) {
      return setFieldError(input, 'Please write at least 10 characters.');
    }

    return setFieldError(input, '');
  }

  if (form) {
    const fields = Array.prototype.slice.call(
      form.querySelectorAll('input, textarea')
    );

    // Validate on blur, then clear the error live as the user fixes it
    fields.forEach(function (input) {
      input.addEventListener('blur', function () {
        validateField(input);
      });

      input.addEventListener('input', function () {
        if (input.closest('.field').classList.contains('has-error')) {
          validateField(input);
        }
      });
    });

    form.addEventListener('submit', function (event) {

      if (formStatus) formStatus.textContent = '';

      // Validate every field, don't short-circuit — the user should see all errors
      const results = fields.map(validateField);
      const isValid = results.every(Boolean);

      if (!isValid) {
        const firstBad = form.querySelector('.field.has-error input, .field.has-error textarea');
        if (firstBad) firstBad.focus();
        return;
      }

      if (formStatus) {
        formStatus.textContent =
          'Thanks — your message looks good. Email me directly at kotcherejan@gmail.com and I\'ll reply shortly.';
      }

    });
  }

});
