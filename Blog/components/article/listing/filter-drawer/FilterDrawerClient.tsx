'use client';

// =============================================================================
// FilterDrawerClient — client wrapper untuk FilterDrawer + FilterSidebar
// =============================================================================

import { FilterDrawer } from '../filter-drawer/FilterDrawer';
import { FilterSidebar } from '../article-filter/FilterSidebar';
import type { TagWithCount } from '@/types/post';

export interface FilterDrawerClientProps {
  tags: TagWithCount[];
}

export function FilterDrawerClient({ tags }: FilterDrawerClientProps) {
  return (
    <FilterDrawer>
      <FilterSidebar tags={tags} />
    </FilterDrawer>
  );
}
