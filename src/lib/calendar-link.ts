/** Opens Google Calendar with the event filled in; the student sets the reminder and saves. */
export function googleCalendarUrl(e: { title: string; date: string; details: string }) {
  const nextDay = new Date(Date.parse(`${e.date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const query = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${e.date}/${nextDay}`.replaceAll("-", ""), details: e.details });
  return `https://calendar.google.com/calendar/render?${query}`;
}
