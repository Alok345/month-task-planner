export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getMonthDays(date: Date): Date[] {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  const days: Date[] = [];

  // Fill start of the calendar (previous month days)
  const startDay = start.getDay();
  for (let i = startDay - 1; i >= 0; i--) {
    const d = new Date(start);
    d.setDate(start.getDate() - i - 1);
    days.push(d);
  }

  // Current month days
  for (let i = 1; i <= end.getDate(); i++) {
    days.push(new Date(date.getFullYear(), date.getMonth(), i));
  }

  // Fill end of the calendar (next month days)
  while (days.length % 7 !== 0) {
    const last: Date = days[days.length - 1];
    const d = new Date(last);
    d.setDate(last.getDate() + 1);
    days.push(d);
  }

  return days;
}

export function isDateInRange(date: Date, start: string, end: string): boolean {
  const d = formatDate(date);
  return d >= start && d <= end;
}
