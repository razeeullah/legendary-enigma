// @ts-check

/**
 * Formatting, date math, and URL builder helpers for Grand Montis Hotel.
 */

const DAY_MS = 86_400_000;

/**
 * Formats a numeric amount in Pakistani Rupees.
 * @param {number} amount
 * @returns {string}
 */
export function formatPKR(amount) {
  return `Rs ${Math.round(amount).toLocaleString('en-US')}`;
}

/**
 * Converts a Date object to a local YYYY-MM-DD string.
 * @param {Date} date
 * @returns {string}
 */
export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the number of nights between two YYYY-MM-DD strings.
 * @param {string} checkin
 * @param {string} checkout
 * @returns {number}
 */
export function nightsBetween(checkin, checkout) {
  if (!checkin || !checkout) return 0;
  const start = new Date(`${checkin}T12:00:00`);
  const end = new Date(`${checkout}T12:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  return Math.round((end.getTime() - start.getTime()) / DAY_MS);
}

/**
 * Formats a YYYY-MM-DD string for guest display.
 * @param {string} isoDate
 * @returns {string}
 */
export function formatDisplayDate(isoDate) {
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Builds a pre-filled WhatsApp wa.me link.
 * @param {string} phoneDigits - Digits only with country code, e.g. "923350000996"
 * @param {string} message
 * @returns {string}
 */
export function buildWhatsAppUrl(phoneDigits, message) {
  const base = phoneDigits ? `https://wa.me/${phoneDigits}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a mailto URL with subject and body.
 * @param {string} email
 * @param {string} subject
 * @param {string} body
 * @returns {string}
 */
export function buildMailtoUrl(email, subject, body) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Validates basic email syntax.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
