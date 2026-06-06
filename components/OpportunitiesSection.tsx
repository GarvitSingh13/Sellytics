'use client';

import type { Opportunity } from '@/lib/opportunities';

interface Props {
  opportunities: Opportunity[];
}

const CARD_STYLES: Record<
  string,
  { border: string; glow: string; titleColor: string; badgeBg: string }
> = {
  trending: {
    border: 'rgba(124,58,237,0.3)',
    glow: 'rgba(124,58,237,0.06)',
    titleColor: '#c084fc',
    badgeBg: 'rgba(124,58,237,0.12)',
  },
  margin: {
    border: 'rgba(16,185,129,0.3)',
    glow: 'rgba(16,185,129,0.06)',
    titleColor: 'var(--success)',
    badgeBg: 'rgba(16,185,129,0.1)',
  },
  risk: {
    border: 'rgba(239,68,68,0.3)',
    glow: 'rgba(239,68,68,0.06)',
    titleColor: 'var(--danger)',
    badgeBg: 'rgba(239,68,68,0.1)',
  },
};

export default function OpportunitiesSection({ opportunities }: Props) {
  return (
    <div style={{ marginBottom: 32 }}>
      {/* Section Header */}
      <div style={{ marginBottom: 16 }}>
        <h2
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 4,
          }}
        >
          <span style={{ fontSize: 18 }}>⚡</span> Smart Opportunities
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Actionable suggestions to grow your business
        </p>
      </div>

      {/* Empty State */}
      {opportunities.length === 0 ? (
        <div
          className="glass-card"
          style={{
            padding: '24px 28px',
            textAlign: 'center',
            border: '1px dashed var(--border)',
          }}
        >
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            No strong opportunities detected yet. Keep tracking your products.
          </p>
        </div>
      ) : (
        /* Cards Grid */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
          }}
        >
          {opportunities.map((opp, idx) => {
            const style = CARD_STYLES[opp.type] ?? CARD_STYLES.trending;
            return (
              <div
                key={idx}
                className="glass-card"
                style={{
                  padding: '20px',
                  borderRadius: 16,
                  border: `1px solid ${style.border}`,
                  background: style.glow,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {/* Icon + Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: style.badgeBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                      flexShrink: 0,
                    }}
                  >
                    {opp.icon}
                  </div>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: style.titleColor,
                      letterSpacing: 0.3,
                    }}
                  >
                    {opp.title}
                  </span>
                </div>

                {/* Message */}
                <p
                  style={{
                    fontSize: 13,
                    color: 'var(--text-secondary)',
                    lineHeight: 1.55,
                    margin: 0,
                  }}
                >
                  {opp.message}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
