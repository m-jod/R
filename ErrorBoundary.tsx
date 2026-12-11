import { Component, ErrorInfo, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application error boundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#06122B] px-5 text-center text-white">
          <div className="max-w-md rounded-xl border border-white/15 bg-[#0B1E45] p-8 shadow-xl">
            <h1 className="font-display text-xl font-bold">
              حدث خطأ غير متوقع
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#C2D2EE]">
              تعذر تحميل هذا الجزء من الصفحة حالياً. يمكنك تحديث الصفحة للمحاولة مجدداً.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D56FF] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#3B71FF]"
            >
              تحديث الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
