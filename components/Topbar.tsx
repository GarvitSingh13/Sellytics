import { createClient } from '@/lib/supabase/server';
import NotificationBell from './NotificationBell';
import TopbarMobileToggle from './TopbarMobileToggle';
import type { Insight } from '@/lib/insights';

interface TopbarProps {
  title: string;
  subtitle?: string;
  insights?: Insight[];
}

export default async function Topbar({ title, subtitle, insights = [] }: TopbarProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const emailInitial = user?.email?.[0]?.toUpperCase() ?? '?';
  const emailDisplay = user?.email ?? '';

  return (
    <header
      className="topbar-header"
      style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
        borderBottom: '1px solid var(--border)',
        backgroundColor: 'rgba(10,10,15,0.7)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Hamburger — only visible on mobile via CSS */}
        <TopbarMobileToggle />
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 700 }}>{title}</h1>
          {subtitle && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{subtitle}</p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <NotificationBell insights={insights} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              fontWeight: 700,
              color: 'white',
              flexShrink: 0,
            }}
          >
            {emailInitial}
          </div>
          {/* Hidden on mobile via CSS */}
          <div className="topbar-email-display">
            <div style={{ fontSize: 13, fontWeight: 600 }}>
              {emailDisplay.split('@')[0]}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{emailDisplay}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
