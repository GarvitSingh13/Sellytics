'use client';

import { useEffect } from 'react';
import type { Product, Calculation } from '@/types';
import { Package, TrendingUp, TrendingDown, DollarSign, Calculator, ArrowLeft } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useRouter } from 'next/navigation';

function formatCurrency(val: number) {
  return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ─── Custom dark tooltip reuse ───────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(10, 10, 15, 0.97)', border: '1px solid rgba(124,58,237,0.35)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#f1f0ff',
      backdropFilter: 'blur(12px)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', pointerEvents: 'none',
    }}>
      <p style={{ color: 'rgba(161,161,170,0.85)', marginBottom: 6, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>
        {label}
      </p>
      <p style={{ color: '#a855f7', fontWeight: 800, fontSize: 15 }}>
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
}

export default function ProductDetailClient({ product, calculations }: { product: Product; calculations: Calculation[] }) {
  const router = useRouter();

  // Aggregate stats
  const totalProfit = calculations.reduce((sum, c) => sum + c.profit, 0);
  const avgMargin = calculations.length > 0
    ? calculations.reduce((sum, c) => sum + c.margin, 0) / calculations.length
    : 0;

  let performanceLabel: 'High Performer' | 'Average' | 'Loss Maker' = 'Average';
  if (totalProfit < 0) performanceLabel = 'Loss Maker';
  else if (totalProfit > 1000 && avgMargin >= 20) performanceLabel = 'High Performer';

  const labelColors = {
    'High Performer': 'var(--success)',
    'Average': 'var(--accent)',
    'Loss Maker': 'var(--danger)'
  };
  const labelBgs = {
    'High Performer': 'var(--success-bg)',
    'Average': 'rgba(124,58,237,0.1)',
    'Loss Maker': 'var(--danger-bg)'
  };

  // Chart data prep (format dates)
  const chartData = calculations.map(c => ({
    date: new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    profit: c.profit
  }));

  // DOM-level Recharts nested SVG fix
  useEffect(() => {
    const fix = () => {
      document.querySelectorAll('.recharts-wrapper svg').forEach((el) => {
        const s = el as SVGElement;
        s.style.background = 'transparent';
        s.style.backgroundColor = 'transparent';
      });
      document.querySelectorAll('.recharts-surface rect').forEach((el) => {
        const r = el as SVGRectElement;
        if (['white', '#fff', '#ffffff'].includes((r.getAttribute('fill') ?? '').toLowerCase())) {
          r.style.fill = 'transparent';
        }
      });
    };
    fix();
    const t = setTimeout(fix, 150);
    return () => clearTimeout(t);
  }, [calculations]);

  return (
    <div className="page-enter" style={{ padding: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <button
          onClick={() => router.push('/products')}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 8, borderRadius: 8, transition: 'background 0.2s' }}
          onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
          onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
            <Package size={20} color="var(--accent)" />
            <h1 style={{ fontSize: 24, fontWeight: 700 }}>{product.name}</h1>
            {calculations.length > 0 && (
              <span style={{
                padding: '4px 8px', fontSize: 11, fontWeight: 700, borderRadius: 6,
                background: labelBgs[performanceLabel], color: labelColors[performanceLabel], textTransform: 'uppercase', letterSpacing: '0.05em'
              }}>
                {performanceLabel}
              </span>
            )}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            Performance overview and historical profit trending.
          </p>
        </div>
      </div>

      {calculations.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: 'var(--text-muted)' }}>
          <Calculator size={48} style={{ opacity: 0.2 }} />
          <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>No performance data yet</h3>
          <p style={{ fontSize: 14, maxWidth: 300, margin: '0 auto' }}>
            Run some calculations for this product to see its insights and trends.
          </p>
          <button className="btn-primary" style={{ marginTop: 16 }} onClick={() => router.push(`/calculator?product=${product.id}`)}>
            Calculate Now
          </button>
        </div>
      ) : (
        <>
          {/* Quick Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 24 }}>
            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: 'var(--text-muted)' }}>
                <DollarSign size={16} /> Total Profit
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, color: totalProfit >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                {formatCurrency(totalProfit)}
              </div>
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: 'var(--text-muted)' }}>
                <TrendingUp size={16} /> Avg Margin
              </div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>
                {avgMargin.toFixed(1)}%
              </div>
            </div>

            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: 'var(--text-muted)' }}>
                <Calculator size={16} /> Calculations
              </div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>
                {calculations.length}
              </div>
            </div>
          </div>

          {/* Trend Chart */}
          <div className="glass-card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              <TrendingUp size={18} color="var(--accent-light)" />
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Profit Timeline</h2>
            </div>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(124,58,237,0.12)" vertical={false} background={false} />
                <XAxis dataKey="date" tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11 }} axisLine={{ stroke: 'rgba(124,58,237,0.15)' }} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} width={55} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(168,85,247,0.3)', strokeWidth: 1.5 }} />
                <Line type="monotone" dataKey="profit" stroke="#a855f7" strokeWidth={2.5} dot={{ fill: '#7c3aed', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#a855f7', strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
