import React from 'react';

interface State {
  hasError: boolean;
}

interface Props {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

export class SceneErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully fall back if WebGL context is unavailable
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
