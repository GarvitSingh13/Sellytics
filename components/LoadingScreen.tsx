'use client';

import { TrendingUp } from 'lucide-react';

interface Props {
  exiting: boolean;
}

export default function LoadingScreen({ exiting }: Props) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(10, 10, 15, 0.97)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        animation: exiting
          ? 'loadingFadeOut 0.32s cubic-bezier(0.4,0,1,1) forwards'
          : 'loadingFadeIn 0.28s cubic-bezier(0,0,0.2,1) forwards',
      }}
    >
      {/* Ambient glow */}
      <div
        style={{
          position: 'absolute',
          width: 360,
          height: 360,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(124,58,237,0.16) 0%, transparent 68%)',
          pointerEvents: 'none',
        }}
      />

      {/* Logo box — clipped conveyor belt */}
      <div
        style={{
          position: 'relative',
          width: 80,
          height: 80,
          borderRadius: 22,
          background: 'linear-gradient(145deg, #7c3aed, #a855f7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          boxShadow:
            '0 0 0 1px rgba(168,85,247,0.3), 0 20px 60px rgba(124,58,237,0.45)',
          marginBottom: 32,
        }}
      >
        {/* Arrow 1 */}
        <div
          style={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'arrowUp 1.5s cubic-bezier(0.45,0,0.55,1) infinite',
          }}
        >
          <TrendingUp size={32} color="white" strokeWidth={2.5} />
        </div>

        {/* Arrow 2 — offset by half period for seamless loop */}
        <div
          style={{
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation:
              'arrowUp 1.5s cubic-bezier(0.45,0,0.55,1) infinite 0.75s',
          }}
        >
          <TrendingUp
            size={32}
            color="rgba(255,255,255,0.65)"
            strokeWidth={2.5}
          />
        </div>
      </div>

      {/* Brand name */}
      <p
        style={{
          fontSize: 18,
          fontWeight: 700,
          color: '#f1f0ff',
          letterSpacing: '0.5px',
          marginBottom: 6,
          animation: 'loadingFadeIn 0.4s ease 0.1s both',
        }}
      >
        Sellytics
      </p>

      {/* Subtitle */}
      <p
        style={{
          fontSize: 13,
          color: '#9990bb',
          animation: 'loadingFadeIn 0.4s ease 0.2s both',
        }}
      >
        Loading…
      </p>

      {/* Thin animated progress bar at bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          background: 'rgba(124,58,237,0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: '40%',
            background: 'linear-gradient(90deg, transparent, #a855f7, transparent)',
            animation: 'loadingBar 1.6s ease-in-out infinite',
          }}
        />
      </div>
    </div>
  );
}
