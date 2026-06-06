'use client';

import type { ActionItem, ActionPriority, ActionCategory } from '@/lib/actions';

interface Props {
  actions: ActionItem[];
}

// ─── Visual config — mirrors OpportunitiesSection CARD_STYLES pattern ────────

const PRIORITY_CONFIG: Record<ActionPriority, { border: string; glow: string; dot: string }> = {
  critical: {
    border: 'rgba(239,68,68,0.3)',
    glow:   'rgba(239,68,68,0.05)',
    dot:    '#ef4444',
  },
  high: {
    border: 'rgba(245,158,11,0.3)',
    glow:   'rgba(245,158,11,0.05)',
    dot:    '#f59e0b',
  },
  medium: {
    border: 'rgba(124,58,237,0.3)',
    glow:   'rgba(124,58,237,0.05)',
    dot:    '#a855f7',
  },
};

const CATEGORY_ICON: Record<ActionCategory, string> = {
  'loss-prevention': '🛑',
  'profit-increase':  '💰',
  'scale':            '🚀',
  'optimise':         '🔧',
};

const PRIORITY_LABEL: Record<ActionPriority, string> = {
  critical: 'Critical',
  high:     'High Impact',
  medium:   'Opportunity',
};

export default function DailyActionsSection({ actions }: Props) {
  return (
    <div style={{ marginBottom: 32 }}>
      {/* ── Section header — same typographic pattern as OpportunitiesSection ── */}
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
          <span style={{ fontSize: 18 }}>🎯</span> Recommended Actions
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Top actions to maximise profit or prevent losses today
        </p>
      </div>

      {/* ── Empty state ──────────────────────────────────────────────────────── */}
      {actions.length === 0 ? (
        <div
          className="glass-card"
          style={{
            padding: '24px 28px',
            textAlign: 'center',
            border: '1px dashed var(--border)',
          }}
        >
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            No actions needed right now — your products are performing well. Keep tracking!
          </p>
        </div>
      ) : (
        /* ── Cards grid ───────────────────────────────────────────────────── */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
          }}
        >
          {actions.map((action, idx) => {
            const vis = PRIORITY_CONFIG[action.priority];
            return (
              <div
                key={action.id}
                className="glass-card"
                style={{
                  padding: '20px',
                  borderRadius: 16,
                  border: `1px solid ${vis.border}`,
                  background: vis.glow,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  animation: `fadeInUp 0.4s ease-out forwards`,
                  animationDelay: `${idx * 0.08}s`,
                  opacity: 0,
                  transform: 'translateY(8px)',
                }}
              >
                {/* ── Row 1: Icon + title + priority badge ─────────────────── */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: vis.glow,
                      border: `1px solid ${vis.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      flexShrink: 0,
                    }}
                  >
                    {CATEGORY_ICON[action.category]}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        lineHeight: 1.4,
                        marginBottom: 4,
                      }}
                    >
                      {action.title}
                    </div>
                    {/* Priority pill */}
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.6px',
                        color: vis.dot,
                        background: `${vis.dot}18`,
                        border: `1px solid ${vis.dot}40`,
                        borderRadius: 20,
                        padding: '2px 8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <span
                        style={{
                          width: 5,
                          height: 5,
                          borderRadius: '50%',
                          background: vis.dot,
                          display: 'inline-block',
                        }}
                      />
                      {PRIORITY_LABEL[action.priority]}
                    </span>
                  </div>
                </div>

                {/* ── Row 2: Reason ─────────────────────────────────────────── */}
                <div>
                  <p
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.6px',
                      color: 'var(--text-muted)',
                      marginBottom: 4,
                    }}
                  >
                    Why
                  </p>
                  <p
                    style={{
                      fontSize: 13,
                      color: 'var(--text-secondary)',
                      lineHeight: 1.55,
                      margin: 0,
                    }}
                  >
                    {action.reason}
                  </p>
                </div>

                {/* ── Row 3: Expected outcome ───────────────────────────────── */}
                <div
                  style={{
                    borderTop: '1px solid var(--border)',
                    paddingTop: 10,
                  }}
                >
                  <p
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.6px',
                      color: 'var(--text-muted)',
                      marginBottom: 4,
                    }}
                  >
                    Expected Outcome
                  </p>
                  <p
                    style={{
                      fontSize: 13,
                      color: 'var(--text-secondary)',
                      lineHeight: 1.55,
                      margin: 0,
                    }}
                  >
                    {action.expectedOutcome}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
