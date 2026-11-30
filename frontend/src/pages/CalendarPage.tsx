import React, { useState, useEffect, useMemo } from "react";
import { eventAPI, todoAPI, categoryAPI } from "../api";
import { useRefresh } from "../contexts/RefreshContext";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import type { Event, Todo, Category } from "../types";
import {
  expandRecurringEvents,
  toLocalDateString,
  parseLocalDate,
  getEventDurationHours,
} from "../utils/date";
import {
  CalendarHeader,
  type ViewMode,
} from "../components/calendar/CalendarHeader";
import { MonthView } from "../components/calendar/MonthView";
import { TimeGridView } from "../components/calendar/TimeGridView";
import { YearView } from "../components/calendar/YearView";
import {
  EventModal,
  TodoModal,
  RescheduleTodoModal,
} from "../components/calendar/CalendarModals";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";

const CalendarPage: React.FC = () => {
  const { refreshKey } = useRefresh();
  const { user } = useAuth();
  const toast = useToast();

  const [view, setView] = useState<ViewMode>("month");
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Partial<Event> | null>(null);
  const [todoModalOpen, setTodoModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Partial<Todo> | null>(null);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);

  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm?: () => void;
    buttons?: { label: string; action: () => void; className: string }[];
  }>({
    isOpen: false,
    title: "",
    message: "",
  });

  const loadData = async () => {
    try {
      const [eventsData, todosData, categoriesData] = await Promise.all([
        eventAPI.getEvents(),
        todoAPI.getTodos(),
        categoryAPI.getCategories(),
      ]);
      setEvents(expandRecurringEvents(eventsData));
      setTodos(todosData);
      setCategories(categoriesData);
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load calendar"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [refreshKey]);

  const navigatePeriod = (dir: -1 | 1) => {
    const next = new Date(selectedDate);
    if (view === "day") next.setDate(next.getDate() + dir);
    else if (view === "week") next.setDate(next.getDate() + dir * 7);
    else if (view === "month") next.setMonth(next.getMonth() + dir);
    else next.setFullYear(next.getFullYear() + dir);
    setSelectedDate(next);
  };

  const weekDates = useMemo(() => {
    const start = new Date(selectedDate);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [selectedDate]);

  const headerTitle = useMemo(() => {
    if (view === "day") {
      return selectedDate.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }
    if (view === "week") {
      const first = weekDates[0];
      const last = weekDates[6];
      return `${first.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })} – ${last.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}`;
    }
    if (view === "month") {
      return selectedDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    }
    return String(selectedDate.getFullYear());
  }, [view, selectedDate, weekDates]);

  const { progressPct, densityPct } = useMemo(() => {
    const now = new Date();
    let pPct = 0;
    let rangeStart: Date;
    let rangeEnd: Date;
    let totalHoursCapacity = 16;

    if (view === "day") {
      rangeStart = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate()
      );
      rangeEnd = new Date(rangeStart);
      pPct = ((now.getHours() * 60 + now.getMinutes()) / (24 * 60)) * 100;
      totalHoursCapacity = 16;
    } else if (view === "week") {
      rangeStart = weekDates[0];
      rangeEnd = weekDates[6];
      pPct = ((now.getDay() + 1) / 7) * 100;
      totalHoursCapacity = 16 * 7;
    } else if (view === "month") {
      const daysInMonth = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth() + 1,
        0
      ).getDate();
      rangeStart = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        1
      );
      rangeEnd = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        daysInMonth
      );
      pPct = (now.getDate() / daysInMonth) * 100;
      totalHoursCapacity = 16 * daysInMonth;
    } else {
      rangeStart = new Date(selectedDate.getFullYear(), 0, 1);
      rangeEnd = new Date(selectedDate.getFullYear(), 11, 31);
      const dayOfYear = Math.ceil(
        (now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 86400000
      );
      pPct = (dayOfYear / 365) * 100;
      totalHoursCapacity = 16 * 365;
    }

    const scheduledHours = events
      .filter(e => {
        const d = parseLocalDate(e.date);
        return d >= rangeStart && d <= rangeEnd;
      })
      .reduce(
        (sum, e) => sum + getEventDurationHours(e.startTime, e.endTime),
        0
      );

    const dPct = Math.min(100, (scheduledHours / totalHoursCapacity) * 100);
    return { progressPct: pPct, densityPct: dPct };
  }, [view, selectedDate, weekDates, events]);

  const handleSaveEvent = async (payload: {
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    duration?: string;
    category_id?: number;
    is_recurring: boolean;
    recurrence_rule?: string;
  }) => {
    try {
      if (editingEvent?.id) {
        await eventAPI.updateEvent(editingEvent.id, payload);
        toast.success("Event updated");
      } else {
        await eventAPI.createEvent(payload);
        toast.success("Event scheduled");
      }
      setEventModalOpen(false);
      setEditingEvent(null);
      await loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save event");
    }
  };

  const openEditEvent = (ev: Event) => {
    if (ev.original_event_id || ev.is_recurring) {
      const parent = ev.original_event_id
        ? events.find(e => e.id === ev.original_event_id) || ev
        : ev;
      setConfirmDialog({
        isOpen: true,
        title: "Edit Recurring Series",
        message: `"${parent.title}" is part of a recurring series. Edits will update the full series.`,
        buttons: [
          {
            label: "Edit Full Series",
            action: () => {
              setConfirmDialog(p => ({ ...p, isOpen: false }));
              setEditingEvent(parent);
              setEventModalOpen(true);
            },
            className:
              "w-full py-2.5 bg-[#2d5bff] text-white rounded-xl text-xs font-semibold hover:bg-[#234be0]",
          },
        ],
      });
    } else {
      setEditingEvent(ev);
      setEventModalOpen(true);
    }
  };

  const handleDeleteEvent = (eventId: number) => {
    const ev = events.find(e => e.id === eventId);
    if (!ev) return;
    const isInstance = !!ev.original_event_id;
    const targetId = ev.original_event_id || ev.id;

    const deleteSeries = async () => {
      try {
        await eventAPI.deleteEvent(targetId);
        toast.success("Event deleted");
        await loadData();
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Failed to delete");
      } finally {
        setConfirmDialog(p => ({ ...p, isOpen: false }));
      }
    };

    const deleteSingle = async () => {
      const original = isInstance ? events.find(e => e.id === targetId) : ev;
      if (!original) return;
      try {
        const parts = (original.recurrence_rule || "").split("|");
        const rrulePart = parts[0];
        let exdatesPart = parts[1] || "EXDATE=";
        if (exdatesPart === "EXDATE=") exdatesPart += ev.date;
        else if (!exdatesPart.includes(ev.date)) exdatesPart += `,${ev.date}`;
        await eventAPI.updateEvent(targetId, {
          recurrence_rule: `${rrulePart}|${exdatesPart}`,
        });
        toast.success("Occurrence removed");
        await loadData();
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Failed to remove");
      } finally {
        setConfirmDialog(p => ({ ...p, isOpen: false }));
      }
    };

    if (isInstance || ev.is_recurring) {
      setConfirmDialog({
        isOpen: true,
        title: "Delete Recurring Event",
        message: `"${ev.title}" belongs to a recurring series.`,
        buttons: [
          {
            label: "Delete this occurrence only",
            action: deleteSingle,
            className:
              "w-full py-2.5 rounded-xl text-xs font-semibold border border-[#e6e3da] dark:border-[#2a2d34] hover:bg-[#f1efe9] dark:hover:bg-[#202227]",
          },
          {
            label: "Delete entire series",
            action: deleteSeries,
            className:
              "w-full py-2.5 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700",
          },
        ],
      });
    } else {
      setConfirmDialog({
        isOpen: true,
        title: "Delete Event",
        message: `Are you sure you want to delete "${ev.title}"?`,
        onConfirm: deleteSeries,
      });
    }
  };

  const handleSaveTodo = async (payload: {
    title: string;
    description?: string;
    priority: "low" | "medium" | "high";
    estimated_duration?: string;
    due_date?: string;
    category_id?: number;
  }) => {
    try {
      if (editingTodo?.id) {
        const updated = await todoAPI.updateTodo(editingTodo.id, payload);
        setTodos(prev => prev.map(t => (t.id === updated.id ? updated : t)));
        toast.success("Task updated");
      } else {
        const created = await todoAPI.createTodo(payload);
        setTodos(prev => [...prev, created]);
        toast.success("Task created");
      }
      setTodoModalOpen(false);
      setEditingTodo(null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save task");
    }
  };

  const handleToggleTodo = async (todo: Todo) => {
    try {
      const updated = await todoAPI.updateTodo(todo.id, {
        completed: !todo.completed,
      });
      setTodos(prev => prev.map(t => (t.id === todo.id ? updated : t)));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const handleDeleteTodo = (id: number) => {
    const t = todos.find(x => x.id === id);
    setConfirmDialog({
      isOpen: true,
      title: "Delete Task",
      message: `Delete "${t?.title || "this task"}"?`,
      onConfirm: async () => {
        try {
          await todoAPI.deleteTodo(id);
          setTodos(prev => prev.filter(x => x.id !== id));
          toast.success("Task deleted");
        } catch (err: unknown) {
          toast.error(err instanceof Error ? err.message : "Failed to delete");
        } finally {
          setConfirmDialog(p => ({ ...p, isOpen: false }));
        }
      },
    });
  };

  const handleRescheduleTodo = async (todoId: number) => {
    try {
      const updated = await todoAPI.updateTodo(todoId, {
        due_date: toLocalDateString(selectedDate),
      });
      setTodos(prev => prev.map(t => (t.id === todoId ? updated : t)));
      setRescheduleOpen(false);
      toast.success("Task moved to selected date");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to reschedule");
    }
  };

  const openQuickAddEvent = (dateStr: string, startTime = "09:00") => {
    const [h] = startTime.split(":").map(Number);
    const endHour = String((h + 1) % 24).padStart(2, "0");
    setEditingEvent({
      date: dateStr,
      startTime,
      endTime: `${endHour}:00`,
    });
    setEventModalOpen(true);
  };

  return (
    <div className="space-y-5">
      <CalendarHeader
        view={view}
        onChangeView={setView}
        title={headerTitle}
        onPrev={() => navigatePeriod(-1)}
        onNext={() => navigatePeriod(1)}
        onToday={() => setSelectedDate(new Date())}
        progressPct={progressPct}
        densityPct={densityPct}
        onNewEvent={() => openQuickAddEvent(toLocalDateString(selectedDate))}
        onNewTodo={() => {
          setEditingTodo({ due_date: toLocalDateString(selectedDate) });
          setTodoModalOpen(true);
        }}
      />

      {loading ? (
        <div className="h-[540px] rounded-2xl bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] animate-pulse" />
      ) : (
        <>
          {view === "month" && (
            <MonthView
              year={selectedDate.getFullYear()}
              month={selectedDate.getMonth()}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onDrillDownDay={d => {
                setSelectedDate(d);
                setView("day");
              }}
              events={events}
              todos={todos}
              categories={categories}
              timeFormat={user?.time_format}
              onQuickAddEvent={dStr => openQuickAddEvent(dStr)}
              onQuickAddTodo={dStr => {
                setEditingTodo({ due_date: dStr });
                setTodoModalOpen(true);
              }}
              onOpenReschedule={() => setRescheduleOpen(true)}
              onEditEvent={openEditEvent}
              onDeleteEvent={handleDeleteEvent}
              onToggleTodo={handleToggleTodo}
              onEditTodo={todo => {
                setEditingTodo(todo);
                setTodoModalOpen(true);
              }}
              onDeleteTodo={handleDeleteTodo}
            />
          )}

          {view === "week" && (
            <TimeGridView
              mode="week"
              dates={weekDates}
              events={events}
              todos={todos}
              categories={categories}
              timeFormat={user?.time_format}
              onSlotClick={openQuickAddEvent}
              onEditEvent={openEditEvent}
              onDeleteEvent={handleDeleteEvent}
              onToggleTodo={handleToggleTodo}
            />
          )}

          {view === "day" && (
            <TimeGridView
              mode="day"
              dates={[selectedDate]}
              events={events}
              todos={todos}
              categories={categories}
              timeFormat={user?.time_format}
              onSlotClick={openQuickAddEvent}
              onEditEvent={openEditEvent}
              onDeleteEvent={handleDeleteEvent}
              onToggleTodo={handleToggleTodo}
            />
          )}

          {view === "year" && (
            <YearView
              year={selectedDate.getFullYear()}
              events={events}
              todos={todos}
              onSelectMonth={monthIdx => {
                setSelectedDate(
                  new Date(selectedDate.getFullYear(), monthIdx, 1)
                );
                setView("month");
              }}
              onSelectDay={date => {
                setSelectedDate(date);
                setView("day");
              }}
            />
          )}
        </>
      )}

      <EventModal
        isOpen={eventModalOpen}
        initialEvent={editingEvent}
        categories={categories}
        onClose={() => {
          setEventModalOpen(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
      />

      <TodoModal
        isOpen={todoModalOpen}
        initialTodo={editingTodo}
        categories={categories}
        onClose={() => {
          setTodoModalOpen(false);
          setEditingTodo(null);
        }}
        onSave={handleSaveTodo}
      />

      <RescheduleTodoModal
        isOpen={rescheduleOpen}
        targetDate={selectedDate}
        todos={todos}
        onClose={() => setRescheduleOpen(false)}
        onReschedule={handleRescheduleTodo}
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        buttons={confirmDialog.buttons}
        onCancel={() => setConfirmDialog(p => ({ ...p, isOpen: false }))}
      />
    </div>
  );
};

export default CalendarPage;
