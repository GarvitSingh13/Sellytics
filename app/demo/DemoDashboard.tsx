'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  TrendingUp, LayoutDashboard, Package, Calculator, History,
  Zap, ArrowRight, Lock, Save, X, AlertTriangle, Lightbulb, CheckCircle2, AlertCircle, Info
} from 'lucide-react';
import toast from 'react-hot-toast';
import OnboardingAssistant from '@/components/OnboardingAssistant';
import {
  LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine,
} from 'recharts';
import { generateInsights } from '@/lib/insights';
import {
  computeTotalProfit,
  computeAvgMargin,
  computeProductPerformance,
  computeProfitTrend,
  computeCategoryDistribution,
  computeDailyRetentionMetrics,
} from '@/lib/analytics';
import { computeProductIntelligence } from '@/lib/intelligence';
import type { ProductIntelligence, IntelligenceType } from '@/lib/intelligence';
import { generateOpportunities } from '@/lib/opportunities';
import OpportunitiesSection from '@/components/OpportunitiesSection';
import type { Calculation, Product } from '@/types';
import type { InsightSeverity } from '@/lib/insights';

// ─── Mock Dataset ─────────────────────────────────────────────────────────────

const DEMO_PRODUCTS: Product[] = [
  { id: '1', user_id: 'demo', name: 'Indoor Plants', category: 'Home & Garden', created_at: new Date().toISOString() },
  { id: '2', user_id: 'demo', name: 'Wireless Earbuds', category: 'Electronics', created_at: new Date().toISOString() },
  { id: '3', user_id: 'demo', name: 'Organic Face Serum', category: 'Beauty & Personal Care', created_at: new Date().toISOString() },
];

const DEMO_CALCULATIONS: Calculation[] = Array.from({ length: 14 }).map((_, i) => {
  const isLoss = i === 4 || i === 9;
  const pId = String((i % 3) + 1);
  const pName = pId === '1' ? 'Indoor Plants' : pId === '2' ? 'Wireless Earbuds' : 'Organic Face Serum';

  // Deterministic pseudo-random generation to fix SSR hydration mismatch
  const pseudoRand = ((i * 17) + 23) % 100 / 100;
  const sp = isLoss ? 1200 : 3500 + pseudoRand * 500;

  const cp = 1500, fees = 200, ad_cost = 300;
  const profit = isLoss ? -800 : sp - cp - fees - ad_cost;
  const margin = (profit / sp) * 100;
  return {
    id: `calc-${i}`,
    user_id: 'demo',
    product_id: pId,
    cost_price: cp,
    selling_price: parseFloat(sp.toFixed(2)),
    fees,
    ad_cost,
    profit: parseFloat(profit.toFixed(2)),
    margin: parseFloat(margin.toFixed(2)),
    // Fixed deterministic date anchor to completely prevent SSR mismatches
    created_at: new Date(new Date('2026-04-17T00:00:00Z').getTime() - (14 - i) * 86400000).toISOString(),
    products: { id: pId, name: pName },
  };
});

// ─── Helpers ────────────────────────────────────────────────────────────────

const fCur = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`;

function parseNum(val: string): number {
  const n = parseFloat(val);
  return isNaN(n) ? 0 : n;
}

const SEVERITY_CONFIG: Record<InsightSeverity, { color: string; bg: string; Icon: React.ElementType }> = {
  success: { color: 'var(--success)', bg: 'rgba(16,185,129,0.08)', Icon: CheckCircle2 },
  warning: { color: 'var(--warning)', bg: 'rgba(245,158,11,0.08)', Icon: AlertTriangle },
  danger: { color: 'var(--danger)', bg: 'rgba(239,68,68,0.08)', Icon: AlertCircle },
  info: { color: '#a855f7', bg: 'rgba(168,85,247,0.08)', Icon: Lightbulb },
};

const INTEL_CONFIG: Record<IntelligenceType, { color: string; bg: string; Icon: React.ElementType }> = {
  scale: { color: 'var(--success)', bg: 'rgba(16,185,129,0.1)', Icon: TrendingUp },
  optimize: { color: '#a855f7', bg: 'rgba(168,85,247,0.1)', Icon: Zap },
  stop: { color: 'var(--danger)', bg: 'rgba(239,68,68,0.1)', Icon: AlertCircle },
  explore: { color: '#0ea5e9', bg: 'rgba(14,165,233,0.1)', Icon: Lightbulb },
};

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'rgba(10,10,15,0.97)', border: '1px solid rgba(124,58,237,0.35)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#f1f0ff' }}>
      {label && <p style={{ color: 'rgba(161,161,170,0.8)', marginBottom: 4, fontSize: 11 }}>{label}</p>}
      <p style={{ color: '#a855f7', fontWeight: 800, fontSize: 15 }}>{fCur(payload[0]?.value)}</p>
    </div>
  );
}

function InputField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</label>
      <input
        type="number"
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', outline: 'none', width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' }}
        onFocus={e => e.target.style.borderColor = '#7c3aed'}
        onBlur={e => e.target.style.borderColor = 'var(--border)'}
      />
    </div>
  );
}

// ─── Demo Sidebar ─────────────────────────────────────────────────────────────

function DemoSidebar() {
  const LOCKED = ['Products', 'Calculator', 'History'];

  function handleLocked(name: string) {
    toast(`${name} is available after signup`, { icon: '🔒' });
  }

  return (
    <aside style={{ width: 240, minHeight: '100vh', backgroundColor: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', position: 'fixed', left: 0, top: 0, zIndex: 30, padding: '0 0 24px' }}>
      {/* Logo */}
      <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid var(--border)' }}>
        <Link
          href="/"
          className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition"
          style={{ textDecoration: 'none', color: 'inherit' }}
        >
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #7c3aed, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <TrendingUp size={18} color="white" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.5px' }}>Sellytics</span>
        </Link>
      </div>

      {/* Demo Badge */}
      <div style={{ margin: '12px', padding: '8px 12px', borderRadius: 8, background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <Zap size={13} color="#a855f7" />
        <span style={{ fontSize: 11, fontWeight: 700, color: '#a855f7', letterSpacing: 1, textTransform: 'uppercase' }}>Demo Mode</span>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '8px 12px' }}>
        {/* Dashboard — active */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, marginBottom: 4, fontSize: 14, fontWeight: 600, color: 'var(--accent-light)', backgroundColor: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)' }}>
          <LayoutDashboard size={17} />
          Dashboard
        </div>

        {/* Locked items */}
        {[
          { label: 'Products', Icon: Package },
          { label: 'Calculator', Icon: Calculator },
          { label: 'History', Icon: History },
        ].map(({ label, Icon }) => (
          <div
            key={label}
            role="button"
            onClick={() => handleLocked(label)}
            style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, marginBottom: 4, fontSize: 14, fontWeight: 400, color: 'var(--text-muted)', cursor: 'pointer', opacity: 0.5 }}
          >
            <Icon size={17} />
            {label}
            <Lock size={12} style={{ marginLeft: 'auto', opacity: 0.6 }} />
          </div>
        ))}
      </nav>

      {/* Signup CTA */}
      <div style={{ padding: '0 12px' }}>
        <Link href="/auth/signup">
          <button style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px 14px', borderRadius: 10, width: '100%', fontSize: 14, fontWeight: 700, color: 'white', background: 'linear-gradient(135deg, #7c3aed, #a855f7)', border: 'none', cursor: 'pointer' }}>
            <Zap size={15} />
            Create Free Account
          </button>
        </Link>
      </div>
    </aside>
  );
}

// ─── Main Demo Dashboard ─────────────────────────────────────────────────────

export default function DemoDashboard() {
  // Calculator state
  const [sp, setSp] = useState('2000');
  const [cp, setCp] = useState('500');
  const [fees, setFees] = useState('150');
  const [ads, setAds] = useState('100');
  const [showModal, setShowModal] = useState(false);

  // Pre-computed analytics from mock data
  const totalProfit = computeTotalProfit(DEMO_CALCULATIONS);
  const avgMargin = computeAvgMargin(DEMO_CALCULATIONS);
  const productList = computeProductPerformance(DEMO_CALCULATIONS);
  const trendData = computeProfitTrend(DEMO_CALCULATIONS);
  const { profitToday, countToday, bestProductToday } = useMemo(() => computeDailyRetentionMetrics(DEMO_CALCULATIONS), []);
  const intelData = useMemo(() => computeProductIntelligence(DEMO_CALCULATIONS), []);
  const insights = generateInsights(DEMO_CALCULATIONS);
  const sortedProducts = [...productList].sort(
    (a, b) => (b.opportunityScore ?? 0) - (a.opportunityScore ?? 0)
  );
  const opportunities = generateOpportunities(sortedProducts);
  const barData = productList.slice(0, 4).map(p => ({ name: p.name.length > 14 ? p.name.slice(0, 13) + '…' : p.name, profit: parseFloat(p.totalProfit.toFixed(2)), fullName: p.name }));

  // Live Calculator
  const calcResult = useMemo(() => {
    const s = parseNum(sp), c = parseNum(cp), f = parseNum(fees), a = parseNum(ads);
    if (s === 0) return null;
    const profit = s - c - f - a;
    return { profit, margin: (profit / s) * 100 };
  }, [sp, cp, fees, ads]);

  const liveInsights = useMemo(() => {
    if (!calcResult) return [];
    const mock: any = { id: 'live', user_id: 'demo', product_id: 'p1', selling_price: parseNum(sp), cost_price: parseNum(cp), fees: parseNum(fees), ad_cost: parseNum(ads), profit: calcResult.profit, margin: calcResult.margin, created_at: new Date().toISOString(), products: { name: 'Indoor Plants' } };
    return generateInsights([mock]);
  }, [calcResult, sp, cp, fees, ads]);

  const profitColor = calcResult
    ? calcResult.profit > 0 ? 'var(--success)' : calcResult.profit === 0 ? 'var(--warning)' : 'var(--danger)'
    : 'var(--text-secondary)';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <DemoSidebar />

      <main style={{ flex: 1, marginLeft: 240, minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>

        {/* Demo Topbar */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', height: 64, borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 20, backgroundColor: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(12px)' }}>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 700 }}>Dashboard</h1>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Your selling performance at a glance</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ padding: '6px 12px', borderRadius: 20, background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.25)', fontSize: 12, fontWeight: 700, color: '#a855f7' }}>
              Demo Mode
            </div>
            <Link href="/auth/signup">
              <button className="btn-primary" style={{ padding: '8px 20px', fontSize: 14 }}>
                Create Free Account <ArrowRight size={14} />
              </button>
            </Link>
          </div>
        </header>

        <div className="page-enter" style={{ padding: 32 }}>

          {/* Demo Banner */}
          <div style={{ background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.2)', borderRadius: 10, padding: '12px 18px', marginBottom: 28, display: 'flex', alignItems: 'center', gap: 12 }}>
            <Info size={16} color="var(--accent)" />
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Demo Mode Active</strong> — You're exploring sample data. <Link href="/auth/signup" style={{ color: '#a855f7', textDecoration: 'underline' }}>Create a free account</Link> to track your real products.
            </p>
          </div>

          {/* Today's Summary */}
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Today's Summary</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 }}>
            <div className="glass-card" style={{ padding: '22px 24px' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Profit Today</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: profitToday >= 0 ? 'var(--success)' : 'var(--danger)' }}>{fCur(profitToday)}</div>
            </div>
            <div className="glass-card" style={{ padding: '22px 24px' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>Calculations Today</div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>{countToday}</div>
            </div>
            <div className="glass-card" style={{ padding: '22px 24px', background: 'linear-gradient(135deg, rgba(124,58,237,0.1), transparent)', border: '1px solid rgba(124,58,237,0.2)' }}>
              <div style={{ fontSize: 12, color: '#d8b4fe', marginBottom: 8 }}>Best Product Today</div>
              <div style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.2 }}>{bestProductToday ?? 'Indoor Plants'}</div>
            </div>
          </div>

          {/* Smart Insights */}
          <h2 id="smart-insights" style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={16} color="var(--accent)" /> Smart AI Insights
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 32 }}>
            {insights.map((insight, i) => {
              const { color, bg, Icon } = SEVERITY_CONFIG[insight.severity];
              return (
                <div key={insight.id} style={{ padding: '16px 18px', borderRadius: 12, background: bg, border: `1px solid ${color}40`, borderLeft: `4px solid ${color}`, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <Icon size={18} color={color} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color, marginBottom: 4 }}>{insight.title}</p>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{insight.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Charts Row */}
          <div id="profit-trend" style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, marginBottom: 28 }}>
            {/* Profit Trend */}
            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <TrendingUp size={16} color="var(--accent-light)" />
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>Profit Trend (Last 14 Days)</h3>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="4 4" stroke="rgba(124,58,237,0.12)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11 }} axisLine={{ stroke: 'rgba(124,58,237,0.15)' }} tickLine={false} />
                  <YAxis tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} width={55} />
                  <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(168,85,247,0.3)', strokeWidth: 1.5 }} />
                  <Line type="monotone" dataKey="profit" stroke="#a855f7" strokeWidth={2.5} dot={{ fill: '#7c3aed', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#a855f7', strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Product Comparison */}
            <div className="glass-card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>Product Comparison</h3>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} barSize={28}>
                  <XAxis dataKey="name" tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11 }} axisLine={{ stroke: 'rgba(124,58,237,0.15)' }} tickLine={false} />
                  <YAxis tick={{ fill: 'rgba(161,161,170,0.7)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} width={55} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(124,58,237,0.06)' }} />
                  <ReferenceLine
                    y={0}
                    stroke="rgba(168,85,247,0.4)"
                    strokeWidth={2}
                    strokeDasharray="0"
                  />
                  <Bar
                    dataKey="profit"
                    isAnimationActive={true}
                    animationDuration={1200}
                    animationBegin={200}
                  >
                    {barData.map((e, idx) => (
                      <Cell
                        key={idx}
                        fill={e.profit >= 0 ? 'var(--accent)' : 'var(--danger)'}
                        fillOpacity={0.88}
                        radius={e.profit >= 0 ? [4, 4, 0, 0] : [0, 0, 4, 4]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Mid Conversion CTA */}
          <div style={{ marginBottom: 32, padding: '18px 24px', borderRadius: 12, background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(124,58,237,0.05))', border: '1px solid rgba(168,85,247,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }}>
            <p style={{ fontSize: 15, fontWeight: 600 }}>
              🔓 <span style={{ color: 'var(--text-secondary)' }}>Unlock full analytics for all your real products</span>
            </p>
            <Link href="/auth/signup">
              <button className="btn-primary" style={{ padding: '10px 24px', fontSize: 14, whiteSpace: 'nowrap' }}>
                Get Started Free <ArrowRight size={14} />
              </button>
            </Link>
          </div>

          {/* Product Intelligence Section */}
          <h2 id="smart-insights" style={{ fontSize: 13, fontWeight: 700, marginBottom: 16, color: '#a855f7', textTransform: 'uppercase', letterSpacing: 1.5, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Zap size={14} /> Product Intelligence Module
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: 20, marginBottom: 40 }}>
            {intelData.slice(0, 3).map(intel => (
              <div key={intel.productId} className="glass-card" style={{ padding: 24, position: 'relative', overflow: 'hidden' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{intel.productName}</div>
                    <span className="badge" style={{
                      background: intel.label === 'High Potential' ? 'rgba(16,185,129,0.15)' : intel.label === 'Opportunity' ? 'rgba(14,165,233,0.15)' : 'rgba(255,255,255,0.05)',
                      color: intel.label === 'High Potential' ? 'var(--success)' : intel.label === 'Opportunity' ? '#0ea5e9' : 'var(--text-secondary)',
                      fontSize: 10, fontWeight: 800, textTransform: 'uppercase'
                    }}>
                      {intel.label}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1 }}>{intel.score}</div>
                    <div style={{ fontSize: 10, fontWeight: 700, opacity: 0.6, marginTop: 4 }}>INTEL SCORE</div>
                  </div>
                </div>

                {/* Score Breakdown Bars */}
                <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
                  {[
                    { label: 'M', val: intel.breakdown.margin, color: '#7c3aed' },
                    { label: 'P', val: intel.breakdown.profit, color: '#a855f7' },
                    { label: 'T', val: intel.breakdown.trend, color: '#c084fc' },
                    { label: 'A', val: intel.breakdown.activity, color: '#e9d5ff' }
                  ].map(f => (
                    <div key={f.label} style={{ flex: 1 }}>
                      <div style={{ height: 4, background: 'rgba(255,255,255,0.05)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${f.val}%`, background: f.color }} />
                      </div>
                      <div style={{ fontSize: 9, fontWeight: 700, marginTop: 4, textAlign: 'center', opacity: 0.5 }}>{f.label}</div>
                    </div>
                  ))}
                </div>

                {/* Recommendation Box */}
                <div style={{
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: INTEL_CONFIG[intel.recommendation.type].bg,
                  border: `1px solid ${INTEL_CONFIG[intel.recommendation.type].color}20`,
                  marginBottom: 16
                }}>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {(() => {
                      const Icon = INTEL_CONFIG[intel.recommendation.type].Icon;
                      return <Icon size={14} color={INTEL_CONFIG[intel.recommendation.type].color} style={{ flexShrink: 0, marginTop: 2 }} />;
                    })()}
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: INTEL_CONFIG[intel.recommendation.type].color, marginBottom: 3 }}>
                        {intel.recommendation.type.toUpperCase()}: {intel.recommendation.impact.toUpperCase()} IMPACT
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{intel.recommendation.message}</div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>
                      Confidence: <span style={{ color: 'var(--text-primary)' }}>{intel.confidence}%</span>
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600 }}>
                      Opp. Score: <span style={{ color: '#a855f7', fontWeight: 700 }}>
                        {intelData.find(d => d.productId === intel.productId) ? intel.score : '—'}
                      </span>
                    </div>
                  </div>
                  <div style={{
                    fontSize: 12, fontWeight: 800,
                    color: intel.status === 'up' ? 'var(--success)' : intel.status === 'down' ? 'var(--danger)' : 'var(--text-muted)'
                  }}>
                    {intel.status === 'up' ? '▲' : intel.status === 'down' ? '▼' : '•'} {Math.abs(intel.scoreChange)}%
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Smart Opportunities */}
          <OpportunitiesSection opportunities={opportunities} />

          {/* Mock Products Table */}
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Your Products</h2>
          <div className="glass-card" style={{ padding: 24, marginBottom: 32 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  {['Product Name', 'Category', 'Total Profit'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: 'var(--text-muted)', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.8px', borderBottom: '1px solid var(--border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DEMO_PRODUCTS.map(p => {
                  const perf = productList.find(pl => pl.name === p.name);
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid rgba(124,58,237,0.06)' }}>
                      <td style={{ padding: '12px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>{p.name}</td>
                      <td style={{ padding: '12px 12px' }}><span className="badge badge-accent">{p.category}</span></td>
                      <td style={{ padding: '12px 12px', color: (perf?.totalProfit ?? 0) >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>{fCur(perf?.totalProfit ?? 0)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Live Calculator */}
          <h2 id="calculator" style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1 }}>Try the Profit Calculator</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 24, marginBottom: 64 }}>
            <div className="glass-card" style={{ padding: 28 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 24 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(124,58,237,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Calculator size={18} color="var(--accent-light)" />
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>Profit Calculator</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Editing: <strong style={{ color: '#a855f7' }}>Indoor Plants</strong></div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <InputField label="Selling Price (₹)" value={sp} onChange={setSp} />
                <InputField label="Cost Price (₹)" value={cp} onChange={setCp} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <InputField label="Platform Fees" value={fees} onChange={setFees} />
                  <InputField label="Ad Spend" value={ads} onChange={setAds} />
                </div>
                {calcResult && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 4 }}>
                    <div style={{ padding: '14px 18px', borderRadius: 10, background: calcResult.profit >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', border: `1px solid ${calcResult.profit >= 0 ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}` }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Net Profit</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: profitColor }}>{fCur(calcResult.profit)}</div>
                    </div>
                    <div style={{ padding: '14px 18px', borderRadius: 10, background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Net Margin</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: profitColor }}>{calcResult.margin.toFixed(1)}%</div>
                    </div>
                  </div>
                )}
                <button className="btn-primary" style={{ width: '100%', padding: 13, justifyContent: 'center', display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }} onClick={() => setShowModal(true)}>
                  <Save size={16} /> Save & Track Calculation
                </button>
              </div>
            </div>

            {/* Live Insights */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#a855f7', boxShadow: '0 0 10px #a855f7', display: 'inline-block' }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: 0.5 }}>Live AI Insights Engine</span>
              </div>
              {liveInsights.length === 0 ? (
                <div className="glass-card" style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  Adjust values above to generate live insights...
                </div>
              ) : (
                liveInsights.map((insight, idx) => {
                  const { color, bg, Icon } = SEVERITY_CONFIG[insight.severity];
                  return (
                    <div key={insight.id} style={{ padding: '16px 18px', borderRadius: 13, background: bg, border: `1px solid ${color}40`, borderLeft: `4px solid ${color}`, display: 'flex', gap: 14 }}>
                      <Icon size={17} color={color} style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color, marginBottom: 4 }}>{insight.title}</div>
                        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{insight.description}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Bottom CTA */}
          <div id="cta-section" style={{ textAlign: 'center', padding: '52px 48px', borderRadius: 24, background: 'linear-gradient(145deg, rgba(124,58,237,0.1), rgba(10,10,15,0.8))', border: '1px solid rgba(124,58,237,0.2)' }}>
            <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 12 }}>Start tracking your real business today.</h2>
            <p style={{ fontSize: 15, color: 'var(--text-secondary)', marginBottom: 28, maxWidth: 480, margin: '0 auto 28px' }}>
              Sign up free and get instant access to your own profit dashboard, AI insights, and product tracker.
            </p>
            <Link href="/auth/signup">
              <button className="btn-primary" style={{ padding: '14px 40px', fontSize: 16 }}>
                Create Free Account <ArrowRight size={16} />
              </button>
            </Link>
          </div>

        </div>
      </main>

      {/* Save Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(5,5,10,0.85)', backdropFilter: 'blur(10px)' }}>
          <div className="glass-card page-enter" style={{ width: 420, padding: 36, position: 'relative' }}>
            <button onClick={() => setShowModal(false)} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={20} />
            </button>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Save size={24} color="#a855f7" />
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>Save your calculation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 28 }}>
              Create a free Sellytics account to save this calculation, access your profit history, and unlock your full AI-powered business dashboard.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Link href="/auth/signup" style={{ display: 'block' }}>
                <button className="btn-primary" style={{ width: '100%', padding: '13px', justifyContent: 'center' }}>
                  Create Free Account
                </button>
              </Link>
              <button className="btn-secondary" style={{ width: '100%', padding: '13px', justifyContent: 'center' }} onClick={() => setShowModal(false)}>
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Onboarding Assistant */}
      <OnboardingAssistant />
    </div>
  );
}

