import type { Metadata } from "next";
import { Section, Container } from "@/components/layout";

export const metadata: Metadata = {
  title: "ESTABLISH SIGNAL",
  description: "Buka kanal komunikasi — project inquiry, kolaborasi, atau sekadar ngobrol.",
};

export default function ContactPage() {
  return (
    <Section spacing="lg">
      <Container>
        <p className="label-mono">CONTACT</p>
        <h1 className="mt-4 text-fluid-display font-mono font-bold text-white">
          GET IN TOUCH
        </h1>
        <p className="mt-4 font-mono text-sm text-[#9CA3AF]">
          This section is under construction.
        </p>
      </Container>
    </Section>
  );
}
