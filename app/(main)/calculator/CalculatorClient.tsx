'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import type { Product } from '@/types';
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  Save,
  RefreshCw,
  Info,
  DollarSign,
  Tag,
  Megaphone,
  Percent,
  FlaskConical,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { logEvent } from '@/lib/tracking';
import { useLoading } from '@/context/LoadingContext';

interface Props {
  products: Pick<Product, 'id' | 'name'>[];
  defaultProductId?: string;
}

function parseNum(val: string) {
  const n = parseFloat(val);
  return isNaN(n) ? 0 : n;
}

export default function CalculatorClient({ products, defaultProductId = '' }: Props) {
  const [sellingPrice, setSellingPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [fees, setFees] = useState('');
  const [adCost, setAdCost] = useState('');
  const [productId, setProductId] = useState(defaultProductId);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  // ── Simulation mode state (Phase 3) ────────────────────────────────────────
  const [simMode, setSimMode] = useState(false);
  const [simPrice, setSimPrice] = useState('');
  const { showLoading, hideLoading } = useLoading();
  const router = useRouter();

  const result = useMemo(() => {
    const sp = parseNum(sellingPrice);
    const cp = parseNum(costPrice);
    const f = parseNum(fees);
    const ac = parseNum(adCost);

    if (sp === 0) return null;

    const profit = sp - cp - f - ac;
    const margin = (profit / sp) * 100;
    const roi = cp > 0 ? (profit / cp) * 100 : 0;
    const breakEven = cp + f + ac;

    return { profit, margin, roi, breakEven, sp, cp, f, ac };
  }, [sellingPrice, costPrice, fees, adCost]);

  // ── Simulation result — same formula, different selling price (Phase 3) ───
  const simResult = useMemo(() => {
    if (!simMode || !result) return null;
    const sp2 = parseNum(simPrice);
    if (sp2 === 0) return null;
    const { cp, f, ac } = result;
    const profit2 = sp2 - cp - f - ac;
    const margin2 = (profit2 / sp2) * 100;
    const deltaProfit = profit2 - result.profit;
    const deltaPct = result.profit !== 0
      ? ((deltaProfit / Math.abs(result.profit)) * 100)
      : 0;
    return { profit: profit2, margin: margin2, deltaProfit, deltaPct, sp: sp2 };
  }, [simMode, simPrice, result]);

  function handleReset() {
    setSellingPrice('');
    setCostPrice('');
    setFees('');
    setAdCost('');
    setProductId('');
    setSaved(false);
    setSimMode(false);
    setSimPrice('');
  }

  async function handleSave() {
    if (!result || parseNum(sellingPrice) === 0) {
      toast.error('Enter a selling price first');
      return;
    }

    logEvent('calculation_saved', {
      profit: result.profit,
      margin: result.margin,
      has_product: !!productId
    });

    setSaving(true);
    showLoading();

    const res = await fetch('/api/calculations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: productId || null,
        selling_price: parseNum(sellingPrice),
        cost_price: parseNum(costPrice),
        fees: parseNum(fees),
        ad_cost: parseNum(adCost),
      }),
    });

    setSaving(false);
    hideLoading();

    if (!res.ok) {
      const d = await res.json();
      toast.error(d.error ?? 'Failed to save');
      return;
    }

    toast.success('Calculation saved! Redirecting to dashboard…');
    setSaved(true);
    setTimeout(() => router.push('/dashboard'), 1500);
  }

  const isProfit = result && result.profit >= 0;
  const profitColor = result
    ? result.profit > 0
      ? 'var(--success)'
      : result.profit === 0
        ? 'var(--warning)'
        : 'var(--danger)'
    : 'var(--text-secondary)';

  return (
    <div className="page-enter" style={{ padding: 32, maxWidth: 1100, margin: '0 auto' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 400px',
          gap: 28,
          alignItems: 'start',
        }}
      >
        {/* Input form */}
        <div className="glass-card" style={{ padding: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: 'rgba(124,58,237,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Calculator size={20} color="var(--accent-light)" />
            </div>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>Input Values</h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Fill in the numbers for your product</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Selling Price */}
            <div>
              <label className="label" htmlFor="selling-price">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <DollarSign size={12} /> Selling Price (₹) *
                </span>
              </label>
              <input
                id="selling-price"
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 1500"
                value={sellingPrice}
                onChange={(e) => { setSellingPrice(e.target.value); setSaved(false); }}
              />
            </div>

            {/* Cost Price */}
            <div>
              <label className="label" htmlFor="cost-price">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Tag size={12} /> Cost Price (₹)
                </span>
              </label>
              <input
                id="cost-price"
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 800"
                value={costPrice}
                onChange={(e) => { setCostPrice(e.target.value); setSaved(false); }}
              />
            </div>

            {/* Fees */}
            <div>
              <label className="label" htmlFor="fees">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Percent size={12} /> Platform Fees (₹)
                </span>
              </label>
              <input
                id="fees"
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 150 (Amazon/Shopify fees)"
                value={fees}
                onChange={(e) => { setFees(e.target.value); setSaved(false); }}
              />
            </div>

            {/* Ad Cost */}
            <div>
              <label className="label" htmlFor="ad-cost">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Megaphone size={12} /> Ad / Marketing Cost (₹)
                </span>
              </label>
              <input
                id="ad-cost"
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 200"
                value={adCost}
                onChange={(e) => { setAdCost(e.target.value); setSaved(false); }}
              />
            </div>

            {/* Link to product */}
            {products.length > 0 && (
              <div>
                <label className="label" htmlFor="calc-product">Link to Product (optional)</label>
                <select
                  id="calc-product"
                  className="input"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  <option value="">No product selected</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Formula note */}
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 10,
                background: 'rgba(6,182,212,0.07)',
                border: '1px solid rgba(6,182,212,0.15)',
                display: 'flex',
                gap: 10,
                alignItems: 'flex-start',
              }}
            >
              <Info size={14} color="#06b6d4" style={{ marginTop: 2, flexShrink: 0 }} />
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <strong style={{ color: '#06b6d4' }}>Formula:</strong>{' '}
                Profit = Selling Price − Cost Price − Fees − Ad Cost
                <br />
                Margin % = (Profit ÷ Selling Price) × 100
              </p>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                id="calc-reset"
                className="btn-secondary"
                onClick={handleReset}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <RefreshCw size={14} /> Reset
              </button>
              <button
                id="calc-save"
                className="btn-primary"
                onClick={handleSave}
                disabled={saving || saved || !result}
                style={{ flex: 2, justifyContent: 'center' }}
              >
                <Save size={14} />
                {saving ? 'Saving…' : saved ? '✓ Saved!' : 'Save Calculation'}
              </button>
            </div>
          </div>
        </div>

        {/* Results panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Main result */}
          <div
            className="glass-card"
            style={{
              padding: 28,
              textAlign: 'center',
              border: result
                ? `1px solid ${isProfit ? 'rgba(16,185,129,0.3)' : 'rgba(244,63,94,0.3)'}`
                : '1px solid var(--border)',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: result
                  ? isProfit
                    ? 'var(--success-bg)'
                    : 'var(--danger-bg)'
                  : 'var(--bg-card-hover)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              {result ? (
                isProfit ? (
                  <TrendingUp size={24} color="var(--success)" />
                ) : (
                  <TrendingDown size={24} color="var(--danger)" />
                )
              ) : (
                <Calculator size={24} color="var(--text-muted)" />
              )}
            </div>

            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 8 }}>
              Net Profit
            </div>
            <div
              style={{
                fontSize: 44,
                fontWeight: 900,
                color: profitColor,
                letterSpacing: '-1px',
                marginBottom: 8,
              }}
            >
              {result
                ? `${result.profit >= 0 ? '+' : ''}₹${result.profit.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : '—'}
            </div>
            {result && (
              <span className={isProfit ? 'badge badge-success' : 'badge badge-danger'}>
                {isProfit ? '✓ Profitable' : '✗ Loss'}
              </span>
            )}
          </div>

          {/* Breakdown cards */}
          {result && (
            <>
              {[
                {
                  label: 'Profit Margin',
                  value: `${result.margin.toFixed(2)}%`,
                  sub: result.margin >= 20 ? 'Healthy margin ✓' : result.margin >= 0 ? 'Low — consider cutting costs' : 'Negative margin!',
                  color: result.margin >= 20 ? 'var(--success)' : result.margin >= 0 ? 'var(--warning)' : 'var(--danger)',
                },
                {
                  label: 'Return on Investment',
                  value: `${result.roi.toFixed(1)}%`,
                  sub: 'Based on cost price',
                  color: result.roi >= 30 ? 'var(--success)' : result.roi >= 0 ? 'var(--warning)' : 'var(--danger)',
                },
                {
                  label: 'Break-even Price',
                  value: `₹${result.breakEven.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                  sub: 'Minimum selling price to not lose money',
                  color: 'var(--accent-light)',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="metric-card"
                  style={{ padding: 20 }}
                >
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{item.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: item.color, marginBottom: 4 }}>
                    {item.value}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.sub}</div>
                </div>
              ))}

              {/* Cost breakdown */}
              <div className="glass-card" style={{ padding: 20 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Cost Breakdown
                </h3>
                {[
                  { label: 'Selling Price', value: result.sp, positive: true },
                  { label: 'Cost Price', value: -result.cp },
                  { label: 'Platform Fees', value: -result.f },
                  { label: 'Ad Cost', value: -result.ac },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '7px 0',
                      borderBottom: '1px solid var(--border)',
                      fontSize: 13,
                    }}
                  >
                    <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                    <span
                      style={{
                        fontWeight: 600,
                        color: row.positive ? 'var(--success)' : 'var(--text-primary)',
                      }}
                    >
                      {row.positive ? '+' : ''}₹{Math.abs(row.value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0 0',
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  <span>Net Profit</span>
                  <span style={{ color: profitColor }}>
                    ₹{result.profit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* ── Phase 3: Price Simulation Panel ──────────────────────── */}
              <div
                className="glass-card"
                style={{
                  padding: 20,
                  border: simMode ? '1px solid rgba(124,58,237,0.35)' : '1px solid var(--border)',
                  transition: 'border-color 0.2s',
                }}
              >
                {/* Toggle header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: simMode ? 16 : 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <FlaskConical size={15} color={simMode ? 'var(--accent-light)' : 'var(--text-muted)'} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: simMode ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      Price Simulation
                    </span>
                  </div>
                  {/* Toggle switch */}
                  <button
                    id="sim-toggle"
                    onClick={() => { setSimMode(m => !m); setSimPrice(''); }}
                    style={{
                      width: 40, height: 22, borderRadius: 11,
                      background: simMode ? 'var(--accent)' : 'var(--border)',
                      border: 'none', cursor: 'pointer', position: 'relative',
                      transition: 'background 0.2s', flexShrink: 0,
                    }}
                    aria-label="Toggle price simulation"
                  >
                    <span
                      style={{
                        position: 'absolute', top: 3,
                        left: simMode ? 21 : 3,
                        width: 16, height: 16, borderRadius: '50%',
                        background: '#fff',
                        transition: 'left 0.2s',
                        display: 'block',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                      }}
                    />
                  </button>
                </div>

                {/* Simulation body — only shown when toggled on */}
                {simMode && (
                  <>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                      What happens if you change the selling price?
                    </p>

                    {/* Sim price input */}
                    <label className="label" htmlFor="sim-price" style={{ marginBottom: 6, display: 'block' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <DollarSign size={12} /> New Selling Price (₹)
                      </span>
                    </label>
                    <input
                      id="sim-price"
                      className="input"
                      type="number"
                      min="0"
                      step="1"
                      placeholder={`Current: ₹${result.sp.toLocaleString('en-IN')}`}
                      value={simPrice}
                      onChange={e => setSimPrice(e.target.value)}
                      style={{ marginBottom: 16 }}
                    />

                    {/* Simulation results */}
                    {simResult ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {/* New profit */}
                        <div
                          style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            padding: '10px 14px', borderRadius: 10,
                            background: simResult.profit >= 0 ? 'rgba(16,185,129,0.07)' : 'rgba(244,63,94,0.07)',
                            border: `1px solid ${simResult.profit >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'}`,
                          }}
                        >
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>New Profit</span>
                          <span style={{ fontSize: 16, fontWeight: 800, color: simResult.profit >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                            ₹{simResult.profit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </span>
                        </div>

                        {/* New margin */}
                        <div
                          style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            padding: '10px 14px', borderRadius: 10,
                            background: 'rgba(124,58,237,0.06)',
                            border: '1px solid rgba(124,58,237,0.18)',
                          }}
                        >
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>New Margin</span>
                          <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--accent-light)' }}>
                            {simResult.margin.toFixed(2)}%
                          </span>
                        </div>

                        {/* Delta */}
                        <div
                          style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            padding: '10px 14px', borderRadius: 10,
                            background: simResult.deltaProfit >= 0 ? 'rgba(16,185,129,0.06)' : 'rgba(244,63,94,0.06)',
                            border: `1px solid ${simResult.deltaProfit >= 0 ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)'}`,
                          }}
                        >
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Profit Change</span>
                          <div style={{ textAlign: 'right' }}>
                            <span
                              style={{
                                fontSize: 15, fontWeight: 800,
                                color: simResult.deltaProfit >= 0 ? 'var(--success)' : 'var(--danger)',
                              }}
                            >
                              {simResult.deltaProfit >= 0 ? '+' : ''}₹{simResult.deltaProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                            <span
                              style={{
                                display: 'block', fontSize: 11,
                                color: simResult.deltaPct >= 0 ? 'var(--success)' : 'var(--danger)',
                              }}
                            >
                              ({simResult.deltaPct >= 0 ? '+' : ''}{simResult.deltaPct.toFixed(1)}% vs current)
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>
                        Enter a new price above to see the simulated outcome.
                      </p>
                    )}
                  </>
                )}
              </div>
            </>
          )}

          {/* Placeholder when empty */}
          {!result && (
            <div
              className="glass-card"
              style={{
                padding: 32,
                textAlign: 'center',
                border: '1px dashed var(--border)',
              }}
            >
              <Calculator size={36} style={{ color: 'var(--text-muted)', marginBottom: 12, opacity: 0.4 }} />
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                Enter a selling price to see results
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
