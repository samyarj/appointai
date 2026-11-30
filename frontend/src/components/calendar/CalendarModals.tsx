import React, { useState, useEffect } from "react";
import type { Event, Todo, Category } from "../../types";
import {
  calculateDuration,
  parseLocalDate,
  toLocalDateString,
} from "../../utils/date";
import { X, Search, CalendarClock } from "lucide-react";

interface EventModalProps {
  isOpen: boolean;
  initialEvent: Partial<Event> | null;
  categories: Category[];
  onClose: () => void;
  onSave: (payload: {
    title: string;
    date: string;
    startTime: string;
    endTime: string;
    duration?: string;
    category_id?: number;
    is_recurring: boolean;
    recurrence_rule?: string;
  }) => Promise<void>;
}

export const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  initialEvent,
  categories,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [recurrenceType, setRecurrenceType] = useState<
    "NONE" | "DAILY" | "WEEKLY" | "MONTHLY"
  >("NONE");
  const [recurrenceEnd, setRecurrenceEnd] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialEvent?.title || "");
    setDate(initialEvent?.date || toLocalDateString(new Date()));
    setStartTime(initialEvent?.startTime || "09:00");
    setEndTime(initialEvent?.endTime || "10:00");
    setCategoryId(initialEvent?.category_id);

    let rType: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY" = "NONE";
    let rEnd = "";
    if (initialEvent?.is_recurring && initialEvent?.recurrence_rule) {
      const r = initialEvent.recurrence_rule;
      if (r.includes("FREQ=DAILY")) rType = "DAILY";
      else if (r.includes("FREQ=WEEKLY")) rType = "WEEKLY";
      else if (r.includes("FREQ=MONTHLY")) rType = "MONTHLY";
      const match = r.match(/UNTIL=(\d{8})/);
      if (match) {
        const s = match[1];
        rEnd = `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
      }
    }
    setRecurrenceType(rType);
    setRecurrenceEnd(rEnd);
  }, [isOpen, initialEvent]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const applyDurationPreset = (minutes: number) => {
    const [h, m] = startTime.split(":").map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return;
    const total = (h * 60 + m + minutes) % (24 * 60);
    const eh = String(Math.floor(total / 60)).padStart(2, "0");
    const em = String(total % 60).padStart(2, "0");
    setEndTime(`${eh}:${em}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date || !startTime || !endTime) return;
    setSaving(true);
    try {
      let rrule: string | undefined;
      if (recurrenceType !== "NONE") {
        const parts = [`FREQ=${recurrenceType}`, "INTERVAL=1"];
        if (recurrenceEnd) {
          const d = parseLocalDate(recurrenceEnd);
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, "0");
          const dd = String(d.getDate()).padStart(2, "0");
          parts.push(`UNTIL=${yyyy}${mm}${dd}T235959`);
        }
        rrule = parts.join(";");
      }

      await onSave({
        title: title.trim(),
        date,
        startTime,
        endTime,
        duration: calculateDuration(startTime, endTime),
        category_id: categoryId,
        is_recurring: recurrenceType !== "NONE",
        recurrence_rule: rrule,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-lg bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e6e3da] dark:border-[#2a2d34]">
          <h3 className="text-base font-bold text-[#141413] dark:text-[#f4f4f1]">
            {initialEvent?.id ? "Edit Event" : "New Event"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#68665f] dark:text-[#9c9b94] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Title *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Product Design Sync"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Date *
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Category
              </label>
              <select
                value={categoryId || ""}
                onChange={e =>
                  setCategoryId(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              >
                <option value="">Uncategorized</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Start Time *
              </label>
              <input
                type="time"
                required
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono-num rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                End Time *
              </label>
              <input
                type="time"
                required
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono-num rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-[#68665f] dark:text-[#9c9b94]">
              Quick length:
            </span>
            {[
              { label: "30m", mins: 30 },
              { label: "1h", mins: 60 },
              { label: "1.5h", mins: 90 },
              { label: "2h", mins: 120 },
            ].map(preset => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyDurationPreset(preset.mins)}
                className="px-2 py-1 rounded-lg text-[11px] font-mono-num font-medium bg-[#f1efe9] dark:bg-[#202227] hover:bg-[#e6e3da] dark:hover:bg-[#2a2d34] transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Recurrence
              </label>
              <select
                value={recurrenceType}
                onChange={e =>
                  setRecurrenceType(
                    e.target.value as "NONE" | "DAILY" | "WEEKLY" | "MONTHLY"
                  )
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              >
                <option value="NONE">Does not repeat</option>
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
            </div>
            {recurrenceType !== "NONE" && (
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Repeat Until (optional)
                </label>
                <input
                  type="date"
                  value={recurrenceEnd}
                  onChange={e => setRecurrenceEnd(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e6e3da] dark:border-[#2a2d34]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#e6e3da] dark:border-[#2a2d34] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#2d5bff] hover:bg-[#234be0] text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : initialEvent?.id
                  ? "Update Event"
                  : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface TodoModalProps {
  isOpen: boolean;
  initialTodo: Partial<Todo> | null;
  categories: Category[];
  onClose: () => void;
  onSave: (payload: {
    title: string;
    description?: string;
    priority: "low" | "medium" | "high";
    estimated_duration?: string;
    due_date?: string;
    category_id?: number;
  }) => Promise<void>;
}

export const TodoModal: React.FC<TodoModalProps> = ({
  isOpen,
  initialTodo,
  categories,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [estimatedDuration, setEstimatedDuration] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initialTodo?.title || "");
    setDescription(initialTodo?.description || "");
    setPriority(initialTodo?.priority || "medium");
    setEstimatedDuration(initialTodo?.estimated_duration || "");
    setDueDate(initialTodo?.due_date || "");
    setCategoryId(initialTodo?.category_id);
  }, [isOpen, initialTodo]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        estimated_duration: estimatedDuration.trim() || undefined,
        due_date: dueDate || undefined,
        category_id: categoryId,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-lg bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e6e3da] dark:border-[#2a2d34]">
          <h3 className="text-base font-bold text-[#141413] dark:text-[#f4f4f1]">
            {initialTodo?.id ? "Edit Task" : "New Task"}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#68665f] dark:text-[#9c9b94] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Title *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Prepare sprint review slides"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Optional notes..."
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Priority
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["low", "medium", "high"] as const).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${
                      priority === p
                        ? p === "high"
                          ? "bg-rose-500 text-white border-rose-500"
                          : p === "medium"
                            ? "bg-amber-500 text-white border-amber-500"
                            : "bg-emerald-500 text-white border-emerald-500"
                        : "bg-[#f7f6f2] dark:bg-[#202227] border-[#e6e3da] dark:border-[#2a2d34] text-[#68665f] dark:text-[#9c9b94]"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Category
              </label>
              <select
                value={categoryId || ""}
                onChange={e =>
                  setCategoryId(
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              >
                <option value="">Uncategorized</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Estimated Duration
              </label>
              <input
                type="text"
                value={estimatedDuration}
                onChange={e => setEstimatedDuration(e.target.value)}
                placeholder="e.g. 45m, 2h"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e6e3da] dark:border-[#2a2d34]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#e6e3da] dark:border-[#2a2d34] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !title.trim()}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#2d5bff] hover:bg-[#234be0] text-white disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : initialTodo?.id
                  ? "Update Task"
                  : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface RescheduleTodoModalProps {
  isOpen: boolean;
  targetDate: Date;
  todos: Todo[];
  onClose: () => void;
  onReschedule: (todoId: number) => void;
}

export const RescheduleTodoModal: React.FC<RescheduleTodoModalProps> = ({
  isOpen,
  targetDate,
  todos,
  onClose,
  onReschedule,
}) => {
  const [search, setSearch] = useState("");
  if (!isOpen) return null;

  const filtered = todos.filter(
    t =>
      !t.completed &&
      (t.title.toLowerCase().includes(search.toLowerCase()) ||
        (t.description || "").toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-md bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e6e3da] dark:border-[#2a2d34]">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-[#2d5bff]" />
            <h3 className="text-sm font-bold">
              Assign task to{" "}
              {targetDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#68665f] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#68665f] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search pending tasks..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:border-[#2d5bff]"
            />
          </div>

          <div className="max-h-64 overflow-y-auto space-y-1.5">
            {filtered.length > 0 ? (
              filtered.map(todo => (
                <button
                  key={todo.id}
                  onClick={() => onReschedule(todo.id)}
                  className="w-full flex items-center justify-between gap-3 p-2.5 rounded-xl text-left hover:bg-[#f7f6f2] dark:hover:bg-[#202227] border border-transparent hover:border-[#e6e3da] dark:hover:border-[#2a2d34] transition-colors"
                >
                  <span className="text-xs font-medium truncate">
                    {todo.title}
                  </span>
                  <span className="text-[11px] font-mono-num text-[#68665f] shrink-0">
                    {todo.due_date || "Unscheduled"}
                  </span>
                </button>
              ))
            ) : (
              <p className="text-xs text-center text-[#68665f] py-6">
                No matching pending tasks found.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
