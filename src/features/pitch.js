// @ts-check

import { HOTEL_CONFIG, ROOMS } from '../data/hotel.js';
import {
  PITCH_AUDIT_SCORES,
  PITCH_NOTES,
  PITCH_STEPS,
  PITCH_TIERS,
  PITCH_TIMELINE,
} from '../data/pitch.js';
import {
  buildMailtoUrl,
  formatDisplayDate,
  formatPKR,
  isValidEmail,
  nightsBetween,
} from '../lib/format.js';
import {
  bindDialogClose,
  closeDialog,
  openDialog,
  openExternalMailto,
  qs,
  qsa,
} from '../lib/dom.js';
import {
  getRoomRate,
  getStoreState,
  incrementCounter,
  setAnnouncement,
  setDiscountPct,
  setRoomRate,
  subscribeStore,
} from '../state/hotelStore.js';
import { goToBooking, openEnquiryDialog } from './booking.js';

function loadPitchStylesheet() {
  if (qs('link[data-pitch-css]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'css/pitch.css';
  link.setAttribute('data-pitch-css', '1');
  document.head.appendChild(link);
}

function mountPitchUI() {
  document.body.classList.add('pitch-mode', 'notes-on');

  // Top pitch ribbon
  const ribbon = document.createElement('div');
  ribbon.className = 'ribbon';
  ribbon.innerHTML = `
    <div class="wrap">
      <span><b>Redesign concept</b> &nbsp;Grand Montis, Thandiani — demo for the client pitch</span>
      <span class="actions">
        <button class="pitch-start js-start-pitch" type="button">▶ Guided pitch</button>
        <label><input type="checkbox" id="notesToggle" checked> Concept notes</label>
      </span>
    </div>
  `;
  document.body.prepend(ribbon);

  // Header account triggers (injected cleanly into nav)
  const mainNav = qs('#mainNav');
  if (mainNav) {
    ['Register', 'Sign in'].forEach((label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-acct';
      btn.setAttribute('data-account', label);
      btn.textContent = label;
      mainNav.appendChild(btn);
    });
  }

  // Concept notes attached to their semantic anchors
  PITCH_NOTES.forEach((n) => {
    const target = qs(n.anchor);
    if (!target) return;
    const note = document.createElement('div');
    note.className = `note${n.extraClass ? ` ${n.extraClass}` : ''}`;
    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = n.num;
    const body = document.createElement('span');
    const b = document.createElement('b');
    b.textContent = `${n.title} `;
    body.append(b, n.text);
    note.append(num, body);
    target.appendChild(note);
  });

  // Owner console (#demo) & Audit/Investment pitch (#pitch) before #location
  const locationSec = qs('#location');
  if (locationSec && locationSec.parentElement) {
    const demoSec = document.createElement('section');
    demoSec.className = 'demo-sec';
    demoSec.id = 'demo';
    demoSec.innerHTML = `
      <div class="wrap">
        <div class="sec-head">
          <div class="eyebrow eyebrow--light">Live demo project</div>
          <h2>Try it like a guest. <em>Run it like an owner.</em></h2>
          <p>Change a rate. Watch the site update. That is the control the hotel gets.</p>
        </div>
        <details class="quiet-collapse" id="demoCollapse"><summary>Owner console · live demo — open</summary>
          <div class="demo-grid">
            <div class="demo-panel">
              <h3>Owner console</h3>
              <p>Tonight&rsquo;s rates, discount and announcement.</p>
              ${ROOMS.map(
                (r) => `
                <div class="rate-row">
                  <label for="rate-${r.id}">${r.name}<small>Rs / night · ${r.wasRate ? `special (was ${r.wasRate.toLocaleString('en-US')})` : 'published'}</small></label>
                  <input id="rate-${r.id}" type="number" min="0" step="500" value="${r.rate}" data-rate-input="${r.name}">
                </div>`
              ).join('')}
              <div class="rate-row">
                <label for="demoDiscount">Direct-booking discount<small>Only for guests who book here</small></label>
                <span>
                  <input type="range" id="demoDiscount" min="0" max="30" value="0">
                  <b id="demoDiscountOut">0% off</b>
                </span>
              </div>
              <div class="rate-row">
                <label for="demoAnnounceInput">Announcement bar<small>Shown to every guest, instantly</small></label>
                <input type="text" id="demoAnnounceInput" value="Message the desk for this weekend's availability">
              </div>
            </div>
            <div class="demo-panel">
              <h3>What the guest sees</h3>
              <p>Live preview from the booking form with the rooms.</p>
              <div class="announce" id="demoAnnounce">Message the desk for this weekend&rsquo;s availability</div>
              <div class="estimate">
                <div><span>Room</span><b id="estRoom">Deluxe Room</b></div>
                <div><span>Dates</span><b id="estDates">—</b></div>
                <div><span>Nightly rate</span><b id="estRate">—</b></div>
                <div><span>Direct discount</span><b id="estDiscount">—</b></div>
                <div class="total"><span>Estimated total</span><b id="estTotal">—</b></div>
              </div>
              <button class="btn" id="demoEnquiryBtn" type="button">Send this as a guest enquiry</button>
              <p class="roi-footnote">Opens WhatsApp to ${HOTEL_CONFIG.phoneDisplay}, pre-filled.</p>
            </div>
          </div>
          <div class="counters" aria-label="Demo session activity">
            <div class="counter"><b id="cntEnquiry">0</b><span>Enquiries started</span></div>
            <div class="counter"><b id="cntRoom">0</b><span>Room views</span></div>
            <div class="counter"><b id="cntFloor">0</b><span>Tour stops explored</span></div>
            <div class="counter"><b id="cntGallery">0</b><span>Gallery views</span></div>
          </div>
          <p class="demo-caption">This session&rsquo;s counters — a monthly report in the final build.</p>
          <div class="demo-panel roi">
            <h3>What direct bookings are worth</h3>
            <p>Direct bookings save the agent commission. Your numbers:</p>
            <div class="roi-grid">
              <label>Bookings per month (all channels)<input type="number" id="roiBookings" value="60" min="0"></label>
              <label>Agent commission %<input type="number" id="roiCommission" value="18" min="0" max="60"></label>
              <label>Share shifted to direct %<input type="number" id="roiShift" value="40" min="0" max="100"></label>
              <div class="roi-out"><small>Commission kept by the hotel</small><b id="roiMonthly">—</b><span id="roiYearly">—</span></div>
            </div>
            <p class="roi-footnote">Based on the published rates above.</p>
          </div>
        </details>
        <div class="note"><span class="num">★</span><span><b>This is the renewal argument.</b> The site reports its own bookings every month. When the owner can see “the website produced 24 direct bookings and saved PKR X in commission”, the fee stops being a cost and becomes the cheapest sales channel they own.</span></div>
      </div>
    `;
    locationSec.parentElement.insertBefore(demoSec, locationSec);
  }

  const finalSec = qs('.final');
  if (finalSec && finalSec.parentElement) {
    const pitchSec = document.createElement('section');
    pitchSec.className = 'pitch-sec';
    pitchSec.id = 'pitch';
    pitchSec.innerHTML = `
      <div class="wrap">
        <div class="sec-head">
          <div class="eyebrow">Why rebuild · the pitch</div>
          <h2>A sellable hotel. <em>An unsellable website.</em></h2>
          <p>The hotel sells itself. The website doesn&rsquo;t.</p>
        </div>
        <details class="quiet-collapse light" id="pitchCollapse"><summary>Audit scores · today vs. this build — open</summary>
          <div>
            ${PITCH_AUDIT_SCORES.map(
              (s) => `
              <div class="score-row"><b>${s.label}</b><div class="score-bar"><i style="width:${s.pct}%"></i></div><span class="val">${s.value}</span></div>`
            ).join('')}
          </div>
          <div class="ba-grid">
            <div class="ba">
              <h3>Today</h3>
              <ul>
                <li>Unreachable from outside test routes (hosting/firewall)</li>
                <li>“-144% Off” Royal Suite bug; guests ask “rent per day?” on Facebook</li>
                <li>Agents sell a PKR 79,999 package the hotel never listed</li>
                <li>Room names disagree with social media</li>
                <li>Thin pages, duplicate meta, login page in Google</li>
                <li>4.5★ / 87 reviews — shown nowhere</li>
              </ul>
            </div>
            <div class="ba after">
              <h3>With this build</h3>
              <ul>
                <li>Dates to WhatsApp enquiry in one tap</li>
                <li>Hotel film + scrollable 3D model tour</li>
                <li>Every current feature kept</li>
                <li>Real rates, occupancy, discount maths fixed</li>
                <li>Offers priced by the hotel</li>
                <li>Road &amp; parking questions answered upfront</li>
                <li>Monthly report: bookings &amp; commission saved</li>
              </ul>
            </div>
          </div>
        </details>
        <div class="sec-head sec-head--spaced">
          <div class="eyebrow">Investment</div>
          <h2>Three ways in. <em>One signature.</em></h2>
          <p>Design, build, booking funnel, SEO, training, 30 days&rsquo; support.</p>
        </div>
        <div class="tier-grid">
          ${PITCH_TIERS.map(
            (t) => `
            <article class="tier${t.featured ? ' sig' : ''}">
              ${t.badge ? `<span class="badge">${t.badge}</span>` : ''}
              <h3>${t.name}</h3>
              <div class="price">${t.price}</div>
              <ul>${t.items.map((item) => `<li>${item}</li>`).join('')}</ul>
              <div class="foot"><button type="button" class="${t.featured ? 'btn' : 'link-btn'}" data-tier="${t.tierValue}">${t.ctaLabel}</button></div>
            </article>`
          ).join('')}
        </div>
        <div class="timeline" aria-label="Six week timeline">
          ${PITCH_TIMELINE.map((w) => `<div><b>${w.week}</b><span>${w.task}</span></div>`).join('')}
        </div>
        <div class="note"><span class="num">$</span><span><b>How to present this:</b> don't sell a website — sell the bookings. Walk the audit scores, scroll the 3D model from day to night, change a rate live in the demo, then show the commission maths. The $3,500 Signature tier is the anchor because the 3D model tour, hotel scroll film and owner console only live there.</span></div>
      </div>
    `;
    finalSec.parentElement.insertBefore(pitchSec, finalSec);
  }

  // Guided pitch presenter bar + account dialog
  const pitchBar = document.createElement('div');
  pitchBar.className = 'pitch-bar';
  pitchBar.id = 'pitchBar';
  pitchBar.setAttribute('role', 'dialog');
  pitchBar.setAttribute('aria-label', 'Guided pitch');
  pitchBar.innerHTML = `
    <div class="step" id="pitchStep">Guided pitch</div>
    <h3 id="pitchTitle"></h3>
    <p id="pitchText"></p>
    <div class="row">
      <button id="pitchPrev" type="button">← Back</button>
      <button id="pitchNext" class="primary" type="button">Next →</button>
      <button id="pitchAuto" type="button" aria-pressed="false">▶ Auto-play</button>
      <button id="pitchExit" type="button">Exit</button>
      <span class="count" id="pitchCount"></span>
    </div>
  `;
  document.body.appendChild(pitchBar);

  const acctDlg = document.createElement('dialog');
  acctDlg.id = 'accountDialog';
  acctDlg.setAttribute('aria-labelledby', 'acctTitle');
  acctDlg.innerHTML = `
    <button type="button" class="modal-close" id="acctClose" aria-label="Close">✕</button>
    <div class="modal-in">
      <div class="eyebrow">Grand Montis guest account</div>
      <h3 id="acctTitle">Register</h3>
      <p id="acctSub">Create your guest account for faster bookings and community offers.</p>
      <form class="touch-form" id="acctForm" novalidate>
        <label>Name<input type="text" id="acctName" autocomplete="name" placeholder="Your name"></label>
        <label>Email address<input type="email" id="acctEmail" required autocomplete="email" placeholder="you@example.com"></label>
        <p class="form-error" id="acctError" role="alert" hidden></p>
        <span><button class="btn dark" type="submit" id="acctSubmit">Register by email</button></span>
      </form>
    </div>
  `;
  document.body.appendChild(acctDlg);
}

/**
 * Boots pitch mode (?pitch=1): loads pitch styles, mounts owner console & pitch UI,
 * synchronizes with hotelStore, and attaches guided pitch & account controls.
 */
export function initPitchMode() {
  loadPitchStylesheet();
  mountPitchUI();

  const notesToggle = /** @type {HTMLInputElement | null} */ (qs('#notesToggle'));
  if (notesToggle) {
    notesToggle.addEventListener('change', () => {
      document.body.classList.toggle('notes-on', notesToggle.checked);
    });
  }

  // Owner console inputs
  qsa('[data-rate-input]').forEach((inp) => {
    const input = /** @type {HTMLInputElement} */ (inp);
    input.addEventListener('input', () => {
      const room = input.getAttribute('data-rate-input') || '';
      setRoomRate(room, Number(input.value) || 0);
    });
  });

  const discInput = /** @type {HTMLInputElement | null} */ (qs('#demoDiscount'));
  if (discInput) {
    discInput.addEventListener('input', () => setDiscountPct(Number(discInput.value) || 0));
  }

  const announceInput = /** @type {HTMLInputElement | null} */ (qs('#demoAnnounceInput'));
  if (announceInput) {
    announceInput.addEventListener('input', () => setAnnouncement(announceInput.value));
  }

  ['#roiBookings', '#roiCommission', '#roiShift'].forEach((sel) => {
    qs(sel)?.addEventListener('input', renderOwnerConsole);
  });

  ['#checkin', '#checkout', '#roomSel', '#roomsCount'].forEach((sel) => {
    qs(sel)?.addEventListener('change', renderOwnerConsole);
  });

  function renderOwnerConsole() {
    const state = getStoreState();
    const discOut = qs('#demoDiscountOut');
    const announceEl = qs('#demoAnnounce');
    if (discOut) discOut.textContent = `${state.discountPct}% off`;
    if (announceEl) {
      announceEl.textContent = state.announcement || 'Message the desk for availability';
    }

    const ciVal = /** @type {HTMLInputElement | null} */ (qs('#checkin'))?.value || '';
    const coVal = /** @type {HTMLInputElement | null} */ (qs('#checkout'))?.value || '';
    const selectedRoom = /** @type {HTMLSelectElement | null} */ (qs('#roomSel'))?.value || '';
    const roomCount = Number.parseInt(
      /** @type {HTMLSelectElement | null} */ (qs('#roomsCount'))?.value || '1',
      10
    ) || 1;
    const previewRoom = selectedRoom && selectedRoom in state.rates ? selectedRoom : 'Deluxe Room';
    const nights = Math.max(1, nightsBetween(ciVal, coVal) || 1);
    const rate = getRoomRate(previewRoom);
    const gross = rate * nights * roomCount;
    const total = Math.round(gross * (1 - state.discountPct / 100));

    const estRoom = qs('#estRoom');
    const estDates = qs('#estDates');
    const estRate = qs('#estRate');
    const estDiscount = qs('#estDiscount');
    const estTotal = qs('#estTotal');

    if (estRoom) {
      estRoom.textContent = selectedRoom
        ? `${selectedRoom} × ${roomCount}`
        : `${previewRoom} (default preview)`;
    }
    if (estDates) {
      estDates.textContent =
        ciVal && coVal
          ? `${formatDisplayDate(ciVal)} → ${formatDisplayDate(coVal)} · ${nights} night${nights > 1 ? 's' : ''}`
          : 'Choose dates in the booking form';
    }
    if (estRate) estRate.textContent = `${formatPKR(rate)} × ${nights} × ${roomCount}`;
    if (estDiscount) {
      estDiscount.textContent = `−${state.discountPct}% · save ${formatPKR(gross - total)}`;
    }
    if (estTotal) estTotal.textContent = formatPKR(total);

    const rateValues = Object.values(state.rates);
    const avg = rateValues.reduce((sum, val) => sum + val, 0) / Math.max(1, rateValues.length);
    const bookings = Number(/** @type {HTMLInputElement | null} */ (qs('#roiBookings'))?.value || 0);
    const comm = Number(/** @type {HTMLInputElement | null} */ (qs('#roiCommission'))?.value || 0);
    const shift = Number(/** @type {HTMLInputElement | null} */ (qs('#roiShift'))?.value || 0);
    const monthly = bookings * (shift / 100) * avg * (comm / 100);

    const roiMonthly = qs('#roiMonthly');
    const roiYearly = qs('#roiYearly');
    if (roiMonthly) roiMonthly.textContent = `${formatPKR(monthly)} / month`;
    if (roiYearly) {
      roiYearly.textContent = `${formatPKR(monthly * 12)} a year at an average published rate of ${formatPKR(avg)}`;
    }

    const cntMap = {
      enquiry: '#cntEnquiry',
      room: '#cntRoom',
      floor: '#cntFloor',
      gallery: '#cntGallery',
    };
    Object.entries(cntMap).forEach(([key, sel]) => {
      const el = qs(sel);
      if (el) el.textContent = String(state.counters[key]);
    });
  }

  subscribeStore(renderOwnerConsole);
  renderOwnerConsole();

  qs('#demoEnquiryBtn')?.addEventListener('click', () => {
    incrementCounter('enquiry');
    const room = /** @type {HTMLSelectElement | null} */ (qs('#roomSel'))?.value || '';
    goToBooking(room, '');
  });

  qsa('[data-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = btn.getAttribute('data-tier') || '';
      openEnquiryDialog({
        title: 'Pitch follow-up ready',
        subtitle: 'Copy-paste message for the client — pricing stays in the meeting, this just opens the door.',
        lines: [
          'Assalam-o-Alaikum, thank you for your time today.',
          '',
          `As discussed, the ${tier} package rebuilds Grand Montis as a direct-booking site: a clear, premium homepage with direct booking, a scrollable 3D model of the hotel, room pages with real rates, offers you control, and a monthly bookings report.`,
          '',
          'Next step: verify the hosting reachability, confirm room rates and names, and we start Week 1. Shall I send the full proposal?',
        ],
        showWhatsApp: false,
      });
    });
  });

  // Account modal
  const acctDlg = /** @type {HTMLDialogElement | null} */ (qs('#accountDialog'));
  const acctForm = /** @type {HTMLFormElement | null} */ (qs('#acctForm'));
  const acctError = qs('#acctError');
  let acctMode = 'Register';

  qsa('[data-account]').forEach((btn) => {
    btn.addEventListener('click', () => {
      acctMode = btn.getAttribute('data-account') || 'Register';
      const title = qs('#acctTitle');
      const submit = qs('#acctSubmit');
      const sub = qs('#acctSub');
      if (title) title.textContent = acctMode;
      if (submit) submit.textContent = `${acctMode} by email`;
      if (sub) {
        sub.textContent =
          acctMode === 'Register'
            ? 'Create your guest account for faster bookings and community offers. This demo sends the request to the hotel by email — the final build adds secure sign-in.'
            : 'Welcome back. This demo requests a sign-in link from the hotel by email — the final build adds secure sign-in.';
      }
      if (acctError) acctError.hidden = true;
      openDialog(acctDlg);
    });
  });

  bindDialogClose(acctDlg, ['#acctClose']);

  acctForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = /** @type {HTMLInputElement | null} */ (qs('#acctName'))?.value.trim() || '';
    const emailInput = /** @type {HTMLInputElement | null} */ (qs('#acctEmail'));
    const email = emailInput?.value.trim() || '';

    if (!email || !isValidEmail(email)) {
      if (acctError) {
        acctError.textContent = 'Please enter a valid email address.';
        acctError.hidden = false;
      }
      emailInput?.focus();
      return;
    }

    if (acctError) acctError.hidden = true;
    const body = `Assalam-o-Alaikum Grand Montis,\n\nI would like to ${acctMode.toLowerCase()} for a guest account.\n\nName: ${name}\nEmail: ${email}`;
    openExternalMailto(
      buildMailtoUrl(HOTEL_CONFIG.email, `${acctMode} — Grand Montis guest account`, body)
    );
    closeDialog(acctDlg);
  });

  // Guided pitch presenter
  const bar = qs('#pitchBar');
  const prevBtn = /** @type {HTMLButtonElement | null} */ (qs('#pitchPrev'));
  const nextBtn = /** @type {HTMLButtonElement | null} */ (qs('#pitchNext'));
  const autoBtn = qs('#pitchAuto');
  const exitBtn = qs('#pitchExit');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stepIdx = -1;
  let autoTimer = null;

  function goStep(index) {
    stepIdx = Math.max(0, Math.min(PITCH_STEPS.length - 1, index));
    const st = PITCH_STEPS[stepIdx];
    const stepEl = qs('#pitchStep');
    const titleEl = qs('#pitchTitle');
    const textEl = qs('#pitchText');
    const countEl = qs('#pitchCount');

    if (stepEl) stepEl.textContent = `Guided pitch · Step ${stepIdx + 1} of ${PITCH_STEPS.length}`;
    if (titleEl) titleEl.textContent = st.title;
    if (textEl) textEl.textContent = st.text;
    if (countEl) countEl.textContent = `${stepIdx + 1} / ${PITCH_STEPS.length}`;
    if (prevBtn) prevBtn.disabled = stepIdx === 0;
    if (nextBtn) nextBtn.textContent = stepIdx === PITCH_STEPS.length - 1 ? 'Finish ✓' : 'Next →';

    if (st.sel === '#demo') {
      const col = /** @type {HTMLDetailsElement | null} */ (qs('#demoCollapse'));
      if (col) col.open = true;
    }
    if (st.sel === '#pitch') {
      const col = /** @type {HTMLDetailsElement | null} */ (qs('#pitchCollapse'));
      if (col) col.open = true;
    }

    if (st.tour || st.film) {
      const secEl = qs(st.tour ? '#tour' : '#film');
      if (secEl) {
        const total = secEl.offsetHeight - window.innerHeight;
        const y = secEl.getBoundingClientRect().top + window.scrollY + total * 0.55;
        window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
        if (st.tour) incrementCounter('floor');
      }
    } else {
      const target = qs(st.sel);
      if (target) {
        target.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: st.sel === '.tier-grid' ? 'center' : 'start',
        });
      }
    }
  }

  function stopAuto() {
    if (autoTimer !== null) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
    if (autoBtn) {
      autoBtn.textContent = '▶ Auto-play';
      autoBtn.setAttribute('aria-pressed', 'false');
    }
  }

  function exitPitch() {
    stopAuto();
    bar?.classList.remove('on');
    stepIdx = -1;
  }

  qsa('.js-start-pitch').forEach((btn) => {
    btn.addEventListener('click', () => {
      bar?.classList.add('on');
      goStep(0);
    });
  });

  nextBtn?.addEventListener('click', () => {
    if (stepIdx >= PITCH_STEPS.length - 1) exitPitch();
    else goStep(stepIdx + 1);
  });

  prevBtn?.addEventListener('click', () => goStep(stepIdx - 1));
  exitBtn?.addEventListener('click', exitPitch);

  autoBtn?.addEventListener('click', () => {
    if (autoTimer !== null) {
      stopAuto();
      return;
    }
    autoBtn.textContent = '⏸ Pause';
    autoBtn.setAttribute('aria-pressed', 'true');
    autoTimer = window.setInterval(() => {
      if (stepIdx >= PITCH_STEPS.length - 1) exitPitch();
      else goStep(stepIdx + 1);
    }, 7000);
  });

  document.addEventListener('keydown', (event) => {
    if (!bar?.classList.contains('on')) return;
    if (event.key === 'ArrowRight') nextBtn?.click();
    else if (event.key === 'ArrowLeft') prevBtn?.click();
    else if (event.key === 'Escape') exitPitch();
  });
}
