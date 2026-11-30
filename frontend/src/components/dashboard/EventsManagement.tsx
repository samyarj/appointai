import React from "react";
import { Link } from "react-router-dom";
import type { Event, Category } from "../../types";
import { useAuth } from "../../contexts/AuthContext";
import {
  formatDisplayDate,
  formatDisplayTime,
  getTodayLocalString,
  parseLocalDate,
} from "../../utils/date";
import { CalendarClock, Clock, ArrowUpRight, Plus } from "lucide-react";

interface EventsManagementProps {
  stats: {
    events: {
      total: number;
      week: number;
      totalHours: number;
    };
  };
  events: Event[];
  categories: Category[];
}

export const EventsManagement: React.FC<EventsManagementProps> = ({
  stats,
  events,
  categories,
}) => {
  const { user } = useAuth();
  const todayStr = getTodayLocalString();

  const eventsByDate = events.reduce(
    (acc, event) => {
      if (!acc[event.date]) acc[event.date] = [];
      acc[event.date].push(event);
      return acc;
    },
    {} as Record<string, Event[]>
  );

  const mostActiveDay =
    Object.keys(eventsByDate).length > 0
      ? formatDisplayDate(
          Object.entries(eventsByDate).reduce(
            (max, [date, dayEvents]) =>
              dayEvents.length > (eventsByDate[max] || []).length ? date : max,
            Object.keys(eventsByDate)[0]
          ),
          "short"
        )
      : "None";

  const upcomingEvents = [...events]
    .filter(e => e.date >= todayStr)
    .sort((a, b) => {
      const dateDiff =
        parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime();
      if (dateDiff !== 0) return dateDiff;
      return (a.startTime || "").localeCompare(b.startTime || "");
    })
    .slice(0, 4);

  const getCategory = (id?: number) => categories.find(c => c.id === id);

  return (
    <div className="bg-white dark:bg-[#17181c] rounded-2xl p-6 border border-[#e6e3da] dark:border-[#2a2d34] shadow-2xs flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#e05a47]/10 dark:bg-[#f06e5b]/15 text-[#e05a47] dark:text-[#f06e5b] flex items-center justify-center">
            <CalendarClock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#141413] dark:text-[#f4f4f1]">
              Upcoming Agenda
            </h3>
            <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
              Next scheduled blocks
            </p>
          </div>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2d5bff] dark:text-[#7da0ff] hover:underline"
        >
          All events <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {upcomingEvents.length > 0 ? (
        <div className="space-y-2.5 flex-1">
          {upcomingEvents.map(ev => {
            const cat = getCategory(ev.category_id);
            const isToday = ev.date === todayStr;
            return (
              <div
                key={`${ev.id}-${ev.date}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/70 border border-[#e6e3da]/80 dark:border-[#2a2d34] hover:border-[#d3cfc3] dark:hover:border-[#393d47] transition-colors"
              >
                <span
                  className="w-1 h-9 rounded-full shrink-0"
                  style={{ backgroundColor: cat?.color || "#2d5bff" }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#141413] dark:text-[#f4f4f1] truncate">
                      {ev.title}
                    </p>
                    {isToday && (
                      <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-md bg-[#2d5bff]/10 text-[#2d5bff] dark:text-[#7da0ff]">
                        Today
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 mt-0.5 text-[11px] text-[#68665f] dark:text-[#9c9b94] font-mono-num">
                    <span>{formatDisplayDate(ev.date, "short")}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDisplayTime(
                        ev.startTime,
                        user?.time_format
                      )} – {formatDisplayTime(ev.endTime, user?.time_format)}
                    </span>
                  </div>
                </div>
                {cat && (
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c]">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: cat.color || "#2d5bff" }}
                    />
                    {cat.name}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center py-8 text-center rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/50 border border-dashed border-[#e6e3da] dark:border-[#2a2d34]">
          <p className="text-sm font-medium text-[#141413] dark:text-[#f4f4f1]">
            Clear horizon ahead
          </p>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mt-1 mb-3">
            No upcoming events scheduled yet.
          </p>
          <Link
            to="/events?new=1"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141413] dark:bg-[#f4f4f1] text-white dark:text-[#141413] text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Schedule event
          </Link>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-[#e6e3da] dark:border-[#2a2d34] text-center">
        <div>
          <p className="text-[11px] text-[#68665f] dark:text-[#9c9b94]">
            This Week
          </p>
          <p className="text-sm font-semibold font-mono-num text-[#141413] dark:text-[#f4f4f1]">
            {stats.events.week}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#68665f] dark:text-[#9c9b94]">
            Avg Length
          </p>
          <p className="text-sm font-semibold font-mono-num text-[#141413] dark:text-[#f4f4f1]">
            {stats.events.total > 0
              ? `${(stats.events.totalHours / stats.events.total).toFixed(1)}h`
              : "0h"}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#68665f] dark:text-[#9c9b94]">
            Busiest Day
          </p>
          <p className="text-sm font-semibold font-mono-num text-[#141413] dark:text-[#f4f4f1]">
            {mostActiveDay}
          </p>
        </div>
      </div>
    </div>
  );
};
