import { PageHeader } from '@/components/page-header/PageHeader';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { VisitorsChart } from '@/components/dashboard/visitors-chart';
import { ActionPanel, type ActionItem } from '@/components/dashboard/action-panel';
import { RecentList, type RecentRow } from '@/components/dashboard/recent-list';
import {
  getVisitorSummary,
  getVisitorSeries,
  parseVisitorRange,
  type VisitorSummary,
} from '@/lib/api/analytics';
import {
  getDashboardStatsDetailed,
  type DashboardStatsDetailed,
} from '@/lib/api/stats';
import { getPostsAdmin, type PostSummary } from '@/lib/api/posts';
import { getContacts, type Contact } from '@/lib/api/contacts';
import styles from './page.module.css';

interface DashboardPageProps {
  searchParams: Promise<{ range?: string }>;
}

function statusTone(status: string): RecentRow['tone'] {
  switch (status) {
    case 'ACTIVE': return 'success';
    case 'ONGOING': return 'warning';
    case 'CRITICAL': return 'danger';
    default: return 'neutral';
  }
}

function uniqueGroups(posts: PostSummary[], predicate: (p: PostSummary) => boolean): number {
  const groups = new Set<string>();
  posts.forEach((p) => {
    if (predicate(p)) groups.add(p.translationGroupId);
  });
  return groups.size;
}

export default async function AdminDashboard({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
  const range = parseVisitorRange(params.range);

  let stats: DashboardStatsDetailed | null = null;
  let summary: VisitorSummary | null = null;
  let seriesDates: string[] = [];
  let seriesOracle: number[] = [];
  let seriesAether: number[] = [];
  let posts: PostSummary[] | null = null;
  let contacts: Contact[] | null = null;
  let statsError = false;
  let summaryError = false;
  let seriesError = false;
  let postsError = false;
  let contactsError = false;

  const [statsTask, summaryTask, seriesTask, postsTask, contactsTask] = await Promise.allSettled([
    getDashboardStatsDetailed(),
    getVisitorSummary(),
    getVisitorSeries(range),
    getPostsAdmin({ limit: 100 }),
    getContacts({ limit: 5 }),
  ]);

  if (statsTask.status === 'fulfilled') stats = statsTask.value;
  else statsError = true;
  if (summaryTask.status === 'fulfilled') summary = summaryTask.value;
  else summaryError = true;
  if (seriesTask.status === 'fulfilled') {
    const series = seriesTask.value;
    seriesDates = series.sites.ORACLE.map((p) => p.date);
    seriesOracle = series.sites.ORACLE.map((p) => p.visitors);
    seriesAether = series.sites.AETHER.map((p) => p.visitors);
  } else {
    seriesError = true;
  }
  if (postsTask.status === 'fulfilled') posts = postsTask.value.data;
  else postsError = true;
  if (contactsTask.status === 'fulfilled') contacts = contactsTask.value.data;
  else contactsError = true;

  const sites = summary?.sites;
  const visitorsToday =
    sites ? (sites.ORACLE?.today ?? 0) + (sites.AETHER?.today ?? 0) : null;
  const visitorsYesterday =
    sites ? (sites.ORACLE?.yesterday ?? 0) + (sites.AETHER?.yesterday ?? 0) : null;
  const spark = seriesDates.length > 0
    ? seriesOracle.map((v, i) => v + (seriesAether[i] ?? 0)).slice(-7)
    : undefined;

  const publishedCount = stats?.posts
    ? (stats.posts.byStatus.active ?? 0) +
      (stats.posts.byStatus.ongoing ?? 0) +
      (stats.posts.byStatus.resolved ?? 0)
    : null;
  const unreadCount = stats?.contacts?.unread ?? null;
  const pendingCount = stats?.reports?.pending ?? null;

  const actionItems: ActionItem[] = [
    {
      id: 'contacts-unread',
      label: 'Unread contact messages',
      count: unreadCount,
      href: '/contacts?status=UNREAD',
    },
    {
      id: 'reports-pending',
      label: 'Pending bug reports',
      count: pendingCount,
      href: '/reports?status=PENDING',
    },
    {
      id: 'articles-draft',
      label: 'Articles in draft',
      count: posts ? uniqueGroups(posts, (p) => p.status === 'DRAFT') : null,
      href: '/articles?status=DRAFT',
    },
    {
      id: 'articles-missing-en',
      label: 'Articles without an EN version',
      count: posts
        ? uniqueGroups(
            posts,
            (p) => !(p.availableLanguages ?? []).some((l) => l.language === 'EN'),
          )
        : null,
      href: '/articles',
    },
  ];

  const recentArticles: RecentRow[] | null = posts
    ? posts.slice(0, 5).map((p) => ({
        id: p.id,
        title: p.title,
        secondary: p.slug,
        meta: (p.publishedAt ?? p.createdAt).slice(0, 10),
        href: `/articles/${p.slug}/edit`,
        statusLabel: p.status,
        tone: statusTone(p.status),
      }))
    : null;

  const recentContacts: RecentRow[] | null = contacts
    ? contacts.slice(0, 5).map((c) => ({
        id: c.id,
        title: c.name,
        secondary: c.subject,
        meta: c.createdAt.slice(0, 10),
        href: '/contacts',
        statusLabel: c.status,
        tone: c.status === 'UNREAD' ? 'warning' : 'neutral',
      }))
    : null;

  const aetherEmpty = seriesAether.length > 0 && seriesAether.every((v) => v === 0);

  const rangeLinks = (['7d', '30d', '90d'] as const).map((r) => ({
    label: r.replace('d', 'H'),
    href: `/dashboard?range=${r}`,
    active: range === r,
  }));

  return (
    <div className={styles.container}>
      <PageHeader
        title="Dashboard"
        subtitle="Visitor estimates, content status, and items needing attention."
      />
      <div className={styles.gridWrap}>
        <div className={styles.grid}>
          <KpiCard
            className={styles.span3}
            index={0}
            title="Visitors today"
            tag="estimate"
            value={visitorsToday}
            error={summaryError ? 'Visitor stats unavailable.' : null}
            spark={spark}
            sparkLabel="Visitors, last 7 days"
            footnote={
              visitorsToday !== null
                ? `unique-visitor estimate · yesterday ${visitorsYesterday}`
                : undefined
            }
          />
          <KpiCard
            className={styles.span3}
            index={1}
            title="Published articles"
            tag="blog"
            value={publishedCount}
            error={stats?.posts === null ? 'Article stats unavailable.' : null}
            href="/articles"
            linkLabel="Open articles"
          />
          <KpiCard
            className={styles.span3}
            index={2}
            title="Unread messages"
            tag="contacts"
            value={unreadCount}
            error={stats?.contacts === null ? 'Contact stats unavailable.' : null}
            href="/contacts?status=UNREAD"
            linkLabel="Open contacts"
          />
          <KpiCard
            className={styles.span3}
            index={3}
            title="Pending reports"
            tag="bugs"
            value={pendingCount}
            error={stats?.reports === null ? 'Report stats unavailable.' : null}
            accent={typeof pendingCount === 'number' && pendingCount > 0}
            href="/reports?status=PENDING"
            linkLabel="Open reports"
          />

          <VisitorsChart
            className={styles.span8}
            index={4}
            dates={seriesDates}
            oracle={seriesOracle}
            aether={seriesAether}
            aetherEmpty={aetherEmpty}
            range={range}
            rangeLinks={rangeLinks}
            error={seriesError ? 'Visitor chart unavailable.' : null}
          />

          <ActionPanel
            className={styles.span4}
            index={5}
            items={actionItems}
            error={statsError && postsError ? 'Counts are unavailable.' : null}
            partialError={statsError || postsError}
          />

          <RecentList
            className={styles.span6}
            index={6}
            title="Latest articles"
            tag="blog"
            rows={recentArticles}
            error={postsError ? 'Article list unavailable.' : null}
            emptyText="No articles yet"
            emptyHint="Create your first article to see it here."
          />

          <RecentList
            className={styles.span6}
            index={7}
            title="Recent contacts"
            tag="inbox"
            rows={recentContacts}
            error={contactsError ? 'Contact list unavailable.' : null}
            emptyText="No messages yet"
            emptyHint="New messages from the contact form appear here."
          />
        </div>
      </div>
    </div>
  );
}
