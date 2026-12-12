import { cn } from "@/utils";
import type { WithChildren, WithClassName } from "@/types";

interface ContainerProps extends WithChildren, WithClassName {
  as?: React.ElementType;
  /** Ukuran max-width container */
  size?: "sm" | "md" | "lg" | "xl" | "full";
}

const sizeMap = {
  sm:   "max-w-3xl",
  md:   "max-w-5xl",
  lg:   "max-w-6xl",
  xl:   "max-w-[1280px]",
  full: "max-w-none",
} as const;

/**
 * Container — wrapper standar dengan max-width dan horizontal padding.
 * Semua halaman menggunakan container ini sebagai batas konten.
 */
export function Container({
  as: Tag = "div",
  size = "xl",
  className,
  children,
}: ContainerProps) {
  return (
    <Tag
      className={cn(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        sizeMap[size],
        className,
      )}
    >
      {children}
    </Tag>
  );
}
