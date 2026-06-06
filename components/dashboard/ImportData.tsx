'use client';

import { useRef, useState } from 'react';
import { Upload, X, CheckCircle, AlertCircle, Store, FileText } from 'lucide-react';
import type { Calculation } from '@/types';
import { parseCSV } from '@/lib/csvParser';
import { getMockShopifyData } from '@/lib/csvParser';

// ─── Types ────────────────────────────────────────────────────────────────────

type ImportStatus =
  | { type: 'idle' }
  | { type: 'parsing' }
  | { type: 'success'; count: number; warnings: string[]; skipped: number; source: 'csv' | 'shopify' }
  | { type: 'error'; message: string };

interface Props {
  onImport: (calcs: Calculation[]) => void;
  onClear: () => void;
  hasImportedData: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ImportData({ onImport, onClear, hasImportedData }: Props) {
  const [status, setStatus] = useState<ImportStatus>({ type: 'idle' });
  const [shopifyMode, setShopifyMode] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── CSV upload ─────────────────────────────────────────────────────────────
  async function handleFile(file: File) {
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      setStatus({ type: 'error', message: 'Please upload a .csv file.' });
      return;
    }
    setStatus({ type: 'parsing' });
    try {
      const result = await parseCSV(file);
      onImport(result.calculations);
      setStatus({
        type: 'success',
        count: result.calculations.length,
        warnings: result.warnings,
        skipped: result.skippedRows,
        source: 'csv',
      });
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? 'Failed to parse CSV.';
      setStatus({ type: 'error', message: msg });
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  // ── Mock Shopify ───────────────────────────────────────────────────────────
  function handleShopifyToggle() {
    const next = !shopifyMode;
    setShopifyMode(next);
    if (next) {
      const data = getMockShopifyData();
      onImport(data);
      setStatus({ type: 'success', count: data.length, warnings: [], skipped: 0, source: 'shopify' });
    } else {
      onClear();
      setStatus({ type: 'idle' });
    }
  }

  // ── Clear ──────────────────────────────────────────────────────────────────
  function handleClear() {
    onClear();
    setShopifyMode(false);
    setStatus({ type: 'idle' });
  }

  return (
    <div
      className="glass-card"
      style={{
        padding: '20px 24px',
        marginBottom: 28,
        border: hasImportedData
          ? '1px solid rgba(16,185,129,0.3)'
          : '1px solid var(--border)',
        transition: 'border-color 0.3s',
      }}
    >
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'rgba(124,58,237,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <FileText size={16} color="var(--accent-light)" />
          </div>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
              Import Data (CSV)
            </h3>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Upload order data to instantly populate the dashboard
            </p>
          </div>
        </div>

        {/* Status badge */}
        {hasImportedData && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: 'var(--success)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
              Data Imported Successfully
            </span>
            <button
              onClick={handleClear}
              title="Clear imported data"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center' }}
            >
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      {/* ── Drop zone + buttons ──────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          style={{
            flex: '1 1 240px',
            border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border)'}`,
            borderRadius: 10,
            padding: '18px 20px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: dragOver ? 'rgba(124,58,237,0.06)' : 'transparent',
            transition: 'all 0.2s',
          }}
        >
          <Upload size={20} color={dragOver ? 'var(--accent)' : 'var(--text-muted)'} style={{ flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: dragOver ? 'var(--accent-light)' : 'var(--text-secondary)' }}>
              {status.type === 'parsing' ? 'Parsing…' : 'Drop CSV here or click to browse'}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              Supports: product name, cost, selling price, profit, date
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            style={{ display: 'none' }}
            onChange={handleInputChange}
          />
        </div>

        {/* Shopify toggle */}
        <div
          style={{
            display: 'flex', flexDirection: 'column', gap: 6,
            padding: '12px 16px', borderRadius: 10,
            background: shopifyMode ? 'rgba(16,185,129,0.07)' : 'rgba(255,255,255,0.02)',
            border: `1px solid ${shopifyMode ? 'rgba(16,185,129,0.25)' : 'var(--border)'}`,
            minWidth: 200,
            transition: 'all 0.2s',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Store size={15} color={shopifyMode ? 'var(--success)' : 'var(--text-muted)'} />
              <span style={{ fontSize: 13, fontWeight: 600, color: shopifyMode ? 'var(--success)' : 'var(--text-secondary)' }}>
                Demo Shopify Data
              </span>
            </div>
            {/* Toggle switch */}
            <button
              id="shopify-toggle"
              onClick={handleShopifyToggle}
              aria-label="Toggle demo Shopify data"
              style={{
                width: 36, height: 20, borderRadius: 10,
                background: shopifyMode ? 'var(--success)' : 'var(--border)',
                border: 'none', cursor: 'pointer', position: 'relative',
                transition: 'background 0.2s', flexShrink: 0,
              }}
            >
              <span style={{
                position: 'absolute', top: 3,
                left: shopifyMode ? 19 : 3,
                width: 14, height: 14, borderRadius: '50%',
                background: '#fff', transition: 'left 0.2s', display: 'block',
                boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
              }} />
            </button>
          </div>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Load 25 demo orders across 5 products
          </p>
        </div>
      </div>

      {/* ── Status feedback ──────────────────────────────────────────────────── */}
      {status.type === 'success' && (
        <div style={{ marginTop: 14, padding: '10px 14px', borderRadius: 8, background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle size={15} color="var(--success)" />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--success)' }}>
              {status.source === 'shopify'
                ? `🟢 Demo Shopify data loaded — ${status.count} orders across 5 products`
                : `🟢 Data Imported Successfully — ${status.count} row${status.count !== 1 ? 's' : ''} imported${status.skipped > 0 ? `, ${status.skipped} skipped` : ''}`
              }
            </span>
          </div>
          {status.warnings.map((w, i) => (
            <p key={i} style={{ fontSize: 11, color: 'var(--warning)', marginLeft: 23 }}>⚠ {w}</p>
          ))}
        </div>
      )}

      {status.type === 'error' && (
        <div style={{ marginTop: 14, padding: '10px 14px', borderRadius: 8, background: 'rgba(244,63,94,0.07)', border: '1px solid rgba(244,63,94,0.2)', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <AlertCircle size={15} color="var(--danger)" style={{ marginTop: 1, flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--danger)' }}>Import Failed</p>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{status.message}</p>
          </div>
        </div>
      )}

      {/* ── CSV format hint ──────────────────────────────────────────────────── */}
      {status.type === 'idle' && (
        <p style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)' }}>
          Expected columns (any order): <code style={{ background: 'rgba(255,255,255,0.05)', padding: '1px 5px', borderRadius: 3 }}>product_name, cost_price, selling_price, fees, ad_cost, date</code>
        </p>
      )}
    </div>
  );
}
