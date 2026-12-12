import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility untuk menggabungkan Tailwind classes dengan aman.
 * Menggabungkan clsx (conditional classes) + tailwind-merge (deduplicate conflicting classes).
 *
 * @example
 * cn("px-4 py-2", condition && "bg-accent", "text-white")
 * cn("text-sm text-gray-500", props.className)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
