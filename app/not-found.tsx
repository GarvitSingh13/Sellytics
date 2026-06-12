import Link from 'next/link';
import { TrendingUp, Search, ArrowRight } from 'lucide-react';

/**
 * Custom 404 page matching the Sellytics dark theme.
 */
export default function NotFound() {
  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: 480 }}>
        {/* Icon */}
        <div
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'rgba(124, 58, 237, 0.1)',
            border: '1px solid rgba(124, 58, 237, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 28px',
          }}
        >
          <Search size={34} color="var(--accent-light)" />
        </div>

        {/* 404 number */}
        <div
          style={{
            fontSize: 72,
            fontWeight: 900,
            letterSpacing: '-3px',
            background: 'linear-gradient(135deg, #a855f7, #7c3aed, #06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            lineHeight: 1,
            marginBottom: 16,
          }}
        >
          404
        </div>

        <h1
          style={{
            fontSize: 22,
            fontWeight: 800,
            color: 'var(--text-primary)',
            marginBottom: 10,
          }}
        >
          Page not found
        </h1>
        <p
          style={{
            fontSize: 15,
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            marginBottom: 36,
          }}
        >
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>

        <div
          style={{
            display: 'flex',
            gap: 14,
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <Link href="/">
            <button
              className="btn-primary"
              style={{ padding: '12px 28px', fontSize: 14 }}
            >
              <TrendingUp size={15} /> Go Home
            </button>
          </Link>
          <Link href="/dashboard">
            <button
              className="btn-secondary"
              style={{ padding: '12px 28px', fontSize: 14 }}
            >
              Dashboard <ArrowRight size={15} />
            </button>
          </Link>
        </div>
      </div>
    </main>
  );
}
