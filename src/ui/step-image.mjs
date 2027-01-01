// Step 1: organizer image picker (native radio group) + user upload (file input + drag-drop, R5/R5b/R8).
// T-076: after an upload the drop zone becomes a selected "Your photo" tile with a ring and a
// "Change" action; picking an organizer photo returns it to its idle state.
import { h } from './dom.mjs';
import { announce } from '../a11y.mjs';
import { icon } from './icons.mjs';
import { loadUpload, decodeErrorMessage } from '../image-input.mjs';

export function buildImageStep(config, state) {
  const radios = config.images.map((img) =>
    h('label', { class: 'choice choice-image' },
      h('input', { type: 'radio', name: 'image', value: img.id }),
      h('img', { src: img.file, alt: img.alt, width: 160, height: 160 }))); // no visible label (T-072); alt names the photo
  const picker = h('div', { class: 'choices photos', role: 'radiogroup', 'aria-label': 'Event photos' }, ...radios);
  picker.addEventListener('change', (e) => state.set({ imageId: e.target.value, upload: null, crops: {} }));

  const error = h('p', { class: 'upload-error' }); // no aria-live: announce() reads it, a live region would read it twice
  const input = h('input', { type: 'file', accept: 'image/*', id: 'upload-input', class: 'sr-only', 'aria-label': 'Add your own photo' });
  // The tile is a real <label> wrapping the focusable input (so :has(:focus-visible) matches):
  // Tab, Enter/Space, click and tap open the file dialog. Two faces share it (T-076):
  // idle = drop zone, uploaded = selected "Your photo" tile.
  const idle = h('span', { class: 'dropzone-idle' }, icon('upload'), 'Add photo');
  const active = h('span', { class: 'dropzone-active' }, 'Drop it here');
  const thumb = h('img', { class: 'upload-thumb', alt: '', hidden: true }); // decorative: the input's label announces "Your photo"
  const tileLabel = h('span', { class: 'upload-tile-label', hidden: true }, 'Your photo');
  const change = h('span', { class: 'upload-tile-change', hidden: true }, 'Change');
  const drop = h('label', { class: 'dropzone', for: 'upload-input' }, input, idle, active, thumb, tileLabel, change);

  let tileUrl = ''; // object URL of the uploaded photo's thumbnail; revoked on replace/deselect
  const setTile = (upload, file) => {
    const on = !!upload;
    drop.classList.toggle('is-uploaded', on);
    idle.hidden = active.hidden = on;
    thumb.hidden = tileLabel.hidden = change.hidden = !on;
    input.setAttribute('aria-label', on ? 'Your photo, selected. Change photo' : 'Add your own photo');
    if (on) {
      if (tileUrl) URL.revokeObjectURL(tileUrl);
      tileUrl = URL.createObjectURL(file);
      thumb.src = tileUrl;
    } else if (tileUrl) {
      URL.revokeObjectURL(tileUrl);
      tileUrl = '';
      thumb.removeAttribute('src');
    }
  };
  setTile(null);

  async function handle(file) {
    if (!file) return;
    try {
      const upload = await loadUpload(file);
      error.textContent = '';
      setTile(upload, file);
      state.set({ upload, crops: {} });
      announce('Photo added.');
    } catch (err) {
      error.textContent = err.message || decodeErrorMessage(file); // previous image stays
      announce(error.textContent);
      error.scrollIntoView?.({ block: 'nearest' }); // on a scrolled page it would appear behind the pinned poster
    }
  }
  input.addEventListener('change', () => { handle(input.files[0]); input.value = ''; });
  for (const t of ['dragenter', 'dragover']) drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-dragover'); });
  for (const t of ['dragleave', 'drop']) drop.addEventListener(t, () => drop.classList.remove('is-dragover'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); handle(e.dataTransfer.files[0]); });

  const group = h('fieldset', { class: 'step step-photo' },
    h('legend', { class: 'sr-only' }, h('h2', {}, 'Your photo')), error, picker, drop); // the error comes first: directly below the poster on phones
  const sync = (s) => {
    radios.forEach((l) => { l.firstChild.checked = !s.upload && l.firstChild.value === s.imageId; });
    if (!s.upload) setTile(null); // organizer pick (or phase swap) returns the tile to idle
  };
  state.subscribe(sync);
  sync(state.get());
  return group;
}
