import React from "react";
import { Link } from "react-router-dom";
import type { Todo } from "../../types";
import { formatDisplayDate, isTodoOverdue } from "../../utils/date";
import { CheckSquare, Check, ArrowUpRight, AlertCircle } from "lucide-react";

interface TodoProgressProps {
  stats: {
    productivity: { completionRate: number };
    todos: {
      pending: number;
      highPriority: number;
      overdue: number;
    };
  };
  todos: Todo[];
  onToggleTodo: (todo: Todo) => void;
}

export const TodoProgress: React.FC<TodoProgressProps> = ({
  stats,
  todos,
  onToggleTodo,
}) => {
  const priorityWeight: Record<string, number> = { high: 3, medium: 2, low: 1 };
  const topPending = [...todos]
    .filter(t => !t.completed)
    .sort(
      (a, b) =>
        (priorityWeight[b.priority || "medium"] || 2) -
        (priorityWeight[a.priority || "medium"] || 2)
    )
    .slice(0, 4);

  return (
    <div className="bg-white dark:bg-[#17181c] rounded-2xl p-6 border border-[#e6e3da] dark:border-[#2a2d34] shadow-2xs flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <CheckSquare className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#141413] dark:text-[#f4f4f1]">
              Focus Tasks
            </h3>
            <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
              Check off priorities right here
            </p>
          </div>
        </div>
        <Link
          to="/todo"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#2d5bff] dark:text-[#7da0ff] hover:underline"
        >
          All tasks <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Completion Bar */}
      <div className="mb-4 p-3 rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/70 border border-[#e6e3da]/80 dark:border-[#2a2d34]">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-[#68665f] dark:text-[#9c9b94]">
            Overall Completion
          </span>
          <span className="font-bold font-mono-num text-emerald-600 dark:text-emerald-400">
            {stats.productivity.completionRate.toFixed(0)}%
          </span>
        </div>
        <div className="w-full bg-[#e6e3da] dark:bg-[#2a2d34] rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${stats.productivity.completionRate}%` }}
          />
        </div>
      </div>

      {/* Interactive Priority List */}
      <div className="space-y-2 flex-1">
        {topPending.length > 0 ? (
          topPending.map(todo => {
            const overdue = isTodoOverdue(todo.due_date, todo.completed);
            return (
              <div
                key={todo.id}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#f7f6f2] dark:hover:bg-[#202227]/70 transition-colors border border-transparent hover:border-[#e6e3da] dark:hover:border-[#2a2d34]"
              >
                <button
                  onClick={() => onToggleTodo(todo)}
                  className="w-5 h-5 rounded-md border-2 border-[#d3cfc3] dark:border-[#3e424d] hover:border-emerald-500 dark:hover:border-emerald-400 flex items-center justify-center transition-colors shrink-0"
                  aria-label={`Complete ${todo.title}`}
                >
                  {todo.completed && (
                    <Check className="w-3 h-3 text-emerald-500" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#141413] dark:text-[#f4f4f1] truncate">
                    {todo.title}
                  </p>
                  {todo.due_date && (
                    <p
                      className={`text-[11px] font-mono-num flex items-center gap-1 ${
                        overdue
                          ? "text-rose-600 dark:text-rose-400 font-medium"
                          : "text-[#68665f] dark:text-[#9c9b94]"
                      }`}
                    >
                      {overdue && <AlertCircle className="w-3 h-3" />}
                      Due {formatDisplayDate(todo.due_date, "short")}
                    </p>
                  )}
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                    todo.priority === "high"
                      ? "bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400"
                      : todo.priority === "low"
                        ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400"
                  }`}
                >
                  {todo.priority || "medium"}
                </span>
              </div>
            );
          })
        ) : (
          <div className="py-7 text-center text-xs text-[#68665f] dark:text-[#9c9b94]">
            All caught up! No pending tasks.
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-[#e6e3da] dark:border-[#2a2d34] text-center">
        <div>
          <p className="text-[11px] text-[#68665f] dark:text-[#9c9b94]">
            Pending
          </p>
          <p className="text-sm font-semibold font-mono-num text-[#141413] dark:text-[#f4f4f1]">
            {stats.todos.pending}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#68665f] dark:text-[#9c9b94]">
            High Priority
          </p>
          <p className="text-sm font-semibold font-mono-num text-amber-600 dark:text-amber-400">
            {stats.todos.highPriority}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[#68665f] dark:text-[#9c9b94]">
            Overdue
          </p>
          <p className="text-sm font-semibold font-mono-num text-rose-600 dark:text-rose-400">
            {stats.todos.overdue}
          </p>
        </div>
      </div>
    </div>
  );
};
