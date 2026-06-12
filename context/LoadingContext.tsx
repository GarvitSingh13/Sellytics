'use client';

import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
} from 'react';
import { usePathname } from 'next/navigation';
import LoadingScreen from '@/components/LoadingScreen';

interface LoadingCtx {
  showLoading: () => void;
  hideLoading: () => void;
}

const LoadingContext = createContext<LoadingCtx>({
  showLoading: () => {},
  hideLoading: () => {},
});

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [exiting, setExiting] = useState(false);
  const pathname = usePathname();

  // Refs so callbacks always see current values without re-creating
  const minDoneRef = useRef(false);
  const actionDoneRef = useRef(false);
  const activeRef = useRef(false);
  const minTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeNow = useCallback(() => {
    setExiting(true);
    setTimeout(() => {
      setIsLoading(false);
      setExiting(false);
      activeRef.current = false;
    }, 320);
  }, []);

  // When pathname changes the new page has rendered — signal action done
  useEffect(() => {
    if (activeRef.current) {
      actionDoneRef.current = true;
      if (minDoneRef.current) closeNow();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const showLoading = useCallback(() => {
    if (activeRef.current) return; // prevent double-trigger
    minDoneRef.current = false;
    actionDoneRef.current = false;
    activeRef.current = true;
    setExiting(false);
    setIsLoading(true);

    if (minTimerRef.current) clearTimeout(minTimerRef.current);

    // Minimum 2-second display (fast but smooth)
    minTimerRef.current = setTimeout(() => {
      minDoneRef.current = true;
      if (actionDoneRef.current) closeNow();
    }, 2000);
  }, [closeNow]);

  const hideLoading = useCallback(() => {
    if (!activeRef.current) return;
    actionDoneRef.current = true;
    if (minDoneRef.current) closeNow();
    // else: still waiting for 5s minimum — timer will close it
  }, [closeNow]);

  return (
    <LoadingContext.Provider value={{ showLoading, hideLoading }}>
      {children}
      {isLoading && <LoadingScreen exiting={exiting} />}
    </LoadingContext.Provider>
  );
}

export const useLoading = () => useContext(LoadingContext);
