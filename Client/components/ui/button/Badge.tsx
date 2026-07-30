import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils";

// ── Variants ──────────────────────────────────────────────────────────────────

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase border px-1.5 py-0.5 rounded-[2px]",
  {
    variants: {
      intent: {
        /** Status badge: ACTIVE — Amber sesuai DESIGN-SYSTEM.md §2.2 */
        active:   "border-[#F5B942]/40 text-[#F5B942] bg-[#F5B942]/5",
        /** Status badge: COMPLETED / RESOLVED */
        resolved: "border-[#14B8A6]/40 text-[#14B8A6] bg-[#14B8A6]/5",
        /** Status badge: ONGOING — Amber */
        ongoing:  "border-[#F5B942]/40 text-[#F5B942] bg-[#F5B942]/5",
        /** Status badge: FEATURED */
        featured: "border-[#00F5FF]/40 text-[#00F5FF] bg-[#00F5FF]/5",
        /** Status badge: ARCHIVED */
        archived: "border-[#6B7280]/40 text-[#6B7280] bg-[#6B7280]/5",
        /** Status badge: ALERT/CRITICAL */
        critical: "border-[#EF4444]/40 text-[#EF4444] bg-[#EF4444]/5",
        /** Netral — untuk kategori/tag */
        neutral:  "border-[#2A2D35] text-[#9CA3AF] bg-transparent",
      },
    },
    defaultVariants: {
      intent: "neutral",
    },
  },
);

// ── Component ─────────────────────────────────────────────────────────────────

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Titik status dot di kiri */
  withDot?: boolean;
}

export function Badge({
  intent,
  withDot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ intent }), className)}
      {...props}
    >
      {withDot && (
        <span
          className="h-1.5 w-1.5 rounded-full bg-current"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

export { badgeVariants };
