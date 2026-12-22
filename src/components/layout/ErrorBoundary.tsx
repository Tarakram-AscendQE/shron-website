import { Component, type ErrorInfo, type ReactNode } from "react";

interface State {
  readonly failed: boolean;
}

/**
 * Catches a rendering failure so the visitor sees a plain message with a way out,
 * instead of an empty page.
 */
export class ErrorBoundary extends Component<{ readonly children: ReactNode; readonly fallback: ReactNode }, State> {
  override state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("The page failed to render.", error, info.componentStack);
  }

  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
