import type { Metadata } from "next";
import Link from "next/link";
import { Section, Container } from "@/components/layout";

export const metadata: Metadata = {
  title: "FIELD ARCHIVE",
  description: "Arsip kerja — Development dan Design.",
};

const CATEGORIES = [
  {
    href: "/projects/development",
    label: "DEVELOPMENT",
    desc: "Web apps, systems, and technical builds",
  },
  {
    href: "/projects/design",
    label: "DESIGN",
    desc: "Visual work, UI/UX, and design systems",
  },
] as const;

export default function ProjectsPage() {
  return (
    <Section spacing="lg">
      <Container>
        <p className="label-mono">PROJECT ARCHIVE</p>
        <h1 className="mt-4 text-fluid-display font-mono font-bold text-white">
          PROJECTS
        </h1>
        <p className="mt-4 max-w-xl font-mono text-sm text-[#9CA3AF]">
          Two archives: Development and Design.
        </p>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {CATEGORIES.map(({ href, label, desc }) => (
            <Link
              key={href}
              href={href}
              className="group border border-[#2A2D35] bg-[#1A1B20] p-6 transition-colors hover:border-[#FD8A34]"
            >
              <p className="font-mono text-xs tracking-widest text-[#FD8A34]">
                {label}
              </p>
              <p className="mt-2 font-mono text-sm text-[#9CA3AF] group-hover:text-white transition-colors">
                {desc}
              </p>
              <span className="mt-4 block font-mono text-xs text-[#4B5563] group-hover:text-[#FD8A34] transition-colors">
                VIEW ARCHIVE →
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
