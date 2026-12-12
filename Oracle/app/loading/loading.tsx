import styles from './loading.module.css';

export default function Loading() {
  return (
    <div className={styles.container}>
      {/* Hero placeholder — kept minimal since Hero itself is static content */}
      <div className={styles.heroSkeleton}>
        <div className={`${styles.shimmer} ${styles.eyebrowBar}`} />
        <div className={`${styles.shimmer} ${styles.headlineBar}`} />
        <div className={`${styles.shimmer} ${styles.headlineBarShort}`} />
      </div>

      {/* Latest Articles skeleton — mirrors the card grid shape */}
      <div className={styles.section}>
        <div className={`${styles.shimmer} ${styles.sectionLabel}`} />
        <div className={styles.cardGrid}>
          {[0, 1, 2].map((i) => (
            <div key={i} className={styles.cardSkeleton}>
              <div className={styles.cardHeaderRow}>
                <div className={`${styles.shimmer} ${styles.badgeBar}`} />
                <div className={`${styles.shimmer} ${styles.badgeBarSmall}`} />
              </div>
              <div className={`${styles.shimmer} ${styles.titleBar}`} />
              <div className={`${styles.shimmer} ${styles.textBar}`} />
              <div className={`${styles.shimmer} ${styles.textBarShort}`} />
              <div className={styles.cardFooterRow}>
                <div className={`${styles.shimmer} ${styles.metaBar}`} />
                <div className={`${styles.shimmer} ${styles.metaBarSmall}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category chips skeleton */}
      <div className={styles.section}>
        <div className={`${styles.shimmer} ${styles.sectionLabel}`} />
        <div className={styles.chipRow}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`${styles.shimmer} ${styles.chip}`} />
          ))}
        </div>
      </div>
    </div>
  );
}