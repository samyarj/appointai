import React from "react";
import type { Event, Category } from "../../types";
import { X } from "lucide-react";

interface EventFormProps {
  newEvent: Partial<Event>;
  setNewEvent: (event: Partial<Event>) => void;
  categories: Category[];
  editingEvent: Event | null;
  recurrenceType: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY";
  setRecurrenceType: (type: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY") => void;
  recurrenceEnd: string;
  setRecurrenceEnd: (end: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export const EventForm: React.FC<EventFormProps> = ({
  newEvent,
  setNewEvent,
  categories,
  editingEvent,
  recurrenceType,
  setRecurrenceType,
  recurrenceEnd,
  setRecurrenceEnd,
  onCancel,
  onSubmit,
}) => {
  return (
    <div className="bg-white dark:bg-[#17181c] border border-[#2d5bff]/30 dark:border-[#4f77ff]/30 rounded-2xl p-6 shadow-sm animate-modal-in">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-[#141413] dark:text-[#f4f4f1]">
            {editingEvent ? "Edit Event" : "Schedule New Event"}
          </h3>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
            Set time, category, and optional recurrence
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 rounded-lg text-[#68665f] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1.5">
            Event Title *
          </label>
          <input
            type="text"
            value={newEvent.title || ""}
            onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
            placeholder="e.g., Weekly Design Critique"
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Date *</label>
          <input
            type="date"
            value={newEvent.date || ""}
            onChange={e => setNewEvent({ ...newEvent, date: e.target.value })}
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Category</label>
          <select
            value={newEvent.category_id || ""}
            onChange={e =>
              setNewEvent({
                ...newEvent,
                category_id: e.target.value
                  ? parseInt(e.target.value)
                  : undefined,
              })
            }
            className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
          >
            <option value="">Uncategorized</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">
            Start Time *
          </label>
          <input
            type="time"
            value={newEvent.startTime || ""}
            onChange={e =>
              setNewEvent({ ...newEvent, startTime: e.target.value })
            }
            className="w-full px-3.5 py-2 text-sm font-mono-num rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">
            End Time *
          </label>
          <input
            type="time"
            value={newEvent.endTime || ""}
            onChange={e =>
              setNewEvent({ ...newEvent, endTime: e.target.value })
            }
            className="w-full px-3.5 py-2 text-sm font-mono-num rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1.5">
            Recurrence
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={recurrenceType}
              onChange={e =>
                setRecurrenceType(
                  e.target.value as "NONE" | "DAILY" | "WEEKLY" | "MONTHLY"
                )
              }
              className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
            >
              <option value="NONE">Does not repeat</option>
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </select>
            {recurrenceType !== "NONE" && (
              <input
                type="date"
                value={recurrenceEnd}
                onChange={e => setRecurrenceEnd(e.target.value)}
                className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
                title="Recurrence end date (optional)"
              />
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2.5 mt-6 pt-4 border-t border-[#e6e3da] dark:border-[#2a2d34]">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#e6e3da] dark:border-[#2a2d34] hover:bg-[#f1efe9] dark:hover:bg-[#202227]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSubmit}
          className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#2d5bff] hover:bg-[#234be0] text-white shadow-xs"
        >
          {editingEvent ? "Update Event" : "Create Event"}
        </button>
      </div>
    </div>
  );
};
