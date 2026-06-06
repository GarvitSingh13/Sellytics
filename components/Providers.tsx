'use client';

import { useState } from 'react';
import { LoadingProvider } from '@/context/LoadingContext';
import SplashScreen from './SplashScreen';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [splashDone, setSplashDone] = useState(false);

  return (
    <LoadingProvider>
      {/* Splash only shows on initial load; LoadingScreen is managed by the context */}
      {!splashDone && <SplashScreen onDone={() => setSplashDone(true)} />}
      {children}
    </LoadingProvider>
  );
}
