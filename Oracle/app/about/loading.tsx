import homeStyles from "../Home.module.css";
import styles from "./loading.module.css";

export default function AboutLoading() {
  return (
    <div className={homeStyles.homeShell} aria-busy="true" aria-live="polite">
      <div className={homeStyles.contentColumn}>
        <div className={styles.heroSkeleton}>
          <div className={styles.leftSkeleton}>
            <div className={`${styles.bar} ${styles.barShort}`} />
            <div className={`${styles.bar} ${styles.barTitle}`} />
            <div className={`${styles.bar} ${styles.barTitleSm}`} />
            <div className={`${styles.bar} ${styles.barBody}`} />
            <div className={styles.ctaSkeletonRow}>
              <div className={`${styles.bar} ${styles.barBtn}`} />
              <div className={`${styles.bar} ${styles.barBtn}`} />
            </div>
          </div>
          <div className={styles.rightSkeleton} />
        </div>

        <div className={styles.sectionSkeleton}>
          <div className={`${styles.bar} ${styles.barShort}`} />
          <div className={`${styles.bar} ${styles.barBody}`} />
          <div className={`${styles.bar} ${styles.barBody}`} />
        </div>

        <div className={styles.pillarsSkeleton}>
          <div className={styles.pillarBox} />
          <div className={styles.pillarBox} />
        </div>
      </div>
    </div>
  );
}
