import React from "react";

interface EventStatsProps {
  stats: {
    total: number;
    upcoming: number;
    past: number;
    thisMonth: number;
  };
}

export const EventStats: React.FC<EventStatsProps> = ({ stats }) => {
  const items = [
    {
      label: "Total Events",
      value: stats.total,
      color: "text-[#141413] dark:text-[#f4f4f1]",
    },
    {
      label: "Upcoming",
      value: stats.upcoming,
      color: "text-[#2d5bff] dark:text-[#7da0ff]",
    },
    {
      label: "This Month",
      value: stats.thisMonth,
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Past",
      value: stats.past,
      color: "text-[#68665f] dark:text-[#9c9b94]",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {items.map(item => (
        <div
          key={item.label}
          className="bg-white dark:bg-[#17181c] rounded-2xl p-4 border border-[#e6e3da] dark:border-[#2a2d34]"
        >
          <p className="text-xs font-medium text-[#68665f] dark:text-[#9c9b94]">
            {item.label}
          </p>
          <p className={`mt-1 text-2xl font-bold font-mono-num ${item.color}`}>
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
};
