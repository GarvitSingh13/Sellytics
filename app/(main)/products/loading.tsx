function Sk({ w, h, r = 8 }: { w?: string | number; h?: number; r?: number }) {
  return (
    <div
      className="skeleton"
      style={{ width: w ?? '100%', height: h ?? 16, borderRadius: r }}
    />
  );
}

export default function ProductsLoading() {
  return (
    <div className="page-enter" style={{ padding: 32 }}>
      {/* Search + button row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, gap: 12 }}>
        <Sk w={320} h={42} r={10} />
        <Sk w={140} h={42} r={10} />
      </div>

      {/* Count line */}
      <Sk w={80} h={12} r={4} />
      <div style={{ marginTop: 20 }} />

      {/* Product cards grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 18,
        }}
      >
        {[...Array(6)].map((_, i) => (
          <div key={i} className="glass-card" style={{ padding: 22 }}>
            {/* Category badge */}
            <Sk w={90} h={20} r={20} />
            <div style={{ marginTop: 14 }} />

            {/* Icon + name */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
              <Sk w={42} h={42} r={12} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Sk w="70%" h={18} r={5} />
                <Sk w="40%" h={12} r={4} />
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 8 }}>
              <Sk w="40%" h={36} r={10} />
              <Sk w="30%" h={36} r={10} />
              <Sk w="25%" h={36} r={8} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
