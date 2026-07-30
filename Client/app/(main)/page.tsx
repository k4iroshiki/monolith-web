import type { Metadata } from "next";
import { Hero } from "@/components/sections/home/hero/Hero";

export const metadata: Metadata = {
  title: "KAIROSHI",
};

export default function HomePage() {
  return (
    <main className="w-full bg-[#111216]">
      <Hero />
    </main>
  );
}
