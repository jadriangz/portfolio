export const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const isMonth = (value: unknown): value is string =>
  typeof value === "string" && MONTH_PATTERN.test(value);

/**
 * True for a real calendar date written as YYYY-MM-DD. Pass the raw YAML text: js-yaml
 * turns an unquoted 2026-02-30 into March 2, which hides the mistake.
 */
export function isCalendarDate(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const date = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === raw;
}

/** Today in UTC, as YYYY-MM-DD. */
export function utcToday(): string {
  return new Date().toISOString().slice(0, 10);
}
