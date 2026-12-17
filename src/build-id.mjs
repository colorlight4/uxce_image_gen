// Pure helper: append ?v=<id> only when an id is set (the deploy writes it to /build-id.json).
export const versioned = (path, id = '') => (id ? `${path}?v=${encodeURIComponent(id)}` : path);
