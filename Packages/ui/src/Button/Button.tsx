"use client";

import { cva, type VariantProps } from "class-variance-authority";
import clsx from "clsx";
import styles from "./Button.module.css";

const buttonVariants = cva(styles.base, {
  variants: {
    variant: {
      primary: styles.variantPrimary,
      outline: styles.variantOutline,
      ghost: styles.variantGhost,
      secondary: styles.variantSecondary,
      destructive: styles.variantDestructive,
    },
    size: {
      sm: styles.sizeSm,
      md: styles.sizeMd,
      lg: styles.sizeLg,
      xl: styles.sizeXl,
      icon: styles.sizeIcon,
    },
    shape: {
      square: styles.shapeSquare,
      rounded: styles.shapeRounded,
      cutCorner: styles.shapeCutCorner,
    },
  },
  defaultVariants: {
    variant: "outline",
    size: "md",
    shape: "square",
  },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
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
      className={clsx(buttonVariants({ variant, size, shape }), className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <span className={styles.spinner} /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
}

export { buttonVariants };