'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Calculator,
  TrendingDown,
  TrendingUp,
  Save,
  DollarSign,
  Tag,
  Megaphone,
  Percent,
  X,
  AlertTriangle,
  Lightbulb,
  BarChart2,
  CheckCircle2,
} from 'lucide-react';
import { generateInsights } from '@/lib/insights';

function parseNum(val: string) {
  const n = parseFloat(val);
  return isNaN(n) ? 0 : n;
}

const severityConfig = {
  danger: { color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', Icon: AlertTriangle },
  warning: { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)', Icon: AlertTriangle },
  info: { color: '#a855f7', bg: 'rgba(168,85,247,0.08)', border: 'rgba(168,85,247,0.2)', Icon: Lightbulb },
  success: { color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)', Icon: CheckCircle2 },
};

function InputField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</label>
      <input
        type="number"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '12px 16px',
          fontSize: 15,
          fontWeight: 600,
          color: 'var(--text-primary)',
          outline: 'none',
          width: '100%',
          boxSizing: 'border-box',
          fontFamily: 'inherit',
          transition: 'border-color 0.2s',
        }}
        onFocus={(e) => (e.target.style.borderColor = '#7c3aed')}
        onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
      />
    </div>
  );
}

export default function DemoClient() {
  const [sellingPrice, setSellingPrice] = useState('2000');
  const [costPrice, setCostPrice] = useState('500');
  const [fees, setFees] = useState('150');
  const [adCost, setAdCost] = useState('100');
  const [showSaveModal, setShowSaveModal] = useState(false);

  // Core Math
  const result = useMemo(() => {
    const sp = parseNum(sellingPrice);
    const cp = parseNum(costPrice);
    const f = parseNum(fees);
    const ac = parseNum(adCost);
    if (sp === 0) return null;
    const profit = sp - cp - f - ac;
    const margin = (profit / sp) * 100;
    return { profit, margin, sp, cp, f, ac };
  }, [sellingPrice, costPrice, fees, adCost]);

  // Live Insights Engine (purely local — no DB calls)
  const insights = useMemo(() => {
    if (!result) return [];
    const mockCalc: any = {
      id: 'demo-1',
      user_id: 'demo',
      product_id: 'demo-plant',
      selling_price: result.sp,
      cost_price: result.cp,
      fees: result.f,
      ad_cost: result.ac,
      profit: result.profit,
      margin: result.margin,
      created_at: new Date().toISOString(),
      products: { name: 'Indoor Plants' },
    };
    return generateInsights([mockCalc]);
  }, [result]);

  const profitColor = result
    ? result.profit > 0 ? 'var(--success)' : result.profit === 0 ? 'var(--warning)' : 'var(--danger)'
    : 'var(--text-secondary)';

  return (
    <div style={{ padding: '0 32px 100px', maxWidth: 1060, margin: '0 auto' }}>

      {/* Summary Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
        <div className="glass-card" style={{ padding: '24px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 8 }}>Net Profit</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: profitColor, letterSpacing: '-1px' }}>
              {result ? `₹${result.profit.toLocaleString('en-IN')}` : '—'}
            </div>
          </div>
          {result && (result.profit >= 0
            ? <TrendingUp size={36} color="var(--success)" style={{ opacity: 0.25 }} />
            : <TrendingDown size={36} color="var(--danger)" style={{ opacity: 0.25 }} />)}
        </div>

        <div className="glass-card" style={{ padding: '24px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 8 }}>Net Margin</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: profitColor, letterSpacing: '-1px' }}>
              {result ? `${result.margin.toFixed(1)}%` : '—'}
            </div>
          </div>
          <BarChart2 size={36} color={profitColor} style={{ opacity: 0.25 }} />
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 28, alignItems: 'start' }}>

        {/* Calculator Input */}
        <div className="glass-card" style={{ padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Calculator size={20} color="var(--accent-light)" />
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)' }}>Calculator Data</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                Editing: <strong style={{ color: '#a855f7' }}>Indoor Plants</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <InputField label="Selling Price (₹)" value={sellingPrice} onChange={setSellingPrice} placeholder="e.g. 2000" />
            <InputField label="Cost Price (₹)" value={costPrice} onChange={setCostPrice} placeholder="e.g. 500" />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <InputField label="Platform Fees & Shipping" value={fees} onChange={setFees} placeholder="e.g. 150" />
              <InputField label="Ad Spend / CAC" value={adCost} onChange={setAdCost} placeholder="e.g. 100" />
            </div>

            <button
              className="btn-primary"
              style={{ width: '100%', padding: '14px', fontSize: 15, justifyContent: 'center', marginTop: 4, display: 'flex', alignItems: 'center', gap: 8 }}
              onClick={() => setShowSaveModal(true)}
            >
              <Save size={17} /> Save & Track This Product
            </button>
          </div>
        </div>

        {/* Live Insights Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#a855f7', boxShadow: '0 0 10px #a855f7', display: 'inline-block' }} />
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: 0.5 }}>Live AI Insights Engine</span>
          </div>

          {insights.length === 0 ? (
            <div className="glass-card" style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              Insights will appear as you adjust values...
            </div>
          ) : (
            insights.map((insight, idx) => {
              const cfg = severityConfig[insight.severity] ?? severityConfig.info;
              const IconComp = cfg.Icon;
              return (
                <div
                  key={insight.id}
                  className="page-enter"
                  style={{
                    padding: 20,
                    borderRadius: 16,
                    backgroundColor: cfg.bg,
                    border: `1px solid ${cfg.border}`,
                    borderLeft: `4px solid ${cfg.color}`,
                    display: 'flex',
                    gap: 14,
                    animationDelay: `${idx * 0.1}s`,
                  }}
                >
                  <div style={{ flexShrink: 0, marginTop: 2 }}>
                    <IconComp size={18} color={cfg.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 5, lineHeight: 1.3 }}>
                      {insight.title}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                      {insight.description}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Bottom Conversion Hook */}
      <div style={{
        marginTop: 80,
        padding: '52px 48px',
        textAlign: 'center',
        borderRadius: 24,
        background: 'linear-gradient(145deg, rgba(124,58,237,0.1), rgba(10,10,15,0.8))',
        border: '1px solid rgba(124,58,237,0.2)',
      }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12 }}>You just analyzed your first product.</h2>
        <p style={{ fontSize: 15, color: 'var(--text-secondary)', marginBottom: 32, maxWidth: 520, margin: '0 auto 32px' }}>
          Now track all your products, analyze profit history, and get AI insights across your entire business.
        </p>
        <Link href="/auth/signup">
          <button className="btn-primary" style={{ padding: '14px 40px', fontSize: 16 }}>
            Create Free Account
          </button>
        </Link>
      </div>

      {/* Save Interceptor Modal */}
      {showSaveModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(5,5,10,0.85)', backdropFilter: 'blur(10px)' }}>
          <div className="glass-card page-enter" style={{ width: 420, padding: 36, position: 'relative' }}>
            <button
              onClick={() => setShowSaveModal(false)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4, lineHeight: 1 }}
            >
              <X size={20} />
            </button>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Save size={24} color="#a855f7" />
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 800, marginBottom: 10 }}>Save your calculation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 28 }}>
              Create a free Sellytics account to save this calculation, track product history, and unlock your AI-powered business dashboard.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Link href="/auth/signup" style={{ display: 'block' }}>
                <button className="btn-primary" style={{ width: '100%', padding: '13px', justifyContent: 'center' }}>
                  Create Free Account
                </button>
              </Link>
              <button
                className="btn-secondary"
                style={{ width: '100%', padding: '13px', justifyContent: 'center' }}
                onClick={() => setShowSaveModal(false)}
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
