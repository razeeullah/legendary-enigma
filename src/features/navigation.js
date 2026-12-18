// @ts-check

import { qs, qsa } from '../lib/dom.js';

/**
 * Initializes sticky header state, active-section scroll spy,
 * accessible mobile navigation drawer, and progressive scroll-reveal observer.
 */
export function initNavigation() {
  const header = qs('#siteHeader');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', syncHeader, { passive: true });
    syncHeader();
  }

  const menuBtn = /** @type {HTMLButtonElement | null} */ (qs('#menuBtn'));
  const nav = qs('#mainNav');

  if (menuBtn && nav) {
    const setMenuOpen = (open) => {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    menuBtn.addEventListener('click', () => {
      const next = !nav.classList.contains('open');
      setMenuOpen(next);
    });

    qsa('a, button', nav).forEach((item) => {
      item.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('open')) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('open')) return;
      const target = /** @type {Node | null} */ (event.target);
      if (target && !nav.contains(target) && !menuBtn.contains(target)) {
        setMenuOpen(false);
      }
    });

    // Active section indicator on desktop & mobile nav
    const navLinks = qsa('a[href^="#"]', nav);
    const sectionMap = navLinks
      .map((link) => {
        const hash = link.getAttribute('href') || '';
        const sec = hash.length > 1 ? qs(hash) : null;
        return sec ? { link, sec } : null;
      })
      .filter(Boolean);

    if (sectionMap.length > 0 && 'IntersectionObserver' in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            sectionMap.forEach((item) => {
              if (!item) return;
              const active = item.sec === entry.target;
              item.link.classList.toggle('is-current', active);
              if (active) item.link.setAttribute('aria-current', 'location');
              else item.link.removeAttribute('aria-current');
            });
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );
      sectionMap.forEach((item) => item && spy.observe(item.sec));
    }
  }

  const reveals = qsa('.reveal');
  if (reveals.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('in'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  reveals.forEach((el) => observer.observe(el));
}
