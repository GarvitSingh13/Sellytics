import Link from 'next/link';
import {
  TrendingUp,
  BarChart3,
  Zap,
  Shield,
  ArrowRight,
  CheckCircle,
  DollarSign,
  Target,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <main style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Navbar */}
      <nav
        className="landing-nav"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 48px',
          borderBottom: '1px solid var(--border)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 40,
          backgroundColor: 'rgba(10,10,15,0.85)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <TrendingUp size={18} color="white" />
          </div>
          <span
            style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}
          >
            Sellytics
          </span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link href="/auth/login">
            <button className="btn-secondary">Log in</button>
          </Link>
          <Link href="/auth/signup">
            <button className="btn-primary">
              Get Started <ArrowRight size={15} />
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section
        className="landing-hero"
        style={{
          textAlign: 'center',
          padding: '110px 24px 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Glow blobs */}
        <div
          style={{
            position: 'absolute',
            top: '10%',
            left: '30%',
            width: 500,
            height: 500,
            background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '5%',
            right: '20%',
            width: 400,
            height: 400,
            background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div
          className="badge badge-accent"
          style={{ marginBottom: 24, display: 'inline-flex' }}
        >
          ✦ Built for E-Commerce Sellers
        </div>

        <h1
          style={{
            fontSize: 'clamp(40px, 6vw, 76px)',
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-2px',
            marginBottom: 24,
            maxWidth: 900,
            margin: '0 auto 24px',
          }}
        >
          Turn Your Sales Data Into{' '}
          <span className="gradient-text">Smart Decisions</span>
        </h1>

        <p
          style={{
            fontSize: 19,
            color: 'var(--text-secondary)',
            maxWidth: 620,
            margin: '0 auto 16px',
            lineHeight: 1.7,
          }}
        >
          Sellytics is a profit analytics platform for Shopify, Amazon & dropshipping sellers.
          Track margins, analyze products, and scale what works.
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 44, fontWeight: 500, letterSpacing: 0.5 }}>
          Helping sellers make smarter pricing decisions every day
        </p>

        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/auth/signup">
            <button className="btn-primary" style={{ padding: '14px 32px', fontSize: 16 }}>
              Start for Free <ArrowRight size={17} />
            </button>
          </Link>
          <Link href="/demo">
            <button className="btn-secondary" style={{ padding: '14px 32px', fontSize: 16 }}>
              Try Demo
            </button>
          </Link>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 24,
            justifyContent: 'center',
            marginTop: 48,
            flexWrap: 'wrap',
            color: 'var(--text-muted)',
            fontSize: 13,
            letterSpacing: 0.5
          }}
        >
          <span>✦ Built for e-commerce sellers</span>
          <span>✦ No credit card required</span>
          <span>✦ 100% private data</span>
          <span>✦ Start free in under 60 seconds</span>
        </div>
      </section>

      {/* Live Insight Preview */}
      <section style={{ padding: '0 24px 96px', display: 'flex', justifyContent: 'center' }}>
        <div 
          className="glass-card" 
          style={{ 
            maxWidth: 680, 
            width: '100%', 
            padding: 32, 
            background: 'linear-gradient(180deg, rgba(30, 27, 75, 0.25), rgba(15, 12, 41, 0.4))',
            borderTop: '1px solid rgba(168, 85, 247, 0.15)',
            position: 'relative'
          }}
        >
          {/* Subtle decorative glow */}
          <div style={{ position: 'absolute', top: -30, right: -30, width: 100, height: 100, background: '#a855f7', filter: 'blur(70px)', opacity: 0.2 }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <div className="animate-pulse" style={{ width: 8, height: 8, borderRadius: '50%', background: '#a855f7', boxShadow: '0 0 12px #a855f7' }} />
            <h3 style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 1.5 }}>
              Live Smart Insights Preview
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
             {/* Warning Mock */}
             <div 
               className="transition-all duration-300 hover:scale-[1.02] hover:border-opacity-80 bg-gradient-to-r from-red-500/[0.06] to-transparent"
               style={{ padding: 20, borderRadius: 14, backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', gap: 16 }}
             >
               <div style={{ fontSize: 22 }}>⚠️</div>
               <div>
                 <div style={{ fontWeight: 600, fontSize: 15, color: '#fca5a5', marginBottom: 4 }} className="font-semibold">Profit Margin Risk</div>
                 <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }} className="mt-1">Profit dropped 52% compared to yesterday. Increase price by ₹150 to recover margin.</div>
               </div>
             </div>
             
             {/* Opportunity Mock */}
             <div 
               className="transition-all duration-300 hover:scale-[1.02] hover:border-opacity-80 bg-gradient-to-r from-yellow-400/[0.06] to-transparent"
               style={{ padding: 20, borderRadius: 14, backgroundColor: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.2)', display: 'flex', gap: 16 }}
             >
               <div style={{ fontSize: 22 }}>💡</div>
               <div>
                 <div style={{ fontWeight: 600, fontSize: 15, color: '#fcd34d', marginBottom: 4 }} className="font-semibold">High Scaling Potential</div>
                 <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }} className="mt-1">Indoor Plants has 72% margin but low sales. Consider scaling ads to maximize profit.</div>
               </div>
             </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section style={{ padding: '80px 48px', backgroundColor: 'rgba(10, 10, 15, 0.8)', borderTop: '1px solid var(--border)' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2 style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.5px' }}>How Sellytics Works</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 40, maxWidth: 960, margin: '0 auto' }}>
           {[
             { step: '1', title: 'Add your product data', desc: 'Input your product costs and selling price safely.', icon: '📦' },
             { step: '2', title: 'Track profit automatically', desc: 'Instantly see real profit after shipping, ads, and fees.', icon: '⚙️' },
             { step: '3', title: 'Get intelligent insights', desc: 'Get data-driven suggestions to grow margins seamlessly.', icon: '🧠' }
           ].map((s) => (
             <div key={s.step} style={{ textAlign: 'center', padding: '0 16px' }}>
               <div style={{ fontSize: 40, marginBottom: 20 }}>{s.icon}</div>
               <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 13, fontWeight: 700, color: '#a855f7' }}>
                 {s.step}
               </div>
               <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10, color: 'var(--text-primary)' }}>{s.title}</h3>
               <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{s.desc}</p>
             </div>
           ))}
        </div>
      </section>

      {/* Stats */}
      <section
        className="landing-stats"
        style={{
          padding: '40px 48px',
          borderTop: '1px solid var(--border)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'center',
          gap: 64,
          flexWrap: 'wrap',
          backgroundColor: 'var(--bg-secondary)',
        }}
      >
        {[
          { value: '5+', label: 'Intelligence Engines Built In' },
          { value: '100%', label: 'Data Owned by You' },
          { value: '<1min', label: 'Setup Time' },
        ].map((stat) => (
          <div key={stat.label} style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: 36,
                fontWeight: 800,
                background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {stat.value}
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>
              {stat.label}
            </div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section style={{ padding: '96px 48px' }}>
        <div style={{ textAlign: 'center', marginBottom: 64 }}>
          <h2
            style={{
              fontSize: 40,
              fontWeight: 800,
              marginBottom: 16,
              letterSpacing: '-1px',
            }}
          >
            Everything you need to sell smarter
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 16, maxWidth: 480, margin: '0 auto' }}>
            A complete decision toolkit — from product tracking to profit analysis.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 24,
            maxWidth: 1100,
            margin: '0 auto',
          }}
        >
          {[
            {
              icon: <DollarSign size={22} />,
              title: 'Profit Calculator',
              desc: 'Instantly calculate real profit after fees, ads, and costs. Know your true margin before you scale.',
              color: '#10b981',
            },
            {
              icon: <BarChart3 size={22} />,
              title: 'Product Analytics',
              desc: 'Track all your products in one place. See which ones are winners and which are draining your cash.',
              color: '#7c3aed',
            },
            {
              icon: <Target size={22} />,
              title: 'Insights Dashboard',
              desc: 'Visual summaries of your total profit, average margin, best and worst performing products.',
              color: '#f59e0b',
            },
            {
              icon: <Zap size={22} />,
              title: 'Lightning Fast',
              desc: 'Built on Next.js and Supabase for instant response times. No waiting, no lag.',
              color: '#06b6d4',
            },
            {
              icon: <Shield size={22} />,
              title: 'Your Data, Secured',
              desc: 'Each seller only sees their own data. Row-level security enforced at the database level.',
              color: '#a855f7',
            },
            {
              icon: <TrendingUp size={22} />,
              title: 'Trend Tracking',
              desc: 'Monitor profit trends over time. See the growth curve of your e-commerce business.',
              color: '#f43f5e',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="glass-card"
              style={{ padding: 28 }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: `${feature.color}18`,
                  border: `1px solid ${feature.color}30`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: feature.color,
                  marginBottom: 18,
                }}
              >
                {feature.icon}
              </div>
              <h3
                style={{
                  fontSize: 17,
                  fontWeight: 700,
                  marginBottom: 10,
                  color: 'var(--text-primary)',
                }}
              >
                {feature.title}
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        style={{
          padding: '80px 48px',
          textAlign: 'center',
          borderTop: '1px solid var(--border)',
        }}
      >
        <div
          className="glass-card"
          style={{
            maxWidth: 700,
            margin: '0 auto',
            padding: '60px 48px',
            background:
              'linear-gradient(145deg, rgba(124,58,237,0.12), rgba(19,19,31,0.9))',
            border: '1px solid rgba(124,58,237,0.35)',
          }}
        >
          <h2
            style={{
              fontSize: 36,
              fontWeight: 800,
              marginBottom: 16,
              letterSpacing: '-0.5px',
            }}
          >
            Ready to sell smarter?
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: 16 }}>
            Join sellers using Sellytics to maximize their profit and scale confidently.
          </p>
          <Link href="/auth/signup">
            <button className="btn-primary" style={{ padding: '14px 36px', fontSize: 16 }}>
              Create Free Account <ArrowRight size={17} />
            </button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="landing-footer"
        style={{
          padding: '28px 48px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingUp size={16} color="var(--accent)" />
          <span style={{ fontWeight: 700, fontSize: 15 }}>Sellytics</span>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          © 2026 Sellytics. Built for e-commerce sellers.
        </span>
      </footer>
    </main>
  );
}
