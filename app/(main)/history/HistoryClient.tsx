'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Calculation } from '@/types';
import type { ProductIntelligence } from '@/lib/intelligence';
import {
  Download, ArrowUpDown, History, TrendingUp, TrendingDown,
  Search, BarChart2, Minus, Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { checkFeatureLimit } from '@/lib/subscription';
import { logEvent } from '@/lib/tracking';

function formatCurrency(val: number) {
  return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ─── Label → visual config ────────────────────────────────────────────────────
const LABEL_CONFIG: Record<
  ProductIntelligence['label'],
  { color: string; bg: string; border: string; dot: string }
> = {
  'High Potential': {
    color: 'var(--success)',
    bg: 'rgba(16,185,129,0.07)',
    border: 'rgba(16,185,129,0.25)',
    dot: '#10b981',
  },
  Stable: {
    color: '#06b6d4',
    bg: 'rgba(6,182,212,0.07)',
    border: 'rgba(6,182,212,0.25)',
    dot: '#06b6d4',
  },
  Risky: {
    color: 'var(--danger)',
    bg: 'rgba(244,63,94,0.07)',
    border: 'rgba(244,63,94,0.25)',
    dot: '#f43f5e',
  },
  Opportunity: {
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.07)',
    border: 'rgba(245,158,11,0.25)',
    dot: '#f59e0b',
  },
};

const REC_ICON: Record<string, string> = {
  scale:    '🚀',
  optimize: '🔧',
  stop:     '🛑',
  explore:  '💡',
};

// ─── Score Ring ───────────────────────────────────────────────────────────────

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const filled = (score / 100) * circ;
  return (
    <svg width={72} height={72} viewBox="0 0 72 72" style={{ flexShrink: 0 }}>
      <circle cx={36} cy={36} r={r} fill="none" stroke="var(--border)" strokeWidth={6} />
      <circle
        cx={36} cy={36} r={r} fill="none"
        stroke={color} strokeWidth={6}
        strokeDasharray={`${filled} ${circ - filled}`}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
      <text
        x={36} y={40}
        textAnchor="middle"
        fontSize={16}
        fontWeight={800}
        fill={color}
        fontFamily="Inter, sans-serif"
      >
        {score}
      </text>
    </svg>
  );
}

// ─── Breakdown Bar ────────────────────────────────────────────────────────────

function BreakdownBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
        <span>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{value}</span>
      </div>
      <div style={{ height: 5, borderRadius: 3, background: 'var(--border)', overflow: 'hidden' }}>
        <div
          style={{
            height: '100%', width: `${value}%`,
            background: color, borderRadius: 3,
            transition: 'width 0.6s ease',
          }}
        />
      </div>
    </div>
  );
}

// ─── Intelligence Card ────────────────────────────────────────────────────────

function IntelCard({ intel }: { intel: ProductIntelligence }) {
  const vis = LABEL_CONFIG[intel.label];
  const TrendIcon = intel.status === 'up'
    ? TrendingUp
    : intel.status === 'down'
    ? TrendingDown
    : Minus;
  const trendColor = intel.status === 'up'
    ? 'var(--success)'
    : intel.status === 'down'
    ? 'var(--danger)'
    : 'var(--text-muted)';

  return (
    <div
      className="glass-card"
      style={{
        padding: 24,
        borderRadius: 16,
        border: `1px solid ${vis.border}`,
        background: vis.bg,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      {/* ── Header: ring + name + label ──────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <ScoreRing score={intel.score} color={vis.color} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {intel.productName}
          </div>
          {/* Label pill */}
          <span style={{
            fontSize: 11, fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '0.6px', color: vis.color,
            background: `${vis.dot}18`,
            border: `1px solid ${vis.dot}40`,
            borderRadius: 20, padding: '2px 10px',
            display: 'inline-flex', alignItems: 'center', gap: 5,
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: vis.dot, display: 'inline-block' }} />
            {intel.label}
          </span>

          {/* Trend */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 8, color: trendColor, fontSize: 12 }}>
            <TrendIcon size={13} />
            <span>
              {intel.status === 'neutral'
                ? 'Stable trend'
                : `${intel.scoreChange > 0 ? '+' : ''}${intel.scoreChange}% margin trend`}
            </span>
          </div>
        </div>
      </div>

      {/* ── Breakdown bars ────────────────────────────────────────────── */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--text-muted)', marginBottom: 10 }}>
          Score Breakdown
        </p>
        <BreakdownBar label="Margin"   value={intel.breakdown.margin}   color="#a855f7" />
        <BreakdownBar label="Profit"   value={intel.breakdown.profit}   color="#06b6d4" />
        <BreakdownBar label="Trend"    value={intel.breakdown.trend}    color={vis.color} />
        <BreakdownBar label="Activity" value={intel.breakdown.activity} color="#f59e0b" />
      </div>

      {/* ── Recommendation ───────────────────────────────────────────── */}
      <div style={{
        borderTop: '1px solid var(--border)',
        paddingTop: 14,
      }}>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', color: 'var(--text-muted)', marginBottom: 8 }}>
          AI Recommendation
        </p>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          <span style={{ marginRight: 6 }}>{REC_ICON[intel.recommendation.type]}</span>
          {intel.recommendation.message}
        </p>
        {/* Confidence indicator */}
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Confidence</span>
          <div style={{ flex: 1, height: 4, borderRadius: 2, background: 'var(--border)' }}>
            <div style={{ height: '100%', width: `${intel.confidence}%`, background: vis.color, borderRadius: 2 }} />
          </div>
          <span style={{ fontSize: 11, color: vis.color, fontWeight: 700 }}>{Math.round(intel.confidence)}%</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main Client Component ────────────────────────────────────────────────────

export default function HistoryClient({
  initialCalculations,
  intelligence,
}: {
  initialCalculations: Calculation[];
  intelligence: ProductIntelligence[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<'date' | 'profit'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [activeTab, setActiveTab] = useState<'history' | 'intelligence'>('history');

  // ── Filter & Sort ──────────────────────────────────────────────────────────
  const filtered = initialCalculations.filter((c) => {
    const pName = c.products?.name ?? 'Unlinked Calculation';
    return pName.toLowerCase().includes(search.toLowerCase());
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortField === 'profit') {
      return sortOrder === 'desc' ? b.profit - a.profit : a.profit - b.profit;
    }
    return sortOrder === 'desc'
      ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      : new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
  });

  function toggleSort(field: 'date' | 'profit') {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  }

  // ── CSV Export ────────────────────────────────────────────────────────────
  function handleExportCSV() {
    logEvent('export_clicked', { source: 'history_dashboard' });
    const { allowed } = checkFeatureLimit('canExportCSV', true);
    if (!allowed) {
      toast.error('Upgrade to Pro to unlock CSV Data Exports!', { icon: '🔒' });
      router.push('/pricing');
      return;
    }
    const headers = ['Product', 'Cost Price', 'Selling Price', 'Fees', 'Ad Cost', 'Profit', 'Margin %', 'Date'];
    const rows = sorted.map(c => [
      c.products?.name ?? 'Unlinked',
      c.cost_price.toString(),
      c.selling_price.toString(),
      c.fees.toString(),
      c.ad_cost.toString(),
      c.profit.toString(),
      c.margin.toFixed(2),
      new Date(c.created_at).toLocaleDateString()
    ]);
    const csvContent = [headers.join(','), ...rows.map(row => row.map(v => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'sellytics_history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="page-enter" style={{ padding: 32 }}>
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>History & Intelligence</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            Review past calculations and your product intelligence scores.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          {activeTab === 'history' && (
            <>
              <div style={{ position: 'relative', minWidth: 220 }}>
                <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  className="input"
                  placeholder="Filter by product..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{ paddingLeft: 40 }}
                />
              </div>
              <button
                className="btn-secondary"
                onClick={handleExportCSV}
                disabled={sorted.length === 0}
                style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: sorted.length === 0 ? 0.5 : 1 }}
              >
                <Download size={16} /> Export CSV
              </button>
            </>
          )}
        </div>
      </div>

      {/* ── Tabs ──────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {([
          { key: 'history',      label: 'Calculations',       Icon: History },
          { key: 'intelligence', label: 'Product Intelligence', Icon: Zap },
        ] as const).map(({ key, label, Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                padding: '10px 16px',
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: active ? 700 : 500,
                color: active ? 'var(--accent-light)' : 'var(--text-muted)',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                marginBottom: -1,
                transition: 'color 0.2s',
              }}
            >
              <Icon size={15} />
              {label}
              {key === 'intelligence' && intelligence.length > 0 && (
                <span style={{
                  fontSize: 10, fontWeight: 700,
                  background: 'rgba(124,58,237,0.15)',
                  color: 'var(--accent-light)',
                  borderRadius: 10, padding: '1px 7px',
                  marginLeft: 2,
                }}>
                  {intelligence.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Tab: Calculations ─────────────────────────────────────────────── */}
      {activeTab === 'history' && (
        <div className="glass-card" style={{ overflowX: 'auto' }}>
          {initialCalculations.length === 0 ? (
            <div style={{ padding: '60px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: 'var(--text-muted)' }}>
              <History size={48} style={{ opacity: 0.2 }} />
              <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>No calculations yet</h3>
              <p style={{ fontSize: 14, maxWidth: 300, margin: '0 auto' }}>
                Start tracking your profits in the Calculator to build your historical data.
              </p>
            </div>
          ) : sorted.length === 0 ? (
            <div style={{ padding: '40px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No results match your filter.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                  <th style={{ padding: '16px 24px', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Product
                  </th>
                  <th style={{ padding: '16px 24px', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <button onClick={() => toggleSort('profit')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 'inherit', padding: 0 }}>
                      Profit <ArrowUpDown size={12} opacity={sortField === 'profit' ? 1 : 0.3} />
                    </button>
                  </th>
                  <th style={{ padding: '16px 24px', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Margin
                  </th>
                  <th style={{ padding: '16px 24px', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <button onClick={() => toggleSort('date')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 'inherit', padding: 0 }}>
                      Date <ArrowUpDown size={12} opacity={sortField === 'date' ? 1 : 0.3} />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((calc) => (
                  <tr key={calc.id} style={{ borderBottom: '1px solid var(--border-hover)', transition: 'background 0.2s' }} className="hover-row">
                    <td style={{ padding: '16px 24px', fontSize: 14 }}>
                      {calc.products ? (
                        <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{calc.products.name}</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Unlinked</span>
                      )}
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: 14, fontWeight: 600, color: calc.profit >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {formatCurrency(calc.profit)}
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: 14, color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {calc.margin.toFixed(1)}%
                        {calc.margin >= 30 && <TrendingUp size={14} color="var(--success)" />}
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', fontSize: 13, color: 'var(--text-muted)' }}>
                      {new Date(calc.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Tab: Product Intelligence ──────────────────────────────────────── */}
      {activeTab === 'intelligence' && (
        <>
          {intelligence.length === 0 ? (
            <div className="glass-card" style={{ padding: '60px 24px', textAlign: 'center', border: '1px dashed var(--border)' }}>
              <BarChart2 size={48} style={{ color: 'var(--text-muted)', marginBottom: 16, opacity: 0.3 }} />
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No product data yet</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                Link calculations to products in the Calculator to unlock per-product intelligence scores.
              </p>
            </div>
          ) : (
            <>
              {/* Summary strip */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
                {(['High Potential', 'Opportunity', 'Stable', 'Risky'] as const).map(lbl => {
                  const count = intelligence.filter(i => i.label === lbl).length;
                  if (count === 0) return null;
                  const vis = LABEL_CONFIG[lbl];
                  return (
                    <div key={lbl} style={{ padding: '8px 16px', borderRadius: 10, background: vis.bg, border: `1px solid ${vis.border}`, fontSize: 13, color: vis.color, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: vis.dot, display: 'inline-block' }} />
                      {count} {lbl}
                    </div>
                  );
                })}
              </div>

              {/* Intelligence cards grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                {intelligence.map(intel => (
                  <IntelCard key={intel.productId} intel={intel} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
