// @ts-check

import { openDialog, closeDialog, bindDialogClose, qs, qsa } from '../lib/dom.js';
import { incrementCounter } from '../state/hotelStore.js';

/**
 * Initializes the gallery photo lightbox with keyboard navigation
 * and graceful image error handling.
 */
export function initGallery() {
  const triggers = qsa('[data-gallery]');
  const lb = /** @type {HTMLDialogElement | null} */ (qs('#lightbox'));
  const imgEl = /** @type {HTMLImageElement | null} */ (qs('#lbImg'));
  const capEl = qs('#lbCap');
  const prevBtn = qs('#lbPrev');
  const nextBtn = qs('#lbNext');

  if (!lb || !imgEl || !capEl || triggers.length === 0) return;

  let currentIndex = 0;

  function showSlide(index) {
    currentIndex = (index + triggers.length) % triggers.length;
    const trigger = triggers[currentIndex];
    const thumb = qs('img', trigger);
    const caption = trigger.getAttribute('data-cap') || '';
    if (thumb) {
      imgEl.src = thumb.getAttribute('src') || '';
      imgEl.alt = thumb.getAttribute('alt') || caption;
    }
    capEl.textContent = `${caption} · ${currentIndex + 1} / ${triggers.length}`;
  }

  imgEl.addEventListener('error', () => {
    capEl.textContent = 'Photo could not be loaded — try another image.';
  });

  triggers.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      showSlide(idx);
      incrementCounter('gallery');
      openDialog(lb);
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));

  bindDialogClose(lb, ['#lbClose']);

  document.addEventListener('keydown', (event) => {
    if (!lb.open) return;
    if (event.key === 'ArrowLeft') {
      showSlide(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      showSlide(currentIndex + 1);
    } else if (event.key === 'Escape') {
      closeDialog(lb);
    }
  });
}
