import { cn } from "@/utils";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Tinggi elemen */
  height?: string | number;
  /** Lebar elemen */
  width?: string | number;
  /** Pakai shimmer linear (default) atau pulse */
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
      className={cn(
        "relative overflow-hidden bg-[#1A1B20]",
        variant === "shimmer" && "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.5s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/5 before:to-transparent",
        variant === "pulse" && "animate-pulse",
        className,
      )}
      style={{ height, width, ...style }}
      aria-hidden="true"
      {...props}
    />
  );
}

// ── Preset Skeletons ──────────────────────────────────────────────────────────

/** Skeleton untuk card grid */
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-[320px] flex-col justify-between border border-[#2A2D35] bg-[#111216] p-6",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <Skeleton height={16} width={60} className="rounded-sm" />
        <Skeleton height={16} width={40} className="rounded-sm" />
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton height={24} width="70%" className="rounded-sm" />
        <Skeleton height={14} width="90%" className="rounded-sm" />
        <Skeleton height={14} width="60%" className="rounded-sm" />
      </div>
      <div className="flex items-center gap-2">
        {[40, 50, 35].map((w, i) => (
          <Skeleton key={i} height={20} width={w} className="rounded-sm" />
        ))}
      </div>
    </div>
  );
}

/** Skeleton untuk list item (Reports) */
export function ListSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between border-b border-[#2A2D35] py-4",
        className,
      )}
    >
      <div className="flex flex-col gap-2">
        <Skeleton height={14} width={200} className="rounded-sm" />
        <Skeleton height={12} width={120} className="rounded-sm" />
      </div>
      <Skeleton height={20} width={60} className="rounded-sm" />
    </div>
  );
}
