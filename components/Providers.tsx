'use client';

import { useState } from 'react';
import { LoadingProvider } from '@/context/LoadingContext';
import ErrorBoundary from './ErrorBoundary';
import SplashScreen from './SplashScreen';
import ClickSoundProvider from './ClickSoundProvider';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <ErrorBoundary>
      <LoadingProvider>
        <ClickSoundProvider />
        {/* Splash only shows on initial load; LoadingScreen is managed by the context */}
        {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
        {children}
      </LoadingProvider>
    </ErrorBoundary>
  );
}
