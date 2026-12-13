import styles from "./loading.module.css";

export default function SeriesLoading() {
  return (
    <div className={styles.page} aria-busy="true" aria-live="polite">
      <div className={styles.rail}>
        <div className={styles.headerGrid}>
          <div className={styles.headerLeft}>
            <div className={`${styles.skeleton} ${styles.skBreadcrumb}`} />
            <div className={`${styles.skeleton} ${styles.skTitle}`} />
            <div className={`${styles.skeleton} ${styles.skDesc}`} />
          </div>
          <div className={styles.headerRight}>
            <div className={`${styles.skeleton} ${styles.skStat}`} />
            <div className={`${styles.skeleton} ${styles.skStat}`} />
          </div>
        </div>

        <div className={styles.list}>
          <div className={`${styles.skeleton} ${styles.skRow}`} />
          <div className={`${styles.skeleton} ${styles.skRow}`} />
          <div className={`${styles.skeleton} ${styles.skRow}`} />
        </div>
      </div>
    </div>
  );
}
