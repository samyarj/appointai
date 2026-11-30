import React from "react";
import type { Event, Todo, Category } from "../../types";
import { toLocalDateString, formatDisplayTime } from "../../utils/date";
import {
  Plus,
  Check,
  Repeat,
  Clock,
  Edit3,
  Trash2,
  CalendarClock,
} from "lucide-react";

interface MonthViewProps {
  year: number;
  month: number;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onDrillDownDay: (date: Date) => void;
  events: Event[];
  todos: Todo[];
  categories: Category[];
  timeFormat?: string;
  onQuickAddEvent: (dateStr: string) => void;
  onQuickAddTodo: (dateStr: string) => void;
  onOpenReschedule: () => void;
  onEditEvent: (event: Event) => void;
  onDeleteEvent: (id: number) => void;
  onToggleTodo: (todo: Todo) => void;
  onEditTodo: (todo: Todo) => void;
  onDeleteTodo: (id: number) => void;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const MonthView: React.FC<MonthViewProps> = ({
  year,
  month,
  selectedDate,
  onSelectDate,
  onDrillDownDay,
  events,
  todos,
  categories,
  timeFormat = "12h",
  onQuickAddEvent,
  onQuickAddTodo,
  onOpenReschedule,
  onEditEvent,
  onDeleteEvent,
  onToggleTodo,
  onEditTodo,
  onDeleteTodo,
}) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const todayStr = toLocalDateString(new Date());
  const selectedStr = toLocalDateString(selectedDate);

  const getCategoryColor = (catId?: number) =>
    categories.find(c => c.id === catId)?.color || "#2d5bff";

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);

  const selectedDayEvents = events
    .filter(e => e.date === selectedStr)
    .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  const selectedDayTodos = todos.filter(t => t.due_date === selectedStr);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Calendar Grid */}
      <div className="xl:col-span-8 2xl:col-span-9 bg-white dark:bg-[#17181c] rounded-2xl border border-[#e6e3da] dark:border-[#2a2d34] overflow-hidden shadow-2xs">
        <div className="grid grid-cols-7 border-b border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227]/60">
          {WEEKDAYS.map(day => (
            <div
              key={day}
              className="py-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-[#68665f] dark:text-[#9c9b94]"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 auto-rows-fr">
          {cells.map((cellDate, idx) => {
            if (!cellDate) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[92px] sm:min-h-[112px] border-b border-r border-[#e6e3da]/60 dark:border-[#2a2d34]/70 bg-[#f7f6f2]/40 dark:bg-[#121316]/60 last:border-r-0"
                />
              );
            }

            const dateStr = toLocalDateString(cellDate);
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedStr;
            const dayEvents = events
              .filter(e => e.date === dateStr)
              .sort((a, b) =>
                (a.startTime || "").localeCompare(b.startTime || "")
              );
            const dayTodos = todos.filter(t => t.due_date === dateStr);

            return (
              <div
                key={dateStr}
                onClick={() => onSelectDate(cellDate)}
                onDoubleClick={() => onDrillDownDay(cellDate)}
                className={`group min-h-[92px] sm:min-h-[112px] p-1.5 sm:p-2 border-b border-r border-[#e6e3da]/70 dark:border-[#2a2d34] cursor-pointer transition-colors relative flex flex-col ${
                  isSelected
                    ? "bg-[#2d5bff]/[0.05] dark:bg-[#4f77ff]/10 ring-1 ring-inset ring-[#2d5bff]/40"
                    : "hover:bg-[#f7f6f2]/80 dark:hover:bg-[#202227]/50"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono-num font-semibold ${
                      isToday
                        ? "bg-[#e05a47] text-white"
                        : isSelected
                          ? "bg-[#2d5bff] text-white"
                          : "text-[#141413] dark:text-[#f4f4f1]"
                    }`}
                  >
                    {cellDate.getDate()}
                  </span>

                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onQuickAddEvent(dateStr);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-[#68665f] dark:text-[#9c9b94] hover:text-[#2d5bff] hover:bg-white dark:hover:bg-[#17181c] transition-all"
                    title="Add event on this day"
                    aria-label={`Add event on ${dateStr}`}
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="space-y-1 overflow-hidden flex-1">
                  {dayEvents.slice(0, 2).map(ev => {
                    const color = getCategoryColor(ev.category_id);
                    return (
                      <div
                        key={ev.id}
                        className="flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10.5px] font-medium truncate"
                        style={{
                          backgroundColor: `${color}18`,
                          borderLeft: `2.5px solid ${color}`,
                        }}
                      >
                        <span className="font-mono-num opacity-75 shrink-0 hidden sm:inline">
                          {ev.startTime}
                        </span>
                        <span className="truncate text-[#141413] dark:text-[#f4f4f1]">
                          {ev.title}
                        </span>
                      </div>
                    );
                  })}

                  {dayTodos.slice(0, dayEvents.length > 0 ? 1 : 2).map(todo => (
                    <div
                      key={todo.id}
                      className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10.5px] truncate bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 ${
                        todo.completed ? "line-through opacity-55" : ""
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="truncate">{todo.title}</span>
                    </div>
                  ))}

                  {dayEvents.length + dayTodos.length > 3 && (
                    <div className="text-[10px] font-medium text-[#68665f] dark:text-[#9c9b94] pl-1">
                      +{dayEvents.length + dayTodos.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Inspector Drawer */}
      <div className="xl:col-span-4 2xl:col-span-3 bg-white dark:bg-[#17181c] rounded-2xl border border-[#e6e3da] dark:border-[#2a2d34] p-5 shadow-2xs flex flex-col">
        <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#e6e3da] dark:border-[#2a2d34]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#68665f] dark:text-[#9c9b94]">
              {selectedDate.toLocaleDateString("en-US", { weekday: "long" })}
            </p>
            <h2 className="text-lg font-bold text-[#141413] dark:text-[#f4f4f1]">
              {selectedDate.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </h2>
          </div>
          <button
            onClick={() => onDrillDownDay(selectedDate)}
            className="text-xs font-medium text-[#2d5bff] dark:text-[#7da0ff] hover:underline"
          >
            Day view
          </button>
        </div>

        <div className="flex items-center gap-2 py-3 border-b border-[#e6e3da]/80 dark:border-[#2a2d34]">
          <button
            onClick={() => onQuickAddEvent(selectedStr)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2d5bff] text-white text-xs font-semibold hover:bg-[#234be0] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Event
          </button>
          <button
            onClick={() => onQuickAddTodo(selectedStr)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#e6e3da] dark:border-[#2a2d34] text-xs font-semibold hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Task
          </button>
          <button
            onClick={onOpenReschedule}
            className="p-1.5 rounded-lg border border-[#e6e3da] dark:border-[#2a2d34] text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
            title="Move an existing task to this date"
          >
            <CalendarClock className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pt-4 space-y-4">
          {/* Events for Selected Day */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#68665f] dark:text-[#9c9b94] mb-2">
              Events ({selectedDayEvents.length})
            </h3>
            {selectedDayEvents.length > 0 ? (
              <div className="space-y-2">
                {selectedDayEvents.map(ev => {
                  const color = getCategoryColor(ev.category_id);
                  return (
                    <div
                      key={ev.id}
                      className="group p-3 rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/70 border border-[#e6e3da]/80 dark:border-[#2a2d34]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: color }}
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#141413] dark:text-[#f4f4f1] truncate">
                              {ev.title}
                            </p>
                            <p className="text-[11px] font-mono-num text-[#68665f] dark:text-[#9c9b94] flex items-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3" />
                              {formatDisplayTime(
                                ev.startTime,
                                timeFormat
                              )} – {formatDisplayTime(ev.endTime, timeFormat)}
                              {ev.is_recurring && (
                                <Repeat className="w-3 h-3 ml-1 text-[#2d5bff]" />
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => onEditEvent(ev)}
                            className="p-1 rounded text-[#68665f] hover:text-[#2d5bff]"
                            title="Edit event"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteEvent(ev.id)}
                            className="p-1 rounded text-[#68665f] hover:text-rose-500"
                            title="Delete event"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#68665f] dark:text-[#9c9b94] py-2">
                No events on this day.
              </p>
            )}
          </div>

          {/* Todos for Selected Day */}
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#68665f] dark:text-[#9c9b94] mb-2">
              Tasks Due ({selectedDayTodos.length})
            </h3>
            {selectedDayTodos.length > 0 ? (
              <div className="space-y-2">
                {selectedDayTodos.map(todo => (
                  <div
                    key={todo.id}
                    className="group flex items-center gap-2.5 p-2.5 rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/70 border border-[#e6e3da]/80 dark:border-[#2a2d34]"
                  >
                    <button
                      onClick={() => onToggleTodo(todo)}
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        todo.completed
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-[#c7c3b8] dark:border-[#3e424d]"
                      }`}
                    >
                      {todo.completed && <Check className="w-3 h-3" />}
                    </button>
                    <span
                      className={`flex-1 text-xs font-medium truncate ${
                        todo.completed
                          ? "line-through text-[#68665f]"
                          : "text-[#141413] dark:text-[#f4f4f1]"
                      }`}
                    >
                      {todo.title}
                    </span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEditTodo(todo)}
                        className="p-1 rounded text-[#68665f] hover:text-[#2d5bff]"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onDeleteTodo(todo.id)}
                        className="p-1 rounded text-[#68665f] hover:text-rose-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#68665f] dark:text-[#9c9b94] py-2">
                No tasks due on this day.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
