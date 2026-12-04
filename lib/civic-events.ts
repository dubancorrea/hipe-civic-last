export type CivicEvent = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD, New York time
  time?: string;
  details: string;
  url: string;
};

// Add real events here as they are announced. Past events are hidden automatically,
// and the page shows a "No upcoming events" message when none are left.
export const CIVIC_EVENTS: CivicEvent[] = [];

// Today's date in New York as YYYY-MM-DD, whatever time zone the server runs in.
export function todayInNewYork(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

// An event stays open for RSVPs through the end of its day.
export function isPastEvent(event: CivicEvent, today: string = todayInNewYork()): boolean {
  return event.date < today;
}

export function getUpcomingEvents(today: string = todayInNewYork()): CivicEvent[] {
  return CIVIC_EVENTS.filter((e) => !isPastEvent(e, today)).sort((a, b) =>
    a.date === b.date ? a.title.localeCompare(b.title) : a.date.localeCompare(b.date)
  );
}

// "2026-12-07" -> "Mon, Dec 7, 2026" (same output on server and browser)
export function formatEventDate(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
