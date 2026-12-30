/** The day strip and the windows of Tap to Schedule, with the rules the web uses. */

const DAY_MS = 24 * 60 * 60 * 1000;

export type ScheduleDay = {
  /** YYYY-MM-DD in this phone's own calendar, the form the backend expects. */
  iso: string;
  day: string;
  weekday: string;
  isToday: boolean;
};

export function upcomingDays(count = 14, now = new Date()): ScheduleDay[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getTime() + index * DAY_MS);
    return {
      iso: date.toLocaleDateString('en-CA'),
      day: date.toLocaleDateString('en-GB', { day: '2-digit' }),
      weekday: date.toLocaleDateString('en-GB', { weekday: 'short' }),
      isToday: index === 0,
    };
  });
}

/** "09:00 AM - 11:00 AM" → the end of the window in minutes after midnight. */
function slotEndMinutes(slot: string): number | null {
  const match = /^\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(slot.split('-')[1] ?? '');
  if (!match) return null;
  const hour = (Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  return hour * 60 + Number(match[2]);
}

/**
 * A window counts as over at its **end**, not its start: 10 - 11 can still be
 * picked until eleven o'clock, because there is time left inside it.
 */
export function isSlotPast(slot: string, dayIso: string, now = new Date()): boolean {
  if (dayIso !== now.toLocaleDateString('en-CA')) return false;
  const end = slotEndMinutes(slot);
  return end !== null && end <= now.getHours() * 60 + now.getMinutes();
}

/** "09:00 AM - 11:00 AM" → { range: "9 - 11", period: "am" }. */
export function shortSlotLabel(slot: string): { range: string; period: string } {
  const parts = slot.split('-').map((part) => part.trim());
  const read = (part?: string) => /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(part ?? '');
  const start = read(parts[0]);
  const end = read(parts[1]);
  if (!start || !end) return { range: slot, period: '' };
  const hour = (match: RegExpExecArray) => `${Number(match[1])}${match[2] === '00' ? '' : `:${match[2]}`}`;
  return { range: `${hour(start)} - ${hour(end)}`, period: end[3].toLowerCase() };
}

/** "Sat 26 Dec": the day on its own, which is all a digital deadline has. */
export function dayLabel(dateIso: string): string {
  return new Date(`${dateIso}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

/** "Sat 26 Dec · 8 - 10 am": the one line the confirm screen shows. */
export function scheduleLabel(dateIso: string, slot: string): string {
  if (!slot) return dayLabel(dateIso);
  const { range, period } = shortSlotLabel(slot);
  return `${dayLabel(dateIso)} · ${range} ${period}`.trim();
}
