// Next.js App Router automatically renders this while dashboard/page.tsx is
// fetching data server-side. No imports needed for the skeleton to work.

function Sk({ w, h, r = 8 }: { w?: string | number; h?: number; r?: number }) {
  return (
    <div
      className="skeleton"
      style={{ width: w ?? '100%', height: h ?? 16, borderRadius: r }}
    />
  );
}

export default function DashboardLoading() {
  return (
    <div className="page-enter" style={{ padding: 32 }}>
      {/* Metric cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 20,
          marginBottom: 28,
        }}
      >
        {[...Array(4)].map((_, i) => (
          <div key={i} className="metric-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <Sk w={80} h={13} />
              <Sk w={38} h={38} r={10} />
            </div>
            <Sk w={130} h={30} r={6} />
            <div style={{ marginTop: 10 }}>
              <Sk w={90} h={11} r={4} />
            </div>
          </div>
        ))}
      </div>

      {/* Trend chart */}
      <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 24 }}>
          <Sk w={18} h={18} r={4} />
          <Sk w={120} h={18} r={5} />
        </div>
        <Sk h={240} r={12} />
      </div>

      {/* Bar + Pie row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, marginBottom: 24 }}>
        <div className="glass-card" style={{ padding: 28 }}>
          <Sk w={160} h={18} r={5} />
          <div style={{ marginTop: 24 }}>
            <Sk h={240} r={12} />
          </div>
        </div>
        <div className="glass-card" style={{ padding: 28 }}>
          <Sk w={100} h={18} r={5} />
          <div style={{ marginTop: 24 }}>
            <Sk h={240} r={12} />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding: 28 }}>
        <Sk w={180} h={18} r={5} />
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Sk h={36} r={6} />
          {[...Array(5)].map((_, i) => (
            <Sk key={i} h={44} r={6} />
          ))}
        </div>
      </div>
    </div>
  );
}
