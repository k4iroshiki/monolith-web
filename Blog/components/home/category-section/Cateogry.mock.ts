import type { FeaturedArticle } from './Category';

/**
 * DUMMY DATA — for previewing layout/typography only.
 * Delete this file (and its import in page.tsx) once `/posts/featured` is
 * live on the Server. Cover images use picsum.photos as a placeholder —
 * swap for real `coverImage` values from the Post model.
 */
export const MOCK_FEATURED_ARTICLES: FeaturedArticle[] = [
  {
    id: 'dev-1',
    slug: 'migrating-card-grid-to-css-modules',
    title: 'Migrating the Card Grid to CSS Modules',
    excerpt:
      'Tailwind utilities were fine for color and type, but layout math for the poly-variant card grid kept fighting the utility-class approach. Here\'s why CSS Modules won.',
    category: 'development',
    status: 'RESOLVED',
    publishedAt: '2026-07-02',
    readTimeMinutes: 6,
    coverImage: 'https://picsum.photos/seed/kairoshi-dev-1/800/450',
  },
  {
    id: 'dev-2',
    slug: 'why-the-detail-panel-skips-portals',
    title: "Why the Detail Panel Doesn't Use Portals",
    excerpt:
      'A split-view master-detail layout looks like a portal problem at first glance. It isn\'t — and forcing one in cost a week of z-index debugging.',
    category: 'development',
    status: 'ONGOING',
    publishedAt: '2026-07-14',
    readTimeMinutes: 8,
    coverImage: 'https://picsum.photos/seed/kairoshi-dev-2/800/450',
  },
  {
    id: 'dev-3',
    slug: 'debugging-a-race-condition-in-the-contact-form',
    title: 'Debugging a Race Condition in the Contact Form State Machine',
    excerpt:
      'IDLE → FOCUSED → PROCESSING → RESOLVED looked airtight on paper. Two rapid submits later, it wasn\'t. A short post-mortem.',
    category: 'development',
    status: 'RESOLVED',
    publishedAt: '2026-07-29',
    readTimeMinutes: 5,
    coverImage: null,
  },
  {
    id: 'creativity-1',
    slug: 'choosing-one-accent-color-and-sticking-to-it',
    title: 'Choosing One Accent Color and Sticking to It',
    excerpt:
      'The dual-axis color system exists because two contrasting accents kept competing for attention. One family, split by tint, fixed it immediately.',
    category: 'creativity',
    status: 'RESOLVED',
    publishedAt: '2026-06-18',
    readTimeMinutes: 4,
    coverImage: 'https://picsum.photos/seed/kairoshi-creativity-1/800/450',
  },
  {
    id: 'creativity-2',
    slug: 'what-neverness-to-everness-taught-me-about-restraint',
    title: 'What Neverness to Everness Taught Me About Restraint',
    excerpt:
      'Borrowing a layout language without borrowing the narrative theme is harder than it sounds. Notes on where the line actually is.',
    category: 'creativity',
    status: 'ONGOING',
    publishedAt: '2026-08-03',
    readTimeMinutes: 7,
    coverImage: 'https://picsum.photos/seed/kairoshi-creativity-2/800/450',
  },
  {
    id: 'creativity-3',
    slug: 'redrawing-the-skill-grid-three-times',
    title: 'Redrawing the Skill Grid Three Times Before It Felt Right',
    excerpt:
      'The first version looked like a resume. The second looked like a game HUD. The third one finally looked like Kairoshi.',
    category: 'creativity',
    status: 'RESOLVED',
    publishedAt: '2026-08-11',
    readTimeMinutes: 5,
    coverImage: null,
  },
];