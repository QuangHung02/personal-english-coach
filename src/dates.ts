const pad = (n: number) => String(n).padStart(2, '0');
/** The learner's local date, so a study day ends at their midnight. */
export const toDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toTime = (d = new Date()) => `${toDay(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const addDays = (day: string, n: number) => { const d = new Date(day + 'T12:00'); d.setDate(d.getDate() + n); return toDay(d); };
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + 'T12:00Z') - Date.parse(a + 'T12:00Z')) / 864e5);
/** Monday of the same week. */
export const weekOf = (day: string) => addDays(day, -((new Date(day + 'T12:00').getDay() + 6) % 7));
