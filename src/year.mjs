// Pure: fills in what a new year no longer has to write by hand (T-095). No DOM, no network.
// event.year, event.dateLine, event.hashtag(s) and phase.auto are derived from event.startDate/endDate/place;
// a value written in the config always wins.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const parse = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { y, m: m - 1, d }; };

export function dateLine(startDate, endDate, place) {
  const a = parse(startDate);
  const b = parse(endDate);
  const first = `${MONTHS[a.m]} ${a.d}`;
  let line;
  if (a.y !== b.y) line = `${first}, ${a.y} – ${MONTHS[b.m]} ${b.d}, ${b.y}`;
  else if (a.m !== b.m) line = `${first} – ${MONTHS[b.m]} ${b.d}, ${a.y}`;
  else if (a.d !== b.d) line = `${first}–${b.d}, ${a.y}`;
  else line = `${first}, ${a.y}`;
  return place ? `${line}, ${place}` : line;
}

// Berlin offset at 17:00 local: EU summer time runs from the last Sunday of March to the last Sunday of October
// (both switch at night, so the date alone decides for 17:00).
function berlinOffset({ y, m, d }) {
  const lastSunday = (month) => { const e = new Date(Date.UTC(y, month + 1, 0)); return e.getUTCDate() - e.getUTCDay(); };
  const day = m * 100 + d;
  return day >= 200 + lastSunday(2) && day < 900 + lastSunday(9) ? '+02:00' : '+01:00';
}

// 17:00 Berlin time on startDate + offsetDays.
function at17(iso, offsetDays = 0) {
  const t = new Date(Date.UTC(...(({ y, m, d }) => [y, m, d + offsetDays])(parse(iso))));
  const ymd = { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
  const pad = (n) => String(n).padStart(2, '0');
  return `${ymd.y}-${pad(ymd.m + 1)}-${pad(ymd.d)}T17:00:00${berlinOffset(ymd)}`;
}

export function expandConfig(config) {
  const { startDate, endDate, place } = config.event;
  const dated = startDate && endDate;
  const year = config.event.year ?? (startDate ? parse(startDate).y : undefined);
  const yy = year === undefined ? '{yy}' : String(year % 100).padStart(2, '0');
  const tag = (t) => t.replaceAll('{yy}', yy);
  const hashtags = config.event.hashtags.map(tag);
  const event = {
    ...config.event,
    year,
    hashtags,
    hashtag: tag(config.event.hashtag ?? hashtags[0]),
    ...(dated && { dateLine: config.event.dateLine ?? dateLine(startDate, endDate, place) }),
  };
  const phase = dated && !config.phase.auto ? { ...config.phase, auto: { liveStart: at17(startDate, -1), postStart: at17(endDate) } } : config.phase;
  return { ...config, event, phase };
}
