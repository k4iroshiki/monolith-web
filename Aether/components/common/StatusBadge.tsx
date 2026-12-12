import { Badge } from "@/components/ui";
import type { BadgeProps } from "@/components/ui";
import type { StatusBadge as StatusBadgeType } from "@/types";

interface StatusBadgeProps extends Omit<BadgeProps, "intent"> {
  status: StatusBadgeType;
  withDot?: boolean;
}

const statusIntentMap: Record<
  StatusBadgeType,
  BadgeProps["intent"]
> = {
  ACTIVE:    "active",
  COMPLETED: "resolved",
  RESOLVED:  "resolved",
  FEATURED:  "featured",
  ONGOING:   "ongoing",
  ALERT:     "critical",
  ARCHIVED:  "archived",
};

/**
 * StatusBadge — badge dengan warna otomatis berdasarkan status.
 * Sesuai DESIGN-SYSTEM.md §2.2 sumbu Status Badge.
 *
 * @example
 * <StatusBadge status="ACTIVE" withDot />
 * <StatusBadge status="COMPLETED" />
 */
export function StatusBadge({ status, withDot = true, ...props }: StatusBadgeProps) {
  return (
    <Badge intent={statusIntentMap[status]} withDot={withDot} {...props}>
      {status}
    </Badge>
  );
}
