/**
 * Human-readable date and time text (R4). Output is Spanish UI copy.
 * 24-hour time with two digits; weekday and month in words.
 */
import { differenceInCalendarDays, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { tz } from '@date-fns/tz';
import type { StepType } from './types';
import { TIME_ZONE, hoursBetween, toSantiago } from './time';

const inSantiago = { in: tz(TIME_ZONE), locale: es } as const;

/** "00:30" */
export function formatTime(date: Date): string {
  return format(toSantiago(date), 'HH:mm');
}

/** "martes 12 de enero" */
export function formatLongDate(date: Date): string {
  return format(toSantiago(date), "EEEE d 'de' MMMM", { locale: es });
}

/** "Martes 12 de enero", for day headings. */
export function formatDayHeading(date: Date): string {
  const text = formatLongDate(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Key for grouping by calendar day in Santiago: "2027-01-12". */
export function toDayKey(date: Date): string {
  return format(toSantiago(date), 'yyyy-MM-dd');
}

/** "las 06:30", but "la 01:00" (Spanish says «la una»). */
function withArticle(date: Date): string {
  const hour = toSantiago(date).getHours();
  return `${hour === 1 ? 'la' : 'las'} ${formatTime(date)}`;
}

/** "las 09:00 del lunes 11 de enero" */
export function formatTimeAndDate(date: Date): string {
  return `${withArticle(date)} del ${formatLongDate(date)}`;
}

/** "el miércoles 13 de enero a las 10:00" */
export function formatDateAtTime(date: Date): string {
  return `el ${formatLongDate(date)} a ${withArticle(date)}`;
}

/**
 * Sentence for a step's time.
 * "No hacer" starts at that time and continues: "Desde las 00:30 del martes 12 de enero" (CA1).
 * "Hacer" and "Llevar" happen at that time: "A las 06:30 del martes 12 de enero" (CA2).
 */
export function formatStepTime(type: StepType, at: Date): string {
  const prefix = type === 'no hacer' ? 'Desde' : 'A';
  return `${prefix} ${formatTimeAndDate(at)}`;
}

/** Same as formatStepTime without the date, for lists already grouped by day: "Desde las 00:30". */
export function formatStepTimeShort(type: StepType, at: Date): string {
  const prefix = type === 'no hacer' ? 'Desde' : 'A';
  return `${prefix} ${withArticle(at)}`;
}

/** "martes 12 de enero" → "Martes 12 de enero"; "desde las…" → "Desde las…". */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Relative sentence for the patient, instead of a clock (decision T13):
 * "Tu cirugía es hoy a las 08:30", "mañana a las 08:30" or "el martes 12 de enero a las 08:30".
 */
export function formatSurgeryWhen(start: Date, now: Date): string {
  const days = differenceInCalendarDays(start, now, inSantiago);
  const time = withArticle(start);
  if (start.getTime() <= now.getTime()) return `Tu cirugía fue ${formatDateAtTime(start)}`;
  if (days === 0) return `Tu cirugía es hoy a ${time}`;
  if (days === 1) return `Tu cirugía es mañana a ${time}`;
  return `Tu cirugía es ${formatDateAtTime(start)}`;
}

/** "23 horas y 30 minutos", "5 horas", "45 minutos". */
export function formatDuration(from: Date, to: Date): string {
  const totalMinutes = Math.max(0, Math.round(hoursBetween(from, to) * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'hora' : 'horas'}`);
  if (minutes > 0 || hours === 0) parts.push(`${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`);
  return parts.join(' y ');
}
