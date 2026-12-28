// Gregorian <-> Jalali dates. Plain arithmetic with no imports, so the bot, the
// tests and the home page (index.html) all run this same file.

const DAY = 86400000;
const TEHRAN_OFFSET = 3.5 * 3600000; // Iran dropped daylight saving time in 2022

export const MIN_DAY = Date.UTC(1900, 0, 1) / DAY;
export const MAX_DAY = Date.UTC(2100, 11, 31) / DAY;

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Jalali years in which the 33-year leap cycle shifts.
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
  1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

const div = (a, b) => Math.trunc(a / b);
const mod = (a, b) => a - div(a, b) * b;
const pad = (n, size = 2) => String(n).padStart(size, '0');

/** Leap offset (0 = leap year) and the March day on which a Jalali year starts. */
function yearInfo(jy) {
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jump = 0;
  for (let i = 1; i < BREAKS.length; i += 1) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { gy, march, leap };
}

const yearStart = (jy) => {
  const { gy, march } = yearInfo(jy);
  return Date.UTC(gy, 2, march) / DAY;
};

export const isJalaliLeap = (jy) => yearInfo(jy).leap === 0;

const inRange = (day) => day >= MIN_DAY && day <= MAX_DAY;

/** Day number (days since 1970-01-01) of a Gregorian date, or null if there is no such date. */
export function fromGregorian(y, m, d) {
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  const day = date.getTime() / DAY;
  return inRange(day) ? day : null;
}

/** Day number of a Jalali date, or null if there is no such date. */
export function fromJalali(y, m, d) {
  if (y < 1278 || y > 1479 || m < 1 || m > 12 || d < 1) return null;
  const length = m <= 6 ? 31 : m < 12 || isJalaliLeap(y) ? 30 : 29;
  if (d > length) return null;
  const day = yearStart(y) + (m <= 7 ? (m - 1) * 31 : 186 + (m - 7) * 30) + d - 1;
  return inRange(day) ? day : null;
}

/** Everything the bot shows for one day. */
export function describe(day) {
  const date = new Date(day * DAY);
  const gy = date.getUTCFullYear();
  const gregorian = `${pad(gy, 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

  let jy = gy - 621;
  if (day < yearStart(jy)) jy -= 1;
  const n = day - yearStart(jy);
  const jm = n < 186 ? div(n, 31) + 1 : div(n - 186, 30) + 7;
  const jd = n < 186 ? mod(n, 31) + 1 : mod(n - 186, 30) + 1;
  const jalali = `${pad(jy, 4)}-${pad(jm)}-${pad(jd)}`;

  return { gregorian, jalali, both: `${gregorian} | ${jalali}`, weekday: WEEKDAYS[date.getUTCDay()] };
}

/** Today's day number in Tehran. */
export const today = (now = Date.now()) => Math.floor((now + TEHRAN_OFFSET) / DAY);

/**
 * First date in a text, Gregorian or Jalali, as a day number. Accepts - / . as
 * separators and Persian or Arabic digits. Years below 1700 are Jalali.
 */
export function parseDate(text) {
  const latin = String(text ?? '').replace(/[۰-۹٠-٩]/g, (c) => c.charCodeAt(0) & 15);
  const match = latin.match(/(?<!\d)(\d{4})\s*([-/.])\s*(\d{1,2})\s*\2\s*(\d{1,2})(?!\d)/);
  if (!match) return null;
  const [y, m, d] = [match[1], match[3], match[4]].map(Number);
  return y < 1700 ? fromJalali(y, m, d) : fromGregorian(y, m, d);
}
