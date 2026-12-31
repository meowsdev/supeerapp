/**
 * Online money is in the balance the moment a job is paid, but it can only be
 * withdrawn once that job's revision period has ended. These turn the held
 * amounts into the words the partner reads: "today", "tomorrow", "in 3 days".
 */
const DAY_MS = 24 * 60 * 60 * 1000;

export type Clearance = { amount: number; availableAt: string };

/** How far off a date is, in whole days, said the way the backend says it. */
export function daysLeft(iso: string): string {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / DAY_MS);
  if (days <= 0) return 'today';
  if (days === 1) return 'tomorrow';
  return `in ${days} days`;
}

/** The held money added up per day it frees on, earliest first. */
export function clearanceByDay(steps: Clearance[]): { when: string; amount: number }[] {
  const byDay = new Map<string, number>();
  for (const step of steps) {
    const when = daysLeft(step.availableAt);
    byDay.set(when, (byDay.get(when) ?? 0) + step.amount);
  }
  return [...byDay.entries()].map(([when, amount]) => ({ when, amount }));
}
