'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { LogIn, Mail, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Welcome screen state
  const [showWelcome, setShowWelcome] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [username, setUsername] = useState('');

  // Handle auto-dismiss + redirect
  useEffect(() => {
    if (!showWelcome) return;

    // Start exit animation at 1.9s, redirect at 2.2s
    const exitTimer = setTimeout(() => setExiting(true), 1900);
    const redirectTimer = setTimeout(() => router.push('/dashboard'), 2200);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(redirectTimer);
    };
  }, [showWelcome, router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    // Derive display name from email
    const name = data.user?.email?.split('@')[0] ?? 'there';
    setUsername(name);
    setLoading(false);
    setShowWelcome(true);
  }

  // ── Welcome overlay ────────────────────────────────────────────────────────
  if (showWelcome) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(10, 10, 15, 0.92)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          zIndex: 100,
          animation: exiting
            ? 'welcomeOverlayOut 0.35s cubic-bezier(0.4, 0, 1, 1) forwards'
            : 'welcomeOverlayIn 0.4s cubic-bezier(0, 0, 0.2, 1) forwards',
        }}
      >
        {/* Ambient glow behind card */}
        <div
          style={{
            position: 'absolute',
            width: 480,
            height: 480,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 65%)',
            pointerEvents: 'none',
          }}
        />

        {/* Card */}
        <div
          style={{
            position: 'relative',
            background: 'rgba(19, 19, 31, 0.95)',
            border: '1px solid rgba(124, 58, 237, 0.35)',
            borderRadius: 24,
            padding: '48px 52px',
            textAlign: 'center',
            minWidth: 340,
            boxShadow: '0 32px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(124,58,237,0.1)',
            animation: 'welcomeCardIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
        >
          {/* Animated checkmark icon */}
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(16,185,129,0.08))',
              border: '1.5px solid rgba(16,185,129,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              animation: 'welcomeIconIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both',
            }}
          >
            <CheckCircle size={34} color="#10b981" strokeWidth={1.8} />
          </div>

          {/* Heading */}
          <h1
            style={{
              fontSize: 26,
              fontWeight: 800,
              color: '#f1f0ff',
              marginBottom: 8,
              letterSpacing: '-0.5px',
              animation: 'welcomeTextIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.3s both',
            }}
          >
            Welcome back,{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {username}
            </span>
          </h1>

          {/* Subtitle */}
          <p
            style={{
              fontSize: 14,
              color: '#9990bb',
              marginBottom: 36,
              animation: 'welcomeTextIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) 0.42s both',
            }}
          >
            Taking you to your dashboard…
          </p>

          {/* Progress bar */}
          <div
            style={{
              width: '100%',
              height: 3,
              borderRadius: 99,
              background: 'rgba(124,58,237,0.15)',
              overflow: 'hidden',
              animation: 'welcomeTextIn 0.4s ease 0.5s both',
            }}
          >
            <div
              style={{
                height: '100%',
                borderRadius: 99,
                background: 'linear-gradient(90deg, #7c3aed, #a855f7)',
                animation: 'welcomeProgress 1.9s cubic-bezier(0.4, 0, 0.2, 1) 0.5s forwards',
                boxShadow: '0 0 8px rgba(168,85,247,0.6)',
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ── Login form ─────────────────────────────────────────────────────────────
  return (
    <div className="glass-card" style={{ width: '100%', maxWidth: 420, padding: '36px 32px' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Welcome back</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
          Sign in to your Sellytics account
        </p>
      </div>

      <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <label className="label" htmlFor="login-email">Email address</label>
          <div style={{ position: 'relative' }}>
            <Mail
              size={15}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              id="login-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ paddingLeft: 40 }}
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="login-password">Password</label>
          <div style={{ position: 'relative' }}>
            <Lock
              size={15}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              className="input"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ paddingLeft: 40, paddingRight: 44 }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--text-muted)', padding: 4,
              }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          id="login-submit"
          type="submit"
          className="btn-primary"
          disabled={loading}
          style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
        >
          <LogIn size={16} />
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="divider" />

      <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
        Don&apos;t have an account?{' '}
        <Link
          href="/auth/signup"
          style={{ color: 'var(--accent-light)', fontWeight: 600, textDecoration: 'none' }}
        >
          Sign up free
        </Link>
      </p>
    </div>
  );
}
