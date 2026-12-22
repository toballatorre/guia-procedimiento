/**
 * Date handling in America/Santiago.
 * Project rule: nothing in this module reads the system clock.
 * The current time always arrives as a parameter (`now`).
 */
import { TZDate } from '@date-fns/tz';
import { addMinutes, format } from 'date-fns';

export const TIME_ZONE = 'America/Santiago';

const LOCAL_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/**
 * Parses a date from the data files ("2027-01-12T08:30"), which has no offset,
 * as wall-clock time in Santiago.
 */
export function parseLocalDateTime(value: string): TZDate {
  const parts = LOCAL_DATE_TIME.exec(value);
  if (!parts) {
    throw new Error(`Unexpected date format: "${value}". Expected YYYY-MM-DDTHH:mm.`);
  }
  const [, year, month, day, hour, minute] = parts.map(Number);
  const date = new TZDate(year, month - 1, day, hour, minute, TIME_ZONE);
  // If the time does not exist (DST gap), TZDate shifts it: detect that.
  if (date.getDate() !== day || date.getHours() !== hour || date.getMinutes() !== minute) {
    throw new Error(`"${value}" does not exist in ${TIME_ZONE} (DST change).`);
  }
  return date;
}

/** Converts any instant to the Santiago time zone. */
export function toSantiago(date: Date | number): TZDate {
  return new TZDate(typeof date === 'number' ? date : date.getTime(), TIME_ZONE);
}

/**
 * Adds elapsed hours (not wall-clock hours).
 * Works in minutes so that −11.5 h is exact.
 */
export function addElapsedHours(date: TZDate, hours: number): TZDate {
  return addMinutes(date, Math.round(hours * 60));
}

/** Elapsed hours between two instants (positive when `to` is later). */
export function hoursBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / 3_600_000;
}

/** Formats an instant like the data files do: "2027-01-12T00:30", in Santiago. */
export function toLocalDateTimeString(date: Date): string {
  return format(toSantiago(date), "yyyy-MM-dd'T'HH:mm");
}
