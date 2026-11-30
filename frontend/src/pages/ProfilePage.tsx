import React, { useState, useEffect, useCallback } from "react";
import { fetchAPI, authAPI } from "../api";
import { useAuth } from "../contexts/AuthContext";
import { useRefresh } from "../contexts/RefreshContext";
import type { User } from "../types";
import {
  User as UserIcon,
  SlidersHorizontal,
  Bell,
  Shield,
  LogOut,
  Check,
  Sun,
  Moon,
  Monitor,
  AlertCircle,
} from "lucide-react";

type TabType = "profile" | "preferences" | "notifications" | "privacy";

const useDebouncedProfileUpdate = (delay: number = 350) => {
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [timeoutId, setTimeoutId] = useState<ReturnType<
    typeof setTimeout
  > | null>(null);

  const debouncedUpdate = useCallback(
    (profileData: Partial<User>) => {
      if (timeoutId) clearTimeout(timeoutId);

      const newTimeoutId = setTimeout(async () => {
        setSaveStatus("saving");
        setErrorMessage(null);
        try {
          await authAPI.updateProfile(profileData);
          setSaveStatus("success");
          setTimeout(() => setSaveStatus("idle"), 2000);
        } catch (error) {
          setSaveStatus("error");
          setErrorMessage(
            error instanceof Error ? error.message : "Failed to save changes"
          );
          setTimeout(() => setSaveStatus("idle"), 4500);
        }
      }, delay);

      setTimeoutId(newTimeoutId);
    },
    [delay, timeoutId]
  );

  useEffect(() => {
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [timeoutId]);

  return { debouncedUpdate, saveStatus, errorMessage };
};

const ProfilePage: React.FC = () => {
  const { user: authUser, logout, updateUser } = useAuth();
  const { refreshKey } = useRefresh();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { debouncedUpdate, saveStatus, errorMessage } =
    useDebouncedProfileUpdate();

  useEffect(() => {
    setLoading(true);
    fetchAPI("/api/profile")
      .then(data => {
        setUser(data);
        setError(null);
        updateUser(data);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const getUserInitials = (name: string) =>
    name
      .split(" ")
      .map(w => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const handleInputChange = (field: keyof User, value: string) => {
    if (!user) return;
    setUser({ ...user, [field]: value });
    updateUser({ [field]: value });
    debouncedUpdate({ [field]: value });
  };

  const handleNestedInputChange = (
    parent: "notifications" | "privacy",
    field: string,
    value: string | boolean
  ) => {
    if (!user) return;
    const updatedNested = {
      ...(user[parent] as unknown as Record<string, unknown>),
      [field]: value,
    };
    setUser({ ...user, [parent]: updatedNested } as User);
    debouncedUpdate({ [parent]: updatedNested } as Partial<User>);
  };

  const tabs: {
    id: TabType;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "privacy", label: "Privacy", icon: Shield },
  ];

  if (loading) {
    return (
      <div className="h-96 rounded-2xl bg-white dark:bg-[#17181c] border border-[#e6e3da] dark:border-[#2a2d34] animate-pulse" />
    );
  }

  if (error) {
    return (
      <div className="py-16 text-center text-rose-600 dark:text-rose-400 text-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Profile &amp; Settings
          </h1>
          <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mt-0.5">
            Changes auto-save to your account preferences
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saveStatus === "saving" && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2d5bff] dark:text-[#7da0ff]">
              <span className="w-3 h-3 rounded-full border-2 border-[#2d5bff]/30 border-t-[#2d5bff] animate-spin" />
              Saving...
            </span>
          )}
          {saveStatus === "success" && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="w-3.5 h-3.5" /> Saved
            </span>
          )}
          {saveStatus === "error" && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
              <AlertCircle className="w-3.5 h-3.5" />
              {errorMessage || "Save failed"}
            </span>
          )}

          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900/50 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Two-Column Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <aside className="lg:col-span-3 space-y-1 bg-white dark:bg-[#17181c] rounded-2xl p-2 border border-[#e6e3da] dark:border-[#2a2d34] h-fit">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? "bg-[#2d5bff]/10 dark:bg-[#4f77ff]/15 text-[#2d5bff] dark:text-[#7da0ff]"
                    : "text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1] hover:bg-[#f7f6f2] dark:hover:bg-[#202227]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 bg-white dark:bg-[#17181c] rounded-2xl p-6 border border-[#e6e3da] dark:border-[#2a2d34]">
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 pb-6 border-b border-[#e6e3da] dark:border-[#2a2d34]">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2d5bff] to-[#6366f1] text-white text-xl font-bold flex items-center justify-center shadow-sm">
                  {getUserInitials(user?.name || "U")}
                </div>
                <div>
                  <h2 className="text-lg font-bold">{user?.name}</h2>
                  <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
                    {user?.email}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={user?.name || ""}
                    onChange={e => handleInputChange("name", e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={user?.email || ""}
                    onChange={e => handleInputChange("email", e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Timezone
                  </label>
                  <select
                    value={user?.timezone || "America/New_York"}
                    onChange={e =>
                      handleInputChange("timezone", e.target.value)
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff]"
                  >
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">Eastern Time (ET)</option>
                    <option value="America/Chicago">Central Time (CT)</option>
                    <option value="America/Denver">Mountain Time (MT)</option>
                    <option value="America/Los_Angeles">
                      Pacific Time (PT)
                    </option>
                    <option value="Europe/London">London (GMT)</option>
                    <option value="Europe/Paris">Central European (CET)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Member Since
                  </label>
                  <input
                    type="text"
                    disabled
                    value={user?.join_date || ""}
                    className="w-full px-3.5 py-2 text-sm font-mono-num rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f1efe9] dark:bg-[#202227]/50 text-[#68665f] dark:text-[#9c9b94]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "preferences" && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold mb-2.5">
                  Appearance Theme
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: "light", label: "Studio Light", icon: Sun },
                    { id: "dark", label: "Obsidian Dark", icon: Moon },
                    { id: "auto", label: "Match System", icon: Monitor },
                  ].map(option => {
                    const Icon = option.icon;
                    const active =
                      (authUser?.theme || user?.theme || "light") === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleInputChange("theme", option.id)}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                          active
                            ? "border-[#2d5bff] bg-[#2d5bff]/[0.06] dark:bg-[#4f77ff]/15 text-[#2d5bff] dark:text-[#7da0ff]"
                            : "border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227] hover:border-[#d3cfc3]"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="text-xs font-semibold">
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Date Format
                  </label>
                  <select
                    value={user?.date_format || "MM/DD/YYYY"}
                    onChange={e =>
                      handleInputChange("date_format", e.target.value)
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227]"
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY (11/29/2026)</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY (29/11/2026)</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD (2026-11-29)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    Time Format
                  </label>
                  <select
                    value={user?.time_format || "12h"}
                    onChange={e =>
                      handleInputChange("time_format", e.target.value)
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-[#f7f6f2] dark:bg-[#202227]"
                  >
                    <option value="12h">12-hour (2:30 PM)</option>
                    <option value="24h">24-hour (14:30)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-3">
              {[
                {
                  key: "email",
                  title: "Email Notifications",
                  desc: "Receive schedule updates and alerts via email",
                },
                {
                  key: "push",
                  title: "Browser Push Notifications",
                  desc: "Get timely alerts right in your browser",
                },
                {
                  key: "reminders",
                  title: "Event Reminders",
                  desc: "Receive reminders ahead of upcoming appointments",
                },
                {
                  key: "weeklyDigest",
                  title: "Weekly Digest",
                  desc: "Summary of upcoming events and completed tasks",
                },
              ].map(item => {
                const checked = Boolean(
                  user?.notifications?.[
                    item.key as keyof NonNullable<User["notifications"]>
                  ]
                );
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-4 rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/70 border border-[#e6e3da] dark:border-[#2a2d34]"
                  >
                    <div>
                      <h4 className="text-sm font-semibold">{item.title}</h4>
                      <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
                        {item.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      onClick={() =>
                        handleNestedInputChange(
                          "notifications",
                          item.key,
                          !checked
                        )
                      }
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                        checked
                          ? "bg-[#2d5bff]"
                          : "bg-[#d3cfc3] dark:bg-[#3a3e49]"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          checked ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === "privacy" && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/70 border border-[#e6e3da] dark:border-[#2a2d34]">
                <h4 className="text-sm font-semibold mb-1">
                  Profile Visibility
                </h4>
                <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mb-3">
                  Choose who can view your profile details
                </p>
                <select
                  value={user?.privacy?.profileVisibility || "public"}
                  onChange={e =>
                    handleNestedInputChange(
                      "privacy",
                      "profileVisibility",
                      e.target.value
                    )
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c]"
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                  <option value="friends">Friends Only</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl bg-[#f7f6f2] dark:bg-[#202227]/70 border border-[#e6e3da] dark:border-[#2a2d34]">
                <div>
                  <h4 className="text-sm font-semibold">
                    Show Activity Status
                  </h4>
                  <p className="text-xs text-[#68665f] dark:text-[#9c9b94]">
                    Let collaborators see when you are active
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(user?.privacy?.showActivity)}
                  onClick={() =>
                    handleNestedInputChange(
                      "privacy",
                      "showActivity",
                      !user?.privacy?.showActivity
                    )
                  }
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                    user?.privacy?.showActivity
                      ? "bg-[#2d5bff]"
                      : "bg-[#d3cfc3] dark:bg-[#3a3e49]"
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      user?.privacy?.showActivity
                        ? "translate-x-5"
                        : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
