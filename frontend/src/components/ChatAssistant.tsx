import React, { useState, useRef, useEffect } from "react";
import { chatAPI } from "../api";
import { useRefresh } from "../contexts/RefreshContext";
import { useAuth } from "../contexts/AuthContext";
import {
  Sparkles,
  X,
  ArrowUp,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  actionTaken?: string;
}

interface ChatAssistantProps {
  externalOpenTrigger?: number;
}

const SUGGESTED_PROMPTS = [
  "What's on my calendar this week?",
  "Schedule 1h focus time tomorrow morning",
  "Show my pending tasks",
];

const getActionDescription = (action: string | undefined): string => {
  switch (action) {
    case "create_event":
      return "Event scheduled";
    case "update_event":
      return "Event updated";
    case "delete_event":
      return "Event removed";
    case "create_todo":
      return "Task added";
    case "update_todo":
      return "Task updated";
    case "delete_todo":
      return "Task removed";
    case "create_category":
      return "Category created";
    default:
      return "Action completed";
  }
};

const ChatAssistant: React.FC<ChatAssistantProps> = ({
  externalOpenTrigger = 0,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { triggerRefresh } = useRefresh();
  const { user } = useAuth();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hi! Ask me to schedule events, find free time slots, or manage your tasks.",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (externalOpenTrigger > 0) {
      setIsOpen(true);
    }
  }, [externalOpenTrigger]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isLoading]);

  const sendText = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const response = await chatAPI.sendMessage(
        userMessage.content,
        new Date().toISOString()
      );

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.response,
        timestamp: new Date(),
        actionTaken: response.action_taken,
      };

      setMessages(prev => [...prev, botMessage]);

      if (response.action_taken && response.action_taken !== "error") {
        triggerRefresh();
      }
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "Sorry, I couldn't process that right now. Please try again.",
          timestamp: new Date(),
          actionTaken: "error",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendText(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendText(inputValue);
    }
  };

  const handleTextareaInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 110)}px`;
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-5 z-50 flex flex-col items-end">
      {/* Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 h-12 px-4 rounded-full bg-[#141413] dark:bg-[#f4f4f1] text-white dark:text-[#141413] shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all"
          aria-label="Open AI Assistant"
        >
          <Sparkles className="w-4 h-4 text-[#7da0ff] dark:text-[#2d5bff]" />
          <span className="text-xs font-semibold hidden sm:inline">
            Ask AppointAI
          </span>
        </button>
      )}

      {/* Drawer Panel */}
      {isOpen && (
        <div className="animate-modal-in w-[340px] sm:w-[390px] h-[540px] max-h-[78vh] bg-white dark:bg-[#17181c] rounded-2xl shadow-2xl flex flex-col border border-[#e6e3da] dark:border-[#2a2d34] overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-[#e6e3da] dark:border-[#2a2d34] flex items-center justify-between bg-[#f7f6f2] dark:bg-[#141518]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#2d5bff] text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold leading-tight">AppointAI</h2>
                <p className="text-[11px] text-[#68665f] dark:text-[#9c9b94]">
                  Scheduling Assistant
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-[#68665f] dark:text-[#9c9b94] hover:bg-[#ebe8df] dark:hover:bg-[#202227] transition-colors"
              aria-label="Close Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-[11px] text-[#68665f] dark:text-[#9c9b94]">
                  <span>
                    {msg.role === "assistant"
                      ? "AppointAI"
                      : user?.name || "You"}
                  </span>
                  <span className="font-mono-num opacity-70">
                    {msg.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#2d5bff] text-white rounded-tr-xs"
                      : "bg-[#f7f6f2] dark:bg-[#202227] text-[#141413] dark:text-[#f4f4f1] border border-[#e6e3da] dark:border-[#2a2d34] rounded-tl-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>

                {msg.actionTaken && msg.actionTaken !== "error" && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{getActionDescription(msg.actionTaken)}</span>
                  </div>
                )}

                {msg.actionTaken === "error" && (
                  <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Failed to execute action</span>
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="pt-2 space-y-1.5">
                <p className="text-[11px] font-medium text-[#68665f] dark:text-[#9c9b94] flex items-center gap-1">
                  <MessageSquare className="w-3 h-3" /> Try asking:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_PROMPTS.map(prompt => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendText(prompt)}
                      className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-[#f7f6f2] dark:bg-[#202227] border border-[#e6e3da] dark:border-[#2a2d34] hover:border-[#2d5bff] text-[#141413] dark:text-[#f4f4f1] transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-[#68665f] dark:text-[#9c9b94]">
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#2d5bff]/30 border-t-[#2d5bff] animate-spin" />
                <span>Thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c]"
          >
            <div className="flex items-end gap-2 bg-[#f7f6f2] dark:bg-[#202227] rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] p-1.5 focus-within:border-[#2d5bff]">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={handleTextareaInput}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder="Ask to schedule, query, or add a task..."
                className="flex-1 bg-transparent px-2.5 py-1.5 text-xs focus:outline-none resize-none"
                style={{ maxHeight: "110px" }}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="w-8 h-8 rounded-lg bg-[#2d5bff] text-white flex items-center justify-center disabled:opacity-40 shrink-0 hover:bg-[#234be0] transition-colors"
                aria-label="Send message"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatAssistant;
