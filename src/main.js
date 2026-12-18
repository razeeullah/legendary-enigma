// @ts-check

import { initNavigation } from './features/navigation.js';
import { initBooking } from './features/booking.js';
import { initContactAndCookies } from './features/contact.js';
import { initGallery } from './features/gallery.js';
import { initScrollFilm } from './features/scrollFilm.js';
import { initTour3D } from './features/tour3d/index.js';

function bootstrap() {
  initNavigation();
  initBooking();
  initContactAndCookies();
  initGallery();
  initScrollFilm();
  initTour3D();

  const isPitchMode = new URLSearchParams(window.location.search).get('pitch') === '1';
  if (isPitchMode) {
    import('./features/pitch.js').then(({ initPitchMode }) => {
      initPitchMode();
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
