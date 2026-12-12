'use client';

import { AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

export function AnimationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <div key={pathname} style={{ display: 'contents' }}>
        {children}
      </div>
    </AnimatePresence>
  );
}
