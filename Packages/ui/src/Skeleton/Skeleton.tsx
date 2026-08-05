import clsx from "clsx";
import styles from "./Skeleton.module.css";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  height?: string | number;
  width?: string | number;
  variant?: "shimmer" | "pulse";
}

/**
 * Skeleton loader — sesuai DESIGN-SYSTEM.md §7.3 [SYSTEM_DECRYPTING].
 * Shimmer bergerak dari kiri ke kanan.
 */
export function Skeleton({
  height,
  width,
  variant = "shimmer",
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={clsx(
        styles.base,
        variant === "shimmer" && styles.shimmer,
        variant === "pulse" && styles.pulse,
        className
      )}
      style={{ height, width, ...style }}
      aria-hidden="true"
      {...props}
    />
  );
}

// ── Preset Skeletons ──

/** Skeleton untuk card grid */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx(styles.cardSkeleton, className)}>
      <div className={styles.cardSkeletonRow}>
        <Skeleton height={16} width={60} />
        <Skeleton height={16} width={40} />
      </div>
      <div className={styles.cardSkeletonBody}>
        <Skeleton height={24} width="70%" />
        <Skeleton height={14} width="90%" />
        <Skeleton height={14} width="60%" />
      </div>
      <div className={styles.cardSkeletonFooter}>
        {[40, 50, 35].map((w, i) => (
          <Skeleton key={i} height={20} width={w} />
        ))}
      </div>
    </div>
  );
}

/** Skeleton untuk list item (Reports) */
export function ListSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx(styles.listSkeleton, className)}>
      <div className={styles.listSkeletonCol}>
        <Skeleton height={14} width={200} />
        <Skeleton height={12} width={120} />
      </div>
      <Skeleton height={20} width={60} />
    </div>
  );
}