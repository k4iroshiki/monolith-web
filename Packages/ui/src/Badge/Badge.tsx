import { cva, type VariantProps } from "class-variance-authority";
import clsx from "clsx";
import styles from "./Badge.module.css";

const badgeVariants = cva(styles.base, {
  variants: {
    intent: {
      active: styles.intentActive,
      resolved: styles.intentResolved,
      ongoing: styles.intentOngoing,
      featured: styles.intentFeatured,
      archived: styles.intentArchived,
      critical: styles.intentCritical,
      neutral: styles.intentNeutral,
    },
  },
  defaultVariants: {
    intent: "neutral",
  },
});

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  withDot?: boolean;
}

export function Badge({ intent, withDot = false, className, children, ...props }: BadgeProps) {
  return (
    <span className={clsx(badgeVariants({ intent }), className)} {...props}>
      {withDot && <span className={styles.dot} aria-hidden="true" />}
      {children}
    </span>
  );
}

export { badgeVariants };