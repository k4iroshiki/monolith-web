import Link from 'next/link';
import { PageHeader } from '@/components/page-header/PageHeader';
import { VisitorsChart } from '@/components/dashboard/visitors-chart';
import MagicBento, { type MagicBentoItem } from '@/components/bento-effect/BentoEffect';
import { CountUp } from '@/components/motion/CountUp';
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

function statusTone(status: string) {
  switch (status) {
    case 'ACTIVE':    return 'success';
    case 'ONGOING':   return 'warning';
    case 'CRITICAL':  return 'danger';
    default:          return 'neutral';
  }
}

function uniqueGroups(posts: PostSummary[], predicate: (p: PostSummary) => boolean): number {
  const groups = new Set<string>();
  posts.forEach((p) => { if (predicate(p)) groups.add(p.translationGroupId); });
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

  if (statsTask.status === 'fulfilled') stats = statsTask.value; else statsError = true;
  if (summaryTask.status === 'fulfilled') summary = summaryTask.value; else summaryError = true;
  if (seriesTask.status === 'fulfilled') {
    const series = seriesTask.value;
    seriesDates = series.sites.ORACLE.map((p) => p.date);
    seriesOracle = series.sites.ORACLE.map((p) => p.visitors);
    seriesAether = series.sites.AETHER.map((p) => p.visitors);
  } else seriesError = true;
  if (postsTask.status === 'fulfilled') posts = postsTask.value.data; else postsError = true;
  if (contactsTask.status === 'fulfilled') contacts = contactsTask.value.data; else contactsError = true;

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
  const unreadCount  = stats?.contacts?.unread ?? null;
  const pendingCount = stats?.reports?.pending ?? null;

  const aetherEmpty = seriesAether.length > 0 && seriesAether.every((v) => v === 0);
  const rangeLinks = (['7d', '30d', '90d'] as const).map((r) => ({
    label: r.replace('d', 'H'),
    href:  `/dashboard?range=${r}`,
    active: range === r,
  }));

  const actionItems = [
    { id: 'contacts-unread',      label: 'Unread contact messages',       count: unreadCount,  href: '/contacts?status=UNREAD' },
    { id: 'reports-pending',      label: 'Pending bug reports',            count: pendingCount, href: '/reports?status=PENDING' },
    { id: 'articles-draft',       label: 'Articles in draft',              count: posts ? uniqueGroups(posts, (p) => p.status === 'DRAFT') : null, href: '/articles?status=DRAFT' },
    { id: 'articles-missing-en',  label: 'Articles without an EN version', count: posts ? uniqueGroups(posts, (p) => !(p.availableLanguages ?? []).some((l) => l.language === 'EN')) : null, href: '/articles' },
  ];

  const recentArticles = posts
    ? posts.slice(0, 5).map((p) => ({
        id: p.id,
        title: p.title,
        secondary: p.slug,
        meta: (p.publishedAt ?? p.createdAt).slice(0, 10),
        href: `/articles/${p.slug}/edit`,
        statusLabel: p.status,
        tone: statusTone(p.status) as 'success' | 'warning' | 'danger' | 'neutral',
      }))
    : null;

  const recentContacts = contacts
    ? contacts.slice(0, 5).map((c) => ({
        id: c.id,
        title: c.name,
        secondary: c.subject,
        meta: c.createdAt.slice(0, 10),
        href: '/contacts',
        statusLabel: c.status,
        tone: (c.status === 'UNREAD' ? 'warning' : 'neutral') as 'warning' | 'neutral',
      }))
    : null;

  const pendingTotal = actionItems.reduce((acc, item) => acc + (item.count ?? 0), 0);

  const bentoItems: MagicBentoItem[] = [
    {
      id: 'kpi-visitors',
      label: 'Visitors today',
      content: (
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Visitors today</span>
            <span className={styles.kpiTag}>estimate</span>
          </div>
          {summaryError ? (
            <p className={styles.kpiError}>Visitor stats unavailable.</p>
          ) : (
            <>
              <p className={styles.kpiValue}><CountUp value={visitorsToday} /></p>
              {spark && spark.length > 1 && (
                <svg className={styles.spark} viewBox="0 0 100 24" preserveAspectRatio="none" aria-label="Visitors last 7 days">
                  <polyline
                    className={styles.sparkLine}
                    points={spark.map((v, i) => {
                      const max = Math.max(...spark, 1);
                      const x = spark.length > 1 ? (i / (spark.length - 1)) * 100 : 0;
                      const y = 22 - (v / max) * 20;
                      return `${x.toFixed(1)},${y.toFixed(1)}`;
                    }).join(' ')}
                    fill="none"
                  />
                </svg>
              )}
              {visitorsToday !== null && (
                <p className={styles.kpiNote}>unique-visitor estimate · yesterday {visitorsYesterday}</p>
              )}
            </>
          )}
        </div>
      ),
      colSpan: 1,
    },
    {
      id: 'kpi-articles',
      label: 'Published articles',
      href: '/articles',
      content: (
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Published articles</span>
            <span className={styles.kpiTag}>blog</span>
          </div>
          {stats?.posts === null ? (
            <p className={styles.kpiError}>Article stats unavailable.</p>
          ) : (
            <>
              <p className={styles.kpiValue}><CountUp value={publishedCount} /></p>
              <span className={styles.kpiLink}>Open articles</span>
            </>
          )}
        </div>
      ),
      colSpan: 1,
    },
    {
      id: 'kpi-messages',
      label: 'Unread messages',
      href: '/contacts?status=UNREAD',
      content: (
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Unread messages</span>
            <span className={styles.kpiTag}>contacts</span>
          </div>
          {stats?.contacts === null ? (
            <p className={styles.kpiError}>Contact stats unavailable.</p>
          ) : (
            <>
              <p className={styles.kpiValue}><CountUp value={unreadCount} /></p>
              <span className={styles.kpiLink}>Open contacts</span>
            </>
          )}
        </div>
      ),
      colSpan: 1,
    },
    {
      id: 'kpi-reports',
      label: 'Pending reports',
      href: '/reports?status=PENDING',
      content: (
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Pending reports</span>
            <span className={styles.kpiTag}>bugs</span>
          </div>
          {stats?.reports === null ? (
            <p className={styles.kpiError}>Report stats unavailable.</p>
          ) : (
            <>
              <p className={`${styles.kpiValue} ${typeof pendingCount === 'number' && pendingCount > 0 ? styles.kpiValueAccent : ''}`}>
                <CountUp value={pendingCount} />
              </p>
              <span className={styles.kpiLink}>Open reports</span>
            </>
          )}
        </div>
      ),
      colSpan: 1,
    },
    {
      id: 'visitors-chart',
      content: (
        <VisitorsChart
          dates={seriesDates}
          oracle={seriesOracle}
          aether={seriesAether}
          aetherEmpty={aetherEmpty}
          range={range}
          rangeLinks={rangeLinks}
          error={seriesError ? 'Visitor chart unavailable.' : null}
        />
      ),
      colSpan: 3,
      rowSpan: 2,
    },
    {
      id: 'action-panel',
      content: (
        <div className={styles.actionCard}>
          <div className={styles.kpiHeader}>
            <span className={`${styles.kpiTitle} ${pendingTotal > 0 ? styles.kpiTitleAccent : ''}`}>
              Needs attention
            </span>
            <span className={styles.kpiTag}>queue</span>
          </div>
          {statsError && postsError ? (
            <p className={styles.kpiError}>Counts are unavailable.</p>
          ) : (
            <ul className={styles.actionList} role="list">
              {actionItems.map((item) => (
                <li key={item.id}>
                  <Link href={item.href} className={styles.actionRow}>
                    <span className={styles.actionLabel}>{item.label}</span>
                    <span className={`${styles.actionCount} ${item.count ? styles.actionCountHot : ''}`}>
                      <CountUp value={item.count} fallback="-" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ),
      colSpan: 1,
      rowSpan: 2,
    },
    {
      id: 'recent-articles',
      content: (
        <div className={styles.recentCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Latest articles</span>
            <span className={styles.kpiTag}>blog</span>
          </div>
          {postsError ? (
            <p className={styles.kpiError}>Article list unavailable.</p>
          ) : !recentArticles || recentArticles.length === 0 ? (
            <p className={styles.kpiNote}>No articles yet</p>
          ) : (
            <ul className={styles.recentList} role="list">
              {recentArticles.map((row) => (
                <li key={row.id}>
                  <Link href={row.href} className={styles.recentRow}>
                    <span className={styles.recentMain}>
                      <span className={styles.recentTitle}>{row.title}</span>
                      <span className={styles.recentSecondary}>{row.secondary}</span>
                    </span>
                    <span className={styles.recentAside}>
                      <span className={`${styles.badge} ${styles[`tone-${row.tone}`]}`}>{row.statusLabel}</span>
                      <span className={styles.recentMeta}>{row.meta}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ),
      colSpan: 2,
    },
    {
      id: 'recent-contacts',
      content: (
        <div className={styles.recentCard}>
          <div className={styles.kpiHeader}>
            <span className={styles.kpiTitle}>Recent contacts</span>
            <span className={styles.kpiTag}>inbox</span>
          </div>
          {contactsError ? (
            <p className={styles.kpiError}>Contact list unavailable.</p>
          ) : !recentContacts || recentContacts.length === 0 ? (
            <p className={styles.kpiNote}>No messages yet</p>
          ) : (
            <ul className={styles.recentList} role="list">
              {recentContacts.map((row) => (
                <li key={row.id}>
                  <Link href={row.href} className={styles.recentRow}>
                    <span className={styles.recentMain}>
                      <span className={styles.recentTitle}>{row.title}</span>
                      <span className={styles.recentSecondary}>{row.secondary}</span>
                    </span>
                    <span className={styles.recentAside}>
                      <span className={`${styles.badge} ${styles[`tone-${row.tone}`]}`}>{row.statusLabel}</span>
                      <span className={styles.recentMeta}>{row.meta}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ),
      colSpan: 2,
    },
  ];

  return (
    <div className={styles.container}>
      <PageHeader
        title="Dashboard"
        subtitle="Visitor estimates, content status, and items needing attention."
      />
      <div className={styles.bentoWrap}>
        <MagicBento
          items={bentoItems}
          columns={4}
          rowHeight={190}
          gap={10}
          radius={8}
          theme="dark"
          glowColor="#3781FC"
          enableBorderGlow
          enableSpotlight
          enableTilt={false}
          enableMagnetism={false}
          clickEffect
          intro
        />
      </div>
    </div>
  );
}
