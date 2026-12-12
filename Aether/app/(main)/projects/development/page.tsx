import type { Metadata } from "next";
import { Section, Container } from "@/components/layout";

export const metadata: Metadata = { title: "DEVELOPMENT — FIELD ARCHIVE" };

export default function DevelopmentPage() {
  return (
    <Section spacing="lg">
      <Container>
        <p className="label-mono">FIELD_ARCHIVE — DEVELOPMENT</p>
        <h1 className="mt-4 text-fluid-display font-mono font-bold text-white">
          ACTIVE INQUIRIES
        </h1>
        <p className="mt-4 font-mono text-sm text-[#9CA3AF]">
          Grid project development sedang dalam konstruksi.
        </p>
      </Container>
    </Section>
  );
}
