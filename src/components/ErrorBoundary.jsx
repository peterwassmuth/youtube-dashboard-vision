import { Component, createRef } from 'react';

/**
 * Catches render-time errors from anything below it and shows a readable screen instead of a
 * blank window. Nothing is cleared: the usual cause is a single unexpected value (for example a
 * channel object missing its name from an imported file), and a reload normally restores the
 * dashboard with all data intact.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.screenRef = createRef();
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // The packaged app has no other place to read the details, so keep them in the console
    // (View -> Toggle Developer Tools) instead of swallowing them.
    console.error('Dashboard render error:', error, info?.componentStack);

    // Put focus on the message so a keyboard or screen-reader user starts there and not in
    // the part of the page that failed to render.
    if (this.screenRef.current) this.screenRef.current.focus();
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const details = String(error?.message || error);

    return (
      <main className="error-screen" ref={this.screenRef} tabIndex={-1} role="alert">
        <h2>Something went wrong</h2>
        <p>
          YouTube Dashboard Vision could not display the dashboard. Nothing has been deleted: your
          channels, categories, favorites and notes are still stored on this computer. Reloading
          usually brings it back.
        </p>
        <p className="error-detail">{details}</p>
        <button type="button" className="first-run-btn" onClick={() => window.location.reload()}>
          ↻ Reload the dashboard
        </button>
      </main>
    );
  }
}
