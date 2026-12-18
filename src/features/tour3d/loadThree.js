// @ts-check

let threeLoadPromise = null;

/**
 * Dynamically loads the local Three.js bundle once on demand.
 * @returns {Promise<any>}
 */
export function loadThree() {
  if (typeof window !== 'undefined' && /** @type {any} */ (window).THREE) {
    return Promise.resolve(/** @type {any} */ (window).THREE);
  }
  if (threeLoadPromise) return threeLoadPromise;

  threeLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'assets/three.min.js';
    script.async = true;
    script.onload = () => {
      const three = /** @type {any} */ (window).THREE;
      if (three) resolve(three);
      else reject(new Error('THREE failed to initialize'));
    };
    script.onerror = () => reject(new Error('Failed to load assets/three.min.js'));
    document.head.appendChild(script);
  });

  return threeLoadPromise;
}
