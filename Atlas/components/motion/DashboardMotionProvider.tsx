"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

interface DashboardMotionContextValue {
  /** True hanya pada mount awal shell (hard reload / post-login); false saat navigasi client. */
  isInitialLoad: boolean;
}

const DashboardMotionContext = createContext<DashboardMotionContextValue>({
  isInitialLoad: true,
});

export function DashboardMotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const initialPathnameRef = useRef(pathname);
  const hasNavigatedRef = useRef(false);

  useEffect(() => {
    if (pathname !== initialPathnameRef.current) {
      hasNavigatedRef.current = true;
    }
  }, [pathname]);

  const isInitialLoad = !hasNavigatedRef.current && pathname === initialPathnameRef.current;

  return (
    <DashboardMotionContext.Provider value={{ isInitialLoad }}>
      {children}
    </DashboardMotionContext.Provider>
  );
}

export function useDashboardMotion() {
  return useContext(DashboardMotionContext);
}
