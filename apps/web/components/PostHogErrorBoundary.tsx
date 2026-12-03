import { Component, type ErrorInfo, type ReactNode } from 'react';
import { captureException } from '../utils/analytics';

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class PostHogErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _errorInfo: ErrorInfo) {
    captureException(error);
  }

  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong.</h1>;
    }

    return this.props.children;
  }
}
