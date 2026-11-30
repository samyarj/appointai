import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { eventAPI, categoryAPI } from "../api";
import { useRefresh } from "../contexts/RefreshContext";
import { useToast } from "../contexts/ToastContext";
import type { Event, Category } from "../types";
import {
  calculateDuration,
  expandRecurringEvents,
  parseLocalDate,
  toLocalDateString,
} from "../utils/date";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EventStats } from "../components/events/EventStats";
import { EventForm } from "../components/events/EventForm";
import { EventList } from "../components/events/EventList";
import { Plus, Search, X } from "lucide-react";

const EventsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshKey } = useRefresh();
  const toast = useToast();

  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showAddForm, setShowAddForm] = useState(
    () => searchParams.get("new") === "1"
  );
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "title" | "created">("date");
  const [filterBy, setFilterBy] = useState<"all" | "upcoming" | "past">("all");
  const [selectedCategory, setSelectedCategory] = useState<number | "all">(
    "all"
  );
  const [newEvent, setNewEvent] = useState<Partial<Event>>({
    title: "",
    date: toLocalDateString(new Date()),
    startTime: "09:00",
    endTime: "10:00",
    duration: "",
    category_id: undefined,
    is_recurring: false,
    recurrence_rule: "",
  });
  const [recurrenceType, setRecurrenceType] = useState<
    "NONE" | "DAILY" | "WEEKLY" | "MONTHLY"
  >("NONE");
  const [recurrenceEnd, setRecurrenceEnd] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [expandedSeries, setExpandedSeries] = useState<Record<number, boolean>>(
    {}
  );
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

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setShowAddForm(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const loadData = async () => {
    try {
      const [eventsData, categoriesData] = await Promise.all([
        eventAPI.getEvents(),
        categoryAPI.getCategories(),
      ]);
      setEvents(expandRecurringEvents(eventsData));
      setCategories(categoriesData);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [refreshKey]);

  const resetForm = () => {
    setShowAddForm(false);
    setEditingEvent(null);
    setNewEvent({
      title: "",
      date: toLocalDateString(new Date()),
      startTime: "09:00",
      endTime: "10:00",
      duration: "",
      category_id: undefined,
      is_recurring: false,
      recurrence_rule: "",
    });
    setRecurrenceType("NONE");
    setRecurrenceEnd("");
  };

  const buildRRule = () => {
    if (recurrenceType === "NONE") return undefined;
    const parts = [`FREQ=${recurrenceType}`, "INTERVAL=1"];
    if (recurrenceEnd) {
      const endDate = parseLocalDate(recurrenceEnd);
      const yyyy = endDate.getFullYear();
      const mm = String(endDate.getMonth() + 1).padStart(2, "0");
      const dd = String(endDate.getDate()).padStart(2, "0");
      parts.push(`UNTIL=${yyyy}${mm}${dd}T235959`);
    }
    return parts.join(";");
  };

  const handleSaveEvent = async () => {
    if (!newEvent.title?.trim()) {
      toast.error("Event title cannot be empty.");
      return;
    }
    if (!newEvent.date || !newEvent.startTime || !newEvent.endTime) {
      toast.error("Date, start time, and end time are required.");
      return;
    }

    try {
      const payload = {
        title: newEvent.title.trim(),
        date: newEvent.date,
        startTime: newEvent.startTime,
        endTime: newEvent.endTime,
        duration: calculateDuration(newEvent.startTime, newEvent.endTime),
        category_id: newEvent.category_id,
        is_recurring: recurrenceType !== "NONE",
        recurrence_rule: buildRRule(),
      };

      if (editingEvent) {
        await eventAPI.updateEvent(editingEvent.id, payload);
        toast.success("Event updated");
      } else {
        await eventAPI.createEvent(payload);
        toast.success("Event created");
      }
      resetForm();
      await loadData();
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to save event");
    }
  };

  const openEditForm = (event: Event) => {
    setEditingEvent(event);
    setNewEvent({
      title: event.title,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      duration: event.duration,
      category_id: event.category_id,
      is_recurring: event.is_recurring,
      recurrence_rule: event.recurrence_rule,
    });
    setRecurrenceType("NONE");
    setRecurrenceEnd("");
    if (event.is_recurring && event.recurrence_rule) {
      if (event.recurrence_rule.includes("FREQ=DAILY"))
        setRecurrenceType("DAILY");
      else if (event.recurrence_rule.includes("FREQ=WEEKLY"))
        setRecurrenceType("WEEKLY");
      else if (event.recurrence_rule.includes("FREQ=MONTHLY"))
        setRecurrenceType("MONTHLY");
      const match = event.recurrence_rule.match(/UNTIL=(\d{8})/);
      if (match) {
        const s = match[1];
        setRecurrenceEnd(`${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`);
      }
    }
    setShowAddForm(true);
  };

  const handleEditEvent = (event: Event) => {
    const isInstance = !!event.original_event_id;
    if (isInstance || event.is_recurring) {
      const original = isInstance
        ? events.find(e => e.id === event.original_event_id)
        : event;
      if (!original) return;
      setConfirmDialog({
        isOpen: true,
        title: "Edit Recurring Series",
        message: `"${original.title}" is part of a recurring series. Edits update the whole series.`,
        buttons: [
          {
            label: "Edit Series",
            action: () => {
              setConfirmDialog(p => ({ ...p, isOpen: false }));
              openEditForm(original);
            },
            className:
              "w-full py-2.5 bg-[#2d5bff] text-white rounded-xl text-xs font-semibold hover:bg-[#234be0]",
          },
        ],
      });
    } else {
      openEditForm(event);
    }
  };

  const handleDeleteEvent = (id: number) => {
    const event = events.find(e => e.id === id);
    if (!event) return;
    const isInstance = !!event.original_event_id;
    const targetId = event.original_event_id || event.id;

    const execDeleteAll = async () => {
      try {
        await eventAPI.deleteEvent(targetId);
        toast.success("Event deleted");
        await loadData();
      } catch (e: unknown) {
        toast.error(e instanceof Error ? e.message : "Failed to delete");
      } finally {
        setConfirmDialog(p => ({ ...p, isOpen: false }));
      }
    };

    const execDeleteSingle = async () => {
      const original = isInstance ? events.find(e => e.id === targetId) : event;
      if (!original) return;
      try {
        const parts = (original.recurrence_rule || "").split("|");
        const rrulePart = parts[0];
        let exdatesPart = parts[1] || "EXDATE=";
        if (exdatesPart === "EXDATE=") exdatesPart += event.date;
        else if (!exdatesPart.includes(event.date))
          exdatesPart += `,${event.date}`;
        await eventAPI.updateEvent(targetId, {
          recurrence_rule: `${rrulePart}|${exdatesPart}`,
        });
        toast.success("Occurrence deleted");
        await loadData();
      } catch (e: unknown) {
        toast.error(e instanceof Error ? e.message : "Failed to delete");
      } finally {
        setConfirmDialog(p => ({ ...p, isOpen: false }));
      }
    };

    if (isInstance || event.is_recurring) {
      setConfirmDialog({
        isOpen: true,
        title: "Delete Recurring Event",
        message: `"${event.title}" is part of a recurring series.`,
        buttons: [
          {
            label: "Delete this event only",
            action: execDeleteSingle,
            className:
              "w-full py-2.5 rounded-xl text-xs font-semibold border border-[#e6e3da] dark:border-[#2a2d34] hover:bg-[#f1efe9] dark:hover:bg-[#202227]",
          },
          {
            label: "Delete all events in series",
            action: execDeleteAll,
            className:
              "w-full py-2.5 bg-rose-600 text-white rounded-xl text-xs font-semibold hover:bg-rose-700",
          },
        ],
      });
    } else {
      setConfirmDialog({
        isOpen: true,
        title: "Delete Event",
        message: `Are you sure you want to delete "${event.title}"?`,
        onConfirm: execDeleteAll,
      });
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filteredEvents = events
    .filter(ev => {
      const evDate = parseLocalDate(ev.date);
      if (filterBy === "upcoming" && evDate < today) return false;
      if (filterBy === "past" && evDate >= today) return false;
      if (selectedCategory !== "all" && ev.category_id !== selectedCategory)
        return false;
      if (
        searchQuery.trim() &&
        !ev.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "created") {
        return (
          new Date(b.createdAt || "").getTime() -
          new Date(a.createdAt || "").getTime()
        );
      }
      const diff =
        parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime();
      return diff !== 0
        ? diff
        : (a.startTime || "").localeCompare(b.startTime || "");
    });

  const stats = {
    total: events.length,
    upcoming: events.filter(e => parseLocalDate(e.date) >= today).length,
    past: events.filter(e => parseLocalDate(e.date) < today).length,
    thisMonth: events.filter(e => {
      const d = parseLocalDate(e.date);
      return (
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear()
      );
    }).length,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Events
          </h1>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mt-0.5">
            Schedule and manage appointments &amp; recurring series
          </p>
        </div>

        <button
          onClick={() => (showAddForm ? resetForm() : setShowAddForm(true))}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            showAddForm
              ? "border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1]"
              : "bg-[#2d5bff] hover:bg-[#234be0] text-white shadow-xs"
          }`}
        >
          {showAddForm ? (
            <>
              <X className="w-3.5 h-3.5" /> Close Form
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" /> Add Event
            </>
          )}
        </button>
      </div>

      <EventStats stats={stats} />

      {/* Search + Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-[#17181c] p-3.5 rounded-2xl border border-[#e6e3da] dark:border-[#2a2d34]">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#68665f] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search events..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:border-[#2d5bff]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-0.5 rounded-xl bg-[#f1efe9] dark:bg-[#202227]">
            {(["all", "upcoming", "past"] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilterBy(f)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filterBy === f
                    ? "bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] shadow-2xs"
                    : "text-[#68665f] dark:text-[#9c9b94]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <select
            value={selectedCategory}
            onChange={e =>
              setSelectedCategory(
                e.target.value === "all" ? "all" : Number(e.target.value)
              )
            }
            className="px-3 py-1.5 text-xs font-medium rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227]"
          >
            <option value="all">All categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={e =>
              setSortBy(e.target.value as "date" | "title" | "created")
            }
            className="px-3 py-1.5 text-xs font-medium rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227]"
          >
            <option value="date">Sort: Date</option>
            <option value="title">Sort: Title</option>
            <option value="created">Sort: Recently Added</option>
          </select>
        </div>
      </div>

      {showAddForm && (
        <EventForm
          newEvent={newEvent}
          setNewEvent={setNewEvent}
          categories={categories}
          editingEvent={editingEvent}
          recurrenceType={recurrenceType}
          setRecurrenceType={setRecurrenceType}
          recurrenceEnd={recurrenceEnd}
          setRecurrenceEnd={setRecurrenceEnd}
          onSubmit={handleSaveEvent}
          onCancel={resetForm}
        />
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <EventList
          events={filteredEvents}
          allEvents={events}
          today={today}
          getCategoryName={id =>
            id
              ? categories.find(c => c.id === id)?.name || "Unknown"
              : "Uncategorized"
          }
          getCategoryColor={id =>
            id
              ? categories.find(c => c.id === id)?.color || "#68665f"
              : "#68665f"
          }
          onEdit={handleEditEvent}
          onDelete={handleDeleteEvent}
          expandedSeries={expandedSeries}
          toggleSeries={id =>
            setExpandedSeries(prev => ({ ...prev, [id]: !prev[id] }))
          }
        />
      )}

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

export default EventsPage;
