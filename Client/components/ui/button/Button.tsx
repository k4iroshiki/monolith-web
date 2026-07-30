import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils";

// ── Variants ──────────────────────────────────────────────────────────────────

const buttonVariants = cva(
  // Base — semua varian
  "inline-flex items-center justify-center gap-2 font-mono tracking-widest uppercase transition-all duration-150 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#14B8A6]",
  {
    variants: {
      variant: {
        /** Aksen utama — solid turquoise */
        primary:
          "bg-[#14B8A6] text-black hover:bg-[#00F5FF] active:scale-[0.98]",
        /** Outline aksen — border turquoise */
        outline:
          "border border-[#14B8A6] text-[#14B8A6] hover:bg-[#14B8A6] hover:text-black active:scale-[0.98]",
        /** Ghost — transparan, teks muted */
        ghost:
          "text-[#9CA3AF] hover:text-white hover:bg-[#1A1B20] active:scale-[0.98]",
        /** Subtle border — untuk secondary actions */
        secondary:
          "border border-[#2A2D35] text-[#9CA3AF] hover:border-white hover:text-white active:scale-[0.98]",
        /** Destructive — merah untuk aksi berbahaya */
        destructive:
          "border border-[#EF4444]/40 text-[#EF4444] hover:bg-[#EF4444] hover:text-white active:scale-[0.98]",
      },
      size: {
        sm:  "h-7  px-3   text-[10px]",
        md:  "h-9  px-5   text-xs",
        lg:  "h-11 px-6   text-xs",
        xl:  "h-12 px-8   text-sm",
        icon: "h-9  w-9   text-xs",
      },
      shape: {
        square:    "rounded-none",
        rounded:   "rounded-sm",
        cutCorner: "clip-path-cut",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
      shape: "square",
    },
  },
);

// ── Component ─────────────────────────────────────────────────────────────────

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Tampilkan loading spinner */
  isLoading?: boolean;
  /** Ikon di kiri teks */
  leftIcon?: React.ReactNode;
  /** Ikon di kanan teks */
  rightIcon?: React.ReactNode;
}

export function Button({
  variant,
  size,
  shape,
  isLoading,
  leftIcon,
  rightIcon,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, shape }), className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="h-3 w-3 animate-spin rounded-full border border-current border-t-transparent" />
      ) : (
        leftIcon
      )}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
}

export { buttonVariants };
