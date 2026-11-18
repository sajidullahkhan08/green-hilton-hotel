import { Component } from 'react';
import BrandMark from './brand/BrandMark';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('[Green Hilton] Unexpected render failure', error, info);
    }
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="errorfallback" role="alert">
        <div className="errorfallback__body">
          <BrandMark className="wordmark__mark" />
          <p className="eyebrow">Something came loose</p>
          <h1>The page could not be drawn.</h1>
          <p>
            This is on us, not on you. Reload the page. If it keeps happening, call the front
            desk on 0348 109 3662 and we will take your booking by hand.
          </p>
          {import.meta.env.DEV && <pre>{error.message}</pre>}
          <div className="notfound__actions">
            <button type="button" className="btn btn--pine" onClick={() => window.location.reload()}>
              Reload the page
            </button>
            <a className="btn btn--ghost" href="/">
              Return home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
