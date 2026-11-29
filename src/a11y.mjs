// Polite live region announcements (SPEC R8). Needs <div id="live" aria-live="polite"> in the page.
export function announce(msg) {
  const el = document.getElementById('live');
  if (el) el.textContent = msg;
}
