import { Component, type ReactNode, type ErrorInfo } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center min-h-[420px]">
          <div className="text-center max-w-md mx-auto p-8 bg-white dark:bg-[#17181c] rounded-2xl border border-[#e6e3da] dark:border-[#2a2d34] shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#141413] dark:text-[#f4f4f1] mb-1.5">
              Something went wrong
            </h2>
            <p className="text-xs text-[#68665f] dark:text-[#9c9b94] mb-6">
              An unexpected error occurred while rendering this view.
            </p>
            <div className="flex gap-2.5 justify-center">
              <button
                onClick={this.handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2d5bff] text-white text-xs font-semibold rounded-xl hover:bg-[#234be0] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 border border-[#e6e3da] dark:border-[#2a2d34] text-xs font-semibold rounded-xl hover:bg-[#f1efe9] dark:hover:bg-[#202227] transition-colors"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
