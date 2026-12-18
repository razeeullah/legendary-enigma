// @ts-check

import { initNavigation } from './features/navigation.js';

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initNavigation);
} else {
  initNavigation();
}
