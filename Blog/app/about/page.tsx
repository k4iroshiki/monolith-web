import type { Metadata } from 'next';
import { Introduction }  from '@/components/about/introduction/Introduction';
import { Philosophy }    from '@/components/about/philosophy/Philosophy';
import { Workflow }      from '@/components/about/workflow/Workflow';
import { Skills }        from '@/components/about/skills/Skills';
import { ToolArsenal }   from '@/components/about/tool-arsenal/ToolArsenal';
import { Experience }    from '@/components/about/experience/Experience';
import { FAQ }           from '@/components/about/faq/FAQ';
import { ContactCTA }    from '@/components/about/contact-cta/ContactCTA';

// ── Metadata ──────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: 'About',
  description:
    'Developer & designer yang membangun sistem digital presisi — antarmuka yang terasa disengaja dan kode yang bisa diandalkan.',
};

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AboutPage() {
  return (
    <>
      {/*
       * Section order mengikuti DESIGN.md Bab 4:
       * Introduction → Philosophy → Workflow → Skills →
       * Tool Arsenal → Experience → FAQ → Contact CTA
       *
       * Mission sengaja tidak dibuat sebagai section terpisah —
       * kontennya sudah terintegrasi di Introduction (deskripsi + meta strip).
       * Achievement bisa ditambahkan setelah data nyata tersedia.
       */}
      <Introduction />
      <Philosophy />
      <Workflow />
      <Skills />
      <ToolArsenal />
      <Experience />
      <FAQ />
      <ContactCTA />
    </>
  );
}
