import styles from "./loading.module.css";

export default function SeriesDetailLoading() {
  return (
    <div className={styles.page} aria-busy="true" aria-live="polite">
      <div className={styles.rail}>
        <div className={styles.headerGrid}>
          <div className={styles.headerLeft}>
            <div className={`${styles.skeleton} ${styles.skBreadcrumb}`} />
            <div className={`${styles.skeleton} ${styles.skTitle}`} />
            <div className={`${styles.skeleton} ${styles.skDesc}`} />
            <div className={`${styles.skeleton} ${styles.skBtn}`} />
          </div>
          <div className={styles.headerRight}>
            <div className={`${styles.skeleton} ${styles.skCover}`} />
            <div className={`${styles.skeleton} ${styles.skMeta}`} />
          </div>
        </div>

        <div className={styles.parts}>
          <div className={`${styles.skeleton} ${styles.skPart}`} />
          <div className={`${styles.skeleton} ${styles.skPart}`} />
          <div className={`${styles.skeleton} ${styles.skPart}`} />
        </div>
      </div>
    </div>
  );
}
