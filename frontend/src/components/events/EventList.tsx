import React from "react";
import type { Event } from "../../types";
import { useAuth } from "../../contexts/AuthContext";
import {
  parseLocalDate,
  formatDisplayTime,
  toLocalDateString,
} from "../../utils/date";
import {
  Calendar,
  Clock,
  Tag,
  Repeat,
  ChevronDown,
  ChevronRight,
  Edit3,
  Trash2,
  Hourglass,
} from "lucide-react";

interface EventListProps {
  events: Event[];
  allEvents: Event[];
  today: Date;
  getCategoryName: (id?: number) => string;
  getCategoryColor: (id?: number) => string;
  onEdit: (event: Event) => void;
  onDelete: (id: number) => void;
  expandedSeries: Record<number, boolean>;
  toggleSeries: (id: number) => void;
}

export const EventList: React.FC<EventListProps> = ({
  events,
  allEvents,
  today,
  getCategoryName,
  getCategoryColor,
  onEdit,
  onDelete,
  expandedSeries,
  toggleSeries,
}) => {
  const { user } = useAuth();
  const todayStr = toLocalDateString(today);

  if (events.length === 0) {
    return (
      <div className="bg-white dark:bg-[#17181c] rounded-2xl border border-dashed border-[#e6e3da] dark:border-[#2a2d34] py-14 text-center">
        <Calendar className="w-10 h-10 mx-auto text-[#68665f]/50 mb-3" />
        <h3 className="text-sm font-semibold text-[#141413] dark:text-[#f4f4f1]">
          No events match your filters
        </h3>
        <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mt-1">
          Try switching filters or create a new scheduled block.
        </p>
      </div>
    );
  }

  const groupedEvents: { parent: Event; children: Event[] }[] = [];
  const seenParents = new Set<number>();

  events.forEach(event => {
    const parentId = event.original_event_id || event.id;
    if (!seenParents.has(parentId)) {
      seenParents.add(parentId);
      const parentEvent = allEvents.find(e => e.id === parentId) || event;
      const children = allEvents
        .filter(e => e.original_event_id === parentId)
        .sort(
          (a, b) =>
            parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime()
        );
      groupedEvents.push({ parent: parentEvent, children });
    }
  });

  return (
    <div className="space-y-3">
      {groupedEvents.map(({ parent, children }) => {
        const eventDate = parseLocalDate(parent.date);
        const isToday = parent.date === todayStr;
        const isPast = eventDate < today && !isToday;
        const categoryColor = getCategoryColor(parent.category_id);
        const hasChildren = parent.is_recurring && children.length > 0;
        const isExpanded = expandedSeries[parent.id];

        return (
          <div key={parent.id}>
            <div
              className={`group bg-white dark:bg-[#17181c] rounded-2xl p-4 sm:p-5 border transition-all ${
                isToday
                  ? "border-[#2d5bff]/40 bg-[#2d5bff]/[0.02] dark:bg-[#4f77ff]/[0.04]"
                  : "border-[#e6e3da] dark:border-[#2a2d34] hover:border-[#d3cfc3] dark:hover:border-[#393d47]"
              } ${isPast ? "opacity-75" : ""}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  {hasChildren ? (
                    <button
                      onClick={() => toggleSeries(parent.id)}
                      className="mt-0.5 p-1.5 rounded-lg bg-[#f1efe9] dark:bg-[#202227] text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1]"
                      title={isExpanded ? "Collapse series" : "Expand series"}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  ) : (
                    <span
                      className="w-1.5 h-11 rounded-full shrink-0 mt-0.5"
                      style={{ backgroundColor: categoryColor }}
                    />
                  )}

                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#141413] dark:text-[#f4f4f1] truncate">
                        {parent.title}
                      </h3>
                      {isToday && (
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#2d5bff]/10 text-[#2d5bff] dark:text-[#7da0ff]">
                          Today
                        </span>
                      )}
                      {isPast && (
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#f1efe9] dark:bg-[#202227] text-[#68665f] dark:text-[#9c9b94]">
                          Past
                        </span>
                      )}
                      {hasChildren && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-violet-500/10 text-violet-600 dark:text-violet-400">
                          <Repeat className="w-3 h-3" />
                          Series ({children.length + 1})
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#68665f] dark:text-[#9c9b94]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {eventDate.toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>

                      <span className="inline-flex items-center gap-1.5 font-mono-num">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDisplayTime(
                          parent.startTime,
                          user?.time_format
                        )}{" "}
                        – {formatDisplayTime(parent.endTime, user?.time_format)}
                      </span>

                      {parent.duration && (
                        <span className="inline-flex items-center gap-1.5 font-mono-num">
                          <Hourglass className="w-3.5 h-3.5" />
                          {parent.duration}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5" />
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: categoryColor }}
                        />
                        {getCategoryName(parent.category_id)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => onEdit(parent)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#e6e3da] dark:border-[#2a2d34] hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => onDelete(parent.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>

            {isExpanded && hasChildren && (
              <div className="mt-2 ml-6 pl-4 border-l-2 border-[#e6e3da] dark:border-[#2a2d34] space-y-2">
                {children.map(child => {
                  const childDate = parseLocalDate(child.date);
                  const cIsToday = child.date === todayStr;
                  return (
                    <div
                      key={child.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-[#f7f6f2] dark:bg-[#202227] flex flex-col items-center justify-center">
                          <span className="text-[9px] uppercase font-bold text-[#68665f]">
                            {childDate.toLocaleDateString("en-US", {
                              month: "short",
                            })}
                          </span>
                          <span className="text-sm font-bold font-mono-num leading-none">
                            {childDate.getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs font-semibold flex items-center gap-1.5">
                            {childDate.toLocaleDateString("en-US", {
                              weekday: "long",
                            })}
                            {cIsToday && (
                              <span className="px-1.5 py-0.5 text-[10px] rounded bg-[#2d5bff]/10 text-[#2d5bff]">
                                Today
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] font-mono-num text-[#68665f] dark:text-[#9c9b94]">
                            {formatDisplayTime(
                              child.startTime,
                              user?.time_format
                            )}{" "}
                            –{" "}
                            {formatDisplayTime(
                              child.endTime,
                              user?.time_format
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onEdit(child)}
                          className="p-1.5 rounded-lg text-[#68665f] hover:text-[#2d5bff]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDelete(child.id)}
                          className="p-1.5 rounded-lg text-[#68665f] hover:text-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
