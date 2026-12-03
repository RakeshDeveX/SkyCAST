import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/** Catches unexpected rendering errors so the user gets a clean recovery screen. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('SkyCAST UI error:', error, info.componentStack);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#040a18] px-4 text-white">
        <div className="glass-card max-w-md p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15">
            <AlertTriangle className="h-6 w-6 text-amber-300" aria-hidden="true" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-light text-white">
            Something Went Wrong
          </h1>
          <p className="mt-2 text-sm font-light text-slate-300/80">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-sky-400/25 bg-sky-400/15 px-5 py-2.5 text-sm font-light text-white transition hover:bg-sky-400/25"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Reload SkyCAST</span>
          </button>
        </div>
      </div>
    );
  }
}
