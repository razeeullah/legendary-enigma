// @ts-check

import { HOTEL_CONFIG } from '../data/hotel.js';
import { buildMailtoUrl, isValidEmail } from '../lib/format.js';
import {
  bindDialogClose,
  openDialog,
  openExternalMailto,
  qs,
} from '../lib/dom.js';
import { incrementCounter } from '../state/hotelStore.js';
import { openEnquiryDialog } from './booking.js';

/**
 * Initializes the Get-in-Touch contact form with field-level validation
 * for both WhatsApp and email submission paths, plus cookie consent & privacy modal.
 */
export function initContactAndCookies() {
  const form = /** @type {HTMLFormElement | null} */ (qs('#touchForm'));
  const nameIn = /** @type {HTMLInputElement | null} */ (qs('#tfName'));
  const emailIn = /** @type {HTMLInputElement | null} */ (qs('#tfEmail'));
  const subjectIn = /** @type {HTMLInputElement | null} */ (qs('#tfSubject'));
  const messageIn = /** @type {HTMLTextAreaElement | null} */ (qs('#tfMessage'));
  const mailBtn = qs('#tfMail');
  const errorEl = qs('#touchError');
  const successEl = qs('#touchSuccess');

  if (form && nameIn && emailIn && subjectIn && messageIn) {
    const clearInvalid = () => {
      [nameIn, emailIn, messageIn].forEach((f) => {
        f.classList.remove('is-invalid');
        f.removeAttribute('aria-invalid');
      });
    };

    const showTouchError = (msg, target) => {
      clearInvalid();
      if (successEl) successEl.hidden = true;
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.hidden = !msg;
      }
      if (msg && target) {
        target.classList.add('is-invalid');
        target.setAttribute('aria-invalid', 'true');
        target.focus();
      }
    };

    const validateTouchForm = () => {
      const name = nameIn.value.trim();
      const email = emailIn.value.trim();
      const message = messageIn.value.trim();

      if (!name) {
        showTouchError('Please enter your name.', nameIn);
        return null;
      }
      if (!email || !isValidEmail(email)) {
        showTouchError('Please enter a valid email address.', emailIn);
        return null;
      }
      if (!message) {
        showTouchError('Please write a brief message before sending.', messageIn);
        return null;
      }
      showTouchError('');
      return {
        name,
        email,
        subject: subjectIn.value.trim() || 'Website enquiry',
        message,
      };
    };

    [nameIn, emailIn, subjectIn, messageIn].forEach((field) => {
      field.addEventListener('input', () => showTouchError(''));
    });

    const buildMessageLines = (data) => [
      'Assalam-o-Alaikum Grand Montis,',
      '',
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Subject: ${data.subject}`,
      '',
      data.message,
    ];

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = validateTouchForm();
      if (!data) return;
      incrementCounter('enquiry');
      if (successEl) {
        successEl.textContent = `Message prepared for WhatsApp (${HOTEL_CONFIG.phoneDisplay}).`;
        successEl.hidden = false;
      }
      openEnquiryDialog({
        title: 'Your message is ready',
        subtitle: `Send it straight to the hotel desk on WhatsApp (${HOTEL_CONFIG.phoneDisplay}).`,
        lines: buildMessageLines(data),
        showWhatsApp: true,
      });
    });

    if (mailBtn) {
      mailBtn.addEventListener('click', () => {
        const data = validateTouchForm();
        if (!data) return;
        incrementCounter('enquiry');
        if (successEl) {
          successEl.textContent = `Email draft opened for ${HOTEL_CONFIG.email}.`;
          successEl.hidden = false;
        }
        const body = buildMessageLines(data).join('\n');
        openExternalMailto(buildMailtoUrl(HOTEL_CONFIG.email, data.subject, body));
      });
    }
  }

  // Cookie consent banner + privacy modal
  const cookieBar = qs('#cookieBar');
  const privDlg = /** @type {HTMLDialogElement | null} */ (qs('#privacyDialog'));
  const acceptBtn = qs('#cookieAccept');
  const declineBtn = qs('#cookieDecline');
  const policyBtn = qs('#cookiePolicy');

  if (cookieBar) {
    let cookieChoice = null;
    try {
      cookieChoice = window.localStorage.getItem('gm-cookie-choice');
    } catch {
      cookieChoice = null;
    }

    let shown = false;
    const revealCookieBar = () => {
      if (cookieChoice || shown) return;
      shown = true;
      cookieBar.hidden = false;
    };

    if (!cookieChoice) {
      window.setTimeout(revealCookieBar, 14000);
      const onScroll = () => {
        if (window.scrollY > 700) {
          revealCookieBar();
          window.removeEventListener('scroll', onScroll);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    const saveChoice = (choice) => {
      cookieChoice = choice;
      cookieBar.hidden = true;
      try {
        window.localStorage.setItem('gm-cookie-choice', choice);
      } catch {
        // Ignore storage restriction
      }
    };

    if (acceptBtn) acceptBtn.addEventListener('click', () => saveChoice('accepted'));
    if (declineBtn) declineBtn.addEventListener('click', () => saveChoice('declined'));
  }

  if (policyBtn && privDlg) {
    policyBtn.addEventListener('click', () => openDialog(privDlg));
    bindDialogClose(privDlg, ['#privClose', '#privDone']);
  }
}
