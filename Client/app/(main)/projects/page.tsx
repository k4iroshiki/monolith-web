import type { Metadata } from "next";
import Link from "next/link";
import { Section, Container } from "@/components/layout";

export const metadata: Metadata = {
  title: "FIELD ARCHIVE",
  description: "Arsip kerja — Development, Design, dan Reports.",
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
  {
    href: "/projects/reports",
    label: "REPORTS",
    desc: "Field logs, troubleshooting, and technical notes",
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
          Three archives: Development, Design, and Reports.
        </p>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {CATEGORIES.map(({ href, label, desc }) => (
            <Link
              key={href}
              href={href}
              className="group border border-[#2A2D35] bg-[#1A1B20] p-6 transition-colors hover:border-[#14B8A6]"
            >
              <p className="font-mono text-xs tracking-widest text-[#14B8A6]">
                {label}
              </p>
              <p className="mt-2 font-mono text-sm text-[#9CA3AF] group-hover:text-white transition-colors">
                {desc}
              </p>
              <span className="mt-4 block font-mono text-xs text-[#4B5563] group-hover:text-[#14B8A6] transition-colors">
                VIEW ARCHIVE →
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </Section>
  );
}
