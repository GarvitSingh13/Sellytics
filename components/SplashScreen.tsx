'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { TrendingUp } from 'lucide-react';

// ── Config ────────────────────────────────────────────────────────────────
const SPLASH_ICON_SIZE = 58;
const ANIM_DURATION = 3500;                    // ms — arrow acceleration phase
const SLOW_SPEED = 0.001;                   // fraction/ms  (~1000ms/cycle)
const FAST_SPEED = 0.05;                    // fraction/ms  (~20ms/cycle)
const TRAVEL = 55;                      // px each arrow travels through box

interface Props {
  onDone: () => void;
}

type Phase = 'waitForClick' | 'animate' | 'settle' | 'pause' | 'down' | 'up';

export default function SplashScreen({ onDone }: Props) {
  const [phase, setPhase] = useState<Phase>('waitForClick');
  const [isAnimating, setIsAnimating] = useState(false);
  const [textVisible, setTextVisible] = useState(false);

  const done = useCallback(onDone, [onDone]);
  const arrow1Ref = useRef<HTMLDivElement>(null);
  const arrow2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAnimating) return;

    // Text slides in at 800ms — during arrow animation
    const textTimer = setTimeout(() => setTextVisible(true), 800);

    // ── RAF acceleration loop ─────────────────────────────────────────────
    let pos1 = 0.5;   // arrow1 starts at vertical center (y = 0)
    let pos2 = 0.0;   // arrow2 starts at bottom (y = +TRAVEL)
    let lastTs = -1;
    let stopped = false;

    const getOpacity = (pos: number) => {
      const F = 0.18;
      if (pos < F) return pos / F;
      if (pos > 1 - F) return (1 - pos) / F;
      return 1;
    };

    const animStart = performance.now();

    const tick = (now: number) => {
      if (stopped) return;
      if (lastTs < 0) lastTs = now;
      const delta = Math.min(now - lastTs, 50); // cap to prevent jump on tab-switch
      lastTs = now;

      const elapsed = now - animStart;
      const t = Math.min(elapsed / ANIM_DURATION, 1);
      // Quadratic ease-in: very slow start → hard acceleration toward the end
      const speed = SLOW_SPEED + (FAST_SPEED - SLOW_SPEED) * (t * t);

      pos1 = (pos1 + speed * delta) % 1;
      pos2 = (pos2 + speed * delta) % 1;

      if (arrow1Ref.current) {
        arrow1Ref.current.style.transform = `translateY(${TRAVEL * (1 - 2 * pos1)}px)`;
        arrow1Ref.current.style.opacity = String(getOpacity(pos1));
      }
      if (arrow2Ref.current) {
        arrow2Ref.current.style.transform = `translateY(${TRAVEL * (1 - 2 * pos2)}px)`;
        arrow2Ref.current.style.opacity = String(getOpacity(pos2));
      }

      requestAnimationFrame(tick);
    };

    const rafId = requestAnimationFrame(tick);

    // ── Phase timeline ────────────────────────────────────────────────────
    //
    //  ANIM_DURATION + 300ms  → settle: stop RAF, smoothly land arrow at center
    //  ANIM_DURATION + 600ms  → pause:  hold for a beat (visible logo + text)
    //  ANIM_DURATION + 800ms  → down:   logo+text slide below the viewport
    //  ANIM_DURATION + 1250ms → up:     logo rises back up AND exits above;
    //                                   dark overlay simultaneously slides up,
    //                                   revealing the website beneath
    //  ANIM_DURATION + 1950ms → done:   unmount splash (website already visible)

    const settleTimer = setTimeout(() => {
      stopped = true;
      if (arrow1Ref.current) {
        arrow1Ref.current.style.transition =
          'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease';
        arrow1Ref.current.style.transform = 'translateY(0px)';
        arrow1Ref.current.style.opacity = '1';
      }
      if (arrow2Ref.current) {
        arrow2Ref.current.style.transition = 'opacity 0.25s ease';
        arrow2Ref.current.style.opacity = '0';
      }
      setPhase('settle');
    }, ANIM_DURATION + 200);

    const pauseTimer = setTimeout(() => setPhase('pause'), ANIM_DURATION + 500);
    const downTimer = setTimeout(() => setPhase('down'), ANIM_DURATION + 700);
    // Up: logo rises 1.2s; overlay starts 0.3s later (delayed) so website
    // appears to follow the logo up from below
    const upTimer = setTimeout(() => setPhase('up'), ANIM_DURATION + 1120);
    // Done: 1.2s logo animation + 100ms buffer after 'up' starts
    const doneTimer = setTimeout(() => done(), ANIM_DURATION + 2420);

    return () => {
      stopped = true;
      cancelAnimationFrame(rafId);
      clearTimeout(textTimer);
      clearTimeout(settleTimer);
      clearTimeout(pauseTimer);
      clearTimeout(downTimer);
      clearTimeout(upTimer);
      clearTimeout(doneTimer);
    };
  }, [isAnimating, done]);

  // ── Derived styles ───────────────────────────────────────────────────────
  const inExit = phase === 'down' || phase === 'up';

  // Logo group: translate(-50%, -50%) auto-centers the WHOLE container
  // (icon + gap + text) at the viewport center, so as the text animates
  // in the group stays correctly centred without any manual pixel math.
  const logoTransform =
    phase === 'down'
      ? 'translate(-50%, calc(-50% + 110vh))'
      : phase === 'up'
        ? 'translate(-50%, calc(-50% - 110vh))'
        : 'translate(-50%, -50%)';

  const logoTransition =
    phase === 'down'
      ? 'transform 0.42s cubic-bezier(0.55, 0, 1, 0.7)'
      : phase === 'up'
        ? 'transform 1.2s cubic-bezier(0.25, 0.1, 0.25, 1)'
        : 'none';

  // Overlay: stays put during 'down', then slides up during 'up'.
  // 0.3s CSS delay means it starts moving JUST as the logo enters the viewport
  // from the bottom — making the website appear to rise WITH the logo.
  const overlayTransform = phase === 'up' ? 'translateY(-110vh)' : 'translateY(0)';
  const overlayTransition =
    phase === 'up'
      ? 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.3s'  // 0.3s delay!
      : 'none';

  const handleStart = () => {
    if (phase !== 'waitForClick') return;
    
    // ── Slot machine audio — perfectly synced to animation timeline ──────
    // Click → done() = 5920ms total
    // Arrow spin:      0ms  → 3500ms  (ANIM_DURATION)
    // Settle:          3700ms         (ANIM_DURATION + 200)
    // Pause:           4000ms         (ANIM_DURATION + 500)
    // 'up' starts:     4620ms         (ANIM_DURATION + 1120)
    // Overlay gone:    ~5720ms        (4620 + 800ms CSS + 300ms delay)
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const T = ctx.currentTime;

        // 1. Lever Pull clunk at 0s (instant click feedback)
        const leverOsc = ctx.createOscillator();
        leverOsc.type = 'square';
        leverOsc.frequency.setValueAtTime(450, T);
        leverOsc.frequency.exponentialRampToValueAtTime(40, T + 0.3);
        const leverGain = ctx.createGain();
        leverGain.gain.setValueAtTime(0, T);
        leverGain.gain.linearRampToValueAtTime(0.2, T + 0.05);
        leverGain.gain.exponentialRampToValueAtTime(0.01, T + 0.3);
        leverOsc.connect(leverGain);
        leverGain.connect(ctx.destination);
        leverOsc.start(T);
        leverOsc.stop(T + 0.4);

        // 2. Spinning Reels — covers exactly 0.2s → 3.5s (full arrow spin)
        const REEL_COUNT = 40;
        const REEL_SPAN = 3.3; // 3.5 - 0.2
        for (let i = 0; i < REEL_COUNT; i++) {
          const blipOsc = ctx.createOscillator();
          blipOsc.type = 'sine';
          const pitch = 600 + Math.random() * 800;
          const blipStart = T + 0.2 + (i / REEL_COUNT) * REEL_SPAN;
          blipOsc.frequency.setValueAtTime(pitch, blipStart);
          const blipGain = ctx.createGain();
          blipGain.gain.setValueAtTime(0, blipStart);
          blipGain.gain.linearRampToValueAtTime(0.12, blipStart + 0.02);
          blipGain.gain.exponentialRampToValueAtTime(0.01, blipStart + 0.07);
          blipOsc.connect(blipGain);
          blipGain.connect(ctx.destination);
          blipOsc.start(blipStart);
          blipOsc.stop(blipStart + 0.12);
        }

        // 3. Reel Lock — at 3.7s (exact settle phase: ANIM_DURATION + 200ms)
        const LOCK_T = T + 3.7;
        const lockOsc = ctx.createOscillator();
        lockOsc.type = 'square';
        lockOsc.frequency.setValueAtTime(200, LOCK_T);
        lockOsc.frequency.exponentialRampToValueAtTime(40, LOCK_T + 0.12);
        const lockGain = ctx.createGain();
        lockGain.gain.setValueAtTime(0, LOCK_T);
        lockGain.gain.linearRampToValueAtTime(0.28, LOCK_T + 0.02);
        lockGain.gain.exponentialRampToValueAtTime(0.001, LOCK_T + 0.22);
        lockOsc.connect(lockGain);
        lockGain.connect(ctx.destination);
        lockOsc.start(LOCK_T);
        lockOsc.stop(LOCK_T + 0.3);

        // 4. Jackpot Ding — at 4.62s (exact 'up' phase: ANIM_DURATION + 1120ms)
        //    Fade-out completes at ~5.62s, just as overlay finishes sliding up
        const DING_T = T + 4.62;
        const dingOsc = ctx.createOscillator();
        dingOsc.type = 'sine';
        dingOsc.frequency.setValueAtTime(1200, DING_T);
        dingOsc.frequency.exponentialRampToValueAtTime(2400, DING_T + 0.1);
        const dingGain = ctx.createGain();
        dingGain.gain.setValueAtTime(0, DING_T);
        dingGain.gain.linearRampToValueAtTime(0.3, DING_T + 0.05);
        dingGain.gain.exponentialRampToValueAtTime(0.001, DING_T + 1.0); // fades to 0 at 5.62s
        dingOsc.connect(dingGain);
        dingGain.connect(ctx.destination);
        dingOsc.start(DING_T);
        dingOsc.stop(DING_T + 1.1); // stops at 5.72s ≈ overlay fully gone
      }
    } catch (e) {
      // safe fallback
    }

    setPhase('animate');
    setIsAnimating(true);
  };

  return (
    <div
      onClick={handleStart}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9998,
        cursor: phase === 'waitForClick' ? 'pointer' : 'default',
      }}
    >
      {phase === 'waitForClick' && (
        <div
          style={{
            position: 'absolute',
            bottom: 80,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            animation: 'pulse 2.5s ease-in-out infinite',
            pointerEvents: 'none',
            zIndex: 10000
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color: '#a855f7' }}>
            System Standby
          </div>
          <div style={{ fontSize: 13, color: 'rgba(241, 240, 255, 0.5)', letterSpacing: 1.5 }}>
            Click anywhere to power on
          </div>
        </div>
      )}

      {/* ── Dark overlay (reveals website when it slides up) ─────────── */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9998,
          backgroundColor: '#0a0a0f',
          transform: overlayTransform,
          transition: overlayTransition,
          pointerEvents: 'none',
        }}
      />

      {/* ── Ambient purple glow behind the logo ──────────────────────── */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 500,
          height: 500,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 65%)',
          pointerEvents: 'none',
          zIndex: 9999,
          opacity: inExit ? 0 : 1,
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* ── Logo group: icon + "Sellytics" text ──────────────────────── */}
      <div
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          zIndex: 10000,
          transform: logoTransform,
          transition: logoTransition,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        {/* Icon box — clips the travelling arrows */}
        <div
          style={{
            width: SPLASH_ICON_SIZE,
            height: SPLASH_ICON_SIZE,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            position: 'relative',
            overflow: 'hidden',
            flexShrink: 0,
            boxShadow: inExit ? 'none' : '0 0 48px rgba(124,58,237,0.6)',
            transition: 'box-shadow 0.3s ease',
            // Box entrance pop-in (plays once on mount)
            animation: 'splashIconIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
        >
          {/* Arrow 1 — starts at center (pos 0.5 → y = 0) */}
          <div
            ref={arrow1Ref}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              willChange: 'transform, opacity',
            }}
          >
            <TrendingUp size={26} color="white" strokeWidth={2.5} />
          </div>

          {/* Arrow 2 — starts at bottom (pos 0 → y = +TRAVEL), initially invisible */}
          <div
            ref={arrow2Ref}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
              willChange: 'transform, opacity',
            }}
          >
            <TrendingUp size={26} color="rgba(255,255,255,0.7)" strokeWidth={2.5} />
          </div>
        </div>

        {/* "Sellytics" text — slides in at 800ms during arrow animation */}
        <div
          style={{
            overflow: 'hidden',
            maxWidth: textVisible ? '200px' : '0px',
            opacity: textVisible ? 1 : 0,
            transition:
              'max-width 0.52s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.28s ease',
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              fontSize: 30,
              fontWeight: 800,
              color: '#f1f0ff',
              display: 'block',
              letterSpacing: '-0.5px',
            }}
          >
            Sellytics
          </span>
        </div>
      </div>
    </div>
  );
}
