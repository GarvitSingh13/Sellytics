'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { UserPlus, Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowLeft, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

type Step = 'form' | 'otp';

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // OTP state
  const [step, setStep] = useState<Step>('form');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // ── Step 1: Signup ────────────────────────────────────────────────────────
  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({ email, password });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success('Verification code sent to your email!');
    setStep('otp');
  }

  // ── Step 2: OTP input handlers ────────────────────────────────────────────
  function handleOtpChange(index: number, value: string) {
    // Allow only digits
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // take only the last char
    setOtp(newOtp);
    setOtpError('');

    // Auto-advance to next box
    if (value && index < 7) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 8);
    if (!pasted) return;
    const newOtp = [...otp];
    pasted.split('').forEach((char, i) => {
      if (i < 8) newOtp[i] = char;
    });
    setOtp(newOtp);
    // Focus last filled box
    const lastIdx = Math.min(pasted.length - 1, 7);
    inputRefs.current[lastIdx]?.focus();
  }

  // ── Step 2: Verify OTP ────────────────────────────────────────────────────
  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    const token = otp.join('');

    if (token.length !== 8) {
      setOtpError('Please enter the full 8-digit code.');
      return;
    }

    setVerifying(true);
    setOtpError('');

    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'signup',
    });

    setVerifying(false);

    if (error) {
      setOtpError('The code is incorrect. Please try again.');
      // Shake + clear boxes
      setOtp(['', '', '', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      return;
    }

    toast.success('Email verified! You can now sign in.');
    router.push('/auth/login');
  }

  // ── Resend code ───────────────────────────────────────────────────────────
  async function handleResend() {
    setResending(true);
    const { error } = await supabase.auth.resend({ type: 'signup', email });
    setResending(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('A new code has been sent to your email.');
    setOtp(['', '', '', '', '', '', '', '']);
    setOtpError('');
    inputRefs.current[0]?.focus();
  }

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER: Step 1 — Registration form
  // ─────────────────────────────────────────────────────────────────────────
  if (step === 'form') {
    return (
      <div className="glass-card" style={{ width: '100%', maxWidth: 420, padding: '36px 32px' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Create your account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            Start making smarter selling decisions today
          </p>
        </div>

        <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label className="label" htmlFor="signup-email">Email address</label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={15}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="signup-email"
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
            <label className="label" htmlFor="signup-password">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={15}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="Min. 6 characters"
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

          <div>
            <label className="label" htmlFor="signup-confirm-password">Confirm password</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={15}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                id="signup-confirm-password"
                type={showPassword ? 'text' : 'password'}
                className="input"
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                style={{ paddingLeft: 40 }}
              />
            </div>
          </div>

          <button
            id="signup-submit"
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
          >
            <UserPlus size={16} />
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="divider" />

        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link href="/auth/login" style={{ color: 'var(--accent-light)', fontWeight: 600, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER: Step 2 — OTP verification
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="glass-card" style={{ width: '100%', maxWidth: 420, padding: '36px 32px' }}>
      {/* Back button */}
      <button
        onClick={() => { setStep('form'); setOtp(['', '', '', '', '', '', '', '']); setOtpError(''); }}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--text-muted)', fontSize: 13, marginBottom: 24, padding: 0,
          transition: 'color 0.15s',
        }}
        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-primary)')}
        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-muted)')}
      >
        <ArrowLeft size={15} /> Back
      </button>

      {/* Icon */}
      <div
        style={{
          width: 56, height: 56, borderRadius: 16,
          background: 'rgba(124,58,237,0.15)',
          border: '1px solid rgba(124,58,237,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20,
        }}
      >
        <ShieldCheck size={26} color="var(--accent-light)" />
      </div>

      <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 8 }}>Check your email</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 28 }}>
        We sent an 8-digit verification code to{' '}
        <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{email}</span>
      </p>

      <form onSubmit={handleVerify} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* 8-box OTP input */}
        <div>
          <label className="label" style={{ marginBottom: 14 }}>Verification code</label>
          <div style={{ display: 'flex', gap: 7, justifyContent: 'center' }} onPaste={handleOtpPaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                id={`otp-box-${i}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(i, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(i, e)}
                autoFocus={i === 0}
                style={{
                  width: 42,
                  height: 52,
                  textAlign: 'center',
                  fontSize: 20,
                  fontWeight: 700,
                  background: 'var(--bg-secondary)',
                  border: `2px solid ${otpError ? 'var(--danger)' : digit ? 'var(--accent)' : 'var(--border)'}`,
                  borderRadius: 12,
                  color: 'var(--text-primary)',
                  outline: 'none',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  boxShadow: digit ? '0 0 0 3px var(--accent-glow)' : 'none',
                  caretColor: 'transparent',
                  fontFamily: 'inherit',
                }}
                onFocus={(e) => {
                  if (!otpError) {
                    (e.target as HTMLInputElement).style.borderColor = 'var(--accent)';
                    (e.target as HTMLInputElement).style.boxShadow = '0 0 0 3px var(--accent-glow)';
                  }
                }}
                onBlur={(e) => {
                  if (!digit && !otpError) {
                    (e.target as HTMLInputElement).style.borderColor = 'var(--border)';
                    (e.target as HTMLInputElement).style.boxShadow = 'none';
                  }
                }}
              />
            ))}
          </div>

          {/* Error message */}
          {otpError && (
            <p
              style={{
                marginTop: 12,
                textAlign: 'center',
                fontSize: 13,
                color: 'var(--danger)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              ✕ {otpError}
            </p>
          )}
        </div>

        {/* Verify button */}
        <button
          id="otp-verify"
          type="submit"
          className="btn-primary"
          disabled={verifying || otp.join('').length !== 8}
          style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
        >
          <ShieldCheck size={16} />
          {verifying ? 'Verifying…' : 'Verify & Continue'}
        </button>
      </form>

      <div className="divider" />

      {/* Resend */}
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>
          Didn&apos;t receive the code?
        </p>
        <button
          id="otp-resend"
          onClick={handleResend}
          disabled={resending}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--accent-light)', fontWeight: 600, fontSize: 14,
            opacity: resending ? 0.6 : 1, transition: 'opacity 0.2s',
          }}
        >
          <RefreshCw size={14} />
          {resending ? 'Sending…' : 'Resend code'}
        </button>
      </div>
    </div>
  );
}
