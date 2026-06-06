'use client';

import { useState, useRef, useEffect } from 'react';
import { Store, X, Plug, CheckCircle, AlertCircle, Loader2, ExternalLink, Unplug } from 'lucide-react';
import type { ShopifyConnection } from '@/lib/shopifyMock';
import { connectShopify } from '@/lib/shopifyMock';

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  onConnect: (connection: ShopifyConnection) => void;
  onDisconnect: () => void;
  connectedStore: ShopifyConnection | null;
}

// ─── Shopify logo SVG (inline, no external dep) ───────────────────────────────

function ShopifyBag() {
  return (
    <svg width="18" height="18" viewBox="0 0 109 124" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M74.7 14.8s-1.4 0.4-3.7 1.1c-2.2-6.3-6-12.1-12.8-12.1h-0.6C55.9 1.6 53.7 0 51.6 0 36.4 0 29.1 19.2 26.8 29L14.1 32.8C10.4 33.9 10.3 34 9.8 37.5L0.2 110.9l79.5 13.7 42.8-9.2L108.9 19.1 74.7 14.8zm-12 3.7c0 0.2 0 0.4 0 0.7-4.1 1.3-8.6 2.6-13 4-2.5-9.5-7-14.1-10.9-15.8 3.2-0.1 8.1 4 23.9 11.1zm-15.1-11.3c1.2 1.7 3 5 4.2 10.2-5.4 1.6-11.3 3.4-17.2 5.2C36.3 14.4 41.6 6.6 47.6 7.2zm-4.4 85.5c0 0-4.7 2.7-10.7 2.7-8.7 0-9.2-5.5-9.2-6.8 0-7.4 9.7-9.7 9.7-9.7v-5.3c0-2.1-0.1-5.3-0.1-9.4 0-2.6 0-5.6 0.1-8.6 0-1.4 0.1-2.8 0.1-4.2l22.5-6.7v3.1c0 2.2 0 4.4 0 6.6 0 3.9 0.1 7.6 0.2 10.8 0.1 3.2 0.2 6.1 0.3 8.4l-12.9 18.1z" fill="#96BF48"/>
    </svg>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

type ModalStatus =
  | { type: 'idle' }
  | { type: 'loading' }
  | { type: 'error'; message: string };

function ConnectModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: (connection: ShopifyConnection) => void;
}) {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<ModalStatus>({ type: 'idle' });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ type: 'loading' });
    const result = await connectShopify(url);
    if (result.ok) {
      onSuccess(result.data);
    } else {
      setStatus({ type: 'error', message: result.error });
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-hover)',
          borderRadius: 20,
          padding: '32px 28px',
          width: '100%',
          maxWidth: 440,
          boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          position: 'relative',
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, borderRadius: 6, display: 'flex' }}
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(150,191,72,0.12)', border: '1px solid rgba(150,191,72,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShopifyBag />
          </div>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 3 }}>
              Connect Shopify Store
            </h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Load your store data into the dashboard instantly
            </p>
          </div>
        </div>

        {/* Notice */}
        <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.18)', marginBottom: 22, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <Plug size={14} color="var(--accent-light)" style={{ marginTop: 2, flexShrink: 0 }} />
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--text-primary)' }}>Simulation Mode:</strong> This generates realistic store data based on your URL. Full Shopify OAuth integration coming soon.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleConnect} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label className="label" htmlFor="shopify-url" style={{ marginBottom: 6, display: 'block' }}>
              Store URL
            </label>
            <input
              id="shopify-url"
              ref={inputRef}
              className="input"
              type="text"
              placeholder="mystore.myshopify.com"
              value={url}
              onChange={e => setUrl(e.target.value)}
              disabled={status.type === 'loading'}
              required
            />
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 5 }}>
              Enter your store domain, e.g. <code style={{ background: 'rgba(255,255,255,0.05)', padding: '1px 5px', borderRadius: 3 }}>my-store.myshopify.com</code>
            </p>
          </div>

          {/* Error */}
          {status.type === 'error' && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 12px', borderRadius: 8, background: 'rgba(244,63,94,0.07)', border: '1px solid rgba(244,63,94,0.2)' }}>
              <AlertCircle size={14} color="var(--danger)" style={{ marginTop: 1, flexShrink: 0 }} />
              <p style={{ fontSize: 13, color: 'var(--danger)' }}>{status.message}</p>
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>
              Cancel
            </button>
            <button
              id="shopify-connect-btn"
              type="submit"
              disabled={status.type === 'loading'}
              style={{
                flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '10px 16px', borderRadius: 10, border: 'none', cursor: status.type === 'loading' ? 'wait' : 'pointer',
                background: status.type === 'loading' ? 'rgba(150,191,72,0.4)' : '#96bf48',
                color: '#1a2e00', fontWeight: 700, fontSize: 14,
                transition: 'all 0.2s',
              }}
            >
              {status.type === 'loading'
                ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Connecting…</>
                : <><Plug size={15} /> Connect Store</>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ConnectStore({ onConnect, onDisconnect, connectedStore }: Props) {
  const [showModal, setShowModal] = useState(false);

  function handleSuccess(connection: ShopifyConnection) {
    setShowModal(false);
    onConnect(connection);
  }

  function handleDisconnect() {
    onDisconnect();
  }

  // ── Connected state ────────────────────────────────────────────────────────
  if (connectedStore) {
    const calcsCount = connectedStore.calculations.length;
    const revenue = connectedStore.calculations.reduce((s, c) => s + c.selling_price, 0);
    return (
      <div
        className="glass-card"
        style={{
          padding: '14px 20px',
          marginBottom: 28,
          border: '1px solid rgba(150,191,72,0.35)',
          background: 'rgba(150,191,72,0.04)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <CheckCircle size={18} color="#96bf48" />
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#96bf48' }}>
              🟢 Connected to {connectedStore.store.name}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              {connectedStore.store.url} · {calcsCount} orders · ₹{revenue.toLocaleString('en-IN')} revenue synced
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <a
            href={`https://${connectedStore.store.url}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'var(--text-muted)', textDecoration: 'none' }}
          >
            <ExternalLink size={12} /> View Store
          </a>
          <button
            onClick={handleDisconnect}
            style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600, color: 'var(--danger)', background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer' }}
          >
            <Unplug size={13} /> Disconnect
          </button>
        </div>
      </div>
    );
  }

  // ── Disconnected state ─────────────────────────────────────────────────────
  return (
    <>
      <div
        className="glass-card"
        style={{
          padding: '14px 20px',
          marginBottom: 28,
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(150,191,72,0.1)', border: '1px solid rgba(150,191,72,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Store size={16} color="#96bf48" />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
              Shopify Integration
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Connect your store to sync orders automatically
            </p>
          </div>
        </div>
        <button
          id="connect-shopify-btn"
          onClick={() => setShowModal(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '9px 18px', borderRadius: 10, border: 'none',
            background: '#96bf48', color: '#1a2e00',
            fontWeight: 700, fontSize: 13, cursor: 'pointer',
            transition: 'opacity 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
        >
          <Plug size={14} />
          Connect Shopify Store
        </button>
      </div>

      {showModal && (
        <ConnectModal
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  );
}
