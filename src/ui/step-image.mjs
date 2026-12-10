// Step 1: organizer image picker (native radio group) + user upload (file input + drag-drop, R5/R5b/R8).
import { h } from './dom.mjs';
import { announce } from '../a11y.mjs';
import { loadUpload, decodeErrorMessage } from '../image-input.mjs';

const RESET = { scale: 1, x: 0, y: 0 };

export function buildImageStep(config, state) {
  const radios = config.images.map((img) =>
    h('label', { class: 'choice choice-image' },
      h('input', { type: 'radio', name: 'image', value: img.id }),
      h('img', { src: img.file, alt: img.alt, width: 160, height: 120 }),
      h('span', {}, img.label)));
  const picker = h('div', { class: 'choices', role: 'radiogroup', 'aria-label': 'Organizer photos' }, ...radios);
  picker.addEventListener('change', (e) => state.set({ imageId: e.target.value, upload: null, crop: RESET }));

  const error = h('p', { class: 'upload-error' }); // no aria-live: announce() reads it, a live region would read it twice
  const input = h('input', { type: 'file', accept: 'image/*', id: 'upload-input', class: 'sr-only' });
  // A real <label> wrapping the focusable input (so :has(:focus-visible) matches): Tab, Enter/Space, click and tap open the file dialog.
  const drop = h('label', { class: 'dropzone', for: 'upload-input' }, input,
    h('span', { class: 'dropzone-idle' }, 'Upload your own photo — choose a file or drop it here'),
    h('span', { class: 'dropzone-active' }, '⬇ Drop to use this photo'));

  async function handle(file) {
    if (!file) return;
    try {
      const upload = await loadUpload(file);
      error.textContent = '';
      state.set({ upload, crop: RESET });
      announce('Photo uploaded.');
    } catch (err) {
      error.textContent = err.message || decodeErrorMessage(file); // previous image stays
      announce(error.textContent);
    }
  }
  input.addEventListener('change', () => { handle(input.files[0]); input.value = ''; });
  for (const t of ['dragenter', 'dragover']) drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-dragover'); });
  for (const t of ['dragleave', 'drop']) drop.addEventListener(t, () => drop.classList.remove('is-dragover'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); handle(e.dataTransfer.files[0]); });

  const group = h('fieldset', { class: 'step' },
    h('legend', {}, '1. Pick an image'), picker, drop, error,
    h('p', { class: 'privacy' }, 'Your photo stays on your device: no uploads, no analytics.'));
  const sync = (s) => radios.forEach((l) => { l.firstChild.checked = !s.upload && l.firstChild.value === s.imageId; });
  state.subscribe(sync);
  sync(state.get());
  return group;
}
