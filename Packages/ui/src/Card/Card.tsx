import { cva, type VariantProps } from "class-variance-authority";
import clsx from "clsx";
import styles from "./Card.module.css";

const cardVariants = cva(styles.base, {
  variants: {
    intent: {
      development: styles.intentDevelopment,
      design: styles.intentDesign,
      reports: styles.intentReports,
      surface: styles.intentSurface,
      elevated: styles.intentElevated,
    },
    layout: {
      grid: styles.layoutGrid,
      carousel: styles.layoutCarousel,
      list: styles.layoutList,
      auto: styles.layoutAuto,
    },
  },
  defaultVariants: {
    intent: "surface",
    layout: "auto",
  },
});

// ── Sub-components ──

function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx(styles.header, className)} {...props}>
      {children}
    </div>
  );
}

function CardBody({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx(styles.body, className)} {...props}>
      {children}
    </div>
  );
}

function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx(styles.footer, className)} {...props}>
      {children}
    </div>
  );
}

// ── Main Component ──

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  glass?: boolean;
}

function CardRoot({ intent, layout, glass, className, children, ...props }: CardProps) {
  return (
    <div
      className={clsx(cardVariants({ intent, layout }), glass && styles.glass, className)}
      {...props}
    >
      {children}
    </div>
  );
}

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Body: CardBody,
  Footer: CardFooter,
});

export { cardVariants };