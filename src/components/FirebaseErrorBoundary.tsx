import React from "react";
import { ShieldAlert, RotateCcw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let displayMsg = "Something went wrong while syncing your Qabiltoo workspace.";
    try {
      const parsed = JSON.parse(error.message) as { operationType?: string; error?: string };
      if (parsed && parsed.operationType) {
        displayMsg = `Could not complete ${parsed.operationType} request (${parsed.error || "permission check failed"}).`;
      }
    } catch {
      if (error.message) {
        displayMsg = error.message;
      }
    }
    return { hasError: true, message: displayMsg };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--q-bg)] text-[var(--q-on-bg)] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl border border-[var(--q-outline)] bg-[var(--q-surface)] p-6 space-y-4 text-center shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-[var(--q-error-container)] text-[var(--q-on-error-container)] mx-auto flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="font-serif-display text-xl font-bold">Unable to Complete Request</h1>
            <p className="text-xs text-[var(--q-on-surface-variant)] leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--q-primary)] text-[var(--q-on-primary)] text-xs font-semibold min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Qabiltoo</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
