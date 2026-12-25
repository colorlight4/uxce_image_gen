// Browser-safe config validation: JSON Schema (precompiled ajv, no eval, CSP-safe) + semantic cross-checks.
// No node: imports, no process — shared by the CLI (check-config.mjs) and the app (src/config-loader.mjs).

// Semantic cross-checks the JSON Schema cannot express. Field paths in JSON Pointer style.
export function crossChecks(c) {
  const errs = [];
  const imageIds = new Set((c.images || []).map((i) => i.id));
  for (const [p, pc] of Object.entries(c.phases || {})) {
    if (!imageIds.has(pc.defaultImage)) {
      errs.push(`phases.${p}.defaultImage: "${pc.defaultImage}" is not one of images[].id ([${[...imageIds].join(', ')}])`);
    }
  }
  if (!c.defaultFormat) errs.push('defaultFormat: is missing');
  else {
    const f = (c.formats || {})[c.defaultFormat];
    if (!f) errs.push(`defaultFormat: "${c.defaultFormat}" is not a format`);
    else if (!f.enabled) errs.push(`defaultFormat: "${c.defaultFormat}" is disabled (formats.${c.defaultFormat}.enabled is false)`);
  }
  const colorNames = Object.keys((c.brand || {}).colors || {});
  // onAccent is reserved (white, or ink on a very light accent); it is not a brand.colors token.
  if (colorNames.includes('onAccent')) errs.push('brand.colors.onAccent: is a reserved name, remove it (it is derived from accent)');
  const lc = (c.brand || {}).logoColor;
  if (lc !== undefined && lc !== 'onAccent' && !colorNames.includes(lc)) errs.push(`brand.logoColor: "${lc}" is not one of brand.colors ([${colorNames.join(', ')}]) or onAccent`);
  const { event = {}, phase = {} } = c;
  if (event.startDate && event.endDate) {
    if (event.endDate < event.startDate) errs.push(`event.endDate: ${event.endDate} is before event.startDate ${event.startDate}`);
  } else if (event.startDate || event.endDate) {
    const [gone, has] = event.startDate ? ['endDate', 'startDate'] : ['startDate', 'endDate'];
    errs.push(`event.${gone}: is missing. Add it next to event.${has}, written like "2027-05-15" (for a one-day event both are the same day)`);
  } else {
    const why = 'without event.startDate and event.endDate,';
    if (event.year === undefined) errs.push(`event.year: is required (${why} year is not derived)`);
    if (event.dateLine === undefined) errs.push(`event.dateLine: is required (${why} the date line is not derived)`);
    if (phase.mode === 'auto' && !phase.auto) errs.push(`phase.auto: is required in mode "auto" (${why} the switch times are not derived)`);
  }
  const fontFams = new Set(((c.brand || {}).fonts || []).map((f) => f.family));
  for (const [fName, f] of Object.entries(c.formats || {})) {
    for (const b of ['tagline', 'headline', 'name', 'role', 'sessionTitle']) {
      if (!f[b]) continue;
      const box = f[b];
      const ref = `formats.${fName}.${b}`;
      if (box.x + box.width > f.width || box.y + box.height > f.height) errs.push(`${ref}: box exceeds the ${f.width}x${f.height} canvas`);
      if (box.x < 16 || box.y < 16 || box.x + box.width > f.width - 16 || box.y + box.height > f.height - 16) errs.push(`${ref}: closer than 16px to a canvas edge`);
      if (box.color !== 'onAccent' && !colorNames.includes(box.color)) errs.push(`${ref}.color: "${box.color}" is not one of brand.colors ([${colorNames.join(', ')}]) or onAccent`);
      if (box.family && !fontFams.has(box.family)) errs.push(`${ref}.family: "${box.family}" is not one of brand.fonts`);
      if (Array.isArray(box.fontSize)) {
        if (box.fontSize[0] < box.fontSize[1]) errs.push(`${ref}.fontSize: max must be >= min (got [${box.fontSize}])`);
        if (box.fontSize[1] < 16) errs.push(`${ref}.fontSize: min < 16px, text would be unreadable`);
      }
    }
    if (f.background !== undefined && !colorNames.includes(f.background)) errs.push(`formats.${fName}.background: "${f.background}" is not one of brand.colors ([${colorNames.join(', ')}])`);
    for (const b of ['logo', 'photo']) {
      if (!f[b]) continue;
      if (f[b].x + f[b].width > f.width || f[b].y + f[b].height > f.height) errs.push(`formats.${fName}.${b}: box exceeds the ${f.width}x${f.height} canvas`);
    }
    if (fName === 'story' && f.enabled) {
      for (const b of ['tagline', 'headline', 'logo', 'name', 'role', 'sessionTitle']) {
        if (!f[b]) continue;
        if (f[b].y < 250 || f[b].y + f[b].height > f.height - 250) errs.push(`formats.story.${b}: inside the 250px safe zone violation`);
      }
    }
  }
  if (c.features) {
    for (const fName of ['portrait', 'square', 'story', 'landscape']) {
      const f = (c.formats || {})[fName];
      if (!f || !f.enabled) continue;
      if (c.features.ownName && !f.name) errs.push(`features.ownName is on but formats.${fName}.name box is missing`);
      if (c.features.roleCompany && !f.role) errs.push(`features.roleCompany is on but formats.${fName}.role box is missing`);
      if (c.features.sessionTitle && !f.sessionTitle) errs.push(`features.sessionTitle is on but formats.${fName}.sessionTitle box is missing`);
    }
  }
  return errs;
}

// Plain wording for the slips maintainers make most (T-107); anything else keeps the validator's own message.
function explain(e, config) {
  const value = JSON.stringify(e.instancePath.split('/').slice(1).reduce((v, k) => v?.[k], config));
  if (e.keyword === 'additionalProperties') return `"${e.params.additionalProperty}" is not a known field here (a typo?)`;
  if (e.keyword === 'enum') return `${value} is not allowed, use one of: ${e.params.allowedValues.join(', ')}`;
  if (e.params.format === 'date') return `${value} is not a valid date, write it like "2027-05-15" (year-month-day)`;
  if (e.params.format === 'date-time') return `${value} is not a valid time, write it like "2027-05-14T17:00:00+02:00"`;
  if (e.params.pattern?.includes('a-fA-F')) return `${value} is not a colour code like "#A7AB4F" (# and six digits or letters a to f)`;
  return e.message;
}

// Precompiled by scripts/build-validator.mjs; check-config.mjs verifies it matches schema.json.
// The schema argument is kept for caller compatibility but unused.
// `buildId` (browser only) versions the import URL so it matches the config the deploy shipped with.
// shortcut: tag is not url-encoded beyond encodeURIComponent; fine for a sha.
export async function validateConfig(config, _schema, buildId = '') {
  const { validate } = await import(buildId ? `./vendor/config-validator.mjs?v=${encodeURIComponent(buildId)}` : './vendor/config-validator.mjs');
  const schemaErrs = [];
  if (!validate(config)) for (const e of validate.errors || []) schemaErrs.push(`${e.instancePath || '/'} ${explain(e, config)}`);
  const crossErrs = schemaErrs.length ? [] : crossChecks(config);
  return { ok: schemaErrs.length === 0 && crossErrs.length === 0, errors: [...schemaErrs, ...crossErrs] };
}
