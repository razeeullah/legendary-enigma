// @ts-check

import { qs, qsa } from '../../lib/dom.js';
import { getStoreState, incrementCounter, setSnowOn, subscribeStore } from '../../state/hotelStore.js';
import { loadThree } from './loadThree.js';
import { createMaterials, createSeededRandom } from './textures.js';
import { buildHotelModel } from './model.js';
import { createSnowSystem } from './snow.js';
import { createLightingSystem } from './lighting.js';

const CAMERA_STOPS = [
  { pos: [3, 10.5, 63], tgt: [1, 10, -8] },
  { pos: [-7, 12.5, 35], tgt: [5.8, 12, -4] },
  { pos: [25, 13, 37], tgt: [18, 12, -4] },
  { pos: [-21, 12, 59], tgt: [0, 10, -6] },
  { pos: [3, 10.5, 63], tgt: [1, 10, -8] },
];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Initializes the scrollable 3D hotel tour with non-WebGL caption plumbing,
 * Snow toggle synchronized with hotelStore, and lazy-loaded Three.js rendering.
 */
export function initTour3D() {
  const tour = qs('#tour');
  const stage = qs('#ptourStage');
  const canvas = /** @type {HTMLCanvasElement | null} */ (qs('#mtourCanvas'));
  const fill = qs('#tourFill');
  const count = qs('#tourCount');
  const prev = /** @type {HTMLButtonElement | null} */ (qs('#tourPrev'));
  const next = /** @type {HTMLButtonElement | null} */ (qs('#tourNext'));
  const dragHint = qs('#mtourDrag');
  const snowBtn = qs('#snowToggle');

  if (!tour || !stage || !canvas || !fill || !count || !prev || !next) return;

  const caps = qsa('.ptour-cap', tour);
  const dots = qsa('.tour-dot', tour);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Snow toggle state synchronized with hotelStore
  const syncSnowButton = () => {
    const { snowOn } = getStoreState();
    if (snowBtn) snowBtn.setAttribute('aria-pressed', snowOn ? 'true' : 'false');
    document.body.classList.toggle('snow-on', snowOn);
  };
  syncSnowButton();
  subscribeStore(syncSnowButton);
  if (snowBtn) {
    snowBtn.addEventListener('click', () => {
      setSnowOn(!getStoreState().snowOn);
    });
  }

  // Scroll / caption plumbing (works even without WebGL)
  let targetP = 0;
  let currentP = -1;
  let activeIdx = -1;

  function readScroll() {
    const total = tour.offsetHeight - window.innerHeight;
    targetP = total > 0 ? clamp(-tour.getBoundingClientRect().top / total, 0, 1) : 0;
  }

  function goTo(i) {
    const idx = clamp(i, 0, 4);
    const total = tour.offsetHeight - window.innerHeight;
    const y = tour.getBoundingClientRect().top + window.scrollY + (idx / 4) * total;
    window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }

  function setStop(p) {
    fill.style.transform = `scaleY(${p})`;
    const i = Math.round(p * 4);
    if (i !== activeIdx) {
      activeIdx = i;
      caps.forEach((c, j) => {
        c.classList.toggle('active', j === i);
        if (j === i) c.removeAttribute('aria-hidden');
        else c.setAttribute('aria-hidden', 'true');
        /** @type {any} */ (c).inert = j !== i;
        qsa('a, button', c).forEach((el) => {
          /** @type {HTMLElement} */ (el).tabIndex = j === i ? 0 : -1;
        });
      });
      dots.forEach((d, j) => d.classList.toggle('active', j === i));
      count.textContent = `Stop ${i + 1} of 5`;
      prev.disabled = i === 0;
      next.disabled = i === 4;
    }
  }

  dots.forEach((d) => {
    d.addEventListener('click', () => {
      incrementCounter('floor');
      goTo(Number(d.getAttribute('data-go')));
    });
  });
  prev.addEventListener('click', () => {
    incrementCounter('floor');
    goTo(activeIdx - 1);
  });
  next.addEventListener('click', () => {
    incrementCounter('floor');
    goTo(activeIdx + 1);
  });

  let webglStarted = false;
  window.addEventListener(
    'scroll',
    () => {
      readScroll();
      if (!webglStarted) {
        currentP = targetP;
        setStop(currentP);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', readScroll);
  readScroll();
  currentP = targetP;
  setStop(currentP);

  // Lazy-load Three.js only as the visitor nears the 3D tour
  async function bootScene() {
    if (webglStarted) return;
    webglStarted = true;

    let THREE;
    try {
      THREE = await loadThree();
    } catch {
      stage.classList.add('no-webgl');
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    } catch {
      stage.classList.add('no-webgl');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xc4d9e4, 150, 360);
    const camera = new THREE.PerspectiveCamera(42, 1.6, 0.5, 600);

    const prng = createSeededRandom(20261215);
    const materials = createMaterials(THREE, prng);
    const model = buildHotelModel(THREE, scene, materials, prng);
    const lighting = createLightingSystem(THREE, scene, renderer, model, prng);
    const snowSys = createSnowSystem(THREE, scene, model, materials, prng);

    let modeM = 0;
    let modeTarget = 0;
    let manualMode = null;
    let snowT = getStoreState().snowOn ? 1 : 0;

    let dragAz = 0;
    let dragPol = 0;
    let tDragAz = 0;
    let tDragPol = 0;
    let dragging = false;
    let lastPX = 0;
    let lastPY = 0;

    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastPX = e.clientX;
      lastPY = e.clientY;
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      if (dragHint) dragHint.classList.add('gone');
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      tDragAz = clamp(tDragAz - (e.clientX - lastPX) * 0.0026, -0.55, 0.55);
      tDragPol = clamp(tDragPol - (e.clientY - lastPY) * 0.0014, -0.12, 0.3);
      lastPX = e.clientX;
      lastPY = e.clientY;
    });
    ['pointerup', 'pointercancel'].forEach((ev) => {
      canvas.addEventListener(ev, () => {
        dragging = false;
      });
    });

    const modeBtns = qsa('.mtour-tools [data-mode]', tour);
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = btn.getAttribute('data-mode');
        manualMode = v === 'auto' ? null : Number(v);
        modeBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        incrementCounter('floor');
      });
    });

    const explodeBtn = qs('#mtourExplode', tour);
    let explodeT = 0;
    let explodeTarget = 0;
    if (explodeBtn) {
      explodeBtn.addEventListener('click', () => {
        explodeTarget = explodeTarget ? 0 : 1;
        explodeBtn.setAttribute('aria-pressed', explodeTarget ? 'true' : 'false');
        incrementCounter('floor');
      });
    }

    function resize() {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      snowSys.snowUni.uPx.value = renderer.getPixelRatio();
      camera.aspect = w / h;
      camera.fov = camera.aspect < 0.8 ? 56 : camera.aspect < 1.2 ? 47 : 42;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();

    function camAt(p, outPos, outTgt) {
      const x = clamp(p, 0, 1) * 4;
      const i = Math.min(3, Math.floor(x));
      let t = x - i;
      t = t * t * (3 - 2 * t);
      const a = CAMERA_STOPS[i];
      const b = CAMERA_STOPS[i + 1];
      for (let k = 0; k < 3; k++) {
        outPos[k] = lerp(a.pos[k], b.pos[k], t);
        outTgt[k] = lerp(a.tgt[k], b.tgt[k], t);
      }
    }

    const pos = [0, 0, 0];
    const tgt = [0, 0, 0];
    let lastT = performance.now();
    let elapsed = 0;

    function frame(now) {
      requestAnimationFrame(frame);
      if (now - lastT < 32) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      elapsed += dt;

      const r = tour.getBoundingClientRect();
      if (r.top > window.innerHeight * 1.35 || r.bottom < -window.innerHeight * 0.35) return;

      const k = reduced ? 1 : 1 - Math.pow(0.0018, dt);
      currentP += (targetP - currentP) * k;
      if (Math.abs(targetP - currentP) < 0.0004) currentP = targetP;
      setStop(currentP);

      modeTarget =
        manualMode !== null ? manualMode : smooth(0.5, 0.7, currentP) + smooth(0.78, 0.94, currentP);
      modeM += (modeTarget - modeM) * (reduced ? 1 : Math.min(1, dt * 2.6));
      if (Math.abs(modeTarget - modeM) < 0.002) modeM = modeTarget;
      lighting.applyMode(modeM);

      if (Math.abs(modeTarget - modeM) > 0.002 || Math.abs(explodeTarget - explodeT) > 0.002) {
        renderer.shadowMap.needsUpdate = true;
      }

      explodeT += (explodeTarget - explodeT) * (reduced ? 1 : Math.min(1, dt * 3.2));
      model.roofs.forEach((m) => {
        const lift = m === model.liftCap ? 4.6 : 3.1;
        m.position.y = m.userData.baseY + explodeT * lift;
      });

      if (model.liftCab && !reduced) {
        model.liftCab.position.y = 11 + Math.sin(elapsed * 0.22) * 7.6;
      }

      camAt(currentP, pos, tgt);
      dragAz += (tDragAz - dragAz) * Math.min(1, dt * 6);
      dragPol += (tDragPol - dragPol) * Math.min(1, dt * 6);
      const sway = reduced ? 0 : Math.sin(elapsed * 0.14) * 0.012;
      const dx = pos[0] - tgt[0];
      const dy = pos[1] - tgt[1];
      const dz = pos[2] - tgt[2];
      let dist = Math.hypot(dx, dy, dz);
      if (camera.aspect < 1) dist *= lerp(1.52, 1.04, camera.aspect);
      dist *= 1 - explodeT * 0.16;
      const az = Math.atan2(dx, dz) + dragAz + sway;
      const pol = clamp(Math.asin(clamp(dy / Math.hypot(dx, dy, dz), -1, 1)) + dragPol, -0.08, 1.05);
      camera.position.set(
        tgt[0] + dist * Math.cos(pol) * Math.sin(az),
        tgt[1] + dist * Math.sin(pol),
        tgt[2] + dist * Math.cos(pol) * Math.cos(az)
      );
      camera.lookAt(tgt[0], tgt[1], tgt[2]);

      const snowTarget = getStoreState().snowOn ? 1 : 0;
      snowT += (snowTarget - snowT) * Math.min(1, dt * 2.2);
      if (Math.abs(snowTarget - snowT) < 0.003) snowT = snowTarget;
      snowSys.updateSnow(dt, snowT, modeM, lighting);

      renderer.render(scene, camera);
    }

    lighting.applyMode(0);
    requestAnimationFrame(frame);
  }

  if ('IntersectionObserver' in window) {
    const loader = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loader.disconnect();
          bootScene();
        }
      },
      { rootMargin: '150% 0px' }
    );
    loader.observe(tour);
  } else {
    bootScene();
  }
}
