import { ArrowDownToLine, Calendar, Filter, Plus, FileText, CheckCircle, Activity, LayoutGrid } from 'lucide-react';
import type { DashboardStats } from '../../lib/api/stats';
import styles from './DashboardGrid.module.css';

interface DashboardGridProps {
  stats: DashboardStats | null;
}

export function DashboardGrid({ stats }: DashboardGridProps) {
  const draftCount = stats?.posts.byStatus?.draft ?? 0;
  const totalPosts = stats?.posts.total ?? 0;
  const totalProjects = stats?.projects.total ?? 0;
  const unreadContacts = stats?.contacts.unread ?? 0;
  const pendingReports = stats?.reports.pending ?? 0;
  return (
    <div className={styles.container}>
      {/* Header Area */}
      <div className={styles.headerArea}>
        <div>
          <h1 className={`${styles.greetingTitle} font-zzz text-white`}>Good Morning, Kairoshi!</h1>
          <p className={`${styles.greetingSubtitle} text-warm-silver/60 font-body`}>Here is an overview of your projects and articles today.</p>
        </div>
        <button className={`${styles.createButton} font-zzz font-bold`}>
          <Plus size={20} strokeWidth={3} /> Create New
        </button>
      </div>

      {/* Action Bar */}
      <div className={styles.actionBar}>
        <button className={`${styles.actionButton} font-body font-medium`}>
          <Filter size={16} /> Filter
        </button>
        <button className={`${styles.actionButton} font-body font-medium`}>
          <Calendar size={16} /> Monthly
        </button>
        <div className={styles.spacer}></div>
        <button className={`${styles.actionButton} font-body font-medium`}>
          <ArrowDownToLine size={16} /> Download Data
        </button>
      </div>

      {/* Bento Grid layout */}
      <div className={styles.bentoGrid}>

        {/* Card 1: Draft Articles — stat card with prima accent */}
        <div className={styles.card}>
          <div className={styles.ambientGlow}></div>
          <div className={styles.cardHeader}>
            <h3 className={`${styles.cardTitle} font-zzz text-white`}>Draft Articles</h3>
            <span className={`${styles.cardBadge} font-mono font-bold`}>Blog</span>
          </div>
          <div className={styles.cardContentCenter}>
            <Activity size={52} strokeWidth={1.5} style={{ color: 'var(--color-prima)', opacity: 0.4, marginBottom: '1rem' }} />
            <div className={`${styles.statValue} font-zzz`}>{draftCount}</div>
            <p className={`${styles.statLabel} font-mono`}>Pending Review</p>
          </div>
        </div>

        {/* Card 2: Orange Highlight — System Status */}
        <div className={`${styles.card} ${styles.highlightCard}`}>
          <div className={styles.decorIcon}>
            <LayoutGrid size={160} className="text-white" />
          </div>
          <div className={styles.cardHeader}>
            <div className={styles.iconBox}>
              <span className={styles.pulseDot}></span>
            </div>
              <span className={`${styles.cardBadge} ${styles.cardBadgeOnHighlight} font-mono font-bold backdrop-blur-md`}>SYSTEM STATUS</span>
          </div>
          <div>
            <h3 className={`${styles.highlightTitle} font-zzz`}>All Systems Go</h3>
            <p className="text-sm font-medium text-white/90 leading-relaxed font-body">
              {totalPosts} articles · {totalProjects} projects · {unreadContacts} unread messages · {pendingReports} pending reports.
            </p>
          </div>
        </div>

        {/* Card 3: Traffic Insights — bar chart with prima bars */}
        <div className={styles.card}>
          <div className={styles.ambientGlow}></div>
          <div className={styles.cardHeader}>
            <h3 className={`${styles.cardTitle} font-zzz text-white`}>Traffic Insights</h3>
            <span className={`${styles.cardBadge} font-mono font-bold`}>Web</span>
          </div>
          <div className={styles.chartContainer}>
            <div className={styles.chartStats}>
              <span className={`${styles.chartValue} font-zzz`}>85%</span>
              <span className={`${styles.chartDiff} font-mono font-bold`}>+0.75%</span>
            </div>
            {/* Styled Bar Chart — prima orange bars */}
            <div className={styles.chartBars}>
              <div className={styles.bar} style={{ height: '30%' }}></div>
              <div className={styles.bar} style={{ height: '50%' }}></div>
              <div className={styles.bar} style={{ height: '40%' }}></div>
              <div className={styles.bar} style={{ height: '70%' }}></div>
              <div className={styles.bar} style={{ height: '60%' }}></div>
              <div className={`${styles.bar} ${styles.barActive}`} style={{ height: '95%' }}></div>
            </div>
          </div>
        </div>

        {/* Card 4: Project Progress */}
        <div className={styles.card}>
          <div className={styles.ambientGlow}></div>
          <div className={styles.cardHeader}>
            <h3 className={`${styles.cardTitle} font-zzz text-white`}>Project Progress</h3>
            <button className="text-warm-silver/40 hover:text-warm-silver transition-colors cursor-pointer bg-transparent border-none font-mono text-lg">•••</button>
          </div>
          <div className={styles.progressList}>
            <div className={styles.progressItem}>
              <div className={`${styles.progressIcon} text-prima`} style={{ backgroundColor: 'rgba(92, 107, 192, 0.1)', border: '1px solid rgba(92, 107, 192, 0.2)' }}>
                <CheckCircle size={20} />
              </div>
              <div className={styles.progressContent}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <p className={`${styles.progressTitle} font-body font-semibold text-white`} style={{ marginBottom: 0 }}>Portfolio Redesign</p>
                  <span className={`${styles.progressPercent} font-mono`}>85%</span>
                </div>
                <div className={styles.progressTrack}>
                  <div className={styles.progressFill} style={{ width: '85%', backgroundColor: 'var(--color-prima)' }}>
                    <div className={styles.progressFillInner}></div>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.progressItem}>
              <div className={`${styles.progressIcon} text-prima`} style={{ backgroundColor: 'rgba(134, 118, 217, 0.1)', border: '1px solid rgba(134, 118, 217, 0.2)' }}>
                <FileText size={20} />
              </div>
              <div className={styles.progressContent}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <p className={`${styles.progressTitle} font-body font-semibold text-white`} style={{ marginBottom: 0 }}>Blog Integration</p>
                  <span className={`${styles.progressPercent} font-mono`}>40%</span>
                </div>
                <div className={styles.progressTrack}>
                  <div className={styles.progressFill} style={{ width: '40%', backgroundColor: 'var(--color-prima)' }}>
                    <div className={styles.progressFillInner}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
