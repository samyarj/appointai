import React from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ArrowUpRight } from "lucide-react";

interface CalendarOverviewProps {
  stats: {
    events: {
      today: number;
      week: number;
      month: number;
      totalHours: number;
    };
  };
}

export const CalendarOverview: React.FC<CalendarOverviewProps> = ({
  stats,
}) => {
  const rows = [
    {
      label: "Today",
      value: stats.events.today,
      color: "bg-[#2d5bff] dark:bg-[#4f77ff]",
      max: Math.max(stats.events.month, 4),
    },
    {
      label: "This Week",
      value: stats.events.week,
      color: "bg-emerald-500",
      max: Math.max(stats.events.month, 6),
    },
    {
      label: "This Month",
      value: stats.events.month,
      color: "bg-violet-500",
      max: Math.max(stats.events.month, 10),
    },
  ];

  return (
    <div className="bg-white dark:bg-[#17181c] rounded-2xl p-6 border border-[#e6e3da] dark:border-[#2a2d34] shadow-2xs">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#2d5bff]/10 dark:bg-[#4f77ff]/15 text-[#2d5bff] dark:text-[#7da0ff] flex items-center justify-center">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#141413] dark:text-[#f4f4f1]">
              Calendar Horizon
            </h3>
            <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
              Scheduled volume across periods
            </p>
          </div>
        </div>
        <Link
          to="/calendar"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2d5bff] dark:text-[#7da0ff] hover:underline"
        >
          Open <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-4">
        {rows.map(row => {
          const pct = Math.min(100, Math.round((row.value / row.max) * 100));
          return (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#68665f] dark:text-[#9c9b94]">
                  {row.label}
                </span>
                <span className="font-semibold font-mono-num text-[#141413] dark:text-[#f4f4f1]">
                  {row.value} {row.value === 1 ? "event" : "events"}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#f1efe9] dark:bg-[#202227] overflow-hidden">
                <div
                  className={`h-full rounded-full ${row.color} transition-all duration-500`}
                  style={{ width: `${row.value > 0 ? Math.max(8, pct) : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 pt-4 border-t border-[#e6e3da] dark:border-[#2a2d34] flex items-center justify-between text-xs">
        <span className="text-[#68665f] dark:text-[#9c9b94]">
          Total Hours Scheduled
        </span>
        <span className="font-semibold font-mono-num text-[#e05a47] dark:text-[#f06e5b]">
          {stats.events.totalHours.toFixed(1)}h
        </span>
      </div>
    </div>
  );
};
