import { cn } from "@/utils";

interface ViewCountProps {
  count: number;
  className?: string;
  /** Format angka besar (1200 → 1.2K) */
  compact?: boolean;
}

function formatCount(n: number, compact: boolean): string {
  if (!compact || n < 1000) return n.toString();
  if (n < 1_000_000) return `${(n / 1000).toFixed(1).replace(".0", "")}K`;
  return `${(n / 1_000_000).toFixed(1).replace(".0", "")}M`;
}

/**
 * ViewCount — label view count bergaya terminal metadata.
 *
 * @example
 * <ViewCount count={1420} compact />   // → "1.4K VIEWS"
 * <ViewCount count={42} />             // → "42 VIEWS"
 */
export function ViewCount({ count, className, compact = false }: ViewCountProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono text-[10px] tracking-widest text-[#4B5563] uppercase",
        className,
      )}
    >
      {/* Eye icon sederhana via text */}
      <span aria-hidden="true" className="text-[8px]">◉</span>
      {formatCount(count, compact)} VIEWS
    </span>
  );
}
