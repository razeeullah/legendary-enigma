// @ts-check

import {
  HOTEL_CONFIG,
  OFFERS,
  ROOM_BY_NAME,
  STAY_INTENTS,
  STAY_PREFERENCES,
} from '../data/hotel.js';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatDisplayDate,
  formatPKR,
  isValidEmail,
  nightsBetween,
  toISODate,
} from '../lib/format.js';
import {
  bindDialogClose,
  closeDialog,
  copyText,
  openDialog,
  openExternalMailto,
  qs,
  qsa,
  showToast,
} from '../lib/dom.js';
import {
  calculateStayEstimate,
  getRoomMatchesForParty,
  getRoomRate,
  getStoreState,
  getUpcomingDatePresets,
  incrementCounter,
  setFunnelStep,
  setPendingPackageNote,
  subscribeStore,
  trackFunnelEvent,
  updateFunnel,
  validateOccupancy,
} from '../state/hotelStore.js';

const OFFER_BY_ID = Object.fromEntries(OFFERS.map((o) => [o.id, o]));
const INTENT_BY_ID = Object.fromEntries(STAY_INTENTS.map((i) => [i.id, i.label]));
const PREF_BY_ID = Object.fromEntries(STAY_PREFERENCES.map((p) => [p.id, p.label]));

/**
 * Opens the shared enquiry dialog (used by table reservations & contact form).
 * @param {{ title: string, subtitle: string, lines: string[], showWhatsApp?: boolean }} opts
 */
export function openEnquiryDialog({ title, subtitle, lines, showWhatsApp = true }) {
  const dlg = /** @type {HTMLDialogElement | null} */ (qs('#enquiryDialog'));
  const titleEl = qs('#dlgTitle');
  const subEl = qs('#dlgSub');
  const textEl = qs('#enquiryText');
  const waBtn = /** @type {HTMLAnchorElement | null} */ (qs('#waBtn'));
  if (!dlg || !titleEl || !subEl || !textEl || !waBtn) return;

  const body = lines.join('\n');
  titleEl.textContent = title;
  subEl.textContent = subtitle;
  textEl.textContent = body;

  if (showWhatsApp) {
    waBtn.href = buildWhatsAppUrl(HOTEL_CONFIG.whatsappDigits, body);
    waBtn.hidden = false;
  } else {
    waBtn.hidden = true;
  }

  openDialog(dlg);
}

/**
 * Scrolls to the booking funnel, pre-selecting room/package/party and focusing Step 1 or 2.
 * @param {string} [roomName]
 * @param {string} [packageNote]
 * @param {{ stayIntent?: string, targetStep?: number, roomsCount?: number }} [opts]
 */
export function goToBooking(roomName, packageNote = '', opts = {}) {
  const state = getStoreState();
  const patch = {};

  if (roomName && ROOM_BY_NAME[roomName]) {
    patch.room = roomName;
    const matches = getRoomMatchesForParty(state.funnel.adults, state.funnel.children);
    const match = matches.find((m) => m.room.name === roomName);
    if (match && match.compatible && state.funnel.roomsCount < match.recommendedRooms) {
      patch.roomsCount = match.recommendedRooms;
    }
  }
  if (typeof opts.roomsCount === 'number' && opts.roomsCount > 0) {
    patch.roomsCount = opts.roomsCount;
  }
  if (opts.stayIntent) patch.stayIntent = opts.stayIntent;
  updateFunnel(patch);
  setPendingPackageNote(packageNote);

  const hasDates =
    Boolean(state.funnel.checkin && state.funnel.checkout) &&
    nightsBetween(state.funnel.checkin, state.funnel.checkout) > 0;
  const hasRoom = Boolean(patch.room || state.funnel.room);
  const nextStep = opts.targetStep ?? (hasDates && hasRoom ? 2 : 1);
  setFunnelStep(nextStep);

  const targetWrap = qs('#bookWrap') || qs('#book');
  if (targetWrap) {
    targetWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const focusId = nextStep === 1 ? '#checkin' : '#guestName';
  const focusEl = qs(focusId);
  if (focusEl instanceof HTMLElement) {
    window.setTimeout(() => focusEl.focus({ preventScroll: true }), 420);
  }
}

/**
 * Initializes the Hero Quick-Check strip, Offer/Event-to-Funnel links,
 * 2-Step High-Converting Reservation Funnel, Room Modal, and 1-Click WhatsApp Dispatch.
 */
export function initBooking() {
  const form = /** @type {HTMLFormElement | null} */ (qs('#book'));
  const ci = /** @type {HTMLInputElement | null} */ (qs('#checkin'));
  const co = /** @type {HTMLInputElement | null} */ (qs('#checkout'));
  const stayIntentSel = /** @type {HTMLSelectElement | null} */ (qs('#stayIntent'));
  const roomSel = /** @type {HTMLInputElement | HTMLSelectElement | null} */ (qs('#roomSel'));
  const roomsCountSel = /** @type {HTMLSelectElement | null} */ (qs('#roomsCount'));
  const adultsSel = /** @type {HTMLSelectElement | null} */ (qs('#adults'));
  const childrenSel = /** @type {HTMLSelectElement | null} */ (qs('#children'));
  const driverSel = /** @type {HTMLSelectElement | null} */ (qs('#driver'));
  const arrivalIn = /** @type {HTMLInputElement | null} */ (qs('#arrival'));
  const guestNameIn = /** @type {HTMLInputElement | null} */ (qs('#guestName'));
  const guestPhoneIn = /** @type {HTMLInputElement | null} */ (qs('#guestPhone'));
  const guestEmailIn = /** @type {HTMLInputElement | null} */ (qs('#guestEmail'));
  const errorEl = qs('#bookingError');
  const datePresetsEl = qs('#datePresets');
  const roomPickerGrid = qs('#roomPickerGrid');
  const confirmPanel = qs('#funnelConfirm');
  const confirmWaLink = /** @type {HTMLAnchorElement | null} */ (qs('#funnelConfirmWaLink'));
  const contextBanner = qs('#funnelContextBanner');
  const contextText = qs('#funnelContextText');
  const contextClear = qs('#funnelContextClear');
  const mobileBar = qs('#funnelMobileBar');
  const mobileSummary = qs('#funnelMobileSummary');
  const mobileTotal = qs('#funnelMobileTotal');
  const previewText = qs('#step2PreviewText');
  const enquiryDlg = /** @type {HTMLDialogElement | null} */ (qs('#enquiryDialog'));
  const roomDlg = /** @type {HTMLDialogElement | null} */ (qs('#roomDialog'));

  // Hero Quick-Check strip elements
  const hqForm = /** @type {HTMLFormElement | null} */ (qs('#heroQuickForm'));
  const hqCi = /** @type {HTMLInputElement | null} */ (qs('#hqCheckin'));
  const hqCo = /** @type {HTMLInputElement | null} */ (qs('#hqCheckout'));
  const hqAdults = /** @type {HTMLSelectElement | null} */ (qs('#hqAdults'));
  const hqChildren = /** @type {HTMLSelectElement | null} */ (qs('#hqChildren'));
  const hqIntent = /** @type {HTMLSelectElement | null} */ (qs('#hqIntent'));
  const hqError = qs('#heroQuickError');

  if (!form || !ci || !co || !roomSel || !roomsCountSel || !adultsSel || !childrenSel) {
    return;
  }

  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86_400_000);
  const minCheckin = toISODate(today);
  const minCheckout = toISODate(tomorrow);
  const presets = getUpcomingDatePresets(today);

  [ci, hqCi].filter(Boolean).forEach((el) => {
    /** @type {HTMLInputElement} */ (el).min = minCheckin;
  });
  [co, hqCo].filter(Boolean).forEach((el) => {
    /** @type {HTMLInputElement} */ (el).min = minCheckout;
  });

  function clearFieldHighlights(root = form) {
    qsa('.field--invalid', root).forEach((f) => f.classList.remove('field--invalid'));
  }

  function showError(msg, focusInput) {
    clearFieldHighlights(form);
    if (errorEl) {
      errorEl.textContent = msg;
      errorEl.hidden = !msg;
    }
    if (msg && focusInput) {
      const box = focusInput.closest('.field');
      if (box) box.classList.add('field--invalid');
      focusInput.focus();
    }
  }

  function renderDatePresets() {
    if (!datePresetsEl) return;
    const { funnel } = getStoreState();
    datePresetsEl.innerHTML = '<span class="date-presets-label">Quick dates</span>';
    presets.forEach((p) => {
      const isActive = funnel.checkin === p.checkin && funnel.checkout === p.checkout;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-chip${isActive ? ' is-active' : ''}`;
      btn.textContent = p.label;
      btn.addEventListener('click', () => {
        showError('');
        const patch = { checkin: p.checkin, checkout: p.checkout };
        if (!getStoreState().funnel.room) {
          patch.room = getStoreState().funnel.children > 0 ? 'Standard Room' : 'Royal Suite';
        }
        updateFunnel(patch);
        trackFunnelEvent('preset_selected', { preset: p.id });
      });
      datePresetsEl.appendChild(btn);
    });
  }

  function syncInputsFromStore() {
    const { funnel } = getStoreState();
    if (ci.value !== funnel.checkin) ci.value = funnel.checkin;
    if (co.value !== funnel.checkout) co.value = funnel.checkout;
    if (stayIntentSel && stayIntentSel.value !== funnel.stayIntent) {
      stayIntentSel.value = funnel.stayIntent;
    }
    if (roomSel.value !== funnel.room) roomSel.value = funnel.room;
    if (roomsCountSel.value !== String(funnel.roomsCount)) {
      roomsCountSel.value = String(funnel.roomsCount);
    }
    if (adultsSel.value !== String(funnel.adults)) adultsSel.value = String(funnel.adults);
    if (childrenSel.value !== String(funnel.children)) childrenSel.value = String(funnel.children);
    if (driverSel && driverSel.value !== funnel.driver) driverSel.value = funnel.driver;
    if (arrivalIn && arrivalIn.value !== funnel.arrival) arrivalIn.value = funnel.arrival;
    if (guestNameIn && guestNameIn.value !== funnel.guestName) guestNameIn.value = funnel.guestName;
    if (guestPhoneIn && guestPhoneIn.value !== funnel.guestPhone) guestPhoneIn.value = funnel.guestPhone;
    if (guestEmailIn && guestEmailIn.value !== funnel.guestEmail) guestEmailIn.value = funnel.guestEmail;

    qsa('[data-pref]', form).forEach((cb) => {
      const input = /** @type {HTMLInputElement} */ (cb);
      input.checked = funnel.preferences.includes(input.value);
    });

    if (hqCi && hqCi.value !== funnel.checkin) hqCi.value = funnel.checkin;
    if (hqCo && hqCo.value !== funnel.checkout) hqCo.value = funnel.checkout;
    if (hqAdults && hqAdults.value !== String(funnel.adults)) hqAdults.value = String(funnel.adults);
    if (hqChildren && hqChildren.value !== String(funnel.children)) {
      hqChildren.value = String(funnel.children);
    }
    if (hqIntent && hqIntent.value !== funnel.stayIntent) hqIntent.value = funnel.stayIntent;
  }

  function renderStepPanes() {
    const { funnel } = getStoreState();
    qsa('[data-step-pane]', form).forEach((pane) => {
      const stepNum = Number(pane.getAttribute('data-step-pane'));
      pane.hidden = stepNum !== funnel.step;
    });
    qsa('[data-step-btn]').forEach((btn) => {
      const stepNum = Number(btn.getAttribute('data-step-btn'));
      const active = stepNum === funnel.step;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('is-done', stepNum < funnel.step);
      if (active) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    });
  }

  function renderRoomPicker() {
    if (!roomPickerGrid) return;
    const { funnel } = getStoreState();
    const nights = nightsBetween(funnel.checkin, funnel.checkout);
    const matches = getRoomMatchesForParty(funnel.adults, funnel.children);

    const recommendedName =
      funnel.stayIntent === 'honeymoon'
        ? 'Royal Suite'
        : funnel.stayIntent === 'family'
          ? 'Family Executive'
          : funnel.children > 0
            ? 'Standard Room'
            : 'Deluxe Room';

    roomPickerGrid.innerHTML = '';
    matches.forEach(({ room, compatible, recommendedRooms, reason }) => {
      const rate = getRoomRate(room.name);
      const countForCard = compatible ? Math.max(funnel.roomsCount, recommendedRooms) : funnel.roomsCount;
      const est = nights > 0 ? rate * nights * countForCard : rate;
      const isSelected = funnel.room === room.name;
      const savingsPerNight = room.wasRate && room.wasRate > rate ? room.wasRate - rate : 0;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
      btn.className = `room-choice${isSelected ? ' is-selected' : ''}${compatible ? '' : ' is-unfit'}`;
      btn.setAttribute('data-pick-room', room.name);

      const head = document.createElement('span');
      head.className = 'room-choice-head';
      const title = document.createElement('b');
      title.textContent = room.name;
      const price = document.createElement('span');
      price.textContent =
        nights > 0
          ? `${formatPKR(est)} (${nights}n)`
          : `${formatPKR(rate)} / night`;
      head.append(title, price);

      const meta = document.createElement('small');
      meta.textContent = savingsPerNight
        ? `${room.tag} · Save ${formatPKR(savingsPerNight)}/night · ${reason}`
        : `${room.tag} · ${reason}`;
      btn.append(head, meta);

      if (compatible && room.name === recommendedName) {
        const badge = document.createElement('span');
        badge.className = 'room-choice-badge';
        badge.textContent = 'Recommended for your stay';
        btn.appendChild(badge);
      }

      btn.addEventListener('click', () => {
        showError('');
        const patch = { room: room.name };
        if (compatible && funnel.roomsCount < recommendedRooms) {
          patch.roomsCount = recommendedRooms;
        }
        updateFunnel(patch);
        trackFunnelEvent('room_selected_in_funnel', { room: room.name });
      });

      roomPickerGrid.appendChild(btn);
    });
  }

  function renderSummaryPanel() {
    const state = getStoreState();
    const { funnel, pendingPackageNote } = state;
    const nights = nightsBetween(funnel.checkin, funnel.checkout);
    const est = calculateStayEstimate(
      funnel.room,
      funnel.checkin,
      funnel.checkout,
      funnel.roomsCount
    );

    const sumIntent = qs('#sumIntent');
    const sumDates = qs('#sumDates');
    const sumParty = qs('#sumParty');
    const sumRoom = qs('#sumRoom');
    const sumPackage = qs('#sumPackage');
    const sumPackageRow = qs('#sumPackageRow');
    const sumPrefs = qs('#sumPrefs');
    const sumPrefsRow = qs('#sumPrefsRow');
    const sumTotal = qs('#sumTotal');
    const sumSavings = qs('#sumSavings');
    const sumNote = qs('#sumNote');

    if (sumIntent) sumIntent.textContent = INTENT_BY_ID[funnel.stayIntent] || 'Quiet mountain stay';
    if (sumDates) {
      sumDates.textContent =
        nights > 0
          ? `${formatDisplayDate(funnel.checkin)} → ${formatDisplayDate(funnel.checkout)} (${nights} night${nights > 1 ? 's' : ''})`
          : 'Pick check-in & check-out';
    }
    if (sumParty) {
      sumParty.textContent = `${funnel.adults} adult${funnel.adults > 1 ? 's' : ''}${
        funnel.children ? `, ${funnel.children} child${funnel.children > 1 ? 'ren' : ''}` : ''
      }`;
    }
    if (sumRoom) {
      sumRoom.textContent = funnel.room
        ? `${funnel.room} × ${funnel.roomsCount}`
        : 'Select a room';
    }
    if (sumPackageRow && sumPackage) {
      sumPackageRow.hidden = !pendingPackageNote;
      sumPackage.textContent = pendingPackageNote;
    }
    if (sumPrefsRow && sumPrefs) {
      const labels = funnel.preferences.map((id) => PREF_BY_ID[id]).filter(Boolean);
      if (funnel.driver === 'Yes') labels.push('Driver accommodation');
      sumPrefsRow.hidden = labels.length === 0;
      sumPrefs.textContent = labels.join(' · ');
    }
    if (sumTotal) {
      sumTotal.textContent = est ? formatPKR(est.netTotal) : '—';
    }
    if (sumSavings) {
      if (est && est.publishedSavings > 0) {
        sumSavings.hidden = false;
        sumSavings.textContent = `Special rate saves ${formatPKR(est.publishedSavings)} vs standard Rs 22,000/night`;
      } else {
        sumSavings.hidden = true;
      }
    }
    if (sumNote) {
      if (est) {
        const discountInfo =
          est.discountPct > 0
            ? ` Includes ${est.discountPct}% direct discount (−${formatPKR(est.discountAmount)}).`
            : '';
        sumNote.textContent = `${est.nights} night${est.nights > 1 ? 's' : ''} × ${est.roomCount} room${est.roomCount > 1 ? 's' : ''} at ${formatPKR(est.nightlyRate)}/night.${discountInfo} Final total incl. breakfast, taxes & extra bedding confirmed by the desk.`;
      } else {
        sumNote.textContent =
          'Select a quick date or pick your dates and room to see your instant room estimate.';
      }
    }
  }

  function renderContextAndMobileSummary() {
    const { funnel, pendingPackageNote } = getStoreState();
    const nights = nightsBetween(funnel.checkin, funnel.checkout);
    const est = calculateStayEstimate(
      funnel.room,
      funnel.checkin,
      funnel.checkout,
      funnel.roomsCount
    );

    if (contextBanner && contextText) {
      const parts = [];
      if (funnel.room) parts.push(funnel.room);
      if (pendingPackageNote) parts.push(`${pendingPackageNote} package`);
      contextBanner.hidden = parts.length === 0;
      if (parts.length > 0) {
        contextText.textContent = `Selected: ${parts.join(' · ')}${nights > 0 ? ` (${nights} night${nights > 1 ? 's' : ''})` : ' — pick your dates below'}`;
      }
    }

    if (mobileBar && mobileSummary && mobileTotal) {
      const hasAny = Boolean(funnel.room || nights > 0);
      mobileBar.hidden = !hasAny;
      if (hasAny) {
        mobileSummary.textContent = `${funnel.room || 'Select room'}${nights > 0 ? ` · ${nights}n` : ''}`;
        mobileTotal.textContent = est ? formatPKR(est.netTotal) : 'Pick dates';
      }
    }

    qsa('[data-room-card]').forEach((card) => {
      const name = card.getAttribute('data-room-card');
      card.classList.toggle('is-selected-card', Boolean(funnel.room && name === funnel.room));
    });

    if (previewText) {
      const lines = buildReservationLines();
      previewText.textContent =
        lines.length > 0
          ? lines.join('\n')
          : 'Choose your dates, room, and name to preview your WhatsApp reservation message.';
    }
  }

  function syncRoomCardRates() {
    qsa('[data-rate-display]').forEach((el) => {
      const roomName = el.getAttribute('data-rate-display');
      if (!roomName) return;
      el.textContent = `${formatPKR(getRoomRate(roomName))} / night`;
    });
  }

  function validateStep1(focusOnError = true) {
    const { funnel } = getStoreState();
    if (!funnel.checkin || !funnel.checkout) {
      showError(
        'Please choose your check-in and check-out dates (or tap a Quick date above).',
        focusOnError ? (funnel.checkin ? co : ci) : undefined
      );
      return false;
    }
    if (funnel.checkout <= funnel.checkin) {
      showError('Check-out must be after check-in. Please adjust your dates.', focusOnError ? co : undefined);
      return false;
    }
    if (funnel.adults < 1) {
      showError('Please include at least 1 adult.', focusOnError ? adultsSel : undefined);
      return false;
    }
    if (!funnel.room) {
      showError('Please select a room category above.', focusOnError ? qs('[data-pick-room]', form) : undefined);
      return false;
    }
    const occ = validateOccupancy(funnel.room, funnel.roomsCount, funnel.adults, funnel.children);
    if (!occ.ok) {
      showError(occ.message, focusOnError ? roomsCountSel : undefined);
      return false;
    }
    showError('');
    return true;
  }

  function validateStep2(focusOnError = true) {
    const { funnel } = getStoreState();
    if (!funnel.guestName.trim()) {
      showError('Please enter your name so the front desk knows who to address.', focusOnError ? guestNameIn : undefined);
      return false;
    }
    const phoneDigits = funnel.guestPhone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      showError('Please enter a valid mobile or WhatsApp number.', focusOnError ? guestPhoneIn : undefined);
      return false;
    }
    if (funnel.guestEmail.trim() && !isValidEmail(funnel.guestEmail)) {
      showError('Please enter a valid email address or leave email blank.', focusOnError ? guestEmailIn : undefined);
      return false;
    }
    showError('');
    return true;
  }

  function buildReservationLines() {
    const { funnel, pendingPackageNote } = getStoreState();
    const est = calculateStayEstimate(
      funnel.room,
      funnel.checkin,
      funnel.checkout,
      funnel.roomsCount
    );
    if (!est) return [];

    const lines = [
      'Assalam-o-Alaikum Grand Montis,',
      'I would like to request a stay reservation:',
      '',
      `Name: ${funnel.guestName.trim() || '[Your name]'}`,
      `Phone / WhatsApp: ${funnel.guestPhone.trim() || '[Your number]'}`,
    ];
    if (funnel.guestEmail.trim()) lines.push(`Email: ${funnel.guestEmail.trim()}`);
    lines.push(
      `Stay type: ${INTENT_BY_ID[funnel.stayIntent] || 'Quiet mountain stay'}`,
      `Room: ${funnel.room}`,
      `Check-in: ${formatDisplayDate(funnel.checkin)}`,
      `Check-out: ${formatDisplayDate(funnel.checkout)}`,
      `Nights: ${est.nights}`,
      `Rooms: ${funnel.roomsCount}`,
      `Adults: ${funnel.adults}`,
      `Children: ${funnel.children}`,
      `Driver: ${funnel.driver}`
    );
    if (funnel.arrival) lines.push(`Expected arrival time: ${funnel.arrival}`);
    if (pendingPackageNote) lines.push(`Package: ${pendingPackageNote}`);

    const prefLabels = funnel.preferences.map((id) => PREF_BY_ID[id]).filter(Boolean);
    if (prefLabels.length > 0) {
      lines.push(`Requests: ${prefLabels.join('; ')}`);
    }

    lines.push(`Nightly rate: ${formatPKR(est.nightlyRate)} per room / night`);
    if (est.discountPct > 0) {
      lines.push(`Direct booking discount: ${est.discountPct}% (−${formatPKR(est.discountAmount)})`);
    }
    lines.push(
      `Estimated room total: ${formatPKR(est.netTotal)} (${est.nights} night${est.nights > 1 ? 's' : ''} × ${est.roomCount} room${est.roomCount > 1 ? 's' : ''})`,
      '',
      'Please confirm availability and final total including breakfast/taxes/extra bedding, plus advance and cancellation terms. Thank you.'
    );
    return lines;
  }

  function renderAll() {
    syncInputsFromStore();
    renderDatePresets();
    renderStepPanes();
    renderRoomPicker();
    renderSummaryPanel();
    renderContextAndMobileSummary();
    syncRoomCardRates();
  }

  function onCheckinChange(sourceInput, checkoutInput) {
    if (!sourceInput.value) return;
    const nextDay = new Date(`${sourceInput.value}T12:00:00`);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextIso = toISODate(nextDay);
    checkoutInput.min = nextIso;
    co.min = nextIso;
    if (hqCo) hqCo.min = nextIso;
    if (checkoutInput.value && checkoutInput.value <= sourceInput.value) {
      updateFunnel({ checkin: sourceInput.value, checkout: '' });
    } else {
      updateFunnel({ checkin: sourceInput.value });
    }
  }

  ci.addEventListener('change', () => {
    showError('');
    onCheckinChange(ci, co);
  });
  co.addEventListener('change', () => {
    showError('');
    updateFunnel({ checkout: co.value });
  });
  stayIntentSel?.addEventListener('change', () => updateFunnel({ stayIntent: stayIntentSel.value }));
  adultsSel.addEventListener('change', () => {
    showError('');
    updateFunnel({ adults: Number.parseInt(adultsSel.value, 10) || 1 });
  });
  childrenSel.addEventListener('change', () => {
    showError('');
    updateFunnel({ children: Number.parseInt(childrenSel.value, 10) || 0 });
  });
  roomSel.addEventListener('change', () => {
    showError('');
    updateFunnel({ room: roomSel.value });
  });
  roomsCountSel.addEventListener('change', () => {
    showError('');
    updateFunnel({ roomsCount: Number.parseInt(roomsCountSel.value, 10) || 1 });
  });
  driverSel?.addEventListener('change', () => updateFunnel({ driver: driverSel.value }));
  arrivalIn?.addEventListener('input', () => updateFunnel({ arrival: arrivalIn.value }));
  guestNameIn?.addEventListener('input', () => {
    showError('');
    updateFunnel({ guestName: guestNameIn.value });
  });
  guestPhoneIn?.addEventListener('input', () => {
    showError('');
    updateFunnel({ guestPhone: guestPhoneIn.value });
  });
  guestEmailIn?.addEventListener('input', () => {
    showError('');
    updateFunnel({ guestEmail: guestEmailIn.value });
  });

  qsa('[data-pref]', form).forEach((cb) => {
    const input = /** @type {HTMLInputElement} */ (cb);
    input.addEventListener('change', () => {
      const current = new Set(getStoreState().funnel.preferences);
      if (input.checked) current.add(input.value);
      else current.delete(input.value);
      updateFunnel({ preferences: Array.from(current) });
    });
  });

  // 2-Step navigation
  qs('#step1Next', form)?.addEventListener('click', () => {
    if (!validateStep1(true)) return;
    trackFunnelEvent('step_1_completed', { room: getStoreState().funnel.room });
    setFunnelStep(2);
    guestNameIn?.focus();
  });

  qs('#step2Back', form)?.addEventListener('click', () => {
    showError('');
    setFunnelStep(1);
  });

  qsa('[data-step-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.getAttribute('data-step-btn'));
      const current = getStoreState().funnel.step;
      if (target < current) {
        showError('');
        setFunnelStep(target);
        return;
      }
      if (target >= 2 && !validateStep1(true)) return;
      setFunnelStep(target);
    });
  });

  function showConfirmedState(channel, waUrl) {
    updateFunnel({ dispatchedChannel: channel });
    incrementCounter('enquiry');
    trackFunnelEvent(`enquiry_submitted_${channel}`, {
      room: getStoreState().funnel.room,
    });
    if (confirmWaLink && waUrl) {
      confirmWaLink.href = waUrl;
    }
    if (confirmPanel) {
      confirmPanel.hidden = false;
      const msg = qs('#funnelConfirmMsg');
      if (msg) {
        msg.textContent =
          channel === 'email'
            ? `Your email draft opened for ${HOTEL_CONFIG.email}. You can also send on WhatsApp or copy the summary below.`
            : `WhatsApp opened with your complete reservation quote for ${HOTEL_CONFIG.phoneDisplay}. If a popup blocker prevented opening, tap the button below.`;
      }
    }
  }

  // Direct 1-Click WhatsApp Dispatch on Submit
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateStep1(true)) {
      setFunnelStep(1);
      return;
    }
    if (!validateStep2(true)) return;

    const lines = buildReservationLines();
    if (lines.length === 0) return;
    const waUrl = buildWhatsAppUrl(HOTEL_CONFIG.whatsappDigits, lines.join('\n'));
    showConfirmedState('whatsapp', waUrl);
    window.open(waUrl, '_blank', 'noopener');
  });

  qs('#funnelEmailBtn', form)?.addEventListener('click', () => {
    if (!validateStep1(true)) {
      setFunnelStep(1);
      return;
    }
    if (!validateStep2(true)) return;
    const lines = buildReservationLines();
    const { funnel } = getStoreState();
    const waUrl = buildWhatsAppUrl(HOTEL_CONFIG.whatsappDigits, lines.join('\n'));
    showConfirmedState('email', waUrl);
    openExternalMailto(
      buildMailtoUrl(
        HOTEL_CONFIG.email,
        `Reservation enquiry — ${funnel.room} (${funnel.checkin} to ${funnel.checkout})`,
        lines.join('\n')
      )
    );
  });

  async function copyCurrentSummary() {
    if (!validateStep1(true)) {
      setFunnelStep(1);
      return;
    }
    if (!validateStep2(true)) return;
    const ok = await copyText(buildReservationLines().join('\n'));
    trackFunnelEvent('enquiry_copied');
    showToast(ok ? 'Reservation enquiry copied' : 'Unable to copy automatically');
  }

  qs('#funnelCopyBtn', form)?.addEventListener('click', copyCurrentSummary);
  qs('#funnelConfirmCopy', form)?.addEventListener('click', copyCurrentSummary);

  // Hero Quick-Check form wiring -> matches room & scrolls directly into funnel
  if (hqForm && hqCi && hqCo) {
    hqCi.addEventListener('change', () => {
      if (hqError) hqError.hidden = true;
      onCheckinChange(hqCi, hqCo);
    });
    hqCo.addEventListener('change', () => {
      if (hqError) hqError.hidden = true;
      updateFunnel({ checkout: hqCo.value });
    });

    hqForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!hqCi.value || !hqCo.value) {
        if (hqError) {
          hqError.textContent = 'Please select both check-in and check-out dates.';
          hqError.hidden = false;
        }
        (hqCi.value ? hqCo : hqCi).focus();
        return;
      }
      if (hqCo.value <= hqCi.value) {
        if (hqError) {
          hqError.textContent = 'Check-out must be at least one night after check-in.';
          hqError.hidden = false;
        }
        hqCo.focus();
        return;
      }
      if (hqError) hqError.hidden = true;

      const adultsVal = Number.parseInt(hqAdults?.value || '2', 10) || 2;
      const childrenVal = Number.parseInt(hqChildren?.value || '0', 10) || 0;
      const intentVal = hqIntent?.value || 'leisure';

      const recommendedRoom =
        intentVal === 'honeymoon'
          ? 'Royal Suite'
          : intentVal === 'family'
            ? 'Family Executive'
            : childrenVal > 0
              ? 'Standard Room'
              : 'Deluxe Room';

      const matches = getRoomMatchesForParty(adultsVal, childrenVal);
      const picked =
        matches.find((m) => m.room.name === recommendedRoom && m.compatible) ||
        matches.find((m) => m.compatible) ||
        matches[0];

      updateFunnel({
        checkin: hqCi.value,
        checkout: hqCo.value,
        adults: adultsVal,
        children: childrenVal,
        stayIntent: intentVal,
        room: picked.room.name,
        roomsCount: picked.recommendedRooms,
      });
      setFunnelStep(1);
      trackFunnelEvent('hero_quick_check', {
        intent: intentVal,
        adults: adultsVal,
        children: childrenVal,
      });

      const target = qs('#bookWrap') || qs('#book');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Offer cards feed directly into the booking funnel
  qsa('[data-offer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const offerId = btn.getAttribute('data-offer') || '';
      const offer = OFFER_BY_ID[offerId];
      if (!offer) return;

      incrementCounter('enquiry');
      trackFunnelEvent('offer_selected', { offerId });

      const { funnel } = getStoreState();
      const hasDates =
        Boolean(funnel.checkin && funnel.checkout) &&
        nightsBetween(funnel.checkin, funnel.checkout) >= offer.minNights;

      goToBooking(offer.recommendedRoom, offer.title, {
        stayIntent: offer.stayIntent,
        targetStep: hasDates ? 2 : 1,
      });
    });
  });

  // Room cards & direct enquiry triggers
  qsa('[data-room]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const room = btn.getAttribute('data-room') || '';
      const note = btn.getAttribute('data-note') || '';
      incrementCounter('enquiry');

      if (note.toLowerCase().includes('meeting') || note.toLowerCase().includes('event')) {
        trackFunnelEvent('event_enquiry_started');
        goToBooking('Standard Room', 'Meeting / event enquiry', {
          stayIntent: 'retreat',
          roomsCount: 3,
          targetStep: 1,
        });
        return;
      }

      if (room === 'Best available' || !ROOM_BY_NAME[room]) {
        setPendingPackageNote('');
        openEnquiryDialog({
          title: 'Your enquiry is ready',
          subtitle: `Add your dates and guest count in WhatsApp, then send it to the hotel desk (${HOTEL_CONFIG.phoneDisplay}).`,
          lines: [
            'Assalam-o-Alaikum Grand Montis,',
            '',
            `I would like to enquire about: ${note || 'a stay at Grand Montis'}`,
            '',
            'My preferred dates are: ',
            'Number of guests: ',
            '',
            'Please share availability, price and details. Thank you.',
          ],
          showWhatsApp: true,
        });
      } else {
        trackFunnelEvent('room_card_selected', { room });
        goToBooking(room, note);
      }
    });
  });

  bindDialogClose(enquiryDlg, ['#dlgClose', '#dlgDone']);

  qs('#copyBtn')?.addEventListener('click', async () => {
    const text = qs('#enquiryText')?.textContent || '';
    if (!text) return;
    const ok = await copyText(text);
    showToast(ok ? 'Enquiry copied' : 'Select and copy the enquiry text above');
  });

  // Room detail modal
  let activeModalRoom = 'Deluxe Room';
  qsa('[data-view-room]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const roomName = btn.getAttribute('data-view-room') || '';
      const spec = ROOM_BY_NAME[roomName];
      if (!spec || !roomDlg) return;

      activeModalRoom = roomName;
      const img = /** @type {HTMLImageElement | null} */ (qs('#roomDlgImg'));
      const tag = qs('#roomDlgTag');
      const title = qs('#roomDlgTitle');
      const desc = qs('#roomDlgDesc');
      const list = qs('#roomDlgList');
      const rate = qs('#roomDlgRate');

      if (img) {
        img.src = spec.image;
        img.alt = `${spec.name} at ${HOTEL_CONFIG.brandName}`;
      }
      if (tag) {
        const occ = `${spec.maxAdults} adults${spec.maxChildren ? ` · ${spec.maxChildren} child` : ''}`;
        tag.textContent = `${spec.tag} · Up to ${occ} · ${formatPKR(getRoomRate(roomName))} / night`;
      }
      if (title) title.textContent = spec.name;
      if (desc) desc.textContent = spec.modalDesc;
      if (list) {
        list.innerHTML = '';
        spec.features.forEach((feat) => {
          const li = document.createElement('li');
          li.textContent = feat;
          list.appendChild(li);
        });
      }
      if (rate) rate.textContent = `${formatPKR(getRoomRate(roomName))} per room / night`;

      incrementCounter('room');
      trackFunnelEvent('room_viewed', { room: roomName });
      openDialog(roomDlg);
    });
  });

  bindDialogClose(roomDlg, ['#roomDlgClose', '#roomDlgDone']);

  qs('#roomDlgBook')?.addEventListener('click', () => {
    closeDialog(roomDlg);
    incrementCounter('enquiry');
    goToBooking(activeModalRoom, '');
  });

  contextClear?.addEventListener('click', () => {
    setPendingPackageNote('');
    updateFunnel({ room: '' });
  });

  // Hide mobile quick-bar while typing in form inputs on small screens
  document.addEventListener('focusin', (e) => {
    const t = e.target;
    if (t instanceof HTMLElement && t.matches('input, select, textarea')) {
      document.body.classList.add('form-focus');
    }
  });
  document.addEventListener('focusout', () => {
    window.setTimeout(() => {
      const active = document.activeElement;
      if (!(active instanceof HTMLElement && active.matches('input, select, textarea'))) {
        document.body.classList.remove('form-focus');
      }
    }, 80);
  });

  subscribeStore(renderAll);
  renderAll();
}
