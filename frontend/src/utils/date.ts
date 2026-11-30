import { RRule } from "rrule";
import type { Event } from "../types";

/**
 * Parse a YYYY-MM-DD (or ISO) string into a local Date at midnight
 * without UTC-to-local off-by-one day shifts.
 */
export function parseLocalDate(dateStr: string): Date {
  if (!dateStr) return new Date(NaN);
  const datePart = dateStr.split("T")[0];
  const parts = datePart.split("-").map(Number);
  if (parts.length === 3 && parts.every(n => !Number.isNaN(n))) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date(dateStr);
}

/**
 * Format a local Date object to YYYY-MM-DD without calling toISOString().
 */
export function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayLocalString(): string {
  return toLocalDateString(new Date());
}

/**
 * Format YYYY-MM-DD according to user preference or readable style.
 */
export function formatDisplayDate(
  dateStr?: string,
  dateFormat: string = "MM/DD/YYYY"
): string {
  if (!dateStr) return "";
  const d = parseLocalDate(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;

  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");

  switch (dateFormat) {
    case "DD/MM/YYYY":
      return `${dd}/${mm}/${yyyy}`;
    case "YYYY-MM-DD":
      return `${yyyy}-${mm}-${dd}`;
    case "short":
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    case "long":
      return d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    case "MM/DD/YYYY":
    default:
      return `${mm}/${dd}/${yyyy}`;
  }
}

/**
 * Format HH:MM string according to user's 12h / 24h preference.
 */
export function formatDisplayTime(
  timeStr?: string,
  timeFormat: string = "12h"
): string {
  if (!timeStr) return "";
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;

  if (timeFormat === "24h") {
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

export function calculateDuration(startTime: string, endTime: string): string {
  if (!startTime || !endTime) return "";
  const [startHour, startMin] = startTime.split(":").map(Number);
  const [endHour, endMin] = endTime.split(":").map(Number);
  if ([startHour, startMin, endHour, endMin].some(Number.isNaN)) return "";

  let durationMin = endHour * 60 + endMin - (startHour * 60 + startMin);
  if (durationMin < 0) durationMin += 24 * 60;
  if (durationMin === 0) return "";

  const hours = Math.floor(durationMin / 60);
  const minutes = durationMin % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function getEventDurationHours(
  startTime?: string,
  endTime?: string
): number {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  let mins = eh * 60 + em - (sh * 60 + sm);
  if (mins < 0) mins += 24 * 60;
  return mins / 60;
}

export function isTodoOverdue(
  dueDateStr?: string,
  completed?: boolean
): boolean {
  if (!dueDateStr || completed) return false;
  const due = parseLocalDate(dueDateStr);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function expandRecurringEvents(rawEvents: Event[]): Event[] {
  const expanded: Event[] = [];
  const now = new Date();
  const limitDate = new Date(
    now.getFullYear() + 1,
    now.getMonth(),
    now.getDate()
  );

  rawEvents.forEach(event => {
    expanded.push(event);

    if (event.is_recurring && event.recurrence_rule) {
      try {
        const parts = event.recurrence_rule.split("|");
        const ruleOptions = RRule.parseString(parts[0]);
        const exdatesStr = parts[1] || "";
        let exdates: string[] = [];

        if (exdatesStr.startsWith("EXDATE=")) {
          exdates = exdatesStr.substring(7).split(",");
        }

        const start = parseLocalDate(event.date);
        ruleOptions.dtstart = start;

        const rule = new RRule(ruleOptions);
        const occurrences = rule.between(start, limitDate, true);

        occurrences.forEach((occDate, index) => {
          const dateStr = toLocalDateString(occDate);
          if (dateStr === event.date) return;
          if (exdates.includes(dateStr)) return;

          expanded.push({
            ...event,
            id: -1 * (event.id * 1000 + index),
            original_event_id: event.id,
            date: dateStr,
          });
        });
      } catch (err) {
        console.error("Failed to parse recurrence rule", err, event);
      }
    }
  });

  return expanded;
}
