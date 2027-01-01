import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error(error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-midnight-950 px-6 text-center text-heading">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="max-w-md text-body">Refresh the page to load the portfolio again.</p>
          <a href="/" className="action-primary rounded-lg px-5 py-2 font-semibold">Back home</a>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
