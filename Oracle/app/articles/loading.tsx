import styles from "./loading.module.css";

export default function ArticlesLoading() {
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
            <div className={`${styles.skeleton} ${styles.skStat}`} />
          </div>
        </div>

        <div className={styles.bodyGrid}>
          <div className={styles.main}>
            <div className={`${styles.skeleton} ${styles.skHighlight}`} />
            <div className={`${styles.skeleton} ${styles.skCard}`} />
            <div className={`${styles.skeleton} ${styles.skCard}`} />
            <div className={`${styles.skeleton} ${styles.skCard}`} />
          </div>
          <div className={styles.sidebar}>
            <div className={`${styles.skeleton} ${styles.skInput}`} />
            <div className={`${styles.skeleton} ${styles.skGroup}`} />
            <div className={`${styles.skeleton} ${styles.skGroup}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
