import { ArrowLeft } from 'lucide-react';

export default function Loading() {
  return (
    <div className="page-enter" style={{ padding: 32 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <div style={{ padding: 8 }}>
          <ArrowLeft size={20} style={{ opacity: 0.2 }} />
        </div>
        <div>
          <div className="skeleton" style={{ width: 200, height: 28, borderRadius: 6, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: 300, height: 16, borderRadius: 4 }} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24, marginBottom: 24 }}>
        <div className="glass-card" style={{ padding: 24, height: 100 }}>
          <div className="skeleton" style={{ width: 100, height: 16, borderRadius: 4, marginBottom: 12 }} />
          <div className="skeleton" style={{ width: 140, height: 32, borderRadius: 8 }} />
        </div>
        <div className="glass-card" style={{ padding: 24, height: 100 }}>
          <div className="skeleton" style={{ width: 100, height: 16, borderRadius: 4, marginBottom: 12 }} />
          <div className="skeleton" style={{ width: 80, height: 32, borderRadius: 8 }} />
        </div>
        <div className="glass-card" style={{ padding: 24, height: 100 }}>
          <div className="skeleton" style={{ width: 100, height: 16, borderRadius: 4, marginBottom: 12 }} />
          <div className="skeleton" style={{ width: 60, height: 32, borderRadius: 8 }} />
        </div>
      </div>

      <div className="glass-card" style={{ padding: 24, height: 380 }}>
        <div className="skeleton" style={{ width: 150, height: 20, borderRadius: 4, marginBottom: 24 }} />
        <div className="skeleton" style={{ width: '100%', height: 280, borderRadius: 8 }} />
      </div>
    </div>
  );
}
