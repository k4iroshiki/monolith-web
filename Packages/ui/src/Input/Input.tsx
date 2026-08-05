import { cva, type VariantProps } from "class-variance-authority";
import clsx from "clsx";
import styles from "./Input.module.css";

const inputVariants = cva(styles.input, {
  variants: {
    variant: {
      default: "",
      error: styles.variantError,
    },
    size: {
      sm: styles.sizeSm,
      md: styles.sizeMd,
      lg: styles.sizeLg,
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

// ── Input ──

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Input({
  variant,
  size,
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  className,
  id,
  ...props
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className={styles.field}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <div className={styles.inputWrapper}>
        {leftIcon && <span className={styles.iconLeft}>{leftIcon}</span>}
        <input
          id={inputId}
          className={clsx(
            inputVariants({ variant: error ? "error" : variant, size }),
            leftIcon && styles.hasLeftIcon,
            rightIcon && styles.hasRightIcon,
            className
          )}
          {...props}
        />
        {rightIcon && <span className={styles.iconRight}>{rightIcon}</span>}
      </div>

      {(error || hint) && (
        <p className={clsx(styles.helperText, error ? styles.helperTextError : styles.helperTextHint)}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

// ── Textarea ──

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Textarea({ label, error, hint, className, id, ...props }: TextareaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className={styles.field}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <textarea
        id={inputId}
        className={clsx(styles.textarea, error && styles.textareaError, className)}
        {...props}
      />

      {(error || hint) && (
        <p className={clsx(styles.helperText, error ? styles.helperTextError : styles.helperTextHint)}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}