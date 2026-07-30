import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils";

// ── Variants (sesuai DESIGN-SYSTEM.md §4.1) ───────────────────────────────────

const cardVariants = cva(
  // Base — berlaku untuk semua kartu
  "relative w-full overflow-hidden border bg-[#111216] transition-all duration-150 ease-out font-mono",
  {
    variants: {
      intent: {
        development:
          "border-[#14B8A6]/20 hover:border-[#14B8A6] hover:shadow-[0_0_15px_rgba(20,184,166,0.15)]",
        design:
          "border-[#00F5FF]/20 hover:border-[#00F5FF] hover:shadow-[0_0_15px_rgba(0,245,255,0.15)]",
        reports:
          "border-[#E0E0E0]/10 bg-[#050505] hover:border-[#E0E0E0]/40",
        /** Surface card — untuk panel, modal, dan elemen UI umum */
        surface:
          "border-[#2A2D35] bg-[#1A1B20]",
        /** Elevated — untuk modal/overlay */
        elevated:
          "border-[#2A2D35] bg-[#22242A]",
      },
      layout: {
        /** Grid card — standar bento grid */
        grid:     "flex flex-col justify-between h-[320px] p-6",
        /** Carousel card */
        carousel: "flex-shrink-0 w-[280px] md:w-[340px] h-[400px] p-6",
        /** List item — untuk Reports (satu baris) */
        list:     "flex flex-row items-center justify-between p-4 h-auto",
        /** Auto — height menyesuaikan konten */
        auto:     "flex flex-col p-6",
      },
    },
    defaultVariants: {
      intent: "surface",
      layout: "auto",
    },
  },
);

// ── Sub-components ────────────────────────────────────────────────────────────

function CardHeader({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center justify-between gap-2", className)}>
      {children}
    </div>
  );
}

function CardBody({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>{children}</div>
  );
}

function CardFooter({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex items-center justify-between gap-2 mt-auto pt-4", className)}
    >
      {children}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

function CardRoot({ intent, layout, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(cardVariants({ intent, layout }), className)}
      {...props}
    >
      {children}
    </div>
  );
}

// Gabungkan sebagai compound component
export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Body:   CardBody,
  Footer: CardFooter,
});

export { cardVariants };
