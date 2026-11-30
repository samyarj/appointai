import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Calendar,
  CalendarClock,
  CheckSquare,
  Tag,
  User as UserIcon,
  Search,
  Sun,
  Moon,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
} from "lucide-react";
import { useAuth } from "./contexts/AuthContext";
import { authAPI } from "./api";

interface NavbarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenCommandPalette: () => void;
}

const navItems = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Calendar", path: "/calendar", icon: Calendar },
  { name: "Events", path: "/events", icon: CalendarClock },
  { name: "Tasks", path: "/todo", icon: CheckSquare },
  { name: "Categories", path: "/categories", icon: Tag },
  { name: "Profile", path: "/profile", icon: UserIcon },
];

const Navbar: React.FC<NavbarProps> = ({
  collapsed,
  onToggleCollapse,
  onOpenCommandPalette,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();

  const toggleTheme = async () => {
    const nextTheme = user?.theme === "dark" ? "light" : "dark";
    updateUser({ theme: nextTheme });
    try {
      await authAPI.updateProfile({ theme: nextTheme });
    } catch {
      // Ignore silent profile sync error
    }
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map(w => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 h-screen sticky top-0 z-40 bg-white/90 dark:bg-[#141518]/95 backdrop-blur-md border-r border-[#e6e3da] dark:border-[#2a2d34] transition-all duration-200 ${
          collapsed ? "w-[74px]" : "w-[236px]"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-[#e6e3da]/70 dark:border-[#2a2d34]">
          <Link
            to="/"
            className={`flex items-center gap-2.5 overflow-hidden ${
              collapsed ? "justify-center w-full" : ""
            }`}
          >
            <div className="w-8 h-8 rounded-xl bg-[#2d5bff] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#2d5bff]/25">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="17"
                  rx="4"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
                <path
                  d="M8 2.5V5.5M16 2.5V5.5M3 9.5H21"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="15.5" cy="14.5" r="2" fill="currentColor" />
              </svg>
            </div>
            {!collapsed && (
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="font-bold text-[15px] tracking-tight text-[#141413] dark:text-[#f4f4f1]">
                  AppointAI
                </span>
              </div>
            )}
          </Link>

          {!collapsed && (
            <button
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-[#68665f] dark:text-[#9c9b94] hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Command / Create */}
        <div className="px-3 pt-3 pb-2 space-y-2">
          {collapsed ? (
            <button
              onClick={onToggleCollapse}
              className="w-full flex items-center justify-center p-2.5 rounded-xl text-[#68665f] dark:text-[#9c9b94] hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          ) : null}

          <button
            onClick={onOpenCommandPalette}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227]/70 text-[#68665f] dark:text-[#9c9b94] hover:border-[#d2cec2] dark:hover:border-[#3b3f4a] text-xs font-medium transition-colors ${
              collapsed ? "justify-center px-0" : "justify-between"
            }`}
            title="Command Palette (⌘K)"
          >
            <span className="flex items-center gap-2">
              <Search className="w-3.5 h-3.5" />
              {!collapsed && <span>Quick search...</span>}
            </span>
            {!collapsed && (
              <kbd className="font-mono-num text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34]">
                ⌘K
              </kbd>
            )}
          </button>

          <button
            onClick={() => navigate("/events?new=1")}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#141413] dark:bg-[#f4f4f1] text-white dark:text-[#141413] text-xs font-semibold hover:opacity-90 transition-opacity shadow-xs ${
              collapsed ? "px-0" : ""
            }`}
            title="New Event"
          >
            <Plus className="w-3.5 h-3.5" />
            {!collapsed && <span>New Event</span>}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                title={item.name}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all ${
                  collapsed ? "justify-center px-0" : ""
                } ${
                  isActive
                    ? "bg-[#2d5bff]/10 dark:bg-[#4f77ff]/15 text-[#2d5bff] dark:text-[#7da0ff] font-semibold"
                    : "text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1] hover:bg-[#f1efe9]/70 dark:hover:bg-[#202227]"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 transition-transform group-hover:scale-105 ${
                    isActive ? "stroke-[2.2]" : "stroke-[1.8]"
                  }`}
                />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Controls + User Card */}
        <div className="p-3 border-t border-[#e6e3da]/80 dark:border-[#2a2d34] space-y-2">
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1] hover:bg-[#f1efe9]/70 dark:hover:bg-[#202227] transition-colors ${
              collapsed ? "justify-center px-0" : ""
            }`}
            title="Toggle light/dark mode"
          >
            {user?.theme === "dark" ? (
              <Sun className="w-4 h-4 shrink-0" />
            ) : (
              <Moon className="w-4 h-4 shrink-0" />
            )}
            {!collapsed && (
              <span>{user?.theme === "dark" ? "Light mode" : "Dark mode"}</span>
            )}
          </button>

          <div
            className={`flex items-center gap-2.5 p-2 rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/80 border border-[#e6e3da]/80 dark:border-[#2a2d34] ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <Link
              to="/profile"
              className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2d5bff] to-[#6366f1] text-white text-xs font-bold flex items-center justify-center shrink-0"
              title={user?.name || "Profile"}
            >
              {initials}
            </Link>
            {!collapsed && (
              <>
                <Link to="/profile" className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] truncate">
                    {user?.name || "Account"}
                  </div>
                  <div className="text-[11px] text-[#68665f] dark:text-[#9c9b94] truncate">
                    {user?.email || ""}
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-1.5 rounded-lg text-[#68665f] dark:text-[#9c9b94] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#141518]/95 backdrop-blur-md border-t border-[#e6e3da] dark:border-[#2a2d34] px-2 py-1.5 flex items-center justify-around">
        {navItems.slice(0, 5).map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition-colors ${
                isActive
                  ? "text-[#2d5bff] dark:text-[#7da0ff]"
                  : "text-[#68665f] dark:text-[#9c9b94]"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
        <Link
          to="/profile"
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-medium transition-colors ${
            location.pathname === "/profile"
              ? "text-[#2d5bff] dark:text-[#7da0ff]"
              : "text-[#68665f] dark:text-[#9c9b94]"
          }`}
        >
          <UserIcon className="w-5 h-5" />
          <span>Profile</span>
        </Link>
      </nav>
    </>
  );
};

export default Navbar;
