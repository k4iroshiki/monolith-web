import type { Metadata } from "next";
import { Section } from "@/components/layout";
import { Container } from "@/components/layout";

export const metadata: Metadata = {
  title: "DOSSIER",
  description: "Berkas lengkap tentang operator — filosofi, keahlian, dan perjalanan.",
};

export default function AboutPage() {
  return (
    <Section spacing="lg">
      <Container>
        <p className="label-mono">PROFILE — ABOUT</p>
        <h1 className="mt-4 text-fluid-display font-mono font-bold text-white">
          PROFILE
        </h1>
        <p className="mt-4 font-mono text-sm text-[#9CA3AF]">
          This section is under construction.
        </p>
      </Container>
    </Section>
  );
}
