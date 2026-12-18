// @ts-check

import { ROOMS, ROOM_BY_NAME } from '../data/hotel.js';
import { nightsBetween } from '../lib/format.js';

/**
 * Centralized reactive store for hotel pricing, multi-step sales funnel state,
 * session persistence, and funnel conversion telemetry.
 */

const STORAGE_KEY = 'gm-funnel-draft-v1';
const initialRates = Object.fromEntries(ROOMS.map((r) => [r.name, r.rate]));
const reducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function loadDraft() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const savedDraft = loadDraft();

const state = {
  /** @type {Record<string, number>} */
  rates: { ...initialRates },
  discountPct: 0,
  announcement: "Message the desk for this weekend's availability",
  pendingPackageNote: typeof savedDraft.pendingPackageNote === 'string' ? savedDraft.pendingPackageNote : '',
  snowOn: !reducedMotion,
  funnel: {
    step: Number.isInteger(savedDraft.step) ? Math.max(1, Math.min(2, savedDraft.step)) : 1,
    stayIntent: typeof savedDraft.stayIntent === 'string' ? savedDraft.stayIntent : 'leisure',
    checkin: typeof savedDraft.checkin === 'string' ? savedDraft.checkin : '',
    checkout: typeof savedDraft.checkout === 'string' ? savedDraft.checkout : '',
    room: typeof savedDraft.room === 'string' ? savedDraft.room : '',
    roomsCount: Number.isInteger(savedDraft.roomsCount) ? savedDraft.roomsCount : 1,
    adults: Number.isInteger(savedDraft.adults) ? savedDraft.adults : 2,
    children: Number.isInteger(savedDraft.children) ? savedDraft.children : 0,
    driver: typeof savedDraft.driver === 'string' ? savedDraft.driver : 'No',
    arrival: typeof savedDraft.arrival === 'string' ? savedDraft.arrival : '',
    preferences: Array.isArray(savedDraft.preferences) ? savedDraft.preferences : [],
    guestName: typeof savedDraft.guestName === 'string' ? savedDraft.guestName : '',
    guestPhone: typeof savedDraft.guestPhone === 'string' ? savedDraft.guestPhone : '',
    guestEmail: typeof savedDraft.guestEmail === 'string' ? savedDraft.guestEmail : '',
    dispatchedChannel: '',
  },
  counters: {
    enquiry: 0,
    room: 0,
    floor: 0,
    gallery: 0,
  },
  funnelEvents: /** @type {string[]} */ ([]),
};

function persistDraft() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...state.funnel,
        pendingPackageNote: state.pendingPackageNote,
      })
    );
  } catch {
    // Ignore storage unavailability
  }
}

/** @type {Set<(s: typeof state) => void>} */
const listeners = new Set();

function notify() {
  persistDraft();
  listeners.forEach((fn) => fn(state));
}

/**
 * Subscribes a listener to store state updates.
 * @param {(s: typeof state) => void} fn
 * @returns {() => void}
 */
export function subscribeStore(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getStoreState() {
  return state;
}

/**
 * Updates fields on the booking funnel draft and notifies subscribers.
 * @param {Partial<typeof state.funnel>} patch
 */
export function updateFunnel(patch) {
  Object.assign(state.funnel, patch);
  notify();
}

/**
 * Sets the active funnel step (1..2) and records transition.
 * @param {number} step
 */
export function setFunnelStep(step) {
  const next = Math.max(1, Math.min(2, step));
  if (state.funnel.step === next) return;
  state.funnel.step = next;
  notify();
}

/**
 * Emits a structured funnel event for telemetry and optional pitch counters.
 * @param {string} eventName
 * @param {Record<string, unknown>} [detail]
 */
export function trackFunnelEvent(eventName, detail = {}) {
  state.funnelEvents.push(eventName);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('gm:funnel', {
        detail: { event: eventName, ...detail, timestamp: Date.now() },
      })
    );
  }
}

/**
 * @param {string} roomName
 * @returns {number}
 */
export function getRoomRate(roomName) {
  return state.rates[roomName] ?? ROOM_BY_NAME[roomName]?.rate ?? 0;
}

/**
 * @param {string} roomName
 * @param {number} rate
 */
export function setRoomRate(roomName, rate) {
  if (!(roomName in state.rates)) return;
  const safeRate = Math.max(0, Number.isFinite(rate) ? rate : 0);
  if (state.rates[roomName] === safeRate) return;
  state.rates[roomName] = safeRate;
  notify();
}

/**
 * @param {number} pct
 */
export function setDiscountPct(pct) {
  const clamped = Math.max(0, Math.min(30, Number.isFinite(pct) ? pct : 0));
  if (state.discountPct === clamped) return;
  state.discountPct = clamped;
  notify();
}

/**
 * @param {string} text
 */
export function setAnnouncement(text) {
  state.announcement = text;
  notify();
}

/**
 * @param {string} note
 */
export function setPendingPackageNote(note) {
  state.pendingPackageNote = note;
  notify();
}

/**
 * @param {boolean} next
 */
export function setSnowOn(next) {
  state.snowOn = Boolean(next);
  notify();
}

/**
 * @param {'enquiry' | 'room' | 'floor' | 'gallery'} key
 */
export function incrementCounter(key) {
  if (!(key in state.counters)) return;
  state.counters[key] += 1;
  notify();
}

/**
 * Returns minimum rooms needed for each room category to accommodate a party.
 * @param {number} adults
 * @param {number} children
 */
export function getRoomMatchesForParty(adults, children) {
  return ROOMS.map((room) => {
    const adultRooms = Math.ceil(Math.max(1, adults) / room.maxAdults);
    if (children > 0 && room.maxChildren === 0) {
      return {
        room,
        compatible: false,
        recommendedRooms: adultRooms,
        reason: 'Adults only (max 2 adults per room)',
      };
    }
    const childRooms =
      children > 0 && room.maxChildren > 0 ? Math.ceil(children / room.maxChildren) : 1;
    const needed = Math.max(adultRooms, childRooms);
    return {
      room,
      compatible: true,
      recommendedRooms: needed,
      reason:
        needed === 1
          ? `Fits your party in 1 room`
          : `Fits your party across ${needed} rooms`,
    };
  });
}

/**
 * Returns upcoming quick-pick date presets relative to today.
 * @param {Date} [now=new Date()]
 * @returns {{ id: string, label: string, checkin: string, checkout: string, nights: number }[]}
 */
export function getUpcomingDatePresets(now = new Date()) {
  const fmtIso = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const addDays = (base, days) => {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days, 12, 0, 0);
    return d;
  };

  const tomorrow = addDays(now, 1);
  const twoDays = addDays(now, 2);

  // Upcoming Friday (5) -> Sunday (7)
  const dow = now.getDay();
  let daysToFri = (5 - dow + 7) % 7;
  if (daysToFri === 0) daysToFri = 7;
  const thisFri = addDays(now, daysToFri);
  const thisSun = addDays(thisFri, 2);
  const nextFri = addDays(thisFri, 7);
  const nextSun = addDays(nextFri, 2);

  return [
    {
      id: 'this-weekend',
      label: 'This Fri–Sun (2 nights)',
      checkin: fmtIso(thisFri),
      checkout: fmtIso(thisSun),
      nights: 2,
    },
    {
      id: 'next-weekend',
      label: 'Next weekend (2 nights)',
      checkin: fmtIso(nextFri),
      checkout: fmtIso(nextSun),
      nights: 2,
    },
    {
      id: 'tomorrow',
      label: 'Tomorrow (1 night)',
      checkin: fmtIso(tomorrow),
      checkout: fmtIso(twoDays),
      nights: 1,
    },
  ];
}

/**
 * Calculates gross and discounted room total, plus published special-rate savings.
 * @param {string} roomName
 * @param {string} checkin
 * @param {string} checkout
 * @param {number} roomCount
 */
export function calculateStayEstimate(roomName, checkin, checkout, roomCount) {
  const room = ROOM_BY_NAME[roomName];
  const nights = nightsBetween(checkin, checkout);
  if (!room || nights <= 0 || roomCount <= 0) return null;
  const nightlyRate = getRoomRate(roomName);
  const grossTotal = nightlyRate * nights * roomCount;
  const discountAmount = Math.round(grossTotal * (state.discountPct / 100));
  const netTotal = grossTotal - discountAmount;
  const publishedSavings =
    room.wasRate && room.wasRate > nightlyRate
      ? (room.wasRate - nightlyRate) * nights * roomCount
      : 0;
  return {
    roomName,
    nights,
    roomCount,
    nightlyRate,
    grossTotal,
    discountPct: state.discountPct,
    discountAmount,
    netTotal,
    publishedSavings,
  };
}

/**
 * Validates room guest capacity against room count.
 * @param {string} roomName
 * @param {number} roomCount
 * @param {number} adults
 * @param {number} children
 * @returns {{ ok: boolean, message: string }}
 */
export function validateOccupancy(roomName, roomCount, adults, children) {
  const room = ROOM_BY_NAME[roomName];
  if (!room) {
    return { ok: false, message: 'Please choose a room.' };
  }
  const maxAdults = room.maxAdults * roomCount;
  const maxChildren = room.maxChildren * roomCount;
  if (adults > maxAdults || children > maxChildren) {
    const perRoom =
      `${room.maxAdults} adult${room.maxAdults > 1 ? 's' : ''}` +
      (room.maxChildren ? ` and ${room.maxChildren} child` : ' (no children)');
    const requested =
      `${adults} adult${adults > 1 ? 's' : ''}` +
      (children ? ` and ${children} child${children > 1 ? 'ren' : ''}` : '');
    return {
      ok: false,
      message: `${roomName} takes up to ${perRoom} per room. For ${requested}, please add more rooms or choose another room — or message the desk and we will suggest the best fit.`,
    };
  }
  return { ok: true, message: '' };
}
