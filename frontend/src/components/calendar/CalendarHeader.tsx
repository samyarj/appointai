import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  CheckSquare,
  CalendarPlus,
} from "lucide-react";

export type ViewMode = "day" | "week" | "month" | "year";

interface CalendarHeaderProps {
  view: ViewMode;
  onChangeView: (view: ViewMode) => void;
  title: string;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  progressPct: number;
  densityPct: number;
  onNewEvent: () => void;
  onNewTodo: () => void;
}

const views: { id: ViewMode; label: string }[] = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  view,
  onChangeView,
  title,
  onPrev,
  onNext,
  onToday,
  progressPct,
  densityPct,
  onNewEvent,
  onNewTodo,
}) => {
  return (
    <div className="bg-white dark:bg-[#17181c] rounded-2xl p-4 sm:p-5 border border-[#e6e3da] dark:border-[#2a2d34] shadow-2xs space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left: Navigation & Date Heading */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] p-0.5">
            <button
              onClick={onPrev}
              className="p-1.5 rounded-lg text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1] hover:bg-white dark:hover:bg-[#17181c] transition-colors"
              aria-label="Previous period"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={onToday}
              className="px-3 py-1 rounded-lg text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] hover:bg-white dark:hover:bg-[#17181c] transition-colors"
            >
              Today
            </button>
            <button
              onClick={onNext}
              className="p-1.5 rounded-lg text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1] hover:bg-white dark:hover:bg-[#17181c] transition-colors"
              aria-label="Next period"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#141413] dark:text-[#f4f4f1]">
            {title}
          </h1>
        </div>

        {/* Right: Segmented View Switcher & Create Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 rounded-xl bg-[#f1efe9] dark:bg-[#202227] border border-[#e6e3da] dark:border-[#2a2d34]">
            {views.map(v => (
              <button
                key={v.id}
                onClick={() => onChangeView(v.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  view === v.id
                    ? "bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] shadow-xs"
                    : "text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1]"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>

          <button
            onClick={onNewTodo}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c] text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
          >
            <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
            <span>Task</span>
          </button>

          <button
            onClick={onNewEvent}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2d5bff] hover:bg-[#234be0] text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>New Event</span>
          </button>
        </div>
      </div>

      {/* Subtle Progress & Schedule Load Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#e6e3da]/80 dark:border-[#2a2d34]">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-medium text-[#68665f] dark:text-[#9c9b94] whitespace-nowrap">
            Period Elapsed
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-[#f1efe9] dark:bg-[#202227] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2d5bff] dark:bg-[#4f77ff] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
            />
          </div>
          <span className="text-[11px] font-mono-num font-semibold text-[#141413] dark:text-[#f4f4f1] w-11 text-right">
            {progressPct.toFixed(0)}%
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-medium text-[#68665f] dark:text-[#9c9b94] whitespace-nowrap">
            Schedule Load
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-[#f1efe9] dark:bg-[#202227] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(0, densityPct))}%` }}
            />
          </div>
          <span className="text-[11px] font-mono-num font-semibold text-[#141413] dark:text-[#f4f4f1] w-11 text-right">
            {densityPct.toFixed(1)}%
          </span>
        </div>
      </div>
    </div>
  );
};
