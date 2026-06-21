/**
 * Pure, side-effect-free helpers for turning raw Date fragments into
 * display-ready strings. No formatting logic should live in components —
 * it all funnels through here so the hook and the UI stay decoupled.
 */

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** Pads a number to a strict two-digit string: 4 -> "04", 17 -> "17" */
export function padTwoDigits(value) {
  return String(value).padStart(2, '0');
}

/** Pads a number to a strict three-digit string for milliseconds: 7 -> "007" */
export function padThreeDigits(value) {
  return String(value).padStart(3, '0');
}

/** Converts a 24-hour value into 12-hour clock format. 0 -> 12, 13 -> 1 */
export function to12Hour(hours24) {
  const normalized = hours24 % 12;
  return normalized === 0 ? 12 : normalized;
}

/** Returns "AM" or "PM" for a given 24-hour value */
export function getMeridiem(hours24) {
  return hours24 >= 12 ? 'PM' : 'AM';
}

/** Full weekday name for a JS Date "day" index (0-6) */
export function getWeekdayName(dayIndex) {
  return WEEKDAYS[dayIndex] ?? '';
}

/** Short, 3-letter weekday label: "Tue" */
export function getWeekdayShort(dayIndex) {
  return getWeekdayName(dayIndex).slice(0, 3);
}

/** Full month name for a JS Date "month" index (0-11) */
export function getMonthName(monthIndex) {
  return MONTHS[monthIndex] ?? '';
}

/** Short, 3-letter month label: "Jun" */
export function getMonthShort(monthIndex) {
  return getMonthName(monthIndex).slice(0, 3);
}

/**
 * Formats the numeric UTC offset of a Date into a signed "GMT+5:30" string.
 * getTimezoneOffset() returns minutes WEST of UTC (inverted sign), so we flip it.
 */
export function formatTimezoneOffset(date) {
  const totalMinutes = -date.getTimezoneOffset();
  const sign = totalMinutes >= 0 ? '+' : '-';
  const abs = Math.abs(totalMinutes);
  const hours = Math.floor(abs / 60);
  const minutes = abs % 60;
  return `GMT${sign}${hours}${minutes > 0 ? `:${padTwoDigits(minutes)}` : ''}`;
}

/** Resolves the IANA timezone name the browser is currently using, e.g. "Asia/Kolkata" */
export function getTimezoneName() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (err) {
    return 'Local Time';
  }
}

/** "Tue, 21 Jun" style calendar string */
export function formatCalendarLine(date) {
  const weekday = getWeekdayShort(date.getDay());
  const day = date.getDate();
  const month = getMonthShort(date.getMonth());
  return `${weekday}, ${day} ${month}`;
}

/** Day-of-year, 1-366, used for the "instrument" extra metric */
export function getDayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date -
    start +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

/** ISO week number (1-53), useful as a quiet "instrument" data point */
export function getISOWeek(date) {
  const target = new Date(date.valueOf());
  const dayNumber = (date.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNumber + 3);
  const firstThursday = target.valueOf();
  target.setMonth(0, 1);
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
  }
  return 1 + Math.ceil((firstThursday - target) / 604800000);
}
