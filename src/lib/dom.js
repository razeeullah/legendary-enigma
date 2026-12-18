// @ts-check

/**
 * DOM utilities, accessible dialog controls, and clipboard/toast helpers.
 */

/**
 * @template {Element} T
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {T | null}
 */
export function qs(selector, root = document) {
  return root.querySelector(selector);
}

/**
 * @template {Element} T
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {T[]}
 */
export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/**
 * Opens a native <dialog> element with fallback for older browsers.
 * @param {HTMLDialogElement | null} dialog
 */
export function openDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
}

/**
 * Closes a native <dialog> element with fallback.
 * @param {HTMLDialogElement | null} dialog
 */
export function closeDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.close === 'function') {
    if (dialog.open) dialog.close();
  } else {
    dialog.removeAttribute('open');
  }
}

/**
 * Attaches backdrop-click and close-button handlers to a dialog.
 * @param {HTMLDialogElement | null} dialog
 * @param {string[]} closeSelectors
 * @param {() => void} [onClose]
 */
export function bindDialogClose(dialog, closeSelectors, onClose) {
  if (!dialog) return;
  const close = () => {
    closeDialog(dialog);
    if (onClose) onClose();
  };
  closeSelectors.forEach((sel) => {
    const btn = qs(sel, dialog);
    if (btn) btn.addEventListener('click', close);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('cancel', () => {
    if (onClose) onClose();
  });
}

let toastTimer = null;

/**
 * Displays a transient status toast message.
 * @param {string} message
 * @param {number} [durationMs=2400]
 */
export function showToast(message, durationMs = 2400) {
  const toast = qs('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('show');
    toastTimer = null;
  }, durationMs);
}

/**
 * Copies text to clipboard using modern API with safe fallback.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy selection copy
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  textarea.remove();
  return ok;
}

/**
 * Triggers a mailto navigation without leaving stray anchor elements.
 * @param {string} url
 */
export function openExternalMailto(url) {
  const link = document.createElement('a');
  link.href = url;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
}
