import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { eventAPI, todoAPI, categoryAPI } from "../api";
import { useAuth } from "../contexts/AuthContext";
import { useRefresh } from "../contexts/RefreshContext";
import { useToast } from "../contexts/ToastContext";
import type { Event, Todo, Category } from "../types";
import { QuickStats } from "../components/dashboard/QuickStats";
import { CalendarOverview } from "../components/dashboard/CalendarOverview";
import { TodoProgress } from "../components/dashboard/TodoProgress";
import { EventsManagement } from "../components/dashboard/EventsManagement";
import { CategoryUsage } from "../components/dashboard/CategoryUsage";
import {
  getGreeting,
  getTodayLocalString,
  parseLocalDate,
  getEventDurationHours,
  isTodoOverdue,
} from "../utils/date";
import { Plus, Calendar as CalendarIcon } from "lucide-react";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { refreshKey } = useRefresh();
  const toast = useToast();

  const [events, setEvents] = useState<Event[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      eventAPI.getEvents(),
      todoAPI.getTodos(),
      categoryAPI.getCategories(),
    ])
      .then(([eventsData, todosData, categoriesData]) => {
        setEvents(eventsData);
        setTodos(todosData);
        setCategories(categoriesData);
        setError(null);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const handleToggleTodo = async (todo: Todo) => {
    try {
      const updated = await todoAPI.updateTodo(todo.id, {
        completed: !todo.completed,
      });
      setTodos(prev => prev.map(t => (t.id === todo.id ? updated : t)));
      toast.success(
        updated.completed
          ? `Completed "${todo.title}"`
          : `Reopened "${todo.title}"`
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const getStatistics = () => {
    const now = new Date();
    const todayLocal = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const todayStr = getTodayLocalString();

    const weekStart = new Date(todayLocal);
    weekStart.setDate(todayLocal.getDate() - todayLocal.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const totalEvents = events.length;
    const todayEvents = events.filter(e => e.date === todayStr).length;
    const weekEvents = events.filter(e => {
      const d = parseLocalDate(e.date);
      return d >= weekStart && d <= weekEnd;
    }).length;
    const monthEvents = events.filter(e => {
      const d = parseLocalDate(e.date);
      return d >= monthStart && d <= monthEnd;
    }).length;

    const totalEventHours = events.reduce(
      (sum, e) => sum + getEventDurationHours(e.startTime, e.endTime),
      0
    );

    const totalTodos = todos.length;
    const completedTodos = todos.filter(t => t.completed).length;
    const pendingTodos = totalTodos - completedTodos;
    const highPriorityTodos = todos.filter(
      t => t.priority === "high" && !t.completed
    ).length;
    const overdueTodos = todos.filter(t =>
      isTodoOverdue(t.due_date, t.completed)
    ).length;

    const totalCategories = categories.length;
    const mostUsedCategory = categories.reduce(
      (max, cat) =>
        (cat.usage_count || 0) > (max.usage_count || 0) ? cat : max,
      categories[0] || { name: "None", usage_count: 0 }
    );

    const completionRate =
      totalTodos > 0 ? (completedTodos / totalTodos) * 100 : 0;

    return {
      events: {
        total: totalEvents,
        today: todayEvents,
        week: weekEvents,
        month: monthEvents,
        totalHours: totalEventHours,
      },
      todos: {
        total: totalTodos,
        completed: completedTodos,
        pending: pendingTodos,
        highPriority: highPriorityTodos,
        overdue: overdueTodos,
      },
      categories: { total: totalCategories, mostUsed: mostUsedCategory },
      productivity: { completionRate },
    };
  };

  const stats = getStatistics();
  const formattedToday = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-16 rounded-2xl bg-[#ebe8df] dark:bg-[#202227]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-[#ebe8df] dark:bg-[#202227]"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="h-72 rounded-2xl bg-[#ebe8df] dark:bg-[#202227]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-rose-600 dark:text-rose-400 font-medium mb-2">
          Could not load your overview
        </p>
        <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Editorial Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#68665f] dark:text-[#9c9b94]">
            {formattedToday}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#f4f4f1]">
            {getGreeting()},{" "}
            <span className="font-display italic font-normal text-[#2d5bff] dark:text-[#7da0ff]">
              {user?.name?.split(" ")[0] || "there"}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/calendar"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c] text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            Calendar
          </Link>
          <Link
            to="/todo?new=1"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c] text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Task
          </Link>
          <Link
            to="/events?new=1"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2d5bff] hover:bg-[#234be0] text-white text-xs font-semibold transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            New Event
          </Link>
        </div>
      </div>

      <QuickStats stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EventsManagement
          stats={stats}
          events={events}
          categories={categories}
        />
        <TodoProgress
          stats={stats}
          todos={todos}
          onToggleTodo={handleToggleTodo}
        />
        <CalendarOverview stats={stats} />
        <CategoryUsage categories={categories} stats={stats} />
      </div>
    </div>
  );
};

export default Dashboard;
