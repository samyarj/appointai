import React, { useEffect, useRef } from "react";
import type { Event, Todo, Category } from "../../types";
import { toLocalDateString, formatDisplayTime } from "../../utils/date";
import { Check, Repeat, Edit3, Trash2 } from "lucide-react";

interface TimeGridViewProps {
  mode: "day" | "week";
  dates: Date[];
  events: Event[];
  todos: Todo[];
  categories: Category[];
  timeFormat?: string;
  onSlotClick: (dateStr: string, startTime: string) => void;
  onEditEvent: (event: Event) => void;
  onDeleteEvent: (id: number) => void;
  onToggleTodo: (todo: Todo) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 56;

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export const TimeGridView: React.FC<TimeGridViewProps> = ({
  mode,
  dates,
  events,
  todos,
  categories,
  timeFormat = "12h",
  onSlotClick,
  onEditEvent,
  onDeleteEvent,
  onToggleTodo,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const todayStr = toLocalDateString(new Date());
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  useEffect(() => {
    if (scrollRef.current) {
      // Scroll comfortably to 07:30 on mount/mode change
      scrollRef.current.scrollTop = 7.5 * HOUR_HEIGHT;
    }
  }, [mode]);

  const getCategoryColor = (catId?: number) =>
    categories.find(c => c.id === catId)?.color || "#2d5bff";

  return (
    <div className="bg-white dark:bg-[#17181c] rounded-2xl border border-[#e6e3da] dark:border-[#2a2d34] overflow-hidden shadow-2xs flex flex-col">
      {/* Column Headers + Tasks Due Strip */}
      <div className="border-b border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227]/60">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `64px repeat(${dates.length}, minmax(0, 1fr))`,
          }}
        >
          <div className="p-3 border-r border-[#e6e3da] dark:border-[#2a2d34] flex items-end justify-center">
            <span className="text-[10px] font-mono-num uppercase text-[#68665f] dark:text-[#9c9b94]">
              Local
            </span>
          </div>

          {dates.map(date => {
            const dStr = toLocalDateString(date);
            const isToday = dStr === todayStr;
            const dayTodos = todos.filter(t => t.due_date === dStr);

            return (
              <div
                key={dStr}
                className="p-2.5 border-r last:border-r-0 border-[#e6e3da] dark:border-[#2a2d34] min-w-0"
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[11px] font-semibold uppercase text-[#68665f] dark:text-[#9c9b94]">
                    {date.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono-num font-bold ${
                      isToday
                        ? "bg-[#e05a47] text-white"
                        : "text-[#141413] dark:text-[#f4f4f1]"
                    }`}
                  >
                    {date.getDate()}
                  </span>
                </div>

                {dayTodos.length > 0 && (
                  <div className="space-y-1 mt-1.5">
                    {dayTodos.slice(0, mode === "day" ? 5 : 2).map(todo => (
                      <button
                        key={todo.id}
                        onClick={() => onToggleTodo(todo)}
                        className={`w-full flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] text-left bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors ${
                          todo.completed ? "line-through opacity-55" : ""
                        }`}
                      >
                        <Check className="w-3 h-3 shrink-0" />
                        <span className="truncate">{todo.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Scrollable Hourly Grid */}
      <div ref={scrollRef} className="overflow-y-auto max-h-[620px] relative">
        <div
          className="grid relative"
          style={{
            gridTemplateColumns: `64px repeat(${dates.length}, minmax(0, 1fr))`,
            height: `${24 * HOUR_HEIGHT}px`,
          }}
        >
          {/* Left Hour Gutter */}
          <div className="border-r border-[#e6e3da] dark:border-[#2a2d34] relative bg-[#f7f6f2]/50 dark:bg-[#141518]/60">
            {HOURS.map(hour => (
              <div
                key={hour}
                style={{ height: `${HOUR_HEIGHT}px` }}
                className="relative pr-2 text-right"
              >
                <span className="text-[10.5px] font-mono-num text-[#68665f] dark:text-[#9c9b94] -translate-y-2 inline-block">
                  {hour === 0
                    ? ""
                    : formatDisplayTime(
                        `${String(hour).padStart(2, "0")}:00`,
                        timeFormat
                      )}
                </span>
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {dates.map(date => {
            const dStr = toLocalDateString(date);
            const isToday = dStr === todayStr;
            const dayEvents = events
              .filter(e => e.date === dStr)
              .sort((a, b) =>
                (a.startTime || "").localeCompare(b.startTime || "")
              );

            return (
              <div
                key={dStr}
                className="relative border-r last:border-r-0 border-[#e6e3da] dark:border-[#2a2d34]"
              >
                {/* Hour Grid Cells (click to create event) */}
                {HOURS.map(hour => {
                  const slotTime = `${String(hour).padStart(2, "0")}:00`;
                  return (
                    <div
                      key={hour}
                      onClick={() => onSlotClick(dStr, slotTime)}
                      style={{ height: `${HOUR_HEIGHT}px` }}
                      className="border-b border-[#e6e3da]/60 dark:border-[#2a2d34]/70 hover:bg-[#2d5bff]/[0.04] dark:hover:bg-[#4f77ff]/[0.06] cursor-pointer transition-colors"
                      title={`Click to add event at ${slotTime}`}
                    />
                  );
                })}

                {/* Current Time Indicator */}
                {isToday && (
                  <div
                    className="absolute inset-x-0 z-20 pointer-events-none flex items-center"
                    style={{ top: `${(nowMinutes / 60) * HOUR_HEIGHT}px` }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[#e05a47] -ml-1.5 ring-2 ring-white dark:ring-[#17181c]" />
                    <div className="flex-1 h-[2px] bg-[#e05a47]" />
                  </div>
                )}

                {/* Positioned Event Blocks */}
                {dayEvents.map((ev, idx) => {
                  const startMins = timeToMinutes(ev.startTime || "09:00");
                  let endMins = timeToMinutes(ev.endTime || "10:00");
                  if (endMins <= startMins)
                    endMins = Math.min(24 * 60, startMins + 60);
                  const top = (startMins / 60) * HOUR_HEIGHT;
                  const height = Math.max(
                    26,
                    ((endMins - startMins) / 60) * HOUR_HEIGHT
                  );
                  const color = getCategoryColor(ev.category_id);

                  return (
                    <div
                      key={`${ev.id}-${idx}`}
                      onClick={e => {
                        e.stopPropagation();
                        onEditEvent(ev);
                      }}
                      style={{
                        top: `${top}px`,
                        height: `${height}px`,
                        backgroundColor: `${color}1F`,
                        borderLeft: `3.5px solid ${color}`,
                      }}
                      className="group absolute left-1 right-1 z-10 rounded-lg px-2 py-1 overflow-hidden cursor-pointer backdrop-blur-xs border border-black/5 dark:border-white/10 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] truncate flex items-center gap-1">
                            {ev.title}
                            {ev.is_recurring && (
                              <Repeat className="w-3 h-3 shrink-0 opacity-75" />
                            )}
                          </p>
                          {height >= 40 && (
                            <p className="text-[10px] font-mono-num text-[#68665f] dark:text-[#d0cfc8] truncate">
                              {formatDisplayTime(ev.startTime, timeFormat)} –{" "}
                              {formatDisplayTime(ev.endTime, timeFormat)}
                            </p>
                          )}
                        </div>
                        <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              onEditEvent(ev);
                            }}
                            className="p-1 rounded bg-white/80 dark:bg-[#17181c]/80 text-[#141413] dark:text-white hover:text-[#2d5bff]"
                            title="Edit"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={e => {
                              e.stopPropagation();
                              onDeleteEvent(ev.id);
                            }}
                            className="p-1 rounded bg-white/80 dark:bg-[#17181c]/80 text-[#141413] dark:text-white hover:text-rose-500"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
