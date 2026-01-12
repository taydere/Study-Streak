export function toDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(dayKey: string, days: number): string {
  const date = new Date(dayKey + "T00:00:00");
  date.setDate(date.getDate() + days);
  return toDayKey(date);
}
