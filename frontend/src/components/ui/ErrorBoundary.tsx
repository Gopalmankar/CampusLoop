import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep error reporting minimal without crashing the tree
    void error;
    void info;
  }

  private handleReset = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-bg flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-danger-bg text-danger">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-semibold text-ink">Something went wrong</h1>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              CampusLoop hit an unexpected rendering issue. Resetting the view will
              restore the marketplace cleanly.
            </p>
            <div className="mt-6">
              <Button
                variant="primary"
                leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                onClick={this.handleReset}
              >
                Reload CampusLoop
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
