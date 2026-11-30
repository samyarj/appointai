import React from "react";
import type { Event, Todo } from "../../types";
import { toLocalDateString } from "../../utils/date";

interface YearViewProps {
  year: number;
  events: Event[];
  todos: Todo[];
  onSelectMonth: (month: number) => void;
  onSelectDay: (date: Date) => void;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_DAYS = ["S", "M", "T", "W", "T", "F", "S"];

export const YearView: React.FC<YearViewProps> = ({
  year,
  events,
  todos,
  onSelectMonth,
  onSelectDay,
}) => {
  const todayStr = toLocalDateString(new Date());

  const countMap = new Map<string, number>();
  events.forEach(e => {
    countMap.set(e.date, (countMap.get(e.date) || 0) + 1);
  });
  todos.forEach(t => {
    if (t.due_date) {
      countMap.set(t.due_date, (countMap.get(t.due_date) || 0) + 1);
    }
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {MONTHS.map((monthName, monthIdx) => {
        const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
        const firstDay = new Date(year, monthIdx, 1).getDay();
        const cells: (number | null)[] = [];
        for (let i = 0; i < firstDay; i++) cells.push(null);
        for (let d = 1; d <= daysInMonth; d++) cells.push(d);

        return (
          <div
            key={monthName}
            className="bg-white dark:bg-[#17181c] rounded-2xl p-4 border border-[#e6e3da] dark:border-[#2a2d34] shadow-2xs"
          >
            <button
              onClick={() => onSelectMonth(monthIdx)}
              className="text-sm font-bold text-[#141413] dark:text-[#f4f4f1] hover:text-[#2d5bff] dark:hover:text-[#7da0ff] transition-colors mb-3"
            >
              {monthName}
            </button>

            <div className="grid grid-cols-7 gap-1 mb-1">
              {SHORT_DAYS.map((d, i) => (
                <div
                  key={i}
                  className="text-center text-[10px] font-semibold text-[#68665f] dark:text-[#9c9b94]"
                >
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, idx) => {
                if (!day) return <div key={`e-${idx}`} className="h-7" />;
                const dateObj = new Date(year, monthIdx, day);
                const dStr = toLocalDateString(dateObj);
                const count = countMap.get(dStr) || 0;
                const isToday = dStr === todayStr;

                return (
                  <button
                    key={dStr}
                    onClick={() => onSelectDay(dateObj)}
                    className={`h-7 rounded-lg text-[11px] font-mono-num flex flex-col items-center justify-center transition-colors relative ${
                      isToday
                        ? "bg-[#e05a47] text-white font-bold"
                        : count >= 3
                          ? "bg-[#2d5bff]/20 text-[#2d5bff] dark:text-[#9cb5ff] font-semibold"
                          : count > 0
                            ? "bg-[#2d5bff]/10 text-[#141413] dark:text-[#f4f4f1] font-medium"
                            : "text-[#68665f] dark:text-[#9c9b94] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
                    }`}
                    title={count > 0 ? `${count} item(s)` : dStr}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
