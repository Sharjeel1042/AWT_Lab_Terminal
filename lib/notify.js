export const NOTIFY_EVENT = 'app:notify';

// Show a short message at the bottom of the screen.
// options: { error: true } for failures, { href, action } to add a link
export const notify = (message, options = {}) => {
  window.dispatchEvent(new CustomEvent(NOTIFY_EVENT, { detail: { message, ...options } }));
};
