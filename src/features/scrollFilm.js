// @ts-check

import { qs, qsa } from '../lib/dom.js';

/**
 * Initializes the scroll-scrubbed Grand Montis hotel film section,
 * including lazy video preload, chapter dots, and reduced-motion playback controls.
 */
export function initScrollFilm() {
  const sec = qs('#film');
  const video = /** @type {HTMLVideoElement | null} */ (qs('#filmVideo'));
  if (!sec || !video) return;

  const caps = qsa('.film-cap', sec);
  const dots = qsa('.film-dot', sec);
  const fill = qs('#filmFill');
  const hint = qs('#filmHint');
  const playBtn = qs('#filmPlay');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FILM_PLAYBACK_RATE = 0.72;
  const SCROLL_DAMPING = 0.065;

  let duration = 36.17;
  let shown = 0;
  let playing = false;
  let playScrollY = 0;
  let rafId = null;
  let activeIndex = -1;

  video.defaultPlaybackRate = FILM_PLAYBACK_RATE;
  video.playbackRate = FILM_PLAYBACK_RATE;

  if (reduced && hint) {
    hint.textContent = 'Press play to watch the film';
  }

  video.addEventListener('loadedmetadata', () => {
    if (video.duration && Number.isFinite(video.duration)) {
      duration = video.duration;
    }
  });

  video.addEventListener('error', () => {
    if (hint) hint.textContent = 'Hotel film preview unavailable offline';
    if (playBtn) playBtn.setAttribute('disabled', 'true');
  });

  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function readScrollProgress() {
    const total = sec.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp01(-sec.getBoundingClientRect().top / total);
  }

  function setChapter(progress) {
    let idx = 0;
    caps.forEach((cap, i) => {
      const threshold = Number.parseFloat(cap.getAttribute('data-at') || '0');
      if (progress >= threshold - 0.001) idx = i;
    });

    if (idx !== activeIndex) {
      activeIndex = idx;
      caps.forEach((cap, i) => {
        cap.classList.toggle('active', i === idx);
        if (i === idx) cap.removeAttribute('aria-hidden');
        else cap.setAttribute('aria-hidden', 'true');
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === idx);
        if (i === idx) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    if (fill) fill.style.transform = `scaleY(${progress})`;
    if (hint) hint.style.opacity = progress > 0.015 || playing ? '0' : '1';
  }

  function tick() {
    rafId = requestAnimationFrame(tick);
    if (playing) {
      shown = clamp01(video.currentTime / duration);
      setChapter(shown);
      return;
    }

    const target = readScrollProgress();
    shown += (target - shown) * SCROLL_DAMPING;
    if (Math.abs(target - shown) < 0.0004) shown = target;
    setChapter(shown);

    if (reduced) return;
    const targetTime = shown * Math.max(0, duration - 0.05);
    if (
      video.readyState >= 1 &&
      !video.seeking &&
      Math.abs(video.currentTime - targetTime) > 0.04
    ) {
      try {
        video.currentTime = targetTime;
      } catch {
        // Ignore seek error while metadata buffers
      }
    }
  }

  function startLoop() {
    if (rafId === null) tick();
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  if ('IntersectionObserver' in window) {
    const activeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) startLoop();
          else if (!playing) stopLoop();
        });
      },
      { rootMargin: '20% 0px' }
    );
    activeObserver.observe(sec);

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.preload = 'auto';
            if (video.readyState < 2) video.load();
            preloadObserver.disconnect();
          }
        });
      },
      { rootMargin: '180% 0px' }
    );
    preloadObserver.observe(sec);
  } else {
    startLoop();
  }

  function updatePlayButton() {
    if (!playBtn) return;
    if (playing) {
      playBtn.textContent = '❚❚ Pause';
      playBtn.setAttribute('aria-label', 'Pause the hotel film');
    } else {
      playBtn.textContent = shown >= 0.99 ? '↺ Replay film' : '▶ Play film';
      playBtn.setAttribute('aria-label', 'Play the hotel film');
    }
  }

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      if (playing) {
        playing = false;
        video.pause();
        shown = readScrollProgress();
        updatePlayButton();
        return;
      }
      if (shown >= 0.99 || video.ended) video.currentTime = 0;
      video.playbackRate = FILM_PLAYBACK_RATE;
      playing = true;
      playScrollY = window.scrollY;
      startLoop();
      const promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {
          playing = false;
          updatePlayButton();
        });
      }
      updatePlayButton();
    });
  }

  video.addEventListener('ended', () => {
    playing = false;
    shown = 1;
    setChapter(1);
    updatePlayButton();
  });

  window.addEventListener(
    'scroll',
    () => {
      if (playing && Math.abs(window.scrollY - playScrollY) > 6) {
        playing = false;
        video.pause();
        shown = readScrollProgress();
        updatePlayButton();
      }
    },
    { passive: true }
  );

  dots.forEach((dot) => {
    const at = Number.parseFloat(dot.getAttribute('data-go') || '0');
    dot.style.top = `${at * 100}%`;
    dot.addEventListener('click', () => {
      const total = sec.offsetHeight - window.innerHeight;
      const y = sec.offsetTop + at * total;
      window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  setChapter(0);
}
