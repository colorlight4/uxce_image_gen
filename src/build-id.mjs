// The deploy job replaces the empty id below with the commit sha, so config, schema and validator
// are requested as one set (?v=<sha>). Empty (local, tests) = URLs unchanged.
export const BUILD_ID = '';

export const versioned = (path, id = BUILD_ID) => (id ? `${path}?v=${encodeURIComponent(id)}` : path);
