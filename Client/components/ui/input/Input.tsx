import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/utils";

// ── Variants ──────────────────────────────────────────────────────────────────

const inputVariants = cva(
  "w-full bg-[#111216] font-mono text-sm text-white placeholder:text-[#4B5563] border outline-none transition-colors duration-150 focus:border-[#14B8A6] disabled:opacity-40 disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        default: "border-[#2A2D35]",
        error:   "border-[#EF4444]/60 focus:border-[#EF4444]",
      },
      size: {
        sm: "h-8  px-3   text-xs",
        md: "h-10 px-4   text-sm",
        lg: "h-12 px-4   text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

// ── Input ─────────────────────────────────────────────────────────────────────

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
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="label-mono text-[#9CA3AF]"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-[#4B5563]">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          className={cn(
            inputVariants({ variant: error ? "error" : variant, size }),
            leftIcon  && "pl-9",
            rightIcon && "pr-9",
            className,
          )}
          {...props}
        />
        {rightIcon && (
          <span className="pointer-events-none absolute right-3 text-[#4B5563]">
            {rightIcon}
          </span>
        )}
      </div>

      {(error || hint) && (
        <p
          className={cn(
            "font-mono text-[10px] tracking-wide",
            error ? "text-[#EF4444]" : "text-[#4B5563]",
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

// ── Textarea ──────────────────────────────────────────────────────────────────

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Textarea({
  label,
  error,
  hint,
  className,
  id,
  ...props
}: TextareaProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="label-mono text-[#9CA3AF]">
          {label}
        </label>
      )}

      <textarea
        id={inputId}
        className={cn(
          "w-full resize-none bg-[#111216] border font-mono text-sm text-white placeholder:text-[#4B5563] px-4 py-3 outline-none transition-colors duration-150 focus:border-[#14B8A6] disabled:opacity-40",
          error ? "border-[#EF4444]/60" : "border-[#2A2D35]",
          className,
        )}
        {...props}
      />

      {(error || hint) && (
        <p
          className={cn(
            "font-mono text-[10px] tracking-wide",
            error ? "text-[#EF4444]" : "text-[#4B5563]",
          )}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
