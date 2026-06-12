'use client';

import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

/**
 * Next.js route-level error boundary for the (main) route group.
 * Catches errors that escape component-level error boundaries.
 */
export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '80vh',
        padding: 32,
      }}
    >
      <div
        style={{
          maxWidth: 500,
          width: '100%',
          background: 'var(--bg-card)',
          border: '1px solid rgba(244, 63, 94, 0.3)',
          borderRadius: 20,
          padding: '48px 36px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
          }}
        >
          <AlertTriangle size={32} color="var(--danger)" />
        </div>

        <h1
          style={{
            fontSize: 24,
            fontWeight: 800,
            color: 'var(--text-primary)',
            marginBottom: 10,
          }}
        >
          Something went wrong
        </h1>
        <p
          style={{
            fontSize: 15,
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            marginBottom: 32,
            maxWidth: 380,
            margin: '0 auto 32px',
          }}
        >
          We hit an unexpected error loading this page. Your data is safe — try
          again or head back to the dashboard.
        </p>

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
            onClick={reset}
            style={{ padding: '12px 28px', fontSize: 14 }}
          >
            <RefreshCw size={15} /> Try Again
          </button>
          <a href="/dashboard" style={{ textDecoration: 'none' }}>
            <button
              className="btn-secondary"
              style={{ padding: '12px 28px', fontSize: 14 }}
            >
              <Home size={15} /> Dashboard
            </button>
          </a>
        </div>

        {error.message && (
          <p
            style={{
              marginTop: 24,
              fontSize: 11,
              color: 'var(--text-muted)',
              fontFamily: 'monospace',
            }}
          >
            Error: {error.message}
          </p>
        )}
      </div>
    </div>
  );
}
