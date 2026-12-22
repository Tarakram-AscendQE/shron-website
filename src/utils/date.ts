const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Parses a strict YYYY-MM-DD date. Returns null for anything else, including impossible dates. */
export function parseIsoDate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) return null;
  return { year, month, day };
}

/** "2026-12-18" → "December 2026". */
export function formatMonthYear(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  if (!date) return isoDate;
  return `${MONTHS[date.month - 1] ?? ""} ${date.year}`;
}

/** Days since the epoch, for sorting. */
export function toOrdinal(isoDate: string): number {
  const date = parseIsoDate(isoDate);
  return date ? Date.UTC(date.year, date.month - 1, date.day) / 86_400_000 : 0;
}
