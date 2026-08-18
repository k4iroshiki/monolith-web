import { Hero } from "@/components/home/hero/Hero";
import { JournalTab } from "@/components/layout/sidebar/tab/Tab";
import { ShortAbout } from "@/components/home/short-about/ShortAbout";

export default function Home() {
  return (
    <>
      <JournalTab />
      <Hero />

      {/* Latest Articles */}
      {/* Category Section */}
      <ShortAbout />
    </>
  );
}