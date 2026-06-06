'use client';

import { useState, useEffect, useRef } from 'react';
import { Bell, AlertTriangle, AlertCircle, Lightbulb, TrendingUp } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import type { Insight, InsightSeverity } from '@/lib/insights';

const SEVERITY_CONFIG: Record<InsightSeverity, { color: string; bg: string; Icon: React.ElementType }> = {
  success: { color: 'var(--success)',  bg: 'var(--success-bg)',          Icon: TrendingUp },
  warning: { color: 'var(--warning)',  bg: 'rgba(245,158,11,0.08)',      Icon: AlertTriangle },
  danger:  { color: 'var(--danger)',   bg: 'var(--danger-bg)',           Icon: AlertCircle },
  info:    { color: '#06b6d4',         bg: 'rgba(6,182,212,0.08)',       Icon: Lightbulb },
};

interface Props {
  insights: Insight[];
}

export default function NotificationBell({ insights }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  const alerts = insights.filter((i) => i.priority >= 45);
  const unreadCount = alerts.filter((a) => !seenIds.includes(a.id)).length;

  useEffect(() => {
    try {
      const stored = localStorage.getItem('seen_alerts');
      if (stored) setSeenIds(JSON.parse(stored));
    } catch {}
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOpen = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState && unreadCount > 0) {
      const allIds = Array.from(new Set([...seenIds, ...alerts.map(a => a.id)]));
      setSeenIds(allIds);
      try {
        localStorage.setItem('seen_alerts', JSON.stringify(allIds));
      } catch {}
    }
  };

  const handleAlertClick = () => {
    setIsOpen(false);
    if (pathname === '/dashboard') {
      const el = document.getElementById('smart-insights');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push('/dashboard#smart-insights');
    }
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      <button
        onClick={toggleOpen}
        style={{
          background: isOpen ? 'rgba(255,255,255,0.05)' : 'none',
          border: '1px solid var(--border)',
          borderRadius: 8,
          padding: '6px 8px',
          cursor: 'pointer',
          color: isOpen ? 'var(--text-primary)' : 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          transition: 'all 0.2s ease',
        }}
        title="Insight Alerts"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <div
            style={{
              position: 'absolute',
              top: -2,
              right: -2,
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 'var(--danger)',
              border: '2px solid var(--bg-card)',
            }}
          />
        )}
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: 320,
            maxHeight: 400,
            overflowY: 'auto',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-hover)',
            borderRadius: 12,
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            zIndex: 100,
            padding: 12,
            backdropFilter: 'blur(16px)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 8px 12px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Important Alerts</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>AI Triggered</span>
          </div>

          <div style={{ paddingTop: 8 }}>
            {alerts.length === 0 ? (
              <div style={{ padding: '24px 16px', textAlign: 'center' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No important alerts</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {alerts.map((alert) => {
                  const { color, Icon } = SEVERITY_CONFIG[alert.severity];
                  return (
                    <div
                      key={alert.id}
                      onClick={handleAlertClick}
                      style={{
                        padding: 12,
                        borderRadius: 8,
                        background: 'rgba(255,255,255,0.02)',
                        border: `1px solid rgba(255,255,255,0.05)`,
                        cursor: 'pointer',
                        transition: 'background 0.2s',
                        display: 'flex',
                        gap: 12,
                        alignItems: 'flex-start',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                    >
                      <Icon size={16} color={color} style={{ flexShrink: 0, marginTop: 2 }} />
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <p style={{ fontSize: 13, fontWeight: 600, color, lineHeight: 1.2 }}>
                          {alert.title}
                        </p>
                        <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                          {alert.description}
                        </p>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>Today</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
