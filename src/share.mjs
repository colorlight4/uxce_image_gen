// Share/download logic (SPEC R6). DOM-free so it is testable: the tap path only reads a pre-made blob.

// 'share' only when the browser can share this exact file; otherwise plain download.
export function shareMode(nav, file) {
  try {
    return typeof nav?.share === 'function' && typeof nav.canShare === 'function' && nav.canShare({ files: [file] }) ? 'share' : 'download';
  } catch {
    return 'download';
  }
}

// Must be called straight from the tap (no await before it) to keep the user activation.
// AbortError = user cancelled → silent. Any other failure → download instead + short message.
export async function shareOrDownload(nav, file, download) {
  try {
    await nav.share({ files: [file] });
    return { outcome: 'shared' };
  } catch (e) {
    if (e?.name === 'AbortError') return { outcome: 'cancelled' };
    download();
    return { outcome: 'fallback', message: 'Sharing did not work, so the image was downloaded instead.' };
  }
}

// Keeps one pre-generated export. schedule() (call on every state change / fonts ready) invalidates
// it at once and rebuilds `delay` ms after the last call. A token drops results of older runs, so a
// stale blob can never become current. Replaced blob URLs are revoked after revokeDelay ms (not at
// once: a download that just started must not be cut off). `later` is injectable for tests.
// make() → { blob, mimeType }. onChange() fires whenever get()/error change.
const defaultLater = (fn, ms) => { setTimeout(fn, ms).unref?.(); }; // unref: don't hold Node open
export function createPreparer({ make, onChange = () => {}, delay = 400, urls = URL, revokeDelay = 30_000, later = defaultLater }) {
  let token = 0;
  let timer;
  let current = null;
  let error = null;
  const drop = () => {
    if (current) { const u = current.url; later(() => urls.revokeObjectURL(u), revokeDelay); }
    current = null;
    error = null;
  };
  async function run() {
    const mine = token;
    let result, err;
    try {
      result = await make();
    } catch (e) {
      err = e;
    }
    if (mine !== token) return; // stale: a newer schedule() happened while this was rendering
    if (err) error = err;
    else current = { ...result, url: urls.createObjectURL(result.blob) };
    onChange();
  }
  return {
    schedule() {
      token++;
      clearTimeout(timer);
      drop();
      onChange();
      timer = setTimeout(run, delay);
    },
    get: () => current,
    getError: () => error,
  };
}
