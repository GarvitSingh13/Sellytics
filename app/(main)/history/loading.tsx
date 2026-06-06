export default function Loading() {
  return (
    <div className="page-enter" style={{ padding: 32 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <div className="skeleton" style={{ width: 280, height: 32, borderRadius: 6, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: 360, height: 16, borderRadius: 4 }} />
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <div className="skeleton" style={{ width: 240, height: 40, borderRadius: 8 }} />
          <div className="skeleton" style={{ width: 120, height: 40, borderRadius: 8 }} />
        </div>
      </div>

      <div className="glass-card" style={{ padding: '0 24px' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', padding: '20px 0', gap: 24 }}>
          <div className="skeleton" style={{ width: '25%', height: 16, borderRadius: 4 }} />
          <div className="skeleton" style={{ width: '25%', height: 16, borderRadius: 4 }} />
          <div className="skeleton" style={{ width: '25%', height: 16, borderRadius: 4 }} />
          <div className="skeleton" style={{ width: '25%', height: 16, borderRadius: 4 }} />
        </div>
        
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ display: 'flex', borderBottom: '1px solid var(--border-hover)', padding: '24px 0', gap: 24 }}>
            <div className="skeleton" style={{ width: '25%', height: 20, borderRadius: 4 }} />
            <div className="skeleton" style={{ width: '25%', height: 20, borderRadius: 4 }} />
            <div className="skeleton" style={{ width: '25%', height: 20, borderRadius: 4 }} />
            <div className="skeleton" style={{ width: '25%', height: 20, borderRadius: 4 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
