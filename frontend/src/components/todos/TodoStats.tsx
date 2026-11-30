import React from "react";

interface TodoStatsProps {
  stats: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
  };
}

export const TodoStats: React.FC<TodoStatsProps> = ({ stats }) => {
  const items = [
    {
      label: "Total Tasks",
      value: stats.total,
      color: "text-[#141413] dark:text-[#f4f4f1]",
    },
    {
      label: "Pending",
      value: stats.pending,
      color: "text-[#2d5bff] dark:text-[#7da0ff]",
    },
    {
      label: "Completed",
      value: stats.completed,
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Overdue",
      value: stats.overdue,
      color: "text-rose-600 dark:text-rose-400",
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
