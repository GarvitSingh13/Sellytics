'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bot, ChevronRight, X, Sparkles } from 'lucide-react';

const STEPS = [
  {
    title: 'Welcome to Sellytics',
    text: 'Let me show you how Sellytics helps you analyze profit instantly.',
    targetId: null,
  },
  {
    title: 'Smart Business Intelligence',
    text: 'These are your smart insights. We automatically highlight risks and opportunities in your data.',
    targetId: 'smart-insights',
  },
  {
    title: 'Visual Profit Trends',
    text: 'Track your growth over time with interactive charts designed for e-commerce.',
    targetId: 'profit-trend',
  },
  {
    title: 'Interactive Calculator',
    text: 'Try changing the calculator values below. Watch how the insights update in real time!',
    targetId: 'calculator',
  },
  {
    title: 'Ready to grow?',
    text: 'Create a free account to track all your products and unlock your personal dashboard.',
    targetId: 'cta-section',
    isLast: true,
  },
];

export default function OnboardingAssistant() {
  const [isVisible, setIsVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    // Slight delay before showing assistant so it grabs attention
    const timer = setTimeout(() => setIsVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  const currentStep = STEPS[step];

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      const nextStep = step + 1;
      setStep(nextStep);

      const targetId = STEPS[nextStep].targetId;
      if (targetId) {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Apply highlight effect
          element.style.transition = 'all 0.4s ease';
          element.style.outline = '2px solid #a855f7';
          element.style.outlineOffset = '8px';
          element.style.boxShadow = '0 0 40px rgba(168,85,247,0.2)';
          
          setTimeout(() => {
            element.style.outline = '2px solid transparent';
            element.style.boxShadow = 'none';
          }, 2500);
        }
      }
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 32,
        right: 32,
        width: 340,
        zIndex: 9999,
        animation: 'slideUpBounce 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      }}
    >
      <div
        className="glass-card"
        style={{
          padding: 24,
          borderRadius: 20,
          border: '1px solid rgba(168,85,247,0.3)',
          boxShadow: '0 12px 40px rgba(124,58,237,0.15), 0 0 0 1px rgba(124,58,237,0.1) inset',
          background: 'linear-gradient(135deg, rgba(16,16,24,0.95), rgba(20,20,30,0.95))',
          backdropFilter: 'blur(20px)',
          position: 'relative'
        }}
      >
        {/* Dismiss Button */}
        <button
          onClick={handleDismiss}
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            transition: 'background 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(124,58,237,0.3)'
          }}>
            <Bot size={20} color="white" />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#a855f7', textTransform: 'uppercase', letterSpacing: 1 }}>AI Assistant</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'white' }}>{currentStep.title}</div>
          </div>
        </div>

        {/* Message */}
        <p style={{
          fontSize: 14,
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          marginBottom: 24,
          minHeight: 44 // prevent jumping
        }}>
          {currentStep.text}
        </p>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Progress dots */}
          <div style={{ display: 'flex', gap: 6 }}>
            {STEPS.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === step ? 16 : 6,
                  height: 6,
                  borderRadius: 3,
                  background: i === step ? '#a855f7' : 'rgba(168,85,247,0.2)',
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </div>

          {/* Action Button */}
          {currentStep.isLast ? (
            <Link href="/auth/signup">
              <button
                className="btn-primary"
                style={{ padding: '8px 16px', fontSize: 13, gap: 6, display: 'flex', alignItems: 'center' }}
              >
                <Sparkles size={14} /> Start Free
              </button>
            </Link>
          ) : (
            <button
              onClick={handleNext}
              className="btn-secondary"
              style={{
                padding: '8px 16px',
                fontSize: 13,
                fontWeight: 600,
                color: 'white',
                background: 'rgba(124,58,237,0.15)',
                border: '1px solid rgba(124,58,237,0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(124,58,237,0.25)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(124,58,237,0.15)'}
            >
              Next <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
