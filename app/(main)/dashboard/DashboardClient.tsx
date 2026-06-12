'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';

import type { Calculation, Product } from '@/types';
import {
  LineChart, Line,
  BarChart, Bar,
  PieChart, Pie, Cell, Legend,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, BarChart2,
  Package, Award, AlertTriangle, CheckCircle, Info, AlertCircle, Zap, Lightbulb
} from 'lucide-react';
import {
  computeTotalProfit,
  computeAvgMargin,
  computeProductPerformance,
  computeProfitTrend,
  computeCategoryDistribution,
  computeDailyRetentionMetrics,
  computeQuickInsight
} from '@/lib/analytics';
import type { InsightSeverity, Insight } from '@/lib/insights';
import { logEvent } from '@/lib/tracking';
import { generateOpportunities } from '@/lib/opportunities';
import OpportunitiesSection from '@/components/OpportunitiesSection';
import { generateDailyActions } from '@/lib/actions';
import DailyActionsSection from '@/components/DailyActionsSection';
import ImportData from '@/components/dashboard/ImportData';
import ConnectStore from '@/components/dashboard/ConnectStore';
import type { ShopifyConnection } from '@/lib/shopifyMock';

interface Props {
  calculations: Calculation[];
  products: Product[];
  isDemoMode?: boolean;
  insights: Insight[];
}

// ─── Demo UX Mock Data ─────────────────────────────────────────────────────────
const DEMO_PRODUCTS: Product[] = [
  { id: '1', user_id: 'demo', name: 'Premium Leather Wallet', category: 'Clothing & Apparel', created_at: new Date().toISOString() },
  { id: '2', user_id: 'demo', name: 'Wireless Ergonomic Mouse', category: 'Electronics', created_at: new Date().toISOString() },
  { id: '3', user_id: 'demo', name: 'Organic Face Serum', category: 'Beauty & Personal Care', created_at: new Date().toISOString() },
];

const DEMO_CALCULATIONS: Calculation[] = Array.from({ length: 14 }).map((_, i) => {
  const isLoss = i === 4 || i === 9;
  const pId = String((i % 3) + 1);
  return {
    id: `calc-${i}`,
    user_id: 'demo',
    product_id: pId,
    cost_price: 1500,
    selling_price: isLoss ? 1200 : 3500 + Math.random() * 500,
    fees: 200,
    ad_cost: 300,
    profit: isLoss ? -800 : 1500 + Math.random() * 500,
    margin: isLoss ? -66 : 42 + Math.random() * 10,
    created_at: new Date(Date.now() - (14 - i) * 86400000).toISOString(),
    products: { id: pId, name: pId === '1' ? 'Premium Leather Wallet' : pId === '2' ? 'Wireless Ergonomic Mouse' : 'Organic Face Serum' }
  };
});

function formatCurrency(val: number) {
  return `₹${val.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ─── Pie palette ─────────────────────────────────────────────────────────────
const PIE_COLORS = ['#a855f7', '#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6'];

// ─── Insight severity → visual tokens ────────────────────────────────────────
const SEVERITY_CONFIG: Record<InsightSeverity, { color: string; bg: string; Icon: React.ElementType }> = {
  success: { color: 'var(--success)', bg: 'var(--success-bg)', Icon: TrendingUp },
  warning: { color: 'var(--warning)', bg: 'rgba(245,158,11,0.08)', Icon: AlertTriangle },
  danger: { color: 'var(--danger)', bg: 'var(--danger-bg)', Icon: AlertCircle },
  info: { color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', Icon: Lightbulb },
};

// ─── Custom dark tooltip ──────────────────────────────────────────────────────
function ChartTooltip({
  active, payload, label, currencyFormat,
}: {
  active?: boolean;
  payload?: Array<{ value: number; name: string; payload?: { fullName?: string } }>;
  label?: string;
  currencyFormat?: boolean;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: 'rgba(10, 10, 15, 0.97)',
        border: '1px solid rgba(124,58,237,0.35)',
        borderRadius: 10,
        padding: '10px 14px',
        fontSize: 13,
        color: '#f1f0ff',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        pointerEvents: 'none',
      }}
    >
      {label && (
        <p style={{ color: 'rgba(161,161,170,0.85)', marginBottom: 6, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>
          {payload[0]?.payload?.fullName ?? label}
        </p>
      )}
      {payload.map((item, i) => (
        <p key={i} style={{ color: '#a855f7', fontWeight: 800, fontSize: 15 }}>
          {currencyFormat !== false ? formatCurrency(item.value) : item.value}
        </p>
      ))}
    </div>
  );
}

export default function DashboardClient({ calculations: realCalcs, products: realProds, isDemoMode, insights }: Props) {
  const calculations = isDemoMode ? DEMO_CALCULATIONS : realCalcs;
  const products = isDemoMode ? DEMO_PRODUCTS : realProds;

  // ── CSV Import state ──────────────────────────────────────────────────────
  const [importedCalcs, setImportedCalcs] = useState<Calculation[]>([]);
  const handleImport = useCallback((calcs: Calculation[]) => setImportedCalcs(calcs), []);
  const handleClear = useCallback(() => setImportedCalcs([]), []);

  // ── Shopify connection state ─────────────────────────────────────────
  const [shopifyConn, setShopifyConn] = useState<ShopifyConnection | null>(null);
  const handleShopifyConnect = useCallback((conn: ShopifyConnection) => setShopifyConn(conn), []);
  const handleShopifyDisconnect = useCallback(() => setShopifyConn(null), []);

  // Merge all data sources — server + CSV import + Shopify — analytics react automatically
  const effectiveCalcs = useMemo(
    () => [
      ...calculations,
      ...importedCalcs,
      ...(shopifyConn?.calculations ?? []),
    ],
    [calculations, importedCalcs, shopifyConn]
  );

  // ── Compute all metrics via shared analytics lib (use effectiveCalcs so imports flow through)
  const totalProfit = computeTotalProfit(effectiveCalcs);
  const avgMargin = computeAvgMargin(effectiveCalcs);
  const productList = computeProductPerformance(effectiveCalcs);
  const trendData = computeProfitTrend(effectiveCalcs);
  const categoryData = computeCategoryDistribution(products);
  // Note: Generate Insights is handled by the server now
  const dailyMetrics = computeDailyRetentionMetrics(effectiveCalcs);
  const quickInsight = computeQuickInsight(effectiveCalcs);

  // ── Guaranteed DOM-level fix for recharts v3 nested-SVG white backgrounds ──
  // recharts v3 wraps CartesianGrid content in a nested <svg> that some
  // browsers default to a white canvas color. CSS @layer priority can miss
  // these; direct DOM mutation after paint is the only reliable fix.
  useEffect(() => {
    logEvent('page_visit', { page: 'dashboard', demoDataRendered: !!isDemoMode });

    const fix = () => {
      document.querySelectorAll('.recharts-wrapper svg').forEach((el) => {
        const s = el as SVGElement;
        s.style.background = 'transparent';
        s.style.backgroundColor = 'transparent';
      });
      document.querySelectorAll('.recharts-surface rect').forEach((el) => {
        const r = el as SVGRectElement;
        const f = r.getAttribute('fill') ?? '';
        if (['white', '#fff', '#ffffff'].includes(f.toLowerCase())) {
          r.style.fill = 'transparent';
        }
      });
    };
    fix();
    const t = setTimeout(fix, 150);
    return () => clearTimeout(t);
  }, [effectiveCalcs, products]);

  const bestProduct = productList[0];
  const sortedProducts = [...productList].sort(
    (a, b) => (b.opportunityScore ?? 0) - (a.opportunityScore ?? 0)
  );
  const opportunities = generateOpportunities(sortedProducts);
  const dailyActions = generateDailyActions(effectiveCalcs, productList);
  const barData = productList.slice(0, 8).map((p) => {
    const profit = parseFloat(p.totalProfit.toFixed(2));
    return {
      name: p.name.length > 12 ? p.name.slice(0, 11) + '…' : p.name,
      profit,
      posProfit: profit >= 0 ? profit : 0,
      negProfit: profit < 0 ? profit : 0,
      fullName: p.name,
    };
  });

  // ── Top-level metric cards ──────────────────────────────────────────────
  const metrics = [
    {
      label: 'Total Profit',
      value: formatCurrency(totalProfit),
      icon: <DollarSign size={20} />,
      color: totalProfit >= 0 ? 'var(--success)' : 'var(--danger)',
      bgColor: totalProfit >= 0 ? 'var(--success-bg)' : 'var(--danger-bg)',
      sub: `${calculations.length} calculation${calculations.length !== 1 ? 's' : ''}`,
    },
    {
      label: 'Avg. Margin',
      value: `${avgMargin.toFixed(1)}%`,
      icon: <BarChart2 size={20} />,
      color: avgMargin >= 20 ? 'var(--success)' : avgMargin >= 0 ? 'var(--warning)' : 'var(--danger)',
      bgColor: avgMargin >= 20 ? 'var(--success-bg)' : avgMargin >= 0 ? 'rgba(245,158,11,0.1)' : 'var(--danger-bg)',
      sub: 'Across all calculations',
    },
    {
      label: 'Best Product',
      value: bestProduct?.name ?? '—',
      icon: <Award size={20} />,
      color: 'var(--accent-light)',
      bgColor: 'rgba(124,58,237,0.12)',
      sub: bestProduct ? formatCurrency(bestProduct.totalProfit) : 'No data yet',
    },
    {
      label: 'Products Tracked',
      value: String(products.length),
      icon: <Package size={20} />,
      color: '#06b6d4',
      bgColor: 'rgba(6,182,212,0.1)',
      sub: 'In your portfolio',
    },
  ];

  return (
    <div className="page-enter" style={{ padding: 32 }}>
      {/* ── Shopify Integration (Phase 8) ───────────────────────────── */}
      <ConnectStore
        connectedStore={shopifyConn}
        onConnect={handleShopifyConnect}
        onDisconnect={handleShopifyDisconnect}
      />

      {/* ── CSV Import Panel ─────────────────────────────────────────── */}
      <ImportData
        onImport={handleImport}
        onClear={handleClear}
        hasImportedData={importedCalcs.length > 0}
      />

      {isDemoMode && (
        <div style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid var(--accent)', color: 'var(--text-primary)', padding: '12px 16px', borderRadius: 8, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Info size={18} color="var(--accent)" />
          <p style={{ fontSize: 14 }}>
            <strong>Demo Mode Active:</strong> You're viewing sample data. Add your first product or calculation to instantly replace this with your real dashboard.
          </p>
        </div>
      )}

      {/* ── Phase X: Today's Summary ────────────────────────────────────────── */}
      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)' }}>Today's Summary</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 32 }}>
        <div className="glass-card" style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: 'var(--text-muted)' }}>
            <DollarSign size={16} /> Profit Today
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: dailyMetrics.profitToday >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {formatCurrency(dailyMetrics.profitToday)}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: 'var(--text-muted)' }}>
            <BarChart2 size={16} /> Calculations Today
          </div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>
            {dailyMetrics.countToday}
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px 28px', background: 'linear-gradient(135deg, rgba(124,58,237,0.1) 0%, rgba(10,10,15,0) 100%)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, color: '#d8b4fe' }}>
            <Award size={16} /> Best Product Today
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
            {dailyMetrics.bestProductToday ?? <span style={{ opacity: 0.5 }}>None yet</span>}
          </div>
        </div>
      </div>

      {/* ── Phase X: Smart AI Insights Engine ───────────────────────────────── */}
      <h2 id="smart-insights" style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, scrollMarginTop: 80 }}>
        <Zap size={18} color="var(--accent)" /> Business Intelligence
      </h2>

      {insights.length === 0 ? (
        <div style={{ padding: '32px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: 12, border: '1px dashed var(--border)', marginBottom: 32 }}>
          <Info size={24} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Start adding products and calculation history to unlock automated intelligent insights.</p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
            marginBottom: 32,
          }}
        >
          {insights.map((insight, i) => {
            const { color, bg, Icon } = SEVERITY_CONFIG[insight.severity];
            return (
              <div
                key={insight.id}
                className="insight-card"
                style={{
                  padding: '16px 20px',
                  borderRadius: 12,
                  background: bg,
                  border: `1px solid ${color}40`,
                  borderLeft: `4px solid ${color}`,
                  display: 'flex',
                  gap: 14,
                  alignItems: 'flex-start',
                  animation: `fadeInUp 0.4s ease-out forwards`,
                  animationDelay: `${i * 0.1}s`,
                  opacity: 0,
                  transform: 'translateY(10px)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}
              >
                <Icon size={20} color={color} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color, marginBottom: 4 }}>
                    {insight.title}
                  </p>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {insight.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Phase 5: Metric cards ───────────────────────────────────────── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 20,
          marginBottom: 28,
        }}
      >
        {metrics.map((m) => (
          <div key={m.label} className="metric-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
                {m.label}
              </span>
              <div
                style={{
                  width: 38, height: 38, borderRadius: 10,
                  backgroundColor: m.bgColor, color: m.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {m.icon}
              </div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: m.color, marginBottom: 6 }}>
              {m.value}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{m.sub}</div>
          </div>
        ))}
      </div>

      {/* ── Smart Opportunities ──────────────────────────────────────── */}
      {productList.length > 0 && (
        <OpportunitiesSection opportunities={opportunities} />
      )}

      {/* ── Recommended Actions (Phase 2) ────────────────────────────── */}
      {calculations.length > 0 && (
        <DailyActionsSection actions={dailyActions} />
      )}

      {/* ── Phase 6: Profit Trend (line chart) ─────────────────────────── */}
      <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <TrendingUp size={18} color="var(--accent-light)" />
          <h2 style={{ fontSize: 16, fontWeight: 700 }}>Profit Trend</h2>
        </div>

        {trendData.length > 0 ? (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={trendData}>
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="rgba(124,58,237,0.12)"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11, fontFamily: 'Inter, sans-serif' }}
                axisLine={{ stroke: 'rgba(124,58,237,0.15)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11, fontFamily: 'Inter, sans-serif' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
                width={55}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ stroke: 'rgba(168,85,247,0.3)', strokeWidth: 1.5 }}
              />
              <Line
                type="monotone"
                dataKey="profit"
                stroke="#a855f7"
                strokeWidth={2.5}
                dot={{ fill: '#7c3aed', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: '#a855f7', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: 'var(--text-muted)' }}>
            <TrendingUp size={36} style={{ opacity: 0.3 }} />
            <p style={{ fontSize: 14 }}>No calculations saved yet. Start by running the Profit Calculator.</p>
          </div>
        )}
      </div>

      {/* ── Phase 6: Product Comparison + Category Distribution ─────────── */}
      {(barData.length > 0 || categoryData.length > 0) && (
        <div
          className="charts-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: barData.length > 0 && categoryData.length > 0
              ? '1fr 380px'
              : '1fr',
            gap: 24,
            marginBottom: 24,
            alignItems: 'start',
          }}
        >
          {/* Product Comparison Bar Chart */}
          {barData.length > 0 && (
            <div className="glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <BarChart2 size={18} color="var(--accent-light)" />
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Product Comparison</h2>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>total profit per product</span>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData} barSize={32} stackOffset="sign" style={{ background: 'transparent' }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11, fontFamily: 'Inter, sans-serif' }}
                    axisLine={{ stroke: 'rgba(124,58,237,0.15)' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11, fontFamily: 'Inter, sans-serif' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${v}`}
                    width={55}
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: 'rgba(124,58,237,0.06)' }}
                  />
                  <ReferenceLine
                    y={0}
                    stroke="rgba(168,85,247,0.4)"
                    strokeWidth={2}
                    strokeDasharray="0"
                  />
                  <Bar
                    dataKey="posProfit"
                    stackId="profit"
                    isAnimationActive={true}
                    animationDuration={1500}
                    fill="var(--accent)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={48}
                  />
                  <Bar
                    dataKey="negProfit"
                    stackId="profit"
                    isAnimationActive={true}
                    animationDuration={1500}
                    fill="var(--danger)"
                    radius={[0, 0, 4, 4]}
                    maxBarSize={48}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Category Distribution Pie Chart */}
          {categoryData.length > 0 && (
            <div className="glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <Package size={18} color="var(--accent-light)" />
                <h2 style={{ fontSize: 16, fontWeight: 700 }}>Categories</h2>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={68}
                    outerRadius={108}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((_entry, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} fillOpacity={0.9} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-hover)', borderRadius: 10, color: 'var(--text-primary)', fontSize: 13 }}
                    formatter={(value, name) => [`${value} product${Number(value) !== 1 ? 's' : ''}`, String(name)]}
                  />
                </PieChart>
              </ResponsiveContainer>

              {/* Custom legend – lives outside SVG so cy="50%" works perfectly */}
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 16px', marginTop: 12 }}>
                {categoryData.map((entry, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: PIE_COLORS[idx % PIE_COLORS.length], flexShrink: 0, display: 'inline-block' }} />
                    <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{entry.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Recent Calculations table ────────────────────────────────────── */}
      {calculations.length > 0 && (
        <div className="glass-card" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <BarChart2 size={18} color="var(--accent-light)" />
            <h2 style={{ fontSize: 16, fontWeight: 700 }}>Recent Calculations</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  {['Product', 'Selling Price', 'Cost + Fees', 'Profit', 'Margin', 'Date'].map((h) => (
                    <th
                      key={h}
                      style={{ textAlign: 'left', padding: '8px 12px', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.8px', borderBottom: '1px solid var(--border)' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {calculations.slice(0, 8).map((c) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(124,58,237,0.06)' }}>
                    <td style={{ padding: '12px 12px', color: 'var(--text-primary)', fontWeight: 500 }}>
                      {(c.products as { id: string; name: string } | null)?.name ?? '—'}
                    </td>
                    <td style={{ padding: '12px 12px', color: 'var(--text-secondary)' }}>
                      {formatCurrency(c.selling_price)}
                    </td>
                    <td style={{ padding: '12px 12px', color: 'var(--text-secondary)' }}>
                      {formatCurrency(c.cost_price + c.fees + c.ad_cost)}
                    </td>
                    <td style={{ padding: '12px 12px' }}>
                      <span style={{ color: c.profit >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                        {c.profit >= 0
                          ? <TrendingUp size={12} style={{ display: 'inline', marginRight: 4 }} />
                          : <TrendingDown size={12} style={{ display: 'inline', marginRight: 4 }} />}
                        {formatCurrency(c.profit)}
                      </span>
                    </td>
                    <td style={{ padding: '12px 12px' }}>
                      <span className={c.margin >= 0 ? 'badge badge-success' : 'badge badge-danger'}>
                        {c.margin.toFixed(1)}%
                      </span>
                    </td>
                    <td style={{ padding: '12px 12px', color: 'var(--text-muted)' }}>
                      {new Date(c.created_at).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Empty state ──────────────────────────────────────────────────── */}
      {calculations.length === 0 && products.length === 0 && (
        <div className="glass-card" style={{ padding: 48, textAlign: 'center', border: '1px dashed var(--border)' }}>
          <TrendingUp size={48} style={{ color: 'var(--accent)', marginBottom: 16, opacity: 0.6 }} />
          <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>Welcome to Sellytics</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
            Let&apos;s get you set up. Follow these three steps to start seeing intelligent insights about your business.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 400, margin: '0 auto', textAlign: 'left' }}>
            {[
              { step: '1', label: 'Import your sales data', desc: 'Upload a CSV export from your store', href: '#import-section', icon: '📦' },
              { step: '2', label: 'Review Today\'s Priorities', desc: 'See what actions will improve profit', href: '/dashboard', icon: '🎯' },
              { step: '3', label: 'Optimize your margins', desc: 'Use the calculator to find hidden profit', href: '/calculator', icon: '💰' },
            ].map((s) => (
              <a
                key={s.step}
                href={s.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '16px 20px',
                  borderRadius: 12,
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: 'rgba(124,58,237,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 20,
                    flexShrink: 0,
                  }}
                >
                  {s.icon}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>
                    Step {s.step}: {s.label}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.desc}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
