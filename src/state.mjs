// App state (tiny pub/sub) + pure phase/feature resolution.

// Pure. urlParam (?phase=) is for testing only and wins over config; returns { phase, isTest }.
export function resolvePhase(config, now = new Date(), urlParam = null) {
  if (urlParam && config.phases[urlParam]) return { phase: urlParam, isTest: true };
  const { mode, auto } = config.phase;
  if (mode !== 'auto') return { phase: mode, isTest: false };
  const t = now.getTime();
  if (t >= Date.parse(auto.postStart)) return { phase: 'post', isTest: false };
  if (t >= Date.parse(auto.liveStart)) return { phase: 'live', isTest: false };
  return { phase: 'pre', isTest: false };
}

// Global features are the baseline; the phase's features{} override per key.
export function resolveFeatures(config, phase) {
  return { ...config.features, ...config.phases[phase].features };
}

export function createState(initial) {
  let state = initial;
  const subs = new Set();
  return {
    get: () => state,
    set(patch) {
      const old = state.upload;
      state = { ...state, ...patch };
      // Free the replaced upload bitmap (iOS canvas memory); never the one now in state. A render already in flight may still hold it; the next draw recovers.
      if (old && old !== state.upload) old.close?.();
      subs.forEach((fn) => fn(state));
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}

// The first line shown is the middle one, so on phones a poster peeks in on both sides (T-119).
const middleLine = (config, phase) => Math.floor((config.phases[phase].taglines.length - 1) / 2);

export function initialState(config, now, urlParam) {
  const { phase, isTest } = resolvePhase(config, now, urlParam);
  return { phase, phaseIsTest: isTest, imageId: config.phases[phase].defaultImage, taglineIndex: middleLine(config, phase), upload: null, format: config.defaultFormat, crops: {}, texts: {}, variant: config.brand.variants[0].id };
}

// Pure. null if the phase is unchanged; else the state patch for the new phase. The photo is swapped only if the user still sits on the old default with no upload.
export function phasePatch(config, state, now = new Date()) {
  const { phase } = resolvePhase(config, now);
  if (phase === state.phase) return null;
  const onDefault = !state.upload && state.imageId === config.phases[state.phase].defaultImage;
  return {
    phase, taglineIndex: middleLine(config, phase),
    ...(onDefault && { imageId: config.phases[phase].defaultImage, crops: {} }), // crops belong to the photo
  };
}

const PHASE_WORDS = { pre: 'before the event', live: 'during the event', post: 'after the event' };

// Auto-phase ticker body: apply a pending phase patch and say so once (SPEC R8). Returns true if applied.
export function applyPhaseTick(config, state, now, say) {
  const p = phasePatch(config, state.get(), now);
  if (!p) return false;
  state.set(p);
  say(`Now showing: ${PHASE_WORDS[p.phase]}. Taglines were updated.`);
  return true;
}
