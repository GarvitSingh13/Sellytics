'use client';

import React, { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  showDetails: boolean;
}

/**
 * Global error boundary — catches unhandled render errors and shows
 * a styled recovery screen instead of a white-screen crash.
 */
export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, showDetails: false };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Future: send to error tracking service (Sentry, PostHog, etc.)
    console.error('[Sellytics ErrorBoundary]', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, showDetails: false });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '60vh',
            padding: 32,
          }}
        >
          <div
            style={{
              maxWidth: 480,
              width: '100%',
              background: 'var(--bg-card)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              borderRadius: 20,
              padding: '40px 32px',
              textAlign: 'center',
            }}
          >
            {/* Icon */}
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(244, 63, 94, 0.1)',
                border: '1px solid rgba(244, 63, 94, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
              }}
            >
              <AlertTriangle size={28} color="var(--danger)" />
            </div>

            <h2
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: 'var(--text-primary)',
                marginBottom: 8,
              }}
            >
              Something went wrong
            </h2>
            <p
              style={{
                fontSize: 14,
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                marginBottom: 24,
              }}
            >
              An unexpected error occurred. Your data is safe — try refreshing
              the page or click below to recover.
            </p>

            {/* Actions */}
            <div
              style={{
                display: 'flex',
                gap: 12,
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <button
                className="btn-primary"
                onClick={this.handleReset}
                style={{ padding: '10px 24px' }}
              >
                <RefreshCw size={15} /> Try Again
              </button>
              <button
                className="btn-secondary"
                onClick={() =>
                  this.setState((s) => ({ showDetails: !s.showDetails }))
                }
                style={{ padding: '10px 24px' }}
              >
                {this.state.showDetails ? 'Hide Details' : 'Show Details'}
              </button>
            </div>

            {/* Error details (collapsible) */}
            {this.state.showDetails && this.state.error && (
              <div
                style={{
                  marginTop: 20,
                  padding: '12px 16px',
                  borderRadius: 10,
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  textAlign: 'left',
                  fontSize: 12,
                  color: 'var(--text-muted)',
                  fontFamily: 'monospace',
                  wordBreak: 'break-word',
                  maxHeight: 160,
                  overflowY: 'auto',
                }}
              >
                <strong style={{ color: 'var(--danger)' }}>
                  {this.state.error.name}:
                </strong>{' '}
                {this.state.error.message}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
