
const DEFAULTS = {
  timezone: "Asia/Kolkata",
  time_format: "24H",
  date_format: "DD/MM/YYYY"
};

export function getDateTimePreferences() {
  try {
    return {
      ...DEFAULTS,
      ...JSON.parse(localStorage.getItem("hn-date-time-preferences") || "{}")
    };
  } catch {
    return DEFAULTS;
  }
}

function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value !== "string") return null;

  // Date-only values are kept as calendar dates, not shifted by timezone.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12));
  }

  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(value)
    ? value.replace(" ", "T") + "Z"
    : value;

  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(value, preferences = getDateTimePreferences()) {
  const date = parseDate(value);
  if (!date) return "—";

  const dateParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: preferences.timezone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  }).formatToParts(date);

  const parts = Object.fromEntries(dateParts.map(part => [part.type, part.value]));
  let formattedDate = `${parts.day}/${parts.month}/${parts.year}`;

  if (preferences.date_format === "MM/DD/YYYY") {
    formattedDate = `${parts.month}/${parts.day}/${parts.year}`;
  } else if (preferences.date_format === "YYYY-MM-DD") {
    formattedDate = `${parts.year}-${parts.month}-${parts.day}`;
  }

  const formattedTime = new Intl.DateTimeFormat("en-US", {
    timeZone: preferences.timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: preferences.time_format === "12H"
  }).format(date);

  return `${formattedDate} · ${formattedTime}`;
}

export function formatTime(value, preferences = getDateTimePreferences()) {
  const date = parseDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: preferences.timezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: preferences.time_format === "12H"
  }).format(date);
}

export { DEFAULTS as DEFAULT_DATE_TIME_PREFERENCES };
