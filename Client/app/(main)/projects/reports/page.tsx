import type { Metadata } from "next";
import { Section, Container } from "@/components/layout";

export const metadata: Metadata = { title: "REPORTS — FIELD ARCHIVE" };

export default function ReportsPage() {
  return (
    <Section spacing="lg">
      <Container>
        <p className="label-mono">FIELD_ARCHIVE — REPORTS</p>
        <h1 className="mt-4 text-fluid-display font-mono font-bold text-white">
          FIELD LOG
        </h1>
        <p className="mt-4 font-mono text-sm text-[#9CA3AF]">
          Log troubleshooting dan catatan teknis sedang dalam konstruksi.
        </p>
      </Container>
    </Section>
  );
}
