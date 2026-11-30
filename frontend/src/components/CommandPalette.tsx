import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  CalendarClock,
  CheckSquare,
  Tag,
  User as UserIcon,
  Search,
  Sparkles,
  Sun,
  Moon,
  Plus,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { authAPI } from "../api";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenChat: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  section: "Navigate" | "Quick Actions" | "Appearance";
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onOpenChat,
}) => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const setTheme = async (theme: "light" | "dark" | "auto") => {
    updateUser({ theme });
    try {
      await authAPI.updateProfile({ theme });
    } catch {
      // Ignore silent background sync error
    }
    onClose();
  };

  const commands: CommandItem[] = useMemo(
    () => [
      {
        id: "nav-home",
        label: "Overview Dashboard",
        hint: "Today's agenda & focus metrics",
        section: "Navigate",
        icon: <LayoutDashboard className="w-4 h-4" />,
        action: () => {
          navigate("/");
          onClose();
        },
      },
      {
        id: "nav-calendar",
        label: "Calendar",
        hint: "Day, Week, Month & Year views",
        section: "Navigate",
        icon: <Calendar className="w-4 h-4" />,
        action: () => {
          navigate("/calendar");
          onClose();
        },
      },
      {
        id: "nav-events",
        label: "Events",
        hint: "Manage scheduled appointments",
        section: "Navigate",
        icon: <CalendarClock className="w-4 h-4" />,
        action: () => {
          navigate("/events");
          onClose();
        },
      },
      {
        id: "nav-todo",
        label: "Tasks",
        hint: "Action items & due dates",
        section: "Navigate",
        icon: <CheckSquare className="w-4 h-4" />,
        action: () => {
          navigate("/todo");
          onClose();
        },
      },
      {
        id: "nav-categories",
        label: "Categories",
        hint: "Color labels & organization",
        section: "Navigate",
        icon: <Tag className="w-4 h-4" />,
        action: () => {
          navigate("/categories");
          onClose();
        },
      },
      {
        id: "nav-profile",
        label: "Profile & Settings",
        hint: "Account, formats & preferences",
        section: "Navigate",
        icon: <UserIcon className="w-4 h-4" />,
        action: () => {
          navigate("/profile");
          onClose();
        },
      },
      {
        id: "act-new-event",
        label: "New Event",
        hint: "Create a scheduled appointment",
        section: "Quick Actions",
        icon: <Plus className="w-4 h-4" />,
        action: () => {
          navigate("/events?new=1");
          onClose();
        },
      },
      {
        id: "act-new-todo",
        label: "New Task",
        hint: "Add a todo item",
        section: "Quick Actions",
        icon: <Plus className="w-4 h-4" />,
        action: () => {
          navigate("/todo?new=1");
          onClose();
        },
      },
      {
        id: "act-ai",
        label: "Ask AppointAI Assistant",
        hint: "Natural-language scheduling",
        section: "Quick Actions",
        icon: <Sparkles className="w-4 h-4" />,
        action: () => {
          onClose();
          onOpenChat();
        },
      },
      {
        id: "theme-toggle",
        label:
          user?.theme === "dark"
            ? "Switch to Light Mode"
            : "Switch to Dark Mode",
        hint: "Update workspace theme",
        section: "Appearance",
        icon:
          user?.theme === "dark" ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          ),
        action: () => setTheme(user?.theme === "dark" ? "light" : "dark"),
      },
    ],
    [navigate, onClose, onOpenChat, user?.theme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      c =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.section.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex(prev =>
          filtered.length ? (prev + 1) % filtered.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex(prev =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, filtered, activeIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/40 backdrop-blur-xs flex items-start justify-center pt-[14vh] px-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-in w-full max-w-lg bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#e6e3da] dark:border-[#2a2d34]">
          <Search className="w-4 h-4 text-[#68665f] dark:text-[#9c9b94]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Jump to page, create event, or switch theme..."
            className="flex-1 bg-transparent text-sm text-[#141413] dark:text-[#f4f4f1] placeholder-[#68665f]/70 focus:outline-none"
          />
          <kbd className="text-[11px] font-mono-num px-1.5 py-0.5 rounded bg-[#f1efe9] dark:bg-[#202227] text-[#68665f] dark:text-[#9c9b94] border border-[#e6e3da] dark:border-[#2a2d34]">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto py-2 px-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#68665f] dark:text-[#9c9b94]">
              No matching commands found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.action}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? "bg-[#2d5bff]/10 dark:bg-[#4f77ff]/15 text-[#2d5bff] dark:text-[#7da0ff]"
                      : "text-[#141413] dark:text-[#f4f4f1] hover:bg-[#f1efe9]/70 dark:hover:bg-[#202227]"
                  }`}
                >
                  <span
                    className={`flex items-center justify-center w-8 h-8 rounded-lg border ${
                      isSelected
                        ? "border-[#2d5bff]/30 bg-[#2d5bff]/10 text-[#2d5bff] dark:text-[#7da0ff]"
                        : "border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] text-[#68665f] dark:text-[#9c9b94]"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {item.label}
                    </div>
                    <div className="text-xs text-[#68665f] dark:text-[#9c9b94] truncate">
                      {item.hint}
                    </div>
                  </div>
                  {isSelected && (
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
