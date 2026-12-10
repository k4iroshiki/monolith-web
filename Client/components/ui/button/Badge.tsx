import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils";

// ── Variants ──────────────────────────────────────────────────────────────────

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest uppercase border px-1.5 py-0.5 rounded-[2px]",
  {
    variants: {
      intent: {
        /** Status badge: ACTIVE — Amber */
        active:   "border-[#F5B942]/40 text-[#F5B942] bg-[#F5B942]/5",
        /** Status badge: COMPLETED / RESOLVED — Slate Indigo */
        resolved: "border-[#5C6BC0]/40 text-[#5C6BC0] bg-[#5C6BC0]/5",
        /** Status badge: ONGOING — Amber */
        ongoing:  "border-[#F5B942]/40 text-[#F5B942] bg-[#F5B942]/5",
        /** Status badge: FEATURED — Soft Violet-Indigo */
        featured: "border-[#8676D9]/40 text-[#8676D9] bg-[#8676D9]/5",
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
