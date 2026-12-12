'use client';

import { useRouter } from 'next/navigation';
import { EmptyState } from './EmptyState';

export function EmptyStateWrapper() {
  const router = useRouter();

  return (
    <EmptyState
      onClearFilters={() => router.push('/articles')}
    />
  );
}
