import { HTMLAttributes } from "react";

interface SectionProps extends HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  spacing?: string;
}

export function Section({ children, className = "", spacing, ...props }: SectionProps) {
  return (
    <section className={[spacing, className].filter(Boolean).join(" ")} {...props}>
      {children}
    </section>
  );
}
