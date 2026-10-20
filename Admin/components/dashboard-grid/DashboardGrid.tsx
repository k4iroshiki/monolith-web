"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Activity, FileText, Plus, X } from 'lucide-react';
import type { DashboardStats } from '../../lib/api/stats';
import styles from './DashboardGrid.module.css';

/* ─── Types ─────────────────────────────────────────────────────────────── */

/** Pembungkus data per-widget: tiap widget punya state loading/error sendiri. */
export interface Resource<T> {
  data: T | null;
  isLoading?: boolean;
  error?: string | null;
}

export type HealthState = 'ACTIVE' | 'ALERT';

export interface HealthSnapshot {
  api: HealthState;
  database: HealthState;
  /** ISO 8601, e.g. "2026-10-04T10:42:00Z" */
  checkedAt: string;
}

export interface ContentItem {
  id: string;
  kind: 'project' | 'article';
  title: string;
  status: string; // e.g. "resolved" | "ongoing" | "draft"
  category: string | null;
  tags: string[];
  views: number;
  publishedAt: string | null; // ISO 8601
}

export interface ActivityEntry {
  id: string;
  at: string; // ISO 8601
  event: string;
  level?: 'info' | 'warn' | 'error';
}

export type SectionKey = 'stats' | 'content' | 'activity' | 'health';

interface DashboardGridProps {
  stats: DashboardStats | null;
  statsLoading?: boolean;
  /** Pembagian project per intent. Jika kosong, dicoba dibaca dari stats.projects.byIntent */
  projectsByIntent?: Record<string, number>;
  content?: Resource<ContentItem[]>;
  activity?: Resource<ActivityEntry[]>;
  health?: Resource<HealthSnapshot>;
  onTriggerHealthCheck?: () => Promise<HealthSnapshot>;
  /** Default: router.refresh() */
  onRetry?: (section: SectionKey) => void;
}

/* ─── Constants & helpers ───────────────────────────────────────────────── */

const ROUTE_NEW_PROJECT = '/projects/new';
const ROUTE_NEW_REPORT = '/reports/new';

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

// Format deterministik (UTC) supaya tidak hydration mismatch
const day = (iso: string | null) => (iso ? iso.slice(0, 10) : '—');
const clock = (iso: string) => iso.slice(11, 19);
const clockShort = (iso: string) => iso.slice(11, 16);

type Tone = 'indigo' | 'violet' | 'amber' | 'red' | 'neutral';

const TONE_CLASS: Record<Tone, string> = {
  indigo: styles.toneIndigo,
  violet: styles.toneViolet,
  amber: styles.toneAmber,
  red: styles.toneRed,
  neutral: styles.toneNeutral,
};

function statusTone(status: string): Tone {
  switch (status.toLowerCase()) {
    case 'resolved': return 'indigo';
    case 'ongoing':  return 'amber';
    case 'active':   return 'indigo';
    case 'critical':  return 'red';
    case 'archived':  return 'neutral';
    default:         return 'neutral';
  }
}

function unique(values: Array<string | null | undefined>): string[] {
  return Array.from(new Set(values.filter((v): v is string => !!v)));
}

/* ─── Shared building blocks ────────────────────────────────────────────── */

function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={cx(styles.badge, TONE_CLASS[tone], 'font-mono')}>{children}</span>;
}

function Card({
  id, title, tag, className, children,
}: { id?: string; title: string; tag?: string; className?: string; children: ReactNode }) {
  const headingId = `${id ?? title}-heading`;
  return (
    <section id={id} className={cx(styles.card, className)} aria-labelledby={headingId}>
      <header className={styles.cardHeader}>
        <h2 id={headingId} className={`${styles.cardTitle} font-zzz text-white`}>{title}</h2>
        {tag && <span className={`${styles.cardTag} font-mono`}>{tag}</span>}
      </header>
      {children}
    </section>
  );
}

/** Menerapkan 3 state global: IS_LOADING → skeleton, HAS_ERROR → TRY AGAIN, IS_EMPTY → teks mono. */
function WidgetBody({
  isLoading, error, isEmpty, skeleton, onRetry, emptyText = 'No items found', children,
}: {
  isLoading?: boolean;
  error?: string | null;
  isEmpty?: boolean;
  skeleton: ReactNode;
  onRetry: () => void;
  emptyText?: string;
  children: ReactNode;
}) {
  if (isLoading) {
    return <div className={styles.body} aria-busy="true" aria-live="polite">{skeleton}</div>;
  }
  if (error) {
    return (
      <div className={cx(styles.body, styles.stateBox)} role="alert">
        <p className={`${styles.stateText} font-mono`}>{error}</p>
        <button type="button" className={`${styles.retryButton} font-mono`} onClick={onRetry}>
          [ TRY AGAIN ]
        </button>
      </div>
    );
  }
  if (isEmpty) {
    return (
      <div className={cx(styles.body, styles.stateBox)}>
        <p className={`${styles.stateText} font-mono`}>{emptyText}</p>
      </div>
    );
  }
  return <div className={styles.body}>{children}</div>;
}

/* ─── Skeletons (mengikuti bentuk widget aslinya) ───────────────────────── */

function SkeletonMetric() {
  return (
    <>
      <div className={cx(styles.skel, styles.skelMetric)} />
      <div className={cx(styles.skel, styles.skelBar)} />
      <div className={cx(styles.skel, styles.skelLine)} />
    </>
  );
}

function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={cx(styles.skel, styles.skelRow)} />
      ))}
    </>
  );
}

function SkeletonLog() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className={cx(styles.skel, styles.skelLogLine)} style={{ width: `${60 + ((i * 13) % 35)}%` }} />
      ))}
    </>
  );
}

/* ─── Filter chips ──────────────────────────────────────────────────────── */

function FilterChips({
  label, options, value, onChange,
}: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  if (options.length === 0) return null;
  return (
    <div className={styles.filterRow} role="group" aria-label={`${label} filter`}>
      <span className={`${styles.filterLabel} font-mono`}>{label}</span>
      <div className={styles.chips}>
        {['all', ...options].map((opt) => (
          <button
            key={opt}
            type="button"
            className={`${styles.chip} font-mono`}
            aria-pressed={value === opt}
            onClick={() => onChange(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ─── Slide-in detail panel (split view, bukan modal) ───────────────────── */

function DetailPanel({
  open, title, onClose, children,
}: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <aside
      className={cx(styles.panel, open && styles.panelOpen)}
      aria-label={title}
      aria-hidden={!open}
    >
      <header className={styles.panelHeader}>
        <h2 className={`${styles.panelTitle} font-zzz text-white`}>{title}</h2>
        <button ref={closeRef} type="button" className={styles.panelClose} onClick={onClose} aria-label="Close panel">
          <X size={18} />
        </button>
      </header>
      <div className={styles.panelBody}>{children}</div>
    </aside>
  );
}

/* ─── Main component ────────────────────────────────────────────────────── */

// Default module-level (referensinya stabil, jadi useEffect tidak looping).
const NOT_CONNECTED = 'Data source not connected.';
const NO_CONTENT: Resource<ContentItem[]> = { data: null, error: NOT_CONNECTED };
const NO_ACTIVITY: Resource<ActivityEntry[]> = { data: null, error: NOT_CONNECTED };
const NO_HEALTH: Resource<HealthSnapshot> = { data: null, error: NOT_CONNECTED };
const NOT_WIRED = async (): Promise<never> => { throw new Error(NOT_CONNECTED); };

export function DashboardGrid({
  stats, statsLoading, projectsByIntent,
  content = NO_CONTENT,
  activity = NO_ACTIVITY,
  health = NO_HEALTH,
  onTriggerHealthCheck = NOT_WIRED,
  onRetry,
}: DashboardGridProps) {
  const router = useRouter();
  const retry = useCallback(
    (section: SectionKey) => { if (onRetry) onRetry(section); else router.refresh(); },
    [onRetry, router],
  );

  /* ── Stats-derived metrics ── */
  const byStatus = (stats?.posts.byStatus ?? {}) as Record<string, number>;
  const resolvedCount = byStatus.resolved ?? 0;
  const ongoingCount = byStatus.ongoing ?? 0;
  const activeCount = byStatus.active ?? 0;
  const draftCount = byStatus.draft ?? 0;
  const totalPosts = stats?.posts.total ?? 0;
  const totalProjects = stats?.projects.total ?? 0;
  const intent: Record<string, number> =
    projectsByIntent ??
    (stats?.projects as unknown as { byIntent?: Record<string, number> } | undefined)?.byIntent ??
    {};
  const devCount = intent.development ?? 0;
  const designCount = intent.design ?? 0;
  const intentTotal = devCount + designCount;
  const statsError = !stats && !statsLoading ? 'Could not load stats.' : null;

  /* ── Health ── */
  const [healthSnap, setHealthSnap] = useState<HealthSnapshot | null>(health.data);
  useEffect(() => { setHealthSnap(health.data); }, [health.data]);
  const [checking, setChecking] = useState(false);
  const [healthActionError, setHealthActionError] = useState<string | null>(null);

  const runHealthCheck = async () => {
    if (checking) return;
    setChecking(true);
    setHealthActionError(null);
    try {
      setHealthSnap(await onTriggerHealthCheck());
    } catch {
      setHealthActionError('Health check failed. Try again.');
    } finally {
      setChecking(false);
    }
  };

  /* ── Content table: filters ── */
  const items = useMemo(() => content.data ?? [], [content.data]);
  const [category, setCategory] = useState('all');
  const [tag, setTag] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const categories = useMemo(() => unique(items.map((i) => i.category)), [items]);
  const statuses = useMemo(() => unique(items.map((i) => i.status)), [items]);
  const topTags = useMemo(() => {
    const freq = new Map<string, number>();
    items.forEach((i) => i.tags.forEach((t) => freq.set(t, (freq.get(t) ?? 0) + 1)));
    return Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t]) => t);
  }, [items]);

  const filtered = items.filter(
    (i) =>
      (category === 'all' || i.category === category) &&
      (statusFilter === 'all' || i.status === statusFilter) &&
      (tag === 'all' || i.tags.includes(tag)),
  );

  /* ── Panel selection ── */
  const [selected, setSelected] = useState<{ type: 'content'; id: string } | null>(null);
  const closePanel = useCallback(() => setSelected(null), []);

  const selectedContent = selected?.type === 'content' ? items.find((i) => i.id === selected.id) : undefined;
  const panelOpen = !!selectedContent;
  const panelTitle = selectedContent
    ? (selectedContent.kind === 'project' ? 'Project details' : 'Article details')
    : 'Details';

  return (
    <div className={cx(styles.shell, panelOpen && styles.shellSplit)}>
      <div className={styles.container}>
        {/* Header */}
        <header className={styles.headerArea}>
          <h1 className={`${styles.pageTitle} font-zzz text-white`}>Welcome back, Kairoshi</h1>
          <p className={`${styles.pageSubtitle} text-warm-silver/60 font-body`}>
            Overview of your articles, agent activity, and system health.
          </p>
        </header>

        <div className={styles.gridWrap}>
          <div className={styles.grid}>

            {/* ═══ A. Metric widgets (span 4 × 3) ═══ */}
            <Card id="metric-projects" title="Projects" tag="Portfolio" className={styles.span4}>
              <WidgetBody
                isLoading={statsLoading}
                error={statsError}
                isEmpty={!!stats && totalProjects === 0}
                skeleton={<SkeletonMetric />}
                onRetry={() => retry('stats')}
              >
                <p className={`${styles.metricValue} font-zzz`}>{totalProjects}</p>
                <div className={styles.segmentBar} role="img" aria-label={`${devCount} development, ${designCount} design`}>
                  {intentTotal > 0 && (
                    <>
                      <span className={styles.segDev} style={{ width: `${(devCount / intentTotal) * 100}%` }} />
                      <span className={styles.segDesign} style={{ width: `${(designCount / intentTotal) * 100}%` }} />
                    </>
                  )}
                </div>
                <ul className={styles.legend}>
                  <li className="font-mono"><span className={cx(styles.dot, styles.dotIndigo)} />development <b>{devCount}</b></li>
                  <li className="font-mono"><span className={cx(styles.dot, styles.dotViolet)} />design <b>{designCount}</b></li>
                </ul>
              </WidgetBody>
            </Card>

            <Card id="metric-posts" title="Articles" tag="Blog" className={styles.span4}>
              <WidgetBody
                isLoading={statsLoading}
                error={statsError}
                isEmpty={!!stats && totalPosts === 0}
                skeleton={<SkeletonMetric />}
                onRetry={() => retry('stats')}
              >
                <p className={`${styles.metricValue} font-zzz`}>{totalPosts}</p>
                <div className={styles.badgeRow}>
                  <Badge tone="indigo">RESOLVED {resolvedCount}</Badge>
                  <Badge tone="amber">ONGOING {ongoingCount}</Badge>
                </div>
              </WidgetBody>
            </Card>

            <Card id="metric-health" title="System" tag="API & Database" className={styles.span4}>
              <WidgetBody
                isLoading={health.isLoading}
                error={health.error}
                isEmpty={!healthSnap}
                skeleton={<SkeletonMetric />}
                onRetry={() => retry('health')}
              >
                {healthSnap && (
                  <>
                    <ul className={styles.healthList}>
                      <li>
                        <span className="font-mono">NestJS API</span>
                        <Badge tone={healthSnap.api === 'ACTIVE' ? 'amber' : 'red'}>{healthSnap.api}</Badge>
                      </li>
                      <li>
                        <span className="font-mono">Prisma DB</span>
                        <Badge tone={healthSnap.database === 'ACTIVE' ? 'amber' : 'red'}>{healthSnap.database}</Badge>
                      </li>
                    </ul>
                    <p className={`${styles.metricNote} font-mono`}>checked {clockShort(healthSnap.checkedAt)} UTC</p>
                  </>
                )}
              </WidgetBody>
            </Card>

            {/* ═══ B. Content table (span 8) + AI activity log (span 4) ═══ */}
            <Card id="content-table" title="Latest articles" tag="Blog posts" className={styles.span8}>
              <WidgetBody
                isLoading={content.isLoading}
                error={content.error}
                isEmpty={items.length === 0}
                skeleton={<SkeletonRows rows={6} />}
                onRetry={() => retry('content')}
                emptyText="No articles found"
              >
                <div className={styles.filters}>
                  <FilterChips label="Category" options={categories} value={category} onChange={setCategory} />
                  <FilterChips label="Tag" options={topTags} value={tag} onChange={setTag} />
                  <FilterChips label="Status" options={statuses} value={statusFilter} onChange={setStatusFilter} />
                </div>

                {filtered.length === 0 ? (
                  <p className={`${styles.stateText} ${styles.inlineEmpty} font-mono`}>No items found</p>
                ) : (
                  <div className={styles.tableScroll}>
                    <table className={styles.table}>
                      <thead>
                        <tr className="font-mono">
                          <th scope="col">Title</th>
                          <th scope="col">Status</th>
                          <th scope="col">Tags</th>
                          <th scope="col">Published</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((item) => (
                          <tr
                            key={item.id}
                            className={cx(styles.row, selected?.type === 'content' && selected.id === item.id && styles.rowSelected)}
                            onClick={() => setSelected({ type: 'content', id: item.id })}
                          >
                            <td>
                              <button
                                type="button"
                                className={`${styles.titleButton} font-body`}
                                onClick={(e) => { e.stopPropagation(); setSelected({ type: 'content', id: item.id }); }}
                              >
                                {item.title}
                              </button>
                              <span className={`${styles.kind} font-mono`}>
                                {item.kind}{item.category ? ` / ${item.category}` : ''}
                              </span>
                            </td>
                            <td><Badge tone={statusTone(item.status)}>{item.status.toUpperCase()}</Badge></td>
                            <td className={`${styles.meta} font-mono`}>
                              {item.tags.slice(0, 2).join(', ') || '—'}
                              {item.tags.length > 2 && ` +${item.tags.length - 2}`}
                            </td>
                            <td className={`${styles.meta} font-mono`}>{day(item.publishedAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </WidgetBody>
            </Card>

            <Card id="ai-activity" title="Stigma agent log" tag="AI activity" className={styles.span4}>
              <WidgetBody
                isLoading={activity.isLoading}
                error={activity.error}
                isEmpty={!activity.data || activity.data.length === 0}
                skeleton={<SkeletonLog />}
                onRetry={() => retry('activity')}
              >
                <div className={styles.logWrap}>
                  <ul className={styles.logScroll} aria-label="AI agent activity, newest first" tabIndex={0}>
                    {activity.data?.map((entry) => (
                      <li key={entry.id} className={cx(styles.logLine, entry.level && styles[`log_${entry.level}`], 'font-mono')}>
                        <time dateTime={entry.at}>{clock(entry.at)}</time>
                        <span>{entry.event}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className={`${styles.metricNote} font-mono`}>timestamps in UTC</p>
              </WidgetBody>
            </Card>

            {/* ═══ C. Quick actions (span 12) ═══ */}
            <Card id="quick-actions" title="Quick actions" tag="Shortcuts" className={styles.span12}>
              <div className={styles.body}>
                <div className={styles.actionGrid}>
                  <Link href={ROUTE_NEW_PROJECT} className={cx(styles.actionBtn, styles.actionPrimary, 'font-zzz')}>
                    <Plus size={18} strokeWidth={2.5} /> New Project
                  </Link>
                  <Link href={ROUTE_NEW_REPORT} className={cx(styles.actionBtn, styles.actionMuted, 'font-zzz')}>
                    <FileText size={18} /> Write Report
                  </Link>
                  <button
                    type="button"
                    className={cx(styles.actionBtn, styles.actionMuted, 'font-zzz')}
                    onClick={runHealthCheck}
                    disabled={checking}
                  >
                    <Activity size={18} /> {checking ? 'Checking…' : 'Trigger DB Health Check'}
                  </button>
                </div>
                {healthActionError && (
                  <p className={`${styles.inlineError} font-mono`} role="alert">{healthActionError}</p>
                )}
                {healthSnap && !healthActionError && (
                  <p className={`${styles.metricNote} font-mono`} aria-live="polite">
                    last check {clockShort(healthSnap.checkedAt)} UTC: API {healthSnap.api}, DB {healthSnap.database}
                  </p>
                )}
              </div>
            </Card>

          </div>
        </div>
      </div>

      {/* Split view / slide-in panel */}
      <DetailPanel open={panelOpen} title={panelTitle} onClose={closePanel}>
        {selectedContent && (
          <>
            <h3 className={`${styles.detailTitle} font-body text-white`}>{selectedContent.title}</h3>
            <dl className={`${styles.detailList} font-mono`}>
              <div><dt>type</dt><dd>{selectedContent.kind}</dd></div>
              <div><dt>status</dt><dd><Badge tone={statusTone(selectedContent.status)}>{selectedContent.status.toUpperCase()}</Badge></dd></div>
              <div><dt>category</dt><dd>{selectedContent.category ?? '—'}</dd></div>
              <div><dt>published</dt><dd>{day(selectedContent.publishedAt)}</dd></div>
              <div><dt>id</dt><dd>{selectedContent.id}</dd></div>
            </dl>
            {selectedContent.tags.length > 0 && (
              <div className={styles.tagList}>
                {selectedContent.tags.map((t) => <span key={t} className={`${styles.tagPill} font-mono`}>{t}</span>)}
              </div>
            )}
            <Link
              href={`/${selectedContent.kind === 'project' ? 'projects' : 'articles'}/${selectedContent.id}`}
              className={cx(styles.actionBtn, styles.actionPrimary, 'font-zzz')}
            >
              Open in editor
            </Link>
          </>
        )}
      </DetailPanel>
    </div>
  );
}
