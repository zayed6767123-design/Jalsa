import React, { Component, ErrorInfo, ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected error',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('App ErrorBoundary caught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-dvh flex items-center justify-center p-4 bg-[var(--bg-app)] text-[var(--text-main)]"
          dir="rtl"
        >
          <div className="max-w-sm w-full rounded-3xl border-2 border-[var(--border-card)] bg-[var(--bg-card)] p-6 text-center space-y-4 shadow-xl">
            <h2 className="font-display-ar text-xl font-extrabold">حدث خطأ غير متوقع</h2>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              تقدر تعيد تحميل التطبيق وبيرجع كل شي طبيعي بدون ما تنمسح نقاطكم.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="btn-arcade w-full min-h-[46px] rounded-2xl bg-[var(--accent)] text-[var(--accent-fg)] font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>إعادة التحميل</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
