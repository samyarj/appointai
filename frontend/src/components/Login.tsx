import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import {
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

const Login: React.FC = () => {
  const { user, login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isLogin) {
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (formData.password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
        toast.success("Welcome back!");
      } else {
        await register(formData.name.trim(), formData.email, formData.password);
        toast.success("Account created! Welcome to AppointAI.");
      }
      navigate("/", { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#f7f6f2] dark:bg-[#0f1012] text-[#141413] dark:text-[#f4f4f1]">
      {/* Left Editorial Showcase Panel */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-12 bg-[#141413] text-[#f4f4f1] relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#2d5bff]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#e05a47]/15 blur-3xl pointer-events-none" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#2d5bff] text-white flex items-center justify-center shadow-lg shadow-[#2d5bff]/30">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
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
          <span className="font-bold text-lg tracking-tight">AppointAI</span>
        </div>

        {/* Hero Copy + Tactile Preview Card */}
        <div className="relative z-10 max-w-xl space-y-8 my-auto">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-blue-200">
              <Sparkles className="w-3.5 h-3.5" />
              Calm, Intelligent Time Management
            </span>
            <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.12]">
              Your calendar and tasks,{" "}
              <span className="font-display italic font-normal text-[#8fa8ff]">
                quietly orchestrated.
              </span>
            </h1>
            <p className="text-sm xl:text-base text-stone-300 leading-relaxed max-w-md">
              Plan deep work blocks, manage recurring events, prioritize todos,
              and schedule naturally with your AI assistant.
            </p>
          </div>

          {/* Mini Workspace Preview */}
          <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-5 backdrop-blur-md space-y-3 shadow-2xl">
            <div className="flex items-center justify-between text-xs text-stone-400 border-b border-white/10 pb-3">
              <span className="flex items-center gap-2 text-stone-200 font-medium">
                <Calendar className="w-3.5 h-3.5 text-[#7da0ff]" />
                Today&apos;s Focus
              </span>
              <span className="font-mono-num">3 blocks · 4.5h</span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#4f77ff]" />
                  <div>
                    <p className="text-xs font-medium text-white">
                      Design Review &amp; Sprint Planning
                    </p>
                    <p className="text-[11px] text-stone-400 flex items-center gap-1 font-mono-num">
                      <Clock className="w-3 h-3" /> 09:30 – 11:00
                    </p>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#4f77ff]/20 text-[#9cb5ff] font-medium">
                  Work
                </span>
              </div>

              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <div>
                    <p className="text-xs font-medium text-white">
                      Finalize Q4 Product Roadmap
                    </p>
                    <p className="text-[11px] text-stone-400">
                      High priority · Due today
                    </p>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium">
                  Task
                </span>
              </div>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-stone-500">
          Press <kbd className="font-mono-num text-stone-300">⌘K</kbd> anytime
          inside the workspace to navigate or create instantly.
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-7">
          {/* Mobile Brand */}
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#2d5bff] text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-base tracking-tight">
              AppointAI
            </span>
          </div>

          {/* Mode Toggle Pills */}
          <div className="inline-flex p-1 rounded-xl bg-[#ebe8df]/80 dark:bg-[#202227] border border-[#e6e3da] dark:border-[#2a2d34]">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isLogin
                  ? "bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] shadow-xs"
                  : "text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1]"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                !isLogin
                  ? "bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] shadow-xs"
                  : "text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1]"
              }`}
            >
              Create account
            </button>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {isLogin ? "Welcome back" : "Create your workspace"}
            </h2>
            <p className="mt-1.5 text-sm text-[#68665f] dark:text-[#9c9b94]">
              {isLogin
                ? "Sign in to access your calendar, tasks, and AI scheduler."
                : "Get started in seconds—organize events and tasks in one place."}
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            {!isLogin && (
              <div>
                <label
                  htmlFor="name"
                  className="block text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required={!isLogin}
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] placeholder-[#68665f]/60 focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff] transition-all"
                  placeholder="Alex Rivera"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] placeholder-[#68665f]/60 focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff] transition-all"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] placeholder-[#68665f]/60 focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff] transition-all"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#68665f] dark:text-[#9c9b94] hover:text-[#141413] dark:hover:text-[#f4f4f1]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-xs font-semibold text-[#141413] dark:text-[#f4f4f1] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  required={!isLogin}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#e6e3da] dark:border-[#2a2d34] bg-white dark:bg-[#17181c] text-[#141413] dark:text-[#f4f4f1] placeholder-[#68665f]/60 focus:outline-none focus:ring-2 focus:ring-[#2d5bff]/30 focus:border-[#2d5bff] transition-all"
                  placeholder="••••••••"
                />
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-[#2d5bff] hover:bg-[#234be0] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2d5bff] disabled:opacity-50 transition-all shadow-sm shadow-[#2d5bff]/20"
            >
              {loading ? (
                <div className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              ) : (
                <>
                  <span>{isLogin ? "Sign In" : "Create Account"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-[#68665f] dark:text-[#9c9b94]">
            {isLogin ? "New to AppointAI? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="font-semibold text-[#2d5bff] dark:text-[#7da0ff] hover:underline"
            >
              {isLogin ? "Create an account" : "Sign in instead"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
