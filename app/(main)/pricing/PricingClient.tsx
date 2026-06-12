'use client';

import { Check, X, Shield, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { logEvent } from '@/lib/tracking';

export default function PricingClient() {
  const handleCheckout = () => {
    logEvent('upgrade_clicked', { source: 'pricing_page' });
    toast('Stripe checkout integration coming soon!', { icon: '💳' });
  };

  return (
    <div className="page-enter" style={{ padding: '40px 32px', maxWidth: 1150, margin: '0 auto', textAlign: 'center' }}>
      
      <div style={{ marginBottom: 48 }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, marginBottom: 16 }}>Simple, transparent pricing</h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', maxWidth: 500, margin: '0 auto', lineHeight: 1.6 }}>
          Start auditing for free, then supercharge your intelligence when you're ready to scale your portfolio.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28, alignItems: 'stretch' }}>
        
        {/* Free Tier */}
        <div className="glass-card" style={{ padding: 32, textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: 20, marginBottom: 24, fontSize: 13, fontWeight: 600 }}>
            <Shield size={14} color="var(--text-secondary)" /> Basic
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Free</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32 }}>Perfect for testing the waters and calculating baseline margins.</p>
          
          <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 32 }}>
            ₹0 <span style={{ fontSize: 16, color: 'var(--text-muted)', fontWeight: 500 }}>/mo</span>
          </div>

          <ul style={{ display: 'flex', flexDirection: 'column', gap: 14, borderTop: '1px solid var(--border)', paddingTop: 28, flex: 1, listStyle: 'none', paddingLeft: 0, margin: 0 }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}><Check size={16} color="var(--success)" /> Up to 5 tracked products</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}><Check size={16} color="var(--success)" /> Standard Dashboard</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: 'var(--text-muted)' }}><X size={16} color="var(--text-muted)" /> Basic Insights</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: 'var(--text-muted)' }}><X size={16} color="var(--text-muted)" /> No Trend Tracking</li>
          </ul>

          <button className="btn-secondary" style={{ width: '100%', marginTop: 32, justifyContent: 'center', pointerEvents: 'none', opacity: 0.5 }}>
            Current Plan
          </button>
        </div>

        {/* Starter Tier (NEW - Highlighted) */}
        <div className="glass-card pricing-featured" style={{ padding: 32, textAlign: 'left', display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg, rgba(124,58,237,0.1) 0%, rgba(10,10,15,0.8) 100%)', border: '1px solid rgba(124,58,237,0.4)', position: 'relative', transform: 'scale(1.05)', zIndex: 10, boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
          
          <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: 'var(--accent)', color: '#fff', fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px', padding: '6px 16px', borderRadius: 20, boxShadow: '0 4px 12px rgba(124,58,237,0.4)', whiteSpace: 'nowrap' }}>
            Most Popular
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'rgba(124,58,237,0.2)', color: 'var(--accent)', borderRadius: 20, marginBottom: 24, fontSize: 13, fontWeight: 700 }}>
            <Zap size={14} color="var(--accent)" /> Starter
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8, color: '#fff' }}>Starter Plan</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32 }}>The essential toolkit for growing sellers ready to optimize.</p>
          
          <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 32, color: '#fff' }}>
            ₹299 <span style={{ fontSize: 16, color: 'var(--text-muted)', fontWeight: 500 }}>/mo</span>
          </div>

          <ul style={{ display: 'flex', flexDirection: 'column', gap: 14, borderTop: '1px solid rgba(124,58,237,0.2)', paddingTop: 28, flex: 1, listStyle: 'none', paddingLeft: 0, margin: 0 }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: '#fff' }}><Check size={16} color="var(--success)" /> Up to 25 tracked products</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: '#fff' }}><Check size={16} color="var(--success)" /> Full Dashboard Access</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: '#fff' }}><Check size={16} color="var(--success)" /> Intelligent Insights</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: '#fff' }}><Check size={16} color="var(--success)" /> Trend Tracking</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: '#fff' }}><Check size={16} color="var(--success)" /> Basic Email Alerts</li>
          </ul>

          <button className="btn-primary" onClick={handleCheckout} style={{ width: '100%', marginTop: 32, justifyContent: 'center', fontSize: 14, padding: 12, fontWeight: 700, boxShadow: '0 4px 16px rgba(124,58,237,0.3)' }}>
            Choose Starter
          </button>
        </div>

        {/* Pro Tier (Revised) */}
        <div className="glass-card" style={{ padding: 32, textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 12px', background: 'rgba(16,185,129,0.1)', color: 'var(--success)', borderRadius: 20, marginBottom: 24, fontSize: 13, fontWeight: 700 }}>
            <Zap size={14} color="var(--success)" /> Professional
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Pro Tier</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 32 }}>Uncap your potential with deep insights and unlimited scaling.</p>
          
          <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 32 }}>
            ₹599 <span style={{ fontSize: 16, color: 'var(--text-muted)', fontWeight: 500 }}>/mo</span>
          </div>

          <ul style={{ display: 'flex', flexDirection: 'column', gap: 14, borderTop: '1px solid var(--border)', paddingTop: 28, flex: 1, listStyle: 'none', paddingLeft: 0, margin: 0 }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}><Check size={16} color="var(--success)" /> Unlimited Products</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}><Check size={16} color="var(--success)" /> Advanced Analytics Engine</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}><Check size={16} color="var(--success)" /> Advanced Trend Detection</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}><Check size={16} color="var(--success)" /> Priority Alerts</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}><Check size={16} color="var(--success)" /> CSV Data Exports</li>
          </ul>

          <button className="btn-secondary" onClick={handleCheckout} style={{ width: '100%', marginTop: 32, justifyContent: 'center', fontSize: 14, padding: 12 }}>
            Upgrade to Pro
          </button>
        </div>

      </div>
    </div>
  );
}
