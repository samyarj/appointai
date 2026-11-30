import React, { useState, useEffect, type ReactNode } from "react";
import Navbar from "../Navbar";
import ChatAssistant from "../components/ChatAssistant";
import ErrorBoundary from "../components/ErrorBoundary";
import { CommandPalette } from "../components/CommandPalette";
import { Search, Sparkles } from "lucide-react";

interface MainLayoutProps {
  children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [chatOpenTrigger, setChatOpenTrigger] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen md:h-screen flex flex-col md:flex-row bg-[#f7f6f2] dark:bg-[#0f1012] text-[#141413] dark:text-[#f4f4f1] overflow-x-hidden md:overflow-hidden">
      <Navbar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 bg-white/90 dark:bg-[#141518]/90 backdrop-blur-md border-b border-[#e6e3da] dark:border-[#2a2d34]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#2d5bff] text-white flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-sm tracking-tight">AppointAI</span>
        </div>
        <button
          onClick={() => setPaletteOpen(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#e6e3da] dark:border-[#2a2d34] text-xs text-[#68665f] dark:text-[#9c9b94]"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
        </button>
      </header>

      <main className="flex-1 min-w-0 md:h-screen overflow-y-auto pb-20 md:pb-0">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 min-h-full flex flex-col">
          <ErrorBoundary>{children}</ErrorBoundary>
        </div>
      </main>

      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenChat={() => setChatOpenTrigger(n => n + 1)}
      />

      <ChatAssistant externalOpenTrigger={chatOpenTrigger} />
    </div>
  );
};

export default MainLayout;
