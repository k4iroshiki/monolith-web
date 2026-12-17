import { PageHeader } from '@/components/page-header/PageHeader';
import styles from './page.module.css';

export default function DashboardLoading() {
  return (
    <div className={styles.container}>
      <PageHeader title="Dashboard" subtitle="Loading dashboard data" />
      <div className={styles.gridWrap}>
        <div className={styles.grid}>
          {['kpi-visitors', 'kpi-articles', 'kpi-contacts', 'kpi-reports'].map((id) => (
            <section key={id} className={styles.span3} aria-busy="true" aria-hidden="true">
              <div className={styles.skelBlock} />
            </section>
          ))}
          <section className={styles.span8} aria-busy="true" aria-hidden="true">
            <div className={styles.skelBlockTall} />
          </section>
          <section className={styles.span4} aria-busy="true" aria-hidden="true">
            <div className={styles.skelBlockTall} />
          </section>
          <section className={styles.span6} aria-busy="true" aria-hidden="true">
            <div className={styles.skelBlockMid} />
          </section>
          <section className={styles.span6} aria-busy="true" aria-hidden="true">
            <div className={styles.skelBlockMid} />
          </section>
        </div>
      </div>
    </div>
  );
}
