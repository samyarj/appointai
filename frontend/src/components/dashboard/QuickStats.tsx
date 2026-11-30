import React from "react";
import { Calendar, CheckCircle2, Tag, Clock } from "lucide-react";

interface QuickStatsProps {
  stats: {
    events: { total: number; today: number; totalHours: number };
    todos: { completed: number; total: number };
    categories: { total: number };
  };
}

export const QuickStats: React.FC<QuickStatsProps> = ({ stats }) => {
  const cards = [
    {
      label: "Total Events",
      value: String(stats.events.total),
      sub: `${stats.events.today} scheduled today`,
      icon: Calendar,
      accent: "text-[#2d5bff] dark:text-[#7da0ff]",
      bgIcon: "bg-[#2d5bff]/10 dark:bg-[#4f77ff]/15",
    },
    {
      label: "Tasks Completed",
      value: `${stats.todos.completed}/${stats.todos.total}`,
      sub:
        stats.todos.total > 0
          ? `${Math.round((stats.todos.completed / stats.todos.total) * 100)}% completion rate`
          : "No tasks yet",
      icon: CheckCircle2,
      accent: "text-emerald-600 dark:text-emerald-400",
      bgIcon: "bg-emerald-500/10 dark:bg-emerald-500/15",
    },
    {
      label: "Categories",
      value: String(stats.categories.total),
      sub: "Color-coded labels",
      icon: Tag,
      accent: "text-violet-600 dark:text-violet-400",
      bgIcon: "bg-violet-500/10 dark:bg-violet-500/15",
    },
    {
      label: "Time Scheduled",
      value: `${stats.events.totalHours.toFixed(1)}h`,
      sub: "Total planned duration",
      icon: Clock,
      accent: "text-[#e05a47] dark:text-[#f06e5b]",
      bgIcon: "bg-[#e05a47]/10 dark:bg-[#f06e5b]/15",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(card => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white dark:bg-[#17181c] rounded-2xl p-5 border border-[#e6e3da] dark:border-[#2a2d34] hover:border-[#d3cfc3] dark:hover:border-[#393d47] transition-all shadow-2xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#68665f] dark:text-[#9c9b94]">
                  {card.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold font-mono-num tracking-tight text-[#141413] dark:text-[#f4f4f1]">
                  {card.value}
                </p>
                <p className="mt-1 text-[11px] text-[#68665f] dark:text-[#9c9b94]">
                  {card.sub}
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl ${card.bgIcon} ${card.accent} flex items-center justify-center shrink-0`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
